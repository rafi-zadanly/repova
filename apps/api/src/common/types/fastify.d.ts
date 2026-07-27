import type { DatabaseClient } from "@repova/database";

declare module "fastify" {
  interface FastifyInstance {
    prisma: DatabaseClient;
  }
}
