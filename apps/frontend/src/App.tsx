import { CheckSquareOutlined } from "@ant-design/icons";
import { Link, Navigate, NavLink, Route, Routes, useLocation } from "react-router";
import { CatalogView } from "./features/catalog/CatalogView.tsx";
import { NewOrderView, OrderDetailView, OrdersView } from "./features/orders/OrdersViews.tsx";

export default function App() {
  const { search, hash } = useLocation();

  return (
    <div className="app-shell">
      <header className="app-header">
        <Link className="app-brand" to="/catalogo">
          <span className="brand-mark" aria-hidden="true"><CheckSquareOutlined /></span>
          Controlar
        </Link>
        <nav aria-label="Navegación principal">
          <NavLink end to="/catalogo" className={({ isActive }) => isActive ? "active-nav" : undefined}>Catálogo</NavLink>
          <NavLink to="/pedidos" className={({ isActive }) => isActive ? "active-nav" : undefined}>Pedidos</NavLink>
        </nav>
      </header>
      <main className="app-main">
        <Routes>
          <Route path="/" element={<Navigate replace to={{ pathname: "/catalogo", search, hash }} />} />
          <Route path="/catalogo" element={<CatalogView />} />
          <Route path="/pedidos" element={<OrdersView />} />
          <Route path="/pedidos/nuevo" element={<NewOrderView />} />
          <Route path="/pedidos/:id" element={<OrderDetailView />} />
          <Route path="*" element={<p>Página no encontrada.</p>} />
        </Routes>
      </main>
    </div>
  );
}
