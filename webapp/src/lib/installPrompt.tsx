import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import type { BeforeInstallPromptEvent } from "@/lib/install";

interface InstallPromptState {
  deferredPrompt: BeforeInstallPromptEvent | null;
  installed: boolean;
  promptResult: string | null;
  runPrompt: () => Promise<void>;
}

const InstallPromptContext = createContext<InstallPromptState | null>(null);

export function InstallPromptProvider({ children }: { children: React.ReactNode }) {
  const promptRef = useRef<BeforeInstallPromptEvent | null>(null);
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [installed, setInstalled] = useState(false);
  const [promptResult, setPromptResult] = useState<string | null>(null);

  useEffect(() => {
    const onBeforeInstallPrompt = (event: Event) => {
      event.preventDefault();
      const prompt = event as BeforeInstallPromptEvent;
      promptRef.current = prompt;
      setDeferredPrompt(prompt);
      setPromptResult(null);
    };
    const onAppInstalled = () => {
      promptRef.current = null;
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
    setDeferredPrompt(null);
    try {
      await prompt.prompt();
      const choice = await prompt.userChoice?.catch(() => null);
      setPromptResult(choice?.outcome === "accepted" ? "Instalace byla potvrzena." : "Instalace zůstala na později.");
    } catch {
      setPromptResult("Instalaci se nepodařilo spustit. Zkus načíst stránku znovu.");
    }
  }, []);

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
