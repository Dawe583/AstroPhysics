import { restorePalette } from "./components/ObservatoryPalette";
import React from "react";
import { createRoot } from "react-dom/client";
import { MotionConfig } from "framer-motion";
import App from "./App";
import { registerServiceWorker } from "./lib/pwaUpdate";
import "@fontsource-variable/source-serif-4/index.css";
import "@fontsource-variable/ibm-plex-sans/index.css";
import "@fontsource/jetbrains-mono/latin-400.css";
import "@fontsource/jetbrains-mono/latin-ext-400.css";
import "@fontsource/jetbrains-mono/latin-600.css";
import "@fontsource/jetbrains-mono/latin-ext-600.css";
import "@fontsource/jetbrains-mono/latin-700.css";
import "@fontsource/jetbrains-mono/latin-ext-700.css";
import "./index.css";
import "./styles/observatory.css";
import "./styles/atlas.css";
import "./styles/science-labs.css";
import "./styles/cosmos.css";
import "./styles/space.css";
import "./styles/edition.css";
import "./styles/glass.css";
import "@fontsource-variable/manrope/index.css";
import "./styles/mission.css";
import "./styles/aurora.css";
import "./styles/mobileMenu.css";
import "./styles/palettes.css";
import "./styles/optics.css";
import "./styles/instrumentSurfaces.css";
import "./styles/dock.css";

restorePalette();

if (import.meta.env.PROD) registerServiceWorker();

createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <MotionConfig reducedMotion="user">
      <App />
    </MotionConfig>
  </React.StrictMode>
);
