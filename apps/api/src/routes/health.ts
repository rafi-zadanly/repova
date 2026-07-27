import { DatabaseHealthRepository } from "@repova/database";
import type { FastifyPluginAsync } from "fastify";
import {
  API_SERVICE_NAME,
  type HealthResponse,
  type ReadyHealthResponse,
} from "@repova/shared";

import { ApiError } from "../errors/api-error.js";

export const healthRoutes: FastifyPluginAsync = async (app) => {
  app.get(
    "/live",
    {
      schema: {
        tags: ["Health"],
        summary: "Check whether the API process is running",
        response: {
          200: {
            type: "object",
            additionalProperties: false,
            required: ["status", "service"],
            properties: {
              status: { type: "string", enum: ["ok"] },
              service: { type: "string" },
            },
          },
        },
      },
    },
    async (): Promise<HealthResponse> => {
      return {
        status: "ok",
        service: API_SERVICE_NAME,
      };
    },
  );

  app.get(
    "/ready",
    {
      schema: {
        tags: ["Health"],
        summary: "Check whether required dependencies are available",
        response: {
          200: {
            type: "object",
            additionalProperties: false,
            required: ["status", "service", "dependencies"],
            properties: {
              status: { type: "string", enum: ["ok"] },
              service: { type: "string" },
              dependencies: {
                type: "object",
                additionalProperties: false,
                required: ["database"],
                properties: {
                  database: { type: "string", enum: ["ok"] },
                },
              },
            },
          },
        },
      },
    },
    async (): Promise<ReadyHealthResponse> => {
      const databaseHealth = new DatabaseHealthRepository(app.prisma);

      try {
        await databaseHealth.checkConnection();
      } catch (error) {
        app.log.warn({ err: error }, "readiness dependency check failed");
        throw new ApiError(
          503,
          "SERVICE_UNAVAILABLE",
          "Required runtime dependency is unavailable",
          { database: "unavailable" },
        );
      }

      return {
        status: "ok",
        service: API_SERVICE_NAME,
        dependencies: {
          database: "ok",
        },
      };
    },
  );
};
