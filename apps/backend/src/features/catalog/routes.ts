import type { FastifyPluginAsync } from "fastify";
import { createDatabase } from "../../db/client.ts";
import { listProducts } from "./list-products.ts";
import { parseCatalogQuery } from "./query-params.ts";

export const catalogRoutes: FastifyPluginAsync = async (server) => {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL is required for the catalog");

  const db = createDatabase(url);
  server.addHook("onClose", () => db.close());

  server.get<{ Querystring: { q?: unknown; page?: unknown } }>("/products", async (request, reply) => {
    const query = parseCatalogQuery(request.query);
    if (!query) {
      return reply.code(400).send({ message: "q must be a string and page must be a positive integer" });
    }

    return listProducts(db, query);
  });
};
