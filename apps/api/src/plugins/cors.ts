import cors from "@fastify/cors";
import type { FastifyPluginAsync } from "fastify";
import fp from "fastify-plugin";

import { env } from "../config/env.js";

type CorsPluginOptions = {
  origin?: string;
};

const corsPlugin: FastifyPluginAsync<CorsPluginOptions> = async (
  app,
  options,
) => {
  await app.register(cors, {
    origin: options.origin ?? env.WEB_ORIGIN,
    credentials: true,
  });
};

export const registerCors = fp(corsPlugin, { name: "cors" });
