import { Client } from "pg";
import type { ProductCategory } from "@controlar/shared";

const catalog = [
  ["Azúcar", "1 kg", "almacen"],
  ["Yerba mate", "500 g", "almacen"],
  ["Yerba mate", "1 kg", "almacen"],
  ["Jabón en polvo", "800 g", "limpieza"],
  ["Arroz largo fino", "1 kg", "almacen"],
  ["Harina de trigo 000", "1 kg", "almacen"],
  ["Fideos tirabuzón", "500 g", "almacen"],
  ["Aceite de girasol", "900 ml", "almacen"],
  ["Sal fina", "500 g", "almacen"],
  ["Lentejas secas", "400 g", "almacen"],
  ["Puré de tomate", "520 g", "almacen"],
  ["Atún al natural", "170 g", "almacen"],
  ["Choclo en granos", "300 g", "almacen"],
  ["Leche entera larga vida", "1 L", "almacen"],
  ["Dulce de leche", "400 g", "almacen"],
  ["Café molido", "250 g", "almacen"],
  ["Té negro", "25 saquitos", "almacen"],
  ["Galletitas de agua", "200 g", "almacen"],
  ["Galletitas de vainilla", "170 g", "almacen"],
  ["Pan rallado", "500 g", "almacen"],
  ["Avena arrollada", "500 g", "almacen"],
  ["Mermelada de durazno", "454 g", "almacen"],
  ["Mayonesa", "237 g", "almacen"],
  ["Vinagre de alcohol", "500 ml", "almacen"],
  ["Agua mineral sin gas", "1,5 L", "bebidas"],
  ["Jugo de naranja", "1 L", "bebidas"],
  ["Detergente para vajilla", "500 ml", "limpieza"],
  ["Lavandina", "1 L", "limpieza"],
  ["Papel higiénico", "4 rollos", "higiene"],
  ["Jabón de tocador", "90 g", "higiene"],
] as const satisfies readonly (readonly [string, string, ProductCategory])[];

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  throw new Error("DATABASE_URL is required to seed the catalog");
}

const client = new Client({ connectionString });
try {
  await client.connect();
  const result = await client.query(
    `INSERT INTO productos (nombre, presentacion, categoria)
     SELECT nombre, presentacion, categoria
     FROM unnest($1::text[], $2::text[], $3::text[]) AS catalog(nombre, presentacion, categoria)
     ON CONFLICT (nombre, presentacion) DO UPDATE SET categoria = EXCLUDED.categoria
     WHERE productos.categoria IS DISTINCT FROM EXCLUDED.categoria`,
    [
      catalog.map(([nombre]) => nombre),
      catalog.map(([, presentacion]) => presentacion),
      catalog.map(([, , categoria]) => categoria),
    ],
  );
  console.log(`Catalog seed inserted or updated ${result.rowCount} products.`);
} finally {
  await client.end();
}
