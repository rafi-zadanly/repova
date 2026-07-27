import helmet from "@fastify/helmet";
import type { FastifyPluginAsync } from "fastify";
import fp from "fastify-plugin";

const securityPlugin: FastifyPluginAsync = async (app) => {
  await app.register(helmet);
};

export const registerSecurity = fp(securityPlugin, { name: "security" });
