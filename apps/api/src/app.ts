import Fastify, { LogController } from "fastify";
import { type DatabaseClient } from "@repova/database";
import {
  API_HEALTH_PREFIX,
  API_V1_PREFIX,
  REQUEST_ID_HEADER,
} from "@repova/shared";

import { env, type Env } from "./config/env.js";
import { registerCors } from "./plugins/cors.js";
import { registerDatabase } from "./plugins/database.js";
import { registerErrors } from "./plugins/errors.js";
import { registerOpenApi } from "./plugins/openapi.js";
import { registerRequestId } from "./plugins/request-id.js";
import { registerSecurity } from "./plugins/security.js";
import { helloRoutes } from "./routes/hello.js";
import { healthRoutes } from "./routes/health.js";

type BuildAppOptions = {
  env?: Env;
  logger?: boolean;
  prisma?: DatabaseClient;
};

export async function buildApp(options: BuildAppOptions = {}) {
  const runtimeEnv = options.env ?? env;

  const app = Fastify({
    logger: options.logger ?? runtimeEnv.NODE_ENV !== "test",
    logController: new LogController({ requestIdLogLabel: "requestId" }),
    requestIdHeader: REQUEST_ID_HEADER,
  });

  await app.register(registerCors, { origin: runtimeEnv.WEB_ORIGIN });
  await app.register(registerSecurity);
  await app.register(registerRequestId);
  await app.register(registerDatabase, {
    databaseUrl: runtimeEnv.DATABASE_URL,
    prisma: options.prisma,
  });
  await app.register(registerErrors);
  await app.register(registerOpenApi);
  await app.register(healthRoutes, { prefix: API_HEALTH_PREFIX });
  await app.register(helloRoutes, { prefix: API_V1_PREFIX });

  return app;
}
