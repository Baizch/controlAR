import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { ConfigProvider, theme } from "antd";
import { BrowserRouter } from "react-router";
import "@fontsource-variable/inter";
import App from "./App.tsx";
import "./styles.css";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <ConfigProvider theme={{
      algorithm: theme.darkAlgorithm,
      token: {
        fontFamily: '"Inter Variable", Inter, sans-serif',
        colorPrimary: "#7bc4a6",
        colorText: "#edf7f2",
        colorTextSecondary: "#b4cfc1",
        colorTextPlaceholder: "#9aafa5",
        colorBgBase: "#12201b",
        colorBgContainer: "#172820",
        colorBgElevated: "#1d3228",
        colorBorder: "#40594d",
        colorBorderSecondary: "#334a3f",
        controlHeight: 36,
        borderRadius: 8,
      },
      components: {
        Table: { headerBg: "#1d3027", headerColor: "#b4cfc1", rowHoverBg: "#20382d" },
        Select: { optionSelectedBg: "#284338", optionActiveBg: "#223b30" },
      },
    }}>
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </ConfigProvider>
  </StrictMode>,
);
