import assert from "node:assert/strict";
import { test } from "node:test";

import { DatabaseHealthRepository, getPrismaClient } from "../src/index.js";

test("DatabaseHealthRepository connects to PostgreSQL", async (context) => {
  if (process.env.DATABASE_INTEGRATION !== "1") {
    context.skip(
      "Set DATABASE_INTEGRATION=1 to run PostgreSQL integration tests.",
    );
    return;
  }

  const databaseUrl = process.env.TEST_DATABASE_URL ?? process.env.DATABASE_URL;
  assert.ok(databaseUrl, "TEST_DATABASE_URL or DATABASE_URL must be set");

  const prisma = getPrismaClient(databaseUrl);
  const repository = new DatabaseHealthRepository(prisma);

  await repository.checkConnection();
  await prisma.$disconnect();
});
