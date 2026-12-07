import React from "react";
import { createRoot } from "react-dom/client";
import { App } from "./App.jsx";
import { PublishedContentProvider } from "./PublishedContent.jsx";
import { SupporterPreferences } from "./SupporterPreferences.jsx";
import { StaffPortal } from "./StaffPortal.jsx";
import { LanguageProvider } from "./Language.jsx";
import "./styles.css";
import "./site-motion.css";
import "./supporter.css";
import "./ngo-design.css";

const page = window.location.pathname.replace(/\/$/, "");

createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <LanguageProvider allowArabic={page!=='/staff'&&page!=='/supporter'}>
      {page === "/staff" ? <StaffPortal/> : page === "/supporter" ? <SupporterPreferences/> : <PublishedContentProvider><App/></PublishedContentProvider>}
    </LanguageProvider>
  </React.StrictMode>,
);
