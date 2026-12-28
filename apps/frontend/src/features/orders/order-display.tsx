import { ArrowLeftOutlined } from "@ant-design/icons";
import { Alert, Button, Tag } from "antd";
import { Link } from "react-router";
import type { OrderSummary } from "./orders-api.ts";

const money = new Intl.NumberFormat("es-AR", { style: "currency", currency: "ARS" });
export const amountText = (value: string | null) => value === null ? "Sin importe" : money.format(Number(value));
export const orderName = (id: number) => `Pedido #${String(id).padStart(3, "0")}`;
export const unitText = (count: number) => `${count} ${count === 1 ? "unidad" : "unidades"}`;

export function maskDeliveryDate(value: string) {
  const digits = value.replace(/\D/g, "").slice(0, 8);
  return [digits.slice(0, 2), digits.slice(2, 4), digits.slice(4)].filter(Boolean).join("/");
}

export function Status({ order }: { order: OrderSummary }) {
  const confirmed = order.fecha_entrega !== null && order.valor_final !== null;
  return <Tag className={`order-status ${confirmed ? "is-confirmed" : "is-pending"}`}>
    {confirmed ? "Confirmado" : "Por confirmar"}
  </Tag>;
}

export function BackToOrders() {
  return <Link className="order-back" to="/pedidos"><ArrowLeftOutlined aria-hidden="true" /> Pedidos</Link>;
}

export function LoadError({ retry, message }: { retry: () => void; message: string }) {
  return <Alert type="error" title={message} action={<Button onClick={retry}>Reintentar</Button>} />;
}

