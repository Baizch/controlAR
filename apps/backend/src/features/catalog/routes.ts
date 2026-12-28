import type { FastifyPluginAsync } from "fastify";
import type { createDatabase } from "../../db/client.ts";
import { listProducts } from "./list-products.ts";
import { parseCatalogQuery } from "./query-params.ts";

export const catalogRoutes: FastifyPluginAsync<{ db: ReturnType<typeof createDatabase> }> = async (server, { db }) => {
  server.get<{ Querystring: { q?: unknown; page?: unknown; category?: unknown } }>("/products", async (request, reply) => {
    const query = parseCatalogQuery(request.query);
    if (!query) {
      return reply.code(400).send({
        message: "q debe ser texto, page debe ser un entero mayor a 0 y category debe ser almacen, bebidas, higiene o limpieza.",
      });
    }

    return listProducts(db, query);
  });
};
