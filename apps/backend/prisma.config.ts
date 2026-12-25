import { defineConfig as postgresConfig } from "@prisma/orm-postgres/config";
import { definePrismaConfig } from "prisma/config";

export default definePrismaConfig({
  orm: postgresConfig({
    contract: "./prisma/contract.prisma",
    db: { connection: process.env.DATABASE_URL },
  }),
  skills: { check: false },
});
