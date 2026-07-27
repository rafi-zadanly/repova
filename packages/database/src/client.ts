import { PrismaPg } from "@prisma/adapter-pg";

import { Prisma, PrismaClient } from "../generated/prisma/client.js";

const globalForPrisma = globalThis as unknown as {
  prisma?: PrismaClient;
};

export type DatabaseClient = Pick<
  PrismaClient,
  "$connect" | "$disconnect" | "$queryRaw" | "$transaction" | "exampleItem"
>;

export type DatabaseTransactionClient = Prisma.TransactionClient;

export function createPrismaClient(databaseUrl: string) {
  return new PrismaClient({
    adapter: new PrismaPg({ connectionString: databaseUrl }),
    log: ["error", "warn"],
  });
}

export function getPrismaClient(databaseUrl: string) {
  globalForPrisma.prisma ??= createPrismaClient(databaseUrl);
  return globalForPrisma.prisma;
}
