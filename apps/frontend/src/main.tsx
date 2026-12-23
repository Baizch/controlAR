import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { ConfigProvider } from "antd";
import App from "./App";
import "./styles.css";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <ConfigProvider theme={{ token: { fontFamily: "Inter, sans-serif" } }}>
      <App />
    </ConfigProvider>
  </StrictMode>,
);
