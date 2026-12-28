import { useLocation, useSearchParams } from "react-router";
import { CatalogFilters, CatalogResults, type Filters } from "./components/index.ts";

export function CatalogView() {
  const [params, setParams] = useSearchParams();
  const location = useLocation();
  const applied = { q: params.get("q") ?? "", category: params.get("category") ?? "" };
  const requestParams = new URLSearchParams();
  for (const key of ["q", "category", "page"]) {
    const value = params.get(key);
    if (value !== null) requestParams.set(key, value);
  }
  const query = requestParams.toString();

  function navigate(filters: Filters, page: number) {
    const next = new URLSearchParams(params);
    for (const [key, value] of Object.entries(filters)) {
      if (value) next.set(key, value);
      else next.delete(key);
    }
    if (page === 1) next.delete("page");
    else next.set("page", String(page));
    setParams(next);
  }

  return (
    <>
      <h1>Catálogo</h1>
      <p className="catalog-intro">Buscá los productos que necesitás reponer.</p>
      <section className="catalog-panel" aria-label="Catálogo de productos">
        <CatalogFilters key={location.key} applied={applied} apply={(filters) => navigate(filters, 1)} />
        <CatalogResults key={query} query={query} changePage={(page) => navigate(applied, page)} />
      </section>
    </>
  );
}
