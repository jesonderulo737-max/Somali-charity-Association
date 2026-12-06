import React from "react";
import { createRoot } from "react-dom/client";
import { App } from "./App.jsx";
import { StaffPortal } from "./StaffPortal.jsx";
import { LanguageProvider } from "./Language.jsx";
import "./styles.css";
import "./site-motion.css";
import "./supporter.css";

createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <LanguageProvider>
      {window.location.pathname.replace(/\/$/,"")==="/staff"?<StaffPortal/>:<App/>}
    </LanguageProvider>
  </React.StrictMode>,
);
