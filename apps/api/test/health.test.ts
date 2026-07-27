import assert from "node:assert/strict";
import { test } from "node:test";

import {
  API_SERVICE_NAME,
  API_V1_PREFIX,
  REQUEST_ID_HEADER,
} from "@repova/shared";

import { buildApp } from "../src/app.js";
import { parseEnv } from "../src/config/env.js";
import { createPrismaMock } from "./helpers.js";

test("GET /health/live reports the process is alive", async () => {
  let readinessChecks = 0;
  const app = await buildApp({
    logger: false,
    prisma: createPrismaMock({
      $queryRaw: async () => {
        readinessChecks += 1;
        return [{ ok: 1 }];
      },
    }),
  });

  const response = await app.inject({
    method: "GET",
    url: "/health/live",
  });

  assert.equal(response.statusCode, 200);
  assert.deepEqual(response.json(), {
    status: "ok",
    service: API_SERVICE_NAME,
  });
  assert.equal(readinessChecks, 0);
  assert.equal(typeof response.headers[REQUEST_ID_HEADER], "string");

  await app.close();
});

test("GET /api/v1/hello returns the example response", async () => {
  const app = await buildApp({
    logger: false,
    prisma: createPrismaMock(),
  });

  const response = await app.inject({
    method: "GET",
    url: `${API_V1_PREFIX}/hello`,
  });

  assert.equal(response.statusCode, 200);
  assert.deepEqual(response.json(), {
    message: "Hello from Fastify!",
  });

  await app.close();
});

test("GET /openapi.json exposes the generated OpenAPI document", async () => {
  const app = await buildApp({
    logger: false,
    prisma: createPrismaMock(),
  });

  const response = await app.inject({
    method: "GET",
    url: "/openapi.json",
  });
  const document = response.json();

  assert.equal(response.statusCode, 200);
  assert.equal(document.openapi, "3.0.3");
  assert.equal(document.info.title, "Repova API");
  assert.ok(document.paths["/api/v1/hello"]);
  assert.ok(document.paths["/health/live"]);
  assert.ok(document.paths["/health/ready"]);

  await app.close();
});

test("GET /docs serves the Scalar API reference", async () => {
  const app = await buildApp({
    logger: false,
    prisma: createPrismaMock(),
  });

  const redirect = await app.inject({
    method: "GET",
    url: "/docs",
  });
  const response = await app.inject({
    method: "GET",
    url: "/docs/",
  });

  assert.equal(redirect.statusCode, 301);
  assert.equal(redirect.headers.location, "/docs/");
  assert.equal(response.statusCode, 200);
  assert.match(response.headers["content-type"] ?? "", /text\/html/);
  assert.match(
    response.headers["content-security-policy"] ?? "",
    /script-src 'self' 'unsafe-inline'/,
  );
  assert.match(response.body, /Scalar/);
  assert.match(response.body, /\/openapi\.json/);

  await app.close();
});
test("CORS uses the environment supplied to buildApp", async () => {
  const webOrigin = "https://web.example.com";
  const app = await buildApp({
    env: parseEnv({
      NODE_ENV: "test",
      WEB_ORIGIN: webOrigin,
    }),
    logger: false,
    prisma: createPrismaMock(),
  });

  const response = await app.inject({
    method: "OPTIONS",
    url: `${API_V1_PREFIX}/hello`,
    headers: {
      origin: webOrigin,
      "access-control-request-method": "GET",
    },
  });

  assert.equal(response.statusCode, 204);
  assert.equal(response.headers["access-control-allow-origin"], webOrigin);

  await app.close();
});

test("GET /health/ready verifies required runtime dependencies", async () => {
  let readinessChecks = 0;
  const app = await buildApp({
    logger: false,
    prisma: createPrismaMock({
      $queryRaw: async () => {
        readinessChecks += 1;
        return [{ ok: 1 }];
      },
    }),
  });

  const response = await app.inject({
    method: "GET",
    url: "/health/ready",
  });

  assert.equal(response.statusCode, 200);
  assert.deepEqual(response.json(), {
    status: "ok",
    service: API_SERVICE_NAME,
    dependencies: {
      database: "ok",
    },
  });
  assert.equal(readinessChecks, 1);
  assert.equal(typeof response.headers[REQUEST_ID_HEADER], "string");

  await app.close();
});

test("GET /health/ready returns the normalized envelope when a dependency is unavailable", async () => {
  const app = await buildApp({
    logger: false,
    prisma: createPrismaMock({
      $queryRaw: async () => {
        throw new Error("database unavailable");
      },
    }),
  });

  const response = await app.inject({
    method: "GET",
    url: "/health/ready",
    headers: {
      [REQUEST_ID_HEADER]: "ready-request-id",
    },
  });

  assert.equal(response.statusCode, 503);
  assert.deepEqual(response.json(), {
    error: {
      code: "SERVICE_UNAVAILABLE",
      message: "Required runtime dependency is unavailable",
      statusCode: 503,
      requestId: "ready-request-id",
      details: {
        database: "unavailable",
      },
    },
  });

  await app.close();
});
