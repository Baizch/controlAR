import { PlusOutlined } from "@ant-design/icons";
import { Alert, Button, InputNumber, Select, Spin } from "antd";
import { createOrderSchema, updateOrderSchema, type CreateOrderInput } from "@controlar/shared";
import { useId, useRef, useState } from "react";
import type { ReactNode, SubmitEvent } from "react";
import { OrderRequestError, readProductOptions, type FieldIssue } from "./orders-api.ts";
import { useOrderResource } from "./use-order-resource.ts";

type DraftRow = { key: number; producto_id?: number; cantidad: number | null };
type Props = {
  initial?: CreateOrderInput["items"];
  onSave: (body: CreateOrderInput) => Promise<void>;
  renderCancel: (saving: boolean) => ReactNode;
};

function searchText(value: string) {
  return value.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().trim();
}

export function OrderItemsForm({ initial, onSave, renderCancel }: Props) {
  const baseId = useId();
  const [rows, setRows] = useState<DraftRow[]>(() => initial
    ? initial.map((item, key) => ({ ...item, key }))
    : [{ key: 0, cantidad: 1 }]);
  const nextKey = useRef(rows.length);
  const [issues, setIssues] = useState<readonly FieldIssue[]>([]);
  const [failed, setFailed] = useState(false);
  const [saving, setSaving] = useState(false);
  const { result, retry } = useOrderResource(readProductOptions);
  const options = result && "data" in result ? result.data : [];
  const selected = rows.filter((row) => row.producto_id !== undefined);
  const productCount = new Set(selected.map((row) => row.producto_id)).size;
  const units = selected.reduce((total, row) => total + (row.cantidad ?? 0), 0);

  function validateRows(current: DraftRow[]) {
    const items = current.some(({ producto_id }) => producto_id !== undefined)
      ? current.map(({ producto_id, cantidad }) => ({ producto_id, cantidad }))
      : [];
    return initial ? updateOrderSchema.safeParse({ items }) : createOrderSchema.safeParse({ items });
  }

  async function submit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (saving) return;
    setIssues([]);
    setFailed(false);
    const parsed = validateRows(rows);
    if (!parsed.success) {
      setIssues(parsed.error.issues);
      return;
    }
    if (!parsed.data.items) return;
    setSaving(true);
    try {
      await onSave({ items: parsed.data.items });
    } catch (error) {
      if (error instanceof OrderRequestError && error.issues.length) setIssues(error.issues);
      else setFailed(true);
    } finally {
      setSaving(false);
    }
  }

  function changeRows(nextRows: DraftRow[]) {
    setRows(nextRows);
    if (issues.length) {
      const parsed = validateRows(nextRows);
      setIssues(parsed.success ? [] : parsed.error.issues);
    }
  }

  function updateRow(key: number, patch: Partial<DraftRow>) {
    changeRows(rows.map((row) => row.key === key ? { ...row, ...patch } : row));
  }

  return (
    <form className="order-grid" onSubmit={(event) => void submit(event)}>
      <section className="order-panel">
        <h2>Productos del pedido</h2>
        {!result && <p role="status"><Spin size="small" /> Cargando productos…</p>}
        {result && "error" in result && (
          <Alert type="error" title="No se pudieron cargar los productos."
            action={<Button onClick={retry}>Reintentar</Button>} />
        )}
        {result && "data" in result && !options.length && <p>No hay productos disponibles.</p>}
        {rows.map((row, index) => {
          const productId = `${baseId}-product-${row.key}`;
          const quantityId = `${baseId}-quantity-${row.key}`;
          const productIssue = issues.find(({ path }) => path[0] === "items" && path[1] === index && path[2] === "producto_id");
          const quantityIssue = issues.find(({ path }) => path[0] === "items" && path[1] === index && path[2] === "cantidad");
          return (
            <div className="order-item-fields" key={row.key}>
              <div className="order-field">
                <label htmlFor={productId}>Producto<span className="sr-only"> {index + 1}</span></label>
                <Select
                  id={productId}
                  value={row.producto_id}
                  placeholder="Elegí un producto"
                  options={options}
                  disabled={saving || options.length === 0}
                  showSearch={{ filterOption: (value, option) => searchText(option?.label ?? "").includes(searchText(value)) }}
                  status={productIssue ? "error" : undefined}
                  aria-describedby={productIssue ? `${productId}-error` : undefined}
                  onChange={(producto_id) => updateRow(row.key, { producto_id })}
                />
                {productIssue && <span id={`${productId}-error`} className="order-field-error" role="alert">{productIssue.message}</span>}
              </div>
              <div className="order-field">
                <label htmlFor={quantityId}>Cantidad<span className="sr-only"> {index + 1}</span></label>
                <InputNumber
                  id={quantityId}
                  value={row.cantidad}
                  disabled={saving}
                  status={quantityIssue ? "error" : undefined}
                  aria-describedby={quantityIssue ? `${quantityId}-error` : undefined}
                  onChange={(cantidad) => updateRow(row.key, { cantidad })}
                />
                {quantityIssue && <span id={`${quantityId}-error`} className="order-field-error" role="alert">{quantityIssue.message}</span>}
              </div>
              <Button disabled={saving} aria-label={`Quitar producto ${index + 1}`} onClick={() => {
                changeRows(rows.filter(({ key }) => key !== row.key));
              }}>Quitar</Button>
            </div>
          );
        })}
        <Button icon={<PlusOutlined />} disabled={saving} onClick={() => {
          const key = nextKey.current++;
          setRows((current) => [...current, { key, cantidad: 1 }]);
        }}>Agregar otro producto</Button>
        {issues.filter(({ path }) => path.length < 3).map(({ message }, index) =>
          <p key={index} className="order-field-error" role="alert">{message}</p>,
        )}
      </section>
      <section className="order-panel order-summary">
        <h2>Resumen</h2>
        <dl className="order-facts">
          <div><dt>Productos</dt><dd>{productCount}</dd></div>
          <div><dt>Unidades</dt><dd>{units}</dd></div>
        </dl>
        {failed && <Alert type="error" title="No se pudo guardar el pedido. Volvé a intentarlo." />}
        <Button type="primary" htmlType="submit" loading={saving} block
          disabled={!result || "error" in result || !options.length}>
          {initial ? "Guardar productos" : "Guardar pedido"}
        </Button>
        {renderCancel(saving)}
      </section>
    </form>
  );
}
