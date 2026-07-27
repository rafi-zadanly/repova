import type { FastifyPluginAsync } from "fastify";
import type { HelloResponse } from "@repova/shared";

export const helloRoutes: FastifyPluginAsync = async (app) => {
  app.get(
    "/hello",
    {
      schema: {
        tags: ["Example"],
        summary: "Return an example greeting",
        response: {
          200: {
            type: "object",
            additionalProperties: false,
            required: ["message"],
            properties: {
              message: { type: "string" },
            },
          },
        },
      },
    },
    async (): Promise<HelloResponse> => {
      return {
        message: "Hello from Fastify!",
      };
    },
  );
};
