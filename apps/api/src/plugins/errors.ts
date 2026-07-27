import type { FastifyError, FastifyPluginAsync } from "fastify";
import type { ApiErrorResponse } from "@repova/shared";
import fp from "fastify-plugin";

import { ApiError, isApiError } from "../errors/api-error.js";

type FastifyValidationError = FastifyError & {
  validation?: Array<{
    instancePath?: string;
    message?: string;
    params?: {
      missingProperty?: string;
    };
  }>;
};

type ValidationIssue = {
  path: string;
  message: string;
};

type ValidationParams = {
  missingProperty?: string;
};

function errorEnvelope(
  requestId: string,
  statusCode: number,
  code: string,
  message: string,
  details?: unknown,
): ApiErrorResponse {
  return {
    error: {
      code,
      message,
      statusCode,
      requestId,
      ...(details === undefined ? {} : { details }),
    },
  };
}

function normalizeError(error: FastifyValidationError) {
  if (isApiError(error)) {
    return error;
  }

  if (error.validation !== undefined) {
    return new ApiError(
      422,
      "VALIDATION_ERROR",
      "Request validation failed",
      normalizeValidationDetails(error.validation),
    );
  }

  return new ApiError(500, "INTERNAL_SERVER_ERROR", "Internal server error");
}

function normalizeValidationDetails(
  validation: FastifyValidationError["validation"],
): ValidationIssue[] {
  return (validation ?? []).map((issue) => ({
    path:
      getMissingProperty(issue.params) ??
      issue.instancePath?.replace(/^\//, "") ??
      "",
    message: issue.message ?? "Invalid value",
  }));
}

function getMissingProperty(params: ValidationParams | undefined) {
  return typeof params?.missingProperty === "string"
    ? params.missingProperty
    : undefined;
}

const errorsPlugin: FastifyPluginAsync = async (app) => {
  app.setNotFoundHandler((request, reply) => {
    const payload = errorEnvelope(
      request.id,
      404,
      "NOT_FOUND",
      "Route not found",
    );

    void reply.code(404).send(payload);
  });

  app.setErrorHandler((error: FastifyValidationError, request, reply) => {
    const normalized = normalizeError(error);
    const payload = errorEnvelope(
      request.id,
      normalized.statusCode,
      normalized.code,
      normalized.message,
      normalized.details,
    );

    if (normalized.statusCode >= 500) {
      request.log.error(
        { err: error, requestId: request.id },
        normalized.message,
      );
    } else {
      request.log.info(
        { err: error, requestId: request.id },
        normalized.message,
      );
    }

    void reply.code(normalized.statusCode).send(payload);
  });
};

export const registerErrors = fp(errorsPlugin, { name: "errors" });
