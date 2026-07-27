import "dotenv/config";

import { PrismaPg } from "@prisma/adapter-pg";

import { PrismaClient } from "../generated/prisma/client.js";

async function main() {
  const databaseUrl = process.env.DATABASE_URL;

  if (!databaseUrl) {
    throw new Error("DATABASE_URL is required to seed the database");
  }

  const prisma = new PrismaClient({
    adapter: new PrismaPg({ connectionString: databaseUrl }),
  });

  try {
    await prisma.exampleItem.upsert({
      where: {
        id: "00000000-0000-4000-8000-000000000001",
      },
      update: {},
      create: {
        id: "00000000-0000-4000-8000-000000000001",
        name: "First example item",
      },
    });
  } finally {
    await prisma.$disconnect();
  }
}

await main();
