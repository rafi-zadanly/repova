export type HealthResponse = {
  status: "ok";
  service: string;
};

export type ReadyHealthResponse = HealthResponse & {
  dependencies: {
    database: "ok";
  };
};

export type HelloResponse = {
  message: string;
};

export type ApiErrorResponse = {
  error: {
    code: string;
    message: string;
    statusCode: number;
    requestId: string;
    details?: unknown;
  };
};
