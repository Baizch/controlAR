import { SearchOutlined } from "@ant-design/icons";
import { Button, Input, Select } from "antd";
import { productCategoryLabels } from "@controlar/shared";
import { useState } from "react";
import type { SubmitEvent } from "react";

const categoryOptions = [
  { value: "", label: "Todas" },
  ...Object.entries(productCategoryLabels).map(([value, label]) => ({ value, label })),
];

export type Filters = { q: string; category: string };

export function CatalogFilters({ applied, apply }: { applied: Filters; apply: (filters: Filters) => void }) {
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

