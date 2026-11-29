import { createRoot } from "react-dom/client";
import App from "./App";
import "./index.css";

if (import.meta.env.PROD && "serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    void navigator.serviceWorker.register("/sw.js").catch(error => {
      console.warn("[PWA] App shell could not be installed for offline use:", error);
    });
  });
}

createRoot(document.getElementById("root")!).render(<App />);
