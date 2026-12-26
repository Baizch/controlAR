import type { FastifyPluginAsync } from "fastify";
import type { createDatabase } from "../../db/client.ts";
import { listProducts } from "./list-products.ts";
import { parseCatalogQuery } from "./query-params.ts";

export const catalogRoutes: FastifyPluginAsync<{ db: ReturnType<typeof createDatabase> }> = async (server, { db }) => {
  server.get<{ Querystring: { q?: unknown; page?: unknown } }>("/products", async (request, reply) => {
    const query = parseCatalogQuery(request.query);
    if (!query) {
      return reply.code(400).send({ message: "El parámetro q debe ser texto y page debe ser un número entero mayor a 0." });
    }

    return listProducts(db, query);
  });
};
