import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App from "./App";
import "./index.css";

// Lien de secours envoyé par le serveur : /?aller=/s/ma-boutique
try {
  const to = new URLSearchParams(location.search).get("aller");
  if (to && /^\/(s|produits|boutiques)\/[\w-]+$/.test(to)) history.replaceState(null, "", to);
} catch { /* rien */ }

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>,
);
