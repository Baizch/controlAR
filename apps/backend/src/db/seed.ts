import { Client } from "pg";

const catalog = [
  ["Azúcar", "1 kg"],
  ["Yerba mate", "500 g"],
  ["Yerba mate", "1 kg"],
  ["Jabón en polvo", "800 g"],
  ["Arroz largo fino", "1 kg"],
  ["Harina de trigo 000", "1 kg"],
  ["Fideos tirabuzón", "500 g"],
  ["Aceite de girasol", "900 ml"],
  ["Sal fina", "500 g"],
  ["Lentejas secas", "400 g"],
  ["Puré de tomate", "520 g"],
  ["Atún al natural", "170 g"],
  ["Choclo en granos", "300 g"],
  ["Leche entera larga vida", "1 L"],
  ["Dulce de leche", "400 g"],
  ["Café molido", "250 g"],
  ["Té negro", "25 saquitos"],
  ["Galletitas de agua", "200 g"],
  ["Galletitas de vainilla", "170 g"],
  ["Pan rallado", "500 g"],
  ["Avena arrollada", "500 g"],
  ["Mermelada de durazno", "454 g"],
  ["Mayonesa", "237 g"],
  ["Vinagre de alcohol", "500 ml"],
  ["Agua mineral sin gas", "1,5 L"],
  ["Jugo de naranja", "1 L"],
  ["Detergente para vajilla", "500 ml"],
  ["Lavandina", "1 L"],
  ["Papel higiénico", "4 rollos"],
  ["Jabón de tocador", "90 g"],
] as const;

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  throw new Error("DATABASE_URL is required to seed the catalog");
}

const client = new Client({ connectionString });
try {
  await client.connect();
  const result = await client.query(
    `INSERT INTO productos (nombre, presentacion)
     SELECT nombre, presentacion
     FROM unnest($1::text[], $2::text[]) AS catalog(nombre, presentacion)
     ON CONFLICT (nombre, presentacion) DO NOTHING`,
    [catalog.map(([nombre]) => nombre), catalog.map(([, presentacion]) => presentacion)],
  );
  console.log(`Catalog seed inserted ${result.rowCount} products.`);
} finally {
  await client.end();
}
