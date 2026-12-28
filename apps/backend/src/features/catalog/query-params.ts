import { productCategoryLabels, type ProductCategory } from "@controlar/shared";

export function parseCatalogQuery(query: { q?: unknown; page?: unknown; category?: unknown }) {
  const { q, page: rawPage, category: rawCategory } = query;
  if (q !== undefined && typeof q !== "string") return null;
  if (rawPage !== undefined && (typeof rawPage !== "string" || !/^\d+$/.test(rawPage))) {
    return null;
  }

  const page = rawPage === undefined ? 1 : Number(rawPage);
  if (!Number.isSafeInteger(page) || page < 1) return null;

  if (rawCategory !== undefined && typeof rawCategory !== "string") return null;
  const category = rawCategory?.trim() || undefined;
  if (category !== undefined && !Object.hasOwn(productCategoryLabels, category)) return null;

  return { q: q?.trim() ?? "", page, category: category as ProductCategory | undefined };
}
