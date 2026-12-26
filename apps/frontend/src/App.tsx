import { CheckSquareOutlined } from "@ant-design/icons";
import { Link } from "react-router";
import { CatalogView } from "./features/catalog/CatalogView.tsx";

export default function App() {
  return (
    <div className="app-shell">
      <header className="app-header">
        <Link className="app-brand" to="/">
          <span className="brand-mark" aria-hidden="true"><CheckSquareOutlined /></span>
          Controlar
        </Link>
        <nav aria-label="Navegación principal">
          <Link className="active-nav" to="/" aria-current="page">Catálogo</Link>
        </nav>
      </header>
      <main className="app-main">
        <CatalogView />
      </main>
    </div>
  );
}
