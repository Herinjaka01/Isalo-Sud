import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import "./index.css";

createRoot(document.getElementById("root")!).render(<App />);

const loader = document.getElementById('global-loader');
if (loader) {
  loader.classList.add('loaded');
  setTimeout(() => loader.remove(), 600);
}
