import swagger from "@fastify/swagger";
import scalarApiReference from "@scalar/fastify-api-reference";
import type { FastifyPluginAsync } from "fastify";
import fp from "fastify-plugin";

const openApiPlugin: FastifyPluginAsync = async (app) => {
  await app.register(swagger, {
    openapi: {
      info: {
        title: "Repova API",
        description: "HTTP API for applications built with Repova.",
        version: "0.1.0",
      },
    },
  });

  app.get(
    "/openapi.json",
    {
      schema: {
        hide: true,
      },
    },
    async () => app.swagger(),
  );

  await app.register(scalarApiReference, {
    routePrefix: "/docs",
    configuration: {
      url: "/openapi.json",
    },
    hooks: {
      onRequest: async (_request, reply) => {
        const contentSecurityPolicy = reply.getHeader(
          "content-security-policy",
        );

        if (typeof contentSecurityPolicy === "string") {
          reply.header(
            "content-security-policy",
            contentSecurityPolicy.replace(
              "script-src 'self'",
              "script-src 'self' 'unsafe-inline'",
            ),
          );
        }
      },
    },
  });
};

export const registerOpenApi = fp(openApiPlugin, { name: "openapi" });
