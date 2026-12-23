import Fastify from "fastify";
import { healthResponseSchema } from "@controlar/shared";

const server = Fastify({ logger: true });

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
