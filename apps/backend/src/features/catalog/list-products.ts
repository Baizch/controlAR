import type { createDatabase } from "../../db/client.ts";
import type { ProductCategory } from "@controlar/shared";

const pageSize = 10;
const combiningAccents = "[\u0300-\u036f\u1ab0-\u1aff\u1dc0-\u1dff\u20d0-\u20ff\ufe20-\ufe2f]";

export async function listProducts(
  db: ReturnType<typeof createDatabase>,
  { q, page, category }: { q: string; page: number; category?: ProductCategory },
) {
  const offset = BigInt(page - 1) * BigInt(pageSize);
  const plan = db.raw.sql`
    WITH matches AS (
      SELECT id, nombre, presentacion, categoria
      FROM productos
      WHERE strpos(
        regexp_replace(normalize(lower(nombre), NFD), ${combiningAccents}, '', 'g'),
        regexp_replace(normalize(lower(${q}::text), NFD), ${combiningAccents}, '', 'g')
      ) > 0
      AND (${category ?? ""}::text = '' OR categoria = ${category ?? ""})
    ),
    page_items AS (
      SELECT id, nombre, presentacion, categoria
      FROM matches
      ORDER BY id
      LIMIT ${pageSize} OFFSET ${offset.toString()}::bigint
    )
    SELECT page_items.*, totals.total
    FROM (SELECT count(*) AS total FROM matches) AS totals
    LEFT JOIN page_items ON true
    ORDER BY page_items.id
  `
    .returnsRow({
      id: { codecId: "pg/int4@1", nullable: true },
      nombre: { codecId: "pg/text@1", nullable: true },
      presentacion: { codecId: "pg/text@1", nullable: true },
      categoria: { codecId: "pg/text@1", nullable: true },
      total: "pg/int8@1",
    })
    .build();

  const rows = await db.query(plan);
  const items = rows.flatMap(({ id, nombre, presentacion, categoria }) =>
    id === null || nombre === null || presentacion === null || categoria === null
      ? []
      : [{ id, nombre, presentacion, categoria }],
  );

  return { items, page, pageSize, total: Number(rows[0]?.total ?? 0n) };
}
