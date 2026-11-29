import { createRoot } from "react-dom/client";
import App from "./App";
import "./index.css";
import { supportsLens } from "./components/LiquidGlass";

if (supportsLens()) document.documentElement.classList.add("lg-lens");

if (import.meta.env.PROD && "serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    void navigator.serviceWorker.register(`${import.meta.env.BASE_URL}sw.js`).catch(error => {
      console.warn("[PWA] App shell could not be installed for offline use:", error);
    });
  });
}

createRoot(document.getElementById("root")!).render(<App />);
