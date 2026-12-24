import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App.tsx";
import "./styles/reset.css";
import "./styles/ink.css";
import "./styles/dialog.css";
import "./styles/guide.css";
import "./styles/splash.css";
import "./styles/upload.css";

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
