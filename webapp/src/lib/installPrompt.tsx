import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import type { BeforeInstallPromptEvent } from "@/lib/install";
import { useI18n } from "@/lib/i18n";

interface InstallPromptState {
  deferredPrompt: BeforeInstallPromptEvent | null;
  installed: boolean;
  promptResult: string | null;
  runPrompt: () => Promise<void>;
}

const InstallPromptContext = createContext<InstallPromptState | null>(null);

let capturedPrompt: BeforeInstallPromptEvent | null = null;
let capturedInstalled = false;

if (typeof window !== "undefined") {
  window.addEventListener("beforeinstallprompt", (event) => {
    event.preventDefault();
    capturedPrompt = event as BeforeInstallPromptEvent;
  });
  window.addEventListener("appinstalled", () => {
    capturedPrompt = null;
    capturedInstalled = true;
  });
}

export function InstallPromptProvider({ children }: { children: React.ReactNode }) {
  const { t } = useI18n();
  const promptRef = useRef<BeforeInstallPromptEvent | null>(capturedPrompt);
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(capturedPrompt);
  const [installed, setInstalled] = useState(capturedInstalled);
  const [promptResult, setPromptResult] = useState<string | null>(null);

  useEffect(() => {
    const onBeforeInstallPrompt = (event: Event) => {
      event.preventDefault();
      const prompt = event as BeforeInstallPromptEvent;
      promptRef.current = prompt;
      capturedPrompt = prompt;
      setDeferredPrompt(prompt);
      setPromptResult(null);
    };
    const onAppInstalled = () => {
      promptRef.current = null;
      capturedPrompt = null;
      capturedInstalled = true;
      setDeferredPrompt(null);
      setInstalled(true);
      setPromptResult(null);
    };
    window.addEventListener("beforeinstallprompt", onBeforeInstallPrompt);
    window.addEventListener("appinstalled", onAppInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", onBeforeInstallPrompt);
      window.removeEventListener("appinstalled", onAppInstalled);
    };
  }, []);

  const runPrompt = useCallback(async () => {
    const prompt = promptRef.current;
    if (!prompt) return;

    // Consume before awaiting so rapid activation cannot reuse an expired event.
    promptRef.current = null;
    capturedPrompt = null;
    setDeferredPrompt(null);
    try {
      await prompt.prompt();
      const choice = await prompt.userChoice?.catch(() => null);
      setPromptResult(choice?.outcome === "accepted" ? t("Instalace byla potvrzena.") : t("Instalace zůstala na později."));
    } catch {
      setPromptResult(t("Instalaci se nepodařilo spustit. Zkus načíst stránku znovu."));
    }
  }, [t]);

  return (
    <InstallPromptContext.Provider value={{ deferredPrompt, installed, promptResult, runPrompt }}>
      {children}
    </InstallPromptContext.Provider>
  );
}

export function useInstallPrompt(): InstallPromptState {
  const state = useContext(InstallPromptContext);
  if (!state) throw new Error("useInstallPrompt must be used inside InstallPromptProvider");
  return state;
}
