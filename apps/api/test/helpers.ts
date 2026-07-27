import type { DatabaseClient } from "@repova/database";

export function createPrismaMock(
  overrides: Partial<DatabaseClient> = {},
): DatabaseClient {
  return {
    $connect: async () => undefined,
    $disconnect: async () => undefined,
    $queryRaw: async () => [{ "?column?": 1 }],
    $transaction: async (callback: (tx: unknown) => unknown) => callback({}),
    exampleItem: {
      create: async () => {
        throw new Error("unexpected exampleItem.create call");
      },
      findMany: async () => [],
    },
    ...overrides,
  } as DatabaseClient;
}
