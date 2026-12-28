import { ArrowLeftOutlined, CopyOutlined, EditOutlined, PlusOutlined } from "@ant-design/icons";
import { Alert, Button, Empty, Input, Spin, Table, Tag } from "antd";
import type { TableColumnsType } from "antd";
import { updateOrderSchema } from "@controlar/shared";
import { Package } from "lucide-react";
import { useCallback, useState } from "react";
import type { SubmitEvent } from "react";
import { Link, useNavigate, useParams } from "react-router";
import { OrderItemsForm } from "./OrderItemsForm.tsx";
import { createOrder, OrderRequestError, patchOrder, readOrder, readOrders } from "./orders-api.ts";
import type { FieldIssue, OrderDetail, OrderSummary } from "./orders-api.ts";
import { useOrderResource } from "./use-order-resource.ts";

const money = new Intl.NumberFormat("es-AR", { style: "currency", currency: "ARS" });
const amountText = (value: string | null) => value === null ? "Sin importe" : money.format(Number(value));
const orderName = (id: number) => `Pedido #${String(id).padStart(3, "0")}`;
const unitText = (count: number) => `${count} ${count === 1 ? "unidad" : "unidades"}`;

function maskDeliveryDate(value: string) {
  const digits = value.replace(/\D/g, "").slice(0, 8);
  return [digits.slice(0, 2), digits.slice(2, 4), digits.slice(4)].filter(Boolean).join("/");
}

function Status({ order }: { order: OrderSummary }) {
  const confirmed = order.fecha_entrega !== null && order.valor_final !== null;
  return <Tag className={`order-status ${confirmed ? "is-confirmed" : "is-pending"}`}>
    {confirmed ? "Confirmado" : "Por confirmar"}
  </Tag>;
}

function BackToOrders() {
  return <Link className="order-back" to="/pedidos"><ArrowLeftOutlined aria-hidden="true" /> Pedidos</Link>;
}

function LoadError({ retry, message }: { retry: () => void; message: string }) {
  return <Alert type="error" title={message} action={<Button onClick={retry}>Reintentar</Button>} />;
}

const orderColumns: TableColumnsType<OrderSummary> = [
  { title: "Pedido", render: (_, order) => <Link className="order-link" to={`/pedidos/${order.id}`}>{orderName(order.id)}</Link> },
  { title: "Entrega", render: (_, order) => order.fecha_entrega ?? "Sin fecha" },
  { title: "Importe final", render: (_, order) => amountText(order.valor_final) },
  { title: "Estado", render: (_, order) => <Status order={order} /> },
  { title: "Detalle", render: (_, order) => <Link className="order-link" to={`/pedidos/${order.id}`} aria-label={`Abrir ${orderName(order.id)}`}>Abrir</Link> },
];

export function OrdersView() {
  const { result, retry } = useOrderResource(readOrders);
  const orders = result && "data" in result ? [...result.data].reverse() : [];
  return (
    <>
      <div className="orders-heading">
        <div><h1>Pedidos</h1><p className="catalog-intro">Consultá tus pedidos, registrá cuándo llegan y cuánto hay que pagar.</p></div>
        <Link className="order-primary-link" to="/pedidos/nuevo"><PlusOutlined aria-hidden="true" /> Nuevo pedido</Link>
      </div>
      <section className="catalog-panel" aria-label="Pedidos guardados">
        <Table className="catalog-table" rowKey="id" columns={orderColumns} dataSource={orders} pagination={false}
          scroll={{ x: 600 }} locale={{ emptyText: !result
            ? <div className="catalog-state" role="status"><Spin size="small" /> Cargando pedidos…</div>
            : "error" in result
              ? <LoadError retry={retry} message="No se pudieron cargar los pedidos." />
              : <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="Todavía no hay pedidos." /> }}
        />
      </section>
    </>
  );
}

