import React from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App from "./App.jsx";
import { DemoProvider } from "./context/DemoContext.jsx";
import { UIProvider } from "./context/UIContext.jsx";
import "./styles/base.css";
import "./styles/components.css";
import "./styles/pages.css";
import "./styles/v3.css";

createRoot(document.getElementById("root")).render(
  <BrowserRouter>
    <DemoProvider>
      <UIProvider>
        <App />
      </UIProvider>
    </DemoProvider>
  </BrowserRouter>
);
