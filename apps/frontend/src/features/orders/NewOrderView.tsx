import { Button } from "antd";
import { Link, useNavigate } from "react-router";
import { BackToOrders, createOrder, OrderItemsForm } from "./internal/index.ts";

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

