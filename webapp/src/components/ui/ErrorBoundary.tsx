import { Component, type ReactNode } from "react";

export class ErrorBoundary extends Component<
  { children: ReactNode },
  { hasError: boolean }
> {
  state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (!this.state.hasError) return this.props.children;

    return (
      <main className="mx-auto flex min-h-screen max-w-xl flex-col justify-center gap-4 p-6 text-[var(--nm-text)]">
        <div role="alert">
          <h1 className="text-2xl font-semibold">Stránku se nepodařilo zobrazit</h1>
          <p className="mt-3">
            Zkuste to znovu. Pokud chyba trvá nebo se stránka nenačetla, obnovte ji.
            Obnovení nesmaže data uložená v tomto prohlížeči. Neuložené změny se mohou ztratit.
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            className="nm-btn rounded-full px-5 py-3 focus-visible:outline-2 focus-visible:outline-offset-4"
            onClick={() => this.setState({ hasError: false })}
          >
            Zkusit znovu
          </button>
          <button
            type="button"
            className="nm-btn rounded-full px-5 py-3 focus-visible:outline-2 focus-visible:outline-offset-4"
            onClick={() => window.location.reload()}
          >
            Obnovit stránku
          </button>
        </div>
      </main>
    );
  }
}
