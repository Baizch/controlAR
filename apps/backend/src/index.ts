import Fastify from "fastify";
import { healthResponseSchema } from "@controlar/shared";
import { createDatabase } from "./db/client.ts";
import { catalogRoutes } from "./features/catalog/routes.ts";
import { orderRoutes } from "./features/orders/routes.ts";

const url = process.env.DATABASE_URL;
if (!url) throw new Error("DATABASE_URL is required");

const db = createDatabase(url);
const server = Fastify({ logger: true });
server.addHook("onClose", () => db.close());
server.register(catalogRoutes, { db });
server.register(orderRoutes, { db });

server.get("/health", async () =>
  healthResponseSchema.parse({
    status: "ok",
    timestamp: new Date().toISOString(),
  }),
);

const start = async (): Promise<void> => {
  try {
    await server.listen({ port: 3000, host: "0.0.0.0" });
  } catch (error: unknown) {
    server.log.error(error);
    process.exitCode = 1;
  }
};

void start();
