import assert from "node:assert/strict";
import { test } from "node:test";

import { REQUEST_ID_HEADER } from "@repova/shared";

import { buildApp } from "../src/app.js";
import { createPrismaMock } from "./helpers.js";

test("not-found responses use the normalized error envelope", async () => {
  const app = await buildApp({
    logger: false,
    prisma: createPrismaMock(),
  });

  const response = await app.inject({
    method: "GET",
    url: "/missing",
    headers: {
      [REQUEST_ID_HEADER]: "not-found-request-id",
    },
  });

  assert.equal(response.statusCode, 404);
  assert.deepEqual(response.json(), {
    error: {
      code: "NOT_FOUND",
      message: "Route not found",
      statusCode: 404,
      requestId: "not-found-request-id",
    },
  });

  await app.close();
});

test("validation failures use the normalized error envelope", async () => {
  const app = await buildApp({
    logger: false,
    prisma: createPrismaMock(),
  });

  app.post(
    "/api/v1/_test/validation",
    {
      schema: {
        body: {
          type: "object",
          required: ["name"],
          properties: {
            name: { type: "string" },
          },
        },
      },
    },
    async () => ({ ok: true }),
  );

  const response = await app.inject({
    method: "POST",
    url: "/api/v1/_test/validation",
    headers: {
      [REQUEST_ID_HEADER]: "validation-request-id",
    },
    payload: {},
  });
  const body = response.json();

  assert.equal(response.statusCode, 422);
  assert.equal(body.error.code, "VALIDATION_ERROR");
  assert.equal(body.error.message, "Request validation failed");
  assert.equal(body.error.statusCode, 422);
  assert.equal(body.error.requestId, "validation-request-id");
  assert.ok(Array.isArray(body.error.details));

  await app.close();
});

test("generated request IDs are present in normalized error responses", async () => {
  const app = await buildApp({
    logger: false,
    prisma: createPrismaMock(),
  });

  const response = await app.inject({
    method: "GET",
    url: "/missing",
  });
  const body = response.json();

  assert.equal(response.statusCode, 404);
  assert.equal(typeof body.error.requestId, "string");
  assert.notEqual(body.error.requestId.length, 0);
  assert.equal(response.headers[REQUEST_ID_HEADER], body.error.requestId);

  await app.close();
});
