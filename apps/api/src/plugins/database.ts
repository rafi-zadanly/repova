import { getPrismaClient, type DatabaseClient } from "@repova/database";
import type { FastifyPluginAsync } from "fastify";
import fp from "fastify-plugin";

import { env } from "../config/env.js";

type DatabasePluginOptions = {
  databaseUrl?: string;
  prisma?: DatabaseClient;
};

const databasePlugin: FastifyPluginAsync<DatabasePluginOptions> = async (
  app,
  options,
) => {
  const prisma =
    options.prisma ?? getPrismaClient(options.databaseUrl ?? env.DATABASE_URL);

  app.decorate("prisma", prisma);

  app.addHook("onClose", async () => {
    await prisma.$disconnect();
  });
};

export const registerDatabase = fp(databasePlugin, {
  name: "database",
});
