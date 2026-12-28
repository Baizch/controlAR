import { PlusOutlined } from "@ant-design/icons";
import { Empty, Spin, Table } from "antd";
import type { TableColumnsType } from "antd";
import { Link } from "react-router";
import { amountText, LoadError, orderName, readOrders, Status, useOrderResource, type OrderSummary } from "./internal/index.ts";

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

