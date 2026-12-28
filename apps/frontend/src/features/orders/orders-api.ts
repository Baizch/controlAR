import type { CreateOrderInput, UpdateOrderInput } from "@controlar/shared";
import { fetchCatalog } from "../catalog/catalog-api.ts";

export type OrderSummary = {
  id: number;
  fecha_entrega: string | null;
  valor_final: string | null;
};

export type OrderDetail = OrderSummary & {
  items: (CreateOrderInput["items"][number] & { nombre: string; presentacion: string })[];
};

export type FieldIssue = { path: readonly PropertyKey[]; message: string };

export class OrderRequestError extends Error {
  constructor(readonly status: number, readonly issues: FieldIssue[] = []) {
    super("No se pudo completar la solicitud.");
  }
}

async function request<T>(path = "", method = "GET", body?: CreateOrderInput | UpdateOrderInput): Promise<T> {
  const response = await fetch(`/api/orders${path}`, {
    method,
    ...(body && { headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }),
  });
  if (!response.ok) {
    const error = response.status === 400 ? await response.json().catch(() => null) : null;
    throw new OrderRequestError(response.status, Array.isArray(error?.issues) ? error.issues : []);
  }
  return response.json();
}

export const readOrders = () => request<OrderSummary[]>();
export const readOrder = (id: string) => request<OrderDetail>(`/${encodeURIComponent(id)}`);
export const createOrder = (body: CreateOrderInput) => request<OrderSummary>("", "POST", body);
export const patchOrder = (id: number, body: UpdateOrderInput) => request<OrderDetail>(`/${id}`, "PATCH", body);

export async function readProductOptions() {
  const first = await fetchCatalog("");
  const remaining = Math.max(0, Math.ceil(first.total / first.pageSize) - 1);
  const pages = await Promise.all(
    Array.from({ length: remaining }, (_, index) => fetchCatalog(`page=${index + 2}`)),
  );
  return [first, ...pages].flatMap(({ items }) => items.map((item) => ({
    value: item.id,
    label: `${item.nombre} · ${item.presentacion}`,
  })));
}
