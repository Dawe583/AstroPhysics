import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { useI18n } from "@/lib/i18n/store";
import "@/styles/archive.css";

const PdfDesk = lazy(() => import("./PdfDesk"));
const eventName = "astro:read-report";
export function openReport(file: File) {
  window.dispatchEvent(new CustomEvent(eventName, { detail: file }));
}
export function ReportPicker() {
  const en = useI18n((s) => s.language === "en");
  const input = useRef<HTMLInputElement>(null);
  return (
    <>
      <input
        hidden
        ref={input}
        type="file"
        accept=".pdf,application/pdf"
        onChange={(event) => {
          const file = event.target.files?.[0];
          if (file) openReport(file);
          event.target.value = "";
        }}
      />
      <button type="button" onClick={() => input.current?.click()}>
        {en ? "Open PDF" : "Otevřít PDF"}
      </button>
    </>
  );
}

export function ReportReader() {
  const en = useI18n((s) => s.language === "en");
  const modal = useRef<HTMLDialogElement>(null);
  const [source, show] = useState<File | string>();
  const [remote, setRemote] = useState<File>();
  const [failed, fail] = useState(false);
  useEffect(() => {
    function local(event: Event) {
      const file = (event as CustomEvent).detail;
      if (file instanceof File) show(file);
    }
    function link(event: MouseEvent) {
      const a =
        event.target instanceof Element && event.target.closest("a[href]");
      if (
        !(a instanceof HTMLAnchorElement) ||
        event.defaultPrevented ||
        !/^https?:$/.test(a.protocol)
      )
        return;
      if (
        !/\.pdf$/i.test(a.pathname) &&
        !(a.hostname === "arxiv.org" && a.pathname.startsWith("/pdf/")) &&
        a.type !== "application/pdf"
      )
        return;
      event.preventDefault();
      show(a.href);
    }
    window.addEventListener(eventName, local);
    document.addEventListener("click", link, true);
    return () => {
      window.removeEventListener(eventName, local);
      document.removeEventListener("click", link, true);
    };
  }, []);
  useEffect(() => {
    if (!source) return;
    const dialog = modal.current!;
    dialog.showModal();
    const controller = new AbortController();
    if (typeof source === "string") {
      fetch(source, {
        signal: controller.signal,
        referrerPolicy: "no-referrer",
      })
        .then(async (response) => {
          if (!response.ok) throw Error();
          const blob = await response.blob();
          if (!(await blob.slice(0, 1024).text()).includes("%PDF-"))
            throw Error();
          if (!controller.signal.aborted)
            setRemote(
              new File(
                [blob],
                new URL(source).pathname.split("/").pop() || "Report.pdf",
              ),
            );
        })
        .catch(() => {
          if (!controller.signal.aborted) fail(true);
        });
    }
    return () => controller.abort();
  }, [source]);
  if (!source) return null;
  const file = typeof source === "string" ? remote : source;
  return (
    <dialog
      className="report-dialog"
      ref={modal}
      aria-labelledby="report-title"
      onClose={() => {
        window.dispatchEvent(new Event("astro:reader-closed"));
        show(undefined);
        setRemote(undefined);
        fail(false);
      }}
    >
      <div className="papers">
        <header>
          <h2 id="report-title">{file?.name ?? "PDF"}</h2>
          <button onClick={() => modal.current?.close()}>
            {en ? "Close" : "Zavřít"} ×
          </button>
        </header>
        {failed && !file ? (
          <>
            <p role="alert">
              {en
                ? "The source is unavailable or blocks embedded reading. Open a local copy."
                : "Zdroj není dostupný nebo nepovoluje vložené čtení. Otevři místní kopii."}
            </p>
            <ReportPicker />
          </>
        ) : file ? (
          <Suspense fallback="…">
            <PdfDesk key={file.name} file={file} en={en} />
          </Suspense>
        ) : (
          <p role="status">…</p>
        )}
      </div>
    </dialog>
  );
}
