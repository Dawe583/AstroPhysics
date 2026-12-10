import { Component, type ReactNode } from "react";
import { useI18n } from "@/lib/i18n/store";

const CHUNK_LOAD_ERROR =
  /Failed to fetch dynamically imported module|ChunkLoadError|error loading dynamically imported module|Importing a module script failed/i;

export class ErrorBoundary extends Component<
  { children: ReactNode },
  { hasError: boolean; errorMessage: string | null; chunkError: boolean }
> {
  state = { hasError: false, errorMessage: null as string | null, chunkError: false };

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
    return { hasError: true, errorMessage, chunkError: CHUNK_LOAD_ERROR.test(parts.join(" ")) };
  }

  private handleRetry = () => {
    if (this.state.chunkError) {
      window.location.reload();
      return;
    }
    this.setState({ hasError: false, errorMessage: null, chunkError: false });
  };

  render() {
    if (!this.state.hasError) return this.props.children;

    const t = useI18n.getState().t;
    return (
      <main className="mx-auto flex min-h-screen max-w-xl flex-col justify-center gap-4 p-6 text-[var(--nm-text)]">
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
      </main>
    );
  }
}
