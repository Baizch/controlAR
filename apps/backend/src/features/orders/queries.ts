import { BigNumber } from "@prisma/orm-postgres/runtime";
import type { CreateOrderInput, UpdateOrderInput } from "@controlar/shared";
import type { createDatabase } from "../../db/client.ts";

type Database = ReturnType<typeof createDatabase>;
type OrderReader = Pick<Database, "orm">;

async function findUnknownProduct(db: OrderReader, items: CreateOrderInput["items"]) {
  const ids = items.map(({ producto_id }) => producto_id);
  const products = await db.orm.public.productos.select("id").where((product) => product.id.in(ids)).all();
  const existingIds = new Set(products.map(({ id }) => id));
  return items.findIndex(({ producto_id }) => !existingIds.has(producto_id));
}

function serializeOrder(order: { id: number; fecha_entrega: string | null; valor_final: BigNumber | null }) {
  return {
    id: order.id,
    fecha_entrega: reverseDateParts(order.fecha_entrega),
    valor_final: order.valor_final?.toFixed(2) ?? null,
  };
}

// The API uses DD-MM-YYYY and Prisma's PostgreSQL date codec uses YYYY-MM-DD.
function reverseDateParts(date: string | null) {
  return date === null ? null : date.split("-").reverse().join("-");
}

export function createOrder(db: Database, { items }: CreateOrderInput) {
  return db.transaction(async (tx) => {
    const { pedidos, pedido_items } = tx.orm.public;
    const unknownIndex = await findUnknownProduct(tx, items);
    if (unknownIndex !== -1) return { unknownIndex } as const;

    const order = await pedidos.create({});
    await pedido_items.createAndCount(items.map((item) => ({ ...item, pedido_id: order.id })));
    return { order: { ...serializeOrder(order), items } } as const;
  });
}

export async function listOrders(db: Database) {
  const orders = await db.orm.public.pedidos.orderBy((order) => order.id.asc()).all();
  return orders.map(serializeOrder);
}

export async function getOrder(db: OrderReader, id: number) {
  const order = await db.orm.public.pedidos.where({ id }).include("items", (items) =>
    items.select("producto_id", "cantidad")
      .include("producto", (product) => product.select("nombre", "presentacion"))
      .orderBy((item) => item.producto_id.asc()),
  ).first();
  if (!order) return null;

  return {
    ...serializeOrder(order),
    items: order.items.map(({ producto_id, cantidad, producto }) => {
      if (!producto) throw new Error(`Missing catalog product ${producto_id} for order ${id}`);
      return { producto_id, cantidad, nombre: producto.nombre, presentacion: producto.presentacion };
    }),
  };
}

export function updateOrder(db: Database, id: number, input: UpdateOrderInput) {
  return db.transaction(async (tx) => {
    const { pedidos, pedido_items } = tx.orm.public;
    // Serialize replacements for the same order, including item-only edits.
    const lock = tx.raw.sql`SELECT id FROM pedidos WHERE id = ${id}::integer FOR UPDATE`
      .returnsRow({ id: "pg/int4@1" }).build();
    if ((await tx.query(lock)).length === 0) return { notFound: true } as const;

    const { items, fecha_entrega, valor_final } = input;
    if (items !== undefined) {
      const unknownIndex = await findUnknownProduct(tx, items);
      if (unknownIndex !== -1) return { unknownIndex } as const;
      await pedido_items.where({ pedido_id: id }).deleteAndCount();
      await pedido_items.createAndCount(items.map((item) => ({ ...item, pedido_id: id })));
    }

    if (fecha_entrega !== undefined && valor_final !== undefined) {
      await pedidos.where({ id }).updateFirst({
        fecha_entrega: reverseDateParts(fecha_entrega),
        valor_final: valor_final === null ? null : new BigNumber(valor_final),
      });
    }

    return { order: await getOrder(tx, id) } as const;
  });
}
