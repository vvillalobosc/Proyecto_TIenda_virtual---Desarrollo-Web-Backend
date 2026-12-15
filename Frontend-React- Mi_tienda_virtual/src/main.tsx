import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { KLukShopApp } from "./KLukShopApp";

import "./index.css";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <KLukShopApp />
  </StrictMode>,
);