export function NewOrderView() {
  const navigate = useNavigate();
  return (
    <>
      <BackToOrders />
      <h1>Nuevo pedido</h1>
      <p className="catalog-intro">Seleccioná los productos y las cantidades para reponer.</p>
      <OrderItemsForm
        onSave={async (body) => {
          const order = await createOrder(body);
          void navigate(`/pedidos/${order.id}`);
        }}
        renderCancel={(saving) => saving
          ? <Button type="text" disabled>Cancelar</Button>
          : <Link className="order-cancel-link" to="/pedidos">Cancelar</Link>}
      />
    </>
  );
}

export function OrderDetailView() {
  const { id = "" } = useParams();
  return <OrderById key={id} id={id} />;
}

function OrderById({ id }: { id: string }) {
  const load = useCallback(() => readOrder(id), [id]);
  const { result, retry } = useOrderResource(load);
  return (
    <>
      <BackToOrders />
      {!result ? <div className="catalog-state" role="status"><Spin size="small" /> Cargando pedido…</div>
        : "error" in result
          ? result.error instanceof OrderRequestError && [400, 404].includes(result.error.status)
            ? <Alert type="warning" title="El pedido no existe." />
            : <LoadError retry={retry} message="No se pudo cargar el pedido." />
          : <OrderContent initial={result.data} />}
    </>
  );
}

