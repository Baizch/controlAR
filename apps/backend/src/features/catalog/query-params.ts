export function parseCatalogQuery(query: { q?: unknown; page?: unknown }) {
  const { q, page: rawPage } = query;
  if (q !== undefined && typeof q !== "string") return null;
  if (rawPage !== undefined && (typeof rawPage !== "string" || !/^\d+$/.test(rawPage))) {
    return null;
  }

  const page = rawPage === undefined ? 1 : Number(rawPage);
  if (!Number.isSafeInteger(page) || page < 1) return null;

  return { q: q?.trim() ?? "", page };
}
