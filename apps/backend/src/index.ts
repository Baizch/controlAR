import Fastify from "fastify";
import { healthResponseSchema } from "@controlar/shared";
import { catalogRoutes } from "./features/catalog/routes.ts";

const server = Fastify({ logger: true });
server.register(catalogRoutes);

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
