import { SearchOutlined } from "@ant-design/icons";
import { Button, Empty, Input, Pagination, Select, Spin, Table, Tag } from "antd";
import type { TableColumnsType } from "antd";
import { productCategoryLabels, type ProductCategory } from "@controlar/shared";
import { BottleWine, Package, SoapDispenserDroplet, SprayCan, type LucideIcon } from "lucide-react";
import { useEffect, useState } from "react";
import type { SubmitEvent } from "react";
import { useLocation, useSearchParams } from "react-router";
import { fetchCatalog } from "./catalog-api.ts";
import type { CatalogPage, CatalogProduct } from "./catalog-api.ts";

const categoryOptions = [
  { value: "", label: "Todas" },
  ...Object.entries(productCategoryLabels).map(([value, label]) => ({ value, label })),
];

const categoryIcons = {
  almacen: Package,
  bebidas: BottleWine,
  higiene: SoapDispenserDroplet,
  limpieza: SprayCan,
} satisfies Record<ProductCategory, LucideIcon>;

const columns: TableColumnsType<CatalogProduct> = [
  {
    title: "Producto",
    dataIndex: "nombre",
    width: "42%",
    render: (_, product) => {
      const CategoryIcon = categoryIcons[product.categoria];
      return (
        <span className="catalog-product">
          <span className="product-mark" aria-hidden="true"><CategoryIcon size={16} /></span>
          <strong>{product.nombre}</strong>
        </span>
      );
    },
  },
  {
    title: "Categoría",
    dataIndex: "categoria",
    width: "25%",
    render: (_, product) => <Tag className="category-tag">{productCategoryLabels[product.categoria]}</Tag>,
  },
  { title: "Presentación", dataIndex: "presentacion" },
];

type Filters = { q: string; category: string };

function CatalogFilters({ applied, apply }: { applied: Filters; apply: (filters: Filters) => void }) {
  const [q, setQ] = useState(applied.q);
  const [category, setCategory] = useState(applied.category);

  function submit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    apply({ q: q.trim(), category });
  }

  return (
    <form className="catalog-filters" onSubmit={submit}>
      <div className="catalog-field">
        <label htmlFor="catalog-search">Buscar producto</label>
        <Input
          id="catalog-search"
          placeholder="Nombre del producto"
          prefix={<SearchOutlined aria-hidden="true" />}
          value={q}
          onChange={(event) => setQ(event.target.value)}
          allowClear
        />
      </div>
      <div className="catalog-field">
        <label htmlFor="catalog-category">Categoría</label>
        <Select id="catalog-category" value={category} options={categoryOptions} onChange={setCategory} virtual={false} />
      </div>
      <Button htmlType="submit" className="catalog-search-button">Buscar</Button>
    </form>
  );
}

type Result = { data: CatalogPage } | { error: true };

function CatalogResults({ query, changePage }: { query: string; changePage: (page: number) => void }) {
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState<Result>();

  useEffect(() => {
    let active = true;
    void fetchCatalog(query).then(
      (data) => { if (active) setResult({ data }); },
      () => { if (active) setResult({ error: true }); },
    );
    return () => { active = false; };
  }, [query, attempt]);

  const data = result && "data" in result ? result.data : undefined;
  const hasError = result && "error" in result;
  const pastLastPage = data && data.total > 0 && data.page > Math.ceil(data.total / data.pageSize);
  const emptyText = !result ? (
    <div className="catalog-state" role="status"><Spin size="small" /> Cargando productos…</div>
  ) : hasError ? (
    <div className="catalog-state catalog-error">
      <span role="alert">No se pudo cargar el catálogo.</span>
      <Button onClick={() => { setResult(undefined); setAttempt((previous) => previous + 1); }}>Reintentar</Button>
    </div>
  ) : (
    <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description={
      data?.total ? "No hay productos en esta página." : "No se encontraron productos."
    } />
  );

  return (
    <>
      <Table
        className="catalog-table"
        rowKey="id"
        columns={columns}
        dataSource={data?.items ?? []}
        pagination={false}
        locale={{ emptyText }}
        aria-busy={!result}
      />
      {data && data.total > 0 && (
        <div className="catalog-footer">
          <span aria-live="polite">{data.items.length
            ? `${(data.page - 1) * data.pageSize + 1}–${(data.page - 1) * data.pageSize + data.items.length} de ${data.total} productos`
            : `0 de ${data.total} productos`}</span>
          <nav aria-label="Páginas del catálogo">
            {pastLastPage ? <Button onClick={() => changePage(1)}>Volver a la primera página</Button> : <Pagination
              size="small"
              current={data.page}
              pageSize={data.pageSize}
              total={data.total}
              showSizeChanger={false}
              onChange={changePage}
              locale={{ prev_page: "Página anterior", next_page: "Página siguiente", page: "Página" }}
              itemRender={(page, type, element) => type === "page" ? (
                <button type="button" className="catalog-page-button" aria-label={`Página ${page}`}
                  onKeyDown={(event) => event.stopPropagation()}
                  aria-current={page === data.page ? "page" : undefined}>{page}</button>
              ) : element}
            />}
          </nav>
        </div>
      )}
    </>
  );
}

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
