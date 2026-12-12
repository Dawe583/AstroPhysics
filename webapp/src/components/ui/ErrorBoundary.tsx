import { Component, Fragment, type ReactNode } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { fade200 } from "@/lib/motion";
import { useI18n } from "@/lib/i18n/store";

// A failed route stylesheet rejects the same cached lazy import as a JS chunk.
const CSS_PRELOAD_ERROR = /^Unable to preload CSS for \S+\.css(?:[?#]\S*)?$/i;
const CHUNK_LOAD_ERROR =
  /Failed to fetch dynamically imported module|ChunkLoadError|error loading dynamically imported module|Importing a module script failed/i;

function ErrorFallback({ children }: { children: ReactNode }) {
  const reduceMotion = useReducedMotion();
  return (
    <motion.main
      initial={reduceMotion ? false : { opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={fade200}
      className="mx-auto flex min-h-screen max-w-xl flex-col justify-center gap-4 p-6 text-[var(--nm-text)]"
    >
      {children}
    </motion.main>
  );
}

export class ErrorBoundary extends Component<
  { children: ReactNode },
  { hasError: boolean; errorMessage: string | null; chunkError: boolean; retryKey: number }
> {
  state = { hasError: false, errorMessage: null as string | null, chunkError: false, retryKey: 0 };

  static getDerivedStateFromError(error: unknown) {
    const parts: string[] = [];
    const seen = new Set<unknown>();
    let current: unknown = error;
    for (let depth = 0; depth < 5 && current != null && !seen.has(current); depth++) {
      seen.add(current);
      if (typeof current === "string") {
        parts.push(current);
        break;
      }
      if (typeof current !== "object") break;
      const e = current as { name?: unknown; message?: unknown; cause?: unknown };
      if (typeof e.name === "string") parts.push(e.name);
      if (typeof e.message === "string") parts.push(e.message);
      current = e.cause;
    }
    const errorMessage =
      typeof error === "object" && error !== null && typeof (error as { message?: unknown }).message === "string"
        ? (error as { message: string }).message
        : null;
    const chunkError = CHUNK_LOAD_ERROR.test(parts.join(" ")) || parts.some(part => CSS_PRELOAD_ERROR.test(part));
    return { hasError: true, errorMessage, chunkError };
  }

  private handleRetry = () => {
    if (this.state.chunkError) {
      window.location.reload();
      return;
    }
    this.setState((state) => ({
      hasError: false,
      errorMessage: null,
      chunkError: false,
      retryKey: state.retryKey + 1,
    }));
  };

  render() {
    if (!this.state.hasError) {
      return <Fragment key={this.state.retryKey}>{this.props.children}</Fragment>;
    }

    const t = useI18n.getState().t;
    return (
      <ErrorFallback>
        <div role="alert">
          <h1 className="text-2xl font-semibold">{t("Stránku se nepodařilo zobrazit")}</h1>
          <p className="mt-3">
            {t("Zkuste to znovu. Pokud chyba trvá nebo se stránka nenačetla, obnovte ji. Obnovení nesmaže data uložená v tomto prohlížeči. Neuložené změny se mohou ztratit.")}
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            className="nm-btn rounded-full px-5 py-3 focus-visible:outline-2 focus-visible:outline-offset-4"
            onClick={this.handleRetry}
          >
            {t("Zkusit znovu")}
          </button>
          <button
            type="button"
            className="nm-btn rounded-full px-5 py-3 focus-visible:outline-2 focus-visible:outline-offset-4"
            onClick={() => window.location.reload()}
          >
            {t("Obnovit stránku")}
          </button>
        </div>
      </ErrorFallback>
    );
  }
}
