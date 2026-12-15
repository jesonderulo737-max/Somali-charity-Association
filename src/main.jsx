import React from "react";
import { createRoot } from "react-dom/client";
import { Analytics } from "@vercel/analytics/react";
import { isPublicProductionPage, publicPageviewOnly } from "./visitor-analytics.js";
import { App } from "./App.jsx";
import { PublishedContentProvider } from "./PublishedContent.jsx";
import { SupporterPreferences } from "./SupporterPreferences.jsx";
import { StaffPortal } from "./StaffPortal.jsx";
import { LanguageProvider } from "./Language.jsx";
import "./styles.css";
import "./site-motion.css";
import "./supporter.css";
import "./ngo-design.css";
import "./giving-portal.css";

const page = window.location.pathname.replace(/\/$/, "");

createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <LanguageProvider>
      {page === "/staff" ? <StaffPortal/> : page === "/supporter" ? <SupporterPreferences/> : <PublishedContentProvider><App/></PublishedContentProvider>}
    </LanguageProvider>
    {isPublicProductionPage(window.location) && <Analytics mode="production" beforeSend={publicPageviewOnly}/>}
  </React.StrictMode>,
);
