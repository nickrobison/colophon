import { StrictMode } from "react";
import { createRoot } from "react-dom/client";

import { App } from "./App";
// oxlint-disable-next-line import/no-unassigned-import
import "./styles";
const root = document.getElementById("root");
if (!root) throw new Error("#root not found");
createRoot(root).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
