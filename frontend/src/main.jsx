import { jsx as _jsx } from "react/jsx-runtime";
import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import "./i18n";
import "./styles.css";
import { ThemeProvider } from "./theme/ThemeContext";
import { seedDemoData } from "./services/demoData.service";
seedDemoData();
const rootElement = document.getElementById("root");
if (!rootElement) {
    throw new Error("Missing #root application element.");
}
ReactDOM.createRoot(rootElement).render(_jsx(React.StrictMode, { children: _jsx(ThemeProvider, { children: _jsx(App, {}) }) }));
