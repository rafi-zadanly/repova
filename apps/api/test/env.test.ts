import assert from "node:assert/strict";
import { test } from "node:test";

import { parseEnv } from "../src/config/env.js";

test("environment validation applies development defaults", () => {
  const env = parseEnv({});

  assert.equal(env.NODE_ENV, "development");
  assert.equal(env.API_HOST, "0.0.0.0");
  assert.equal(env.API_PORT, 4000);
  assert.equal(env.WEB_ORIGIN, "http://localhost:3000");
  assert.equal(
    env.DATABASE_URL,
    "postgresql://postgres@localhost:5432/repova?schema=public",
  );
});

test("environment validation applies the test database default in test", () => {
  const env = parseEnv({
    NODE_ENV: "test",
  });

  assert.equal(
    env.DATABASE_URL,
    "postgresql://postgres@localhost:5432/repova_test?schema=public",
  );
});

test("environment validation rejects invalid values", () => {
  assert.throws(() =>
    parseEnv({
      NODE_ENV: "production",
      API_PORT: "0",
      WEB_ORIGIN: "not-a-url",
    }),
  );
});

test("environment validation requires DATABASE_URL in production", () => {
  assert.throws(() =>
    parseEnv({
      NODE_ENV: "production",
      API_PORT: "4000",
      WEB_ORIGIN: "http://localhost:3000",
    }),
  );
});
