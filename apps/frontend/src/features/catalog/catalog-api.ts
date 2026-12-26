import type { ProductCategory } from "@controlar/shared";

export type CatalogProduct = {
  id: number;
  nombre: string;
  categoria: ProductCategory;
  presentacion: string;
};

export type CatalogPage = {
  items: CatalogProduct[];
  page: number;
  pageSize: number;
  total: number;
};

export async function fetchCatalog(query: string): Promise<CatalogPage> {
  const response = await fetch(`/api/products?${query}`);
  if (!response.ok) throw new Error("No se pudo cargar el catálogo.");
  return response.json();
}
