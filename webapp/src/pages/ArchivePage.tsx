import { lazy, Suspense, useEffect, useMemo, useRef, useState } from "react";
import { Download, FileText, Plus, Search, Trash2 } from "lucide-react";
import { useI18n } from "@/lib/i18n/store";
import "@/styles/archive.css";

const ArchiveScene = lazy(() => import("@/components/ArchiveScene"));
const fileKey = (file: File) => JSON.stringify([file.name, file.size, file.lastModified]);
const isPdf = (file: File) => /\.pdf$/i.test(file.name);
const previewLimit = 512 * 1024;

function updateArchive(add: File[] = [], remove?: File): Promise<File[]> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open("astro-local-archive", 1);
    request.onupgradeneeded = () => request.result.createObjectStore("files");
    request.onerror = () => reject(request.error);
    request.onsuccess = () => {
      const db = request.result;
      try {
        const tx = db.transaction("files", add.length || remove ? "readwrite" : "readonly");
        const store = tx.objectStore("files");
        for (const file of add) store.put(file, fileKey(file));
        if (remove) store.delete(fileKey(remove));
        const all = store.getAll();
        tx.oncomplete = () => resolve(all.result);
        tx.onabort = () => reject(tx.error);
      } catch (error) {
        reject(error);
      } finally {
        db.close();
      }
    };
  });
}

function Preview({ file, en, remove, busy }: {
  file: File;
  en: boolean;
  remove: () => void;
  busy: boolean;
}) {
  const [url, setUrl] = useState("");
  const [text, setText] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    const pdf = isPdf(file);
    const href = URL.createObjectURL(new Blob([file], { type: pdf ? "application/pdf" : "text/plain" }));
    let active = true;
    file.slice(0, pdf ? 1024 : previewLimit).text().then(content => {
      if (!active) return;
      if (pdf && !content.includes("%PDF-")) setFailed(true);
      if (!pdf) setText(content);
    }, () => {
      if (active) setFailed(true);
    }).finally(() => {
      if (active) setUrl(href);
    });
    return () => {
      active = false;
      URL.revokeObjectURL(href);
    };
  }, [file]);
  return <section className="papers-preview">
    <header>
      <h2>{file.name}</h2>
      {url && <a href={url} download={file.name}><Download size={16}/>{en ? "Download" : "Stáhnout"}</a>}
      <button disabled={busy} onClick={remove}><Trash2 size={16}/>{en ? "Delete" : "Smazat"}</button>
    </header>
    {failed ? <p role="alert">{en ? "Preview unavailable" : "Náhled není dostupný"}</p> :
      isPdf(file) ? url && <iframe src={url} title={file.name}/> : <>
      <pre>{text === "" ? (en ? "Empty file" : "Prázdný soubor") : text}</pre>
      {file.size > previewLimit && <p>{en ? "Preview limited to 512 KiB." : "Náhled zobrazuje prvních 512 KiB."}</p>}
    </>}
  </section>;
}

export default function ArchivePage() {
  const en = useI18n(s => s.language === "en");
  const input = useRef<HTMLInputElement>(null);
  const [files, setFiles] = useState<File[]>([]);
  const [query, search] = useState("");
  const [selected, select] = useState("");
  const [busy, setBusy] = useState(true);
  const [error, setError] = useState<"storage" | "format" | null>(null);

  useEffect(() => {
    let active = true;
    updateArchive().then(result => {
      if (active) setFiles(result);
    }, () => {
      if (active) setError("storage");
    }).finally(() => {
      if (active) setBusy(false);
    });
    return () => { active = false; };
  }, []);

  async function save(add: File[], remove?: File) {
    if (add.some(file => !/\.(pdf|txt|md|csv)$/i.test(file.name))) {
      setError("format");
      return;
    }
    setError(null);
    setBusy(true);
    try {
      setFiles(await updateArchive(add, remove));
      if (add.length) {
        search("");
        select(fileKey(add[0]));
      }
    } catch {
      setError("storage");
    } finally {
      setBusy(false);
    }
  }

  const results = useMemo(() => files.filter(file => file.name.toLowerCase().includes(query.trim().toLowerCase())), [files, query]);
  const current = results.find(file => fileKey(file) === selected) ?? results[0];
  const label = en ? "Search by filename" : "Hledat podle názvu";
  const upload = en ? "Add files" : "Přidat soubory";
  return <div className="papers">
    <header>
      <h1>{en ? "Papers & reports" : "Články a zprávy"}</h1>
      <input hidden ref={input} type="file" multiple accept=".pdf,.txt,.md,.csv" aria-label={upload}
        onChange={event => {
          const batch = Array.from(event.currentTarget.files ?? []);
          event.currentTarget.value = "";
          if (batch.length) void save(batch);
        }}/>
      <button disabled={busy} onClick={() => input.current?.click()}><Plus size={19}/>{upload}</button>
    </header>
    <p>{en ? "Saved only in this browser" : "Uloženo pouze v tomto prohlížeči"} · PDF, TXT, MD, CSV</p>
    {error && <p role="alert">{error === "format"
      ? (en ? "Choose only PDF, TXT, MD or CSV files." : "Vyber pouze soubory PDF, TXT, MD nebo CSV.")
      : (en ? "Local storage failed. Check browser permissions and available space." : "Chyba úložiště. Zkontroluj oprávnění prohlížeče a volné místo.")}</p>}
    <div className="papers-layout">
      <aside>
        <label><Search size={18}/><input aria-label={label} type="search" placeholder={label}
          value={query} onChange={event => search(event.target.value)}/></label>
        <p role="status">{en ? "Files" : "Soubory"} · {results.length} / {files.length}</p>
        <div className="papers-list">
          {results.map(file => <button key={fileKey(file)} aria-pressed={file === current} onClick={() => select(fileKey(file))}>
            <FileText size={18}/><span>{file.name}
              <small>{new Date(file.lastModified).toLocaleDateString(en ? "en" : "cs")} · {Math.ceil(file.size / 1024)} KiB</small>
            </span>
          </button>)}
        </div>
      </aside>
      {current ? <div>
        <Suspense fallback={null}><ArchiveScene files={results} selected={current} choose={file => select(fileKey(file))}/></Suspense>
        <Preview key={fileKey(current)} file={current} busy={busy} en={en} remove={() => {
          if (window.confirm((en ? "Delete this file from the archive?" : "Smazat soubor z archivu?") + "\n" + current.name)) {
            void save([], current);
          }
        }}/>
      </div> : <div className="papers-empty">
        <FileText size={42} strokeWidth={1}/>
        {busy ? "…" : files.length ? (en ? "No matching files" : "Žádné odpovídající soubory")
          : (en ? "Add your first paper or report." : "Přidej první článek nebo zprávu.")}
      </div>}
    </div>
  </div>;
}
