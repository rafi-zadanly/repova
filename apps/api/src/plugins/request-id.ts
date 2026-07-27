import { REQUEST_ID_HEADER } from "@repova/shared";
import type { FastifyPluginAsync } from "fastify";
import fp from "fastify-plugin";

const requestIdPlugin: FastifyPluginAsync = async (app) => {
  app.addHook("onRequest", async (request, reply) => {
    reply.header(REQUEST_ID_HEADER, request.id);
  });
};

export const registerRequestId = fp(requestIdPlugin, {
  name: "request-id",
});
