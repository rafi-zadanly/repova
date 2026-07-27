import type { DatabaseClient } from "./client.js";

export class DatabaseHealthRepository {
  constructor(private readonly db: DatabaseClient) {}

  async checkConnection(): Promise<void> {
    await this.db.$queryRaw`SELECT 1`;
  }
}