function OrderContent({ initial }: { initial: OrderDetail }) {
  const [order, setOrder] = useState(initial);
  const [editing, setEditing] = useState<"items" | "delivery" | null>(null);
  const [deliveryDraft, setDeliveryDraft] = useState({ date: "", amount: "" });
  const [optimistic, setOptimistic] = useState<OrderSummary>();
  const [saving, setSaving] = useState(false);
  const [failed, setFailed] = useState(false);
  const [issues, setIssues] = useState<readonly FieldIssue[]>([]);
  const [copyFeedback, setCopyFeedback] = useState("");
  const visible = optimistic ?? order;

  async function saveDelivery(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (saving) return;
    setIssues([]);
    setFailed(false);
    const payload = { fecha_entrega: deliveryDraft.date.replaceAll("/", "-"), valor_final: deliveryDraft.amount.trim().replace(",", ".") };
    const parsed = updateOrderSchema.safeParse(payload);
    if (!parsed.success) {
      setIssues(parsed.error.issues);
      return;
    }
    setOptimistic({ ...order, ...payload });
    setSaving(true);
    try {
      setOrder(await patchOrder(order.id, parsed.data));
      setEditing(null);
    } catch (error) {
      if (error instanceof OrderRequestError) setIssues(error.issues);
      setFailed(true);
    } finally {
      setOptimistic(undefined);
      setSaving(false);
    }
  }

  async function copyOrder() {
    const text = [orderName(order.id), ...order.items.map(({ nombre, presentacion, cantidad }) =>
      `- ${nombre} (${presentacion}): ${unitText(cantidad)}`,
    )].join("\n");
    try {
      await navigator.clipboard.writeText(text);
      setCopyFeedback("Pedido copiado para WhatsApp.");
    } catch {
      setCopyFeedback("No se pudo copiar el pedido. Volvé a intentarlo.");
    }
  }

  const dateError = issues.find(({ path }) => path[0] === "fecha_entrega");
  const amountError = issues.find(({ path }) => path[0] === "valor_final");

  return (
    <>
      <div className="orders-heading order-detail-heading">
        <h1>{orderName(order.id)}</h1>
        <Button type="primary" icon={<CopyOutlined />} onClick={() => void copyOrder()}>Copiar para WhatsApp</Button>
      </div>
      {copyFeedback && <p className="order-copy-feedback" role="status">{copyFeedback}</p>}
      {editing === "items" ? (
        <OrderItemsForm initial={order.items}
          onSave={async (body) => {
            setOrder(await patchOrder(order.id, body));
            setCopyFeedback("");
            setEditing(null);
          }}
          renderCancel={(busy) => <Button type="text" disabled={busy} onClick={() => setEditing(null)}>Cancelar</Button>}
        />
      ) : (
        <div className="order-grid">
          <section className="order-panel">
            <div className="order-panel-heading">
              <h2>Productos del pedido</h2>
              <span>{unitText(order.items.reduce((total, item) => total + item.cantidad, 0))}</span>
            </div>
            {order.items.length === 0 ? <p>Este pedido no tiene productos.</p> : (
              <ul className="order-products">
                {order.items.map(({ producto_id, nombre, presentacion, cantidad }) => (
                  <li key={producto_id}>
                    <span className="catalog-product">
                      <span className="product-mark" aria-hidden="true"><Package size={16} /></span>
                      <span><strong>{nombre}</strong><small>{presentacion}</small></span>
                    </span>
                    <strong>{unitText(cantidad)}</strong>
                  </li>
                ))}
              </ul>
            )}
            <Button icon={<EditOutlined />} disabled={editing !== null} onClick={() => setEditing("items")}>Editar productos</Button>
          </section>
          <section className="order-panel">
            <div className="order-panel-heading"><h2>Entrega y pago</h2><Status order={visible} /></div>
            <dl className="order-facts" aria-live="polite">
              <div><dt>Fecha de entrega</dt><dd>{visible.fecha_entrega ?? "Sin fecha"}</dd></div>
              <div><dt>Importe final</dt><dd>{amountText(visible.valor_final)}</dd></div>
            </dl>
            {editing === "delivery" ? (
              <form className="delivery-form" onSubmit={(event) => void saveDelivery(event)}>
                <div className="order-field">
                  <label htmlFor="delivery-date">Fecha de entrega</label>
                  <Input id="delivery-date" placeholder="DD/MM/AAAA" inputMode="numeric" value={deliveryDraft.date}
                    disabled={saving} status={dateError ? "error" : undefined}
                    aria-invalid={Boolean(dateError)}
                    aria-describedby={dateError ? "delivery-date-error" : undefined}
                    onChange={(event) => {
                      setDeliveryDraft({ ...deliveryDraft, date: maskDeliveryDate(event.target.value) });
                      setIssues((current) => current.filter(({ path }) => path[0] !== "fecha_entrega"));
                    }} />
                  {dateError && <span id="delivery-date-error" className="order-field-error" role="alert">{dateError.message}</span>}
                </div>
                <div className="order-field">
                  <label htmlFor="delivery-amount">Importe final (ARS)</label>
                  <Input id="delivery-amount" prefix="$" inputMode="decimal" value={deliveryDraft.amount}
                    disabled={saving} status={amountError ? "error" : undefined}
                    aria-invalid={Boolean(amountError)}
                    aria-describedby={amountError ? "delivery-amount-error" : undefined}
                    onChange={(event) => {
                      setDeliveryDraft({ ...deliveryDraft, amount: event.target.value });
                      setIssues((current) => current.filter(({ path }) => path[0] !== "valor_final"));
                    }} />
                  {amountError && <span id="delivery-amount-error" className="order-field-error" role="alert">{amountError.message}</span>}
                </div>
                {failed && <Alert type="error" title="No se guardaron los cambios. Se restauraron los valores anteriores." />}
                <div className="order-actions">
                  <Button type="primary" htmlType="submit" loading={saving}>{failed ? "Reintentar" : "Guardar cambios"}</Button>
                  <Button disabled={saving} onClick={() => setEditing(null)}>Cancelar</Button>
                </div>
              </form>
            ) : <Button icon={<EditOutlined />} onClick={() => {
              setDeliveryDraft({ date: maskDeliveryDate(order.fecha_entrega ?? ""), amount: order.valor_final ?? "" });
              setIssues([]);
              setFailed(false);
              setEditing("delivery");
            }}>Editar entrega e importe</Button>}
          </section>
        </div>
      )}
    </>
  );
}
