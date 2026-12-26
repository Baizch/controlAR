import type { FastifyPluginAsync } from "fastify";
import { createOrderSchema, updateOrderSchema } from "@controlar/shared";
import type { createDatabase } from "../../db/client.ts";
import { createOrder, getOrder, listOrders, updateOrder } from "./queries.ts";

type OrderParams = { Params: { id: string } };

function parseId(value: string) {
  const id = Number(value);
  return /^\d+$/.test(value) && id > 0 && id <= 2_147_483_647 ? id : null;
}

function validationErrors(issues: readonly { path: readonly PropertyKey[]; message: string }[]) {
  return { issues: issues.map(({ path, message }) => ({ path, message })) };
}

function unknownProduct(index?: number) {
  return {
    issues: [{
      path: index === undefined ? ["items"] : ["items", index, "producto_id"],
      message: "El producto no existe.",
    }],
  };
}

function handleForeignKeyError(error: unknown) {
  if (error instanceof Error && "sqlState" in error && error.sqlState === "23503") return null;
  throw error;
}

export const orderRoutes: FastifyPluginAsync<{ db: ReturnType<typeof createDatabase> }> = async (
  server,
  { db },
) => {
  server.post("/orders", async (request, reply) => {
    const result = createOrderSchema.safeParse(request.body);
    if (!result.success) return reply.code(400).send(validationErrors(result.error.issues));

    const created = await createOrder(db, result.data).catch(handleForeignKeyError);
    if (!created) return reply.code(400).send(unknownProduct());
    if ("unknownIndex" in created) {
      return reply.code(400).send(unknownProduct(created.unknownIndex));
    }
    return reply.code(201).send(created.order);
  });

  server.get("/orders", () => listOrders(db));

  server.get<OrderParams>("/orders/:id", async (request, reply) => {
    const id = parseId(request.params.id);
    if (id === null) return reply.code(400).send({ message: "El ID del pedido no es válido." });

    const order = await getOrder(db, id);
    return order ?? reply.code(404).send({ message: "El pedido no existe." });
  });

  server.patch<OrderParams>("/orders/:id", async (request, reply) => {
    const id = parseId(request.params.id);
    if (id === null) return reply.code(400).send({ message: "El ID del pedido no es válido." });

    const result = updateOrderSchema.safeParse(request.body);
    if (!result.success) return reply.code(400).send(validationErrors(result.error.issues));

    const updated = await updateOrder(db, id, result.data).catch(handleForeignKeyError);
    if (!updated) return reply.code(400).send(unknownProduct());
    if ("unknownIndex" in updated) return reply.code(400).send(unknownProduct(updated.unknownIndex));
    return updated.order ?? reply.code(404).send({ message: "El pedido no existe." });
  });
};
