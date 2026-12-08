import React from "react";
import { createRoot } from "react-dom/client";
import { MotionConfig } from "framer-motion";
import App from "./App";
import { registerServiceWorker } from "./lib/pwaUpdate";
import "@fontsource/chakra-petch/latin-500.css";
import "@fontsource/chakra-petch/latin-ext-500.css";
import "@fontsource/chakra-petch/latin-600.css";
import "@fontsource/chakra-petch/latin-ext-600.css";
import "@fontsource/chakra-petch/latin-700.css";
import "@fontsource/chakra-petch/latin-ext-700.css";
import "@fontsource/sora/latin-400.css";
import "@fontsource/sora/latin-ext-400.css";
import "@fontsource/sora/latin-500.css";
import "@fontsource/sora/latin-ext-500.css";
import "@fontsource/sora/latin-600.css";
import "@fontsource/sora/latin-ext-600.css";
import "@fontsource/sora/latin-700.css";
import "@fontsource/sora/latin-ext-700.css";
import "@fontsource/jetbrains-mono/latin-400.css";
import "@fontsource/jetbrains-mono/latin-ext-400.css";
import "@fontsource/jetbrains-mono/latin-600.css";
import "@fontsource/jetbrains-mono/latin-ext-600.css";
import "@fontsource/jetbrains-mono/latin-700.css";
import "@fontsource/jetbrains-mono/latin-ext-700.css";
import "./index.css";
import "./styles/observatory.css";

if (import.meta.env.PROD) registerServiceWorker();

createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <MotionConfig reducedMotion="user">
      <App />
    </MotionConfig>
  </React.StrictMode>
);
