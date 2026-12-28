import { Button, Empty, Pagination, Spin, Table, Tag } from "antd";
import type { TableColumnsType } from "antd";
import { productCategoryLabels, type ProductCategory } from "@controlar/shared";
import { BottleWine, Package, SoapDispenserDroplet, SprayCan, type LucideIcon } from "lucide-react";
import { useEffect, useState } from "react";
import { fetchCatalog, type CatalogPage, type CatalogProduct } from "./catalog-api.ts";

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

type Result = { data: CatalogPage } | { error: true };

export function CatalogResults({ query, changePage }: { query: string; changePage: (page: number) => void }) {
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

