import "dotenv/config";

import { z } from "zod";

const developmentDatabaseUrl =
  "postgresql://postgres@localhost:5432/repova?schema=public";
const testDatabaseUrl =
  "postgresql://postgres@localhost:5432/repova_test?schema=public";

const envSchema = z
  .object({
    NODE_ENV: z
      .enum(["development", "test", "production"])
      .default("development"),
    API_HOST: z.string().default("0.0.0.0"),
    API_PORT: z.coerce.number().int().positive().default(4000),
    WEB_ORIGIN: z.string().url().default("http://localhost:3000"),
    DATABASE_URL: z.string().min(1).optional(),
  })
  .superRefine((value, context) => {
    if (value.NODE_ENV === "production" && value.DATABASE_URL === undefined) {
      context.addIssue({
        code: "custom",
        message: "DATABASE_URL is required in production",
        path: ["DATABASE_URL"],
      });
    }
  });

export function parseEnv(input: NodeJS.ProcessEnv) {
  const parsedEnv = envSchema.parse(input);

  return {
    ...parsedEnv,
    DATABASE_URL:
      parsedEnv.DATABASE_URL ??
      (parsedEnv.NODE_ENV === "test"
        ? testDatabaseUrl
        : developmentDatabaseUrl),
  };
}

export const env = parseEnv(process.env);

export type Env = typeof env;
