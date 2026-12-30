import { lazy, Suspense, useEffect, useMemo, useRef, useState } from "react";
import { catalogue, uploadFile, deleteFile, downloadFile, type Entry } from "@/lib/archiveCloud";
import { Cloud, Lock, RefreshCw, FileText, Plus, Search, Trash2 } from "lucide-react";
import { useI18n } from "@/lib/i18n/store";
import { openReport, ReportPicker } from "@/components/ReportReader";
import "@/styles/archive.css";

const PdfDesk=lazy(()=>import("@/components/PdfDesk"));
const ArchiveScene = lazy(() => import("@/components/ArchiveScene"));
const fileKey = (file: Entry) => file.id ?? JSON.stringify([file.name, file.size, file.lastModified]);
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

  const [text, setText] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    if (isPdf(file)) return;
    let active = true;
    file.slice(0, previewLimit).text().then(content => {
      if (!active) return;
      setText(content);
    }, () => {
      if (active) setFailed(true);
    });
    return () => {
      active = false;
    };
  }, [file]);
  return <section className="papers-preview">
    <header>
      <h2>{file.name}</h2>
      {isPdf(file) && <button onClick={()=>openReport(file)}>{en?"Reading mode":"Režim čtení"}</button>}
      {!isPdf(file) && <button onClick={()=>{
        const link=document.createElement("a");
        link.href=URL.createObjectURL(file);
        link.download=file.name;
        link.click();
        setTimeout(()=>URL.revokeObjectURL(link.href),30000);
      }}>{en?"Download":"Stáhnout"}</button>}
      <button disabled={busy} onClick={remove}><Trash2 size={16}/>{en ? "Delete" : "Smazat"}</button>
    </header>
    {failed ? <p role="alert">{en ? "Preview unavailable" : "Náhled není dostupný"}</p> :
      isPdf(file) ? <Suspense fallback="…"><PdfDesk file={file} en={en}/></Suspense> : <>
      <pre>{text === "" ? (en ? "Empty file" : "Prázdný soubor") : text}</pre>
      {file.size > previewLimit && <p>{en ? "Preview limited to 512 KiB." : "Náhled zobrazuje prvních 512 KiB."}</p>}
    </>}
  </section>;
}

function DocumentView({ entry, access, ...props }: Omit<Parameters<typeof Preview>[0], "file"> & { entry: Entry; access: string }) {
  const [offline,saveOffline]=useState("");
  const [file, setFile] = useState<File | null>(entry instanceof File ? entry : null);
  const [failed, fail] = useState(false);
  useEffect(() => {
    if (!entry.id) return;
    let active = true;
    downloadFile(access, entry).then(f => { if (active) setFile(f); }, () => { if (active) fail(true); });
    return () => { active = false; };
  }, [access, entry]);
  if (failed) return <p role="alert">{props.en ? "Download failed" : "Stažení se nezdařilo"}</p>;
  return file ? <div>
    {access && <button onClick={async()=>{
      if(!window.confirm(props.en?"Keep a local copy accessible without the archive key?":"Uložit do místního archivu kopii dostupnou bez klíče?"))return;
      try {
        const previous=await updateArchive();
        const old=previous.find(item=>fileKey(item)===fileKey(file));
        if(old&&!window.confirm(props.en?"Replace the existing local copy?":"Nahradit existující místní kopii?"))return;
        await updateArchive([file]);
        saveOffline(props.en?"Saved locally":"Uloženo místně")
      } catch { saveOffline(props.en?"Save failed":"Uložení selhalo") }
    }}>{offline||(props.en?"Keep offline":"Uložit offline")}</button>}
    <Preview file={file} {...props}/>
  </div> : <p>…</p>;
}

export default function ArchivePage() {
  const en = useI18n(s => s.language === "en");
  const [access, unlock] = useState("");
  const [failed, fail] = useState(false);
  const [pending, wait] = useState(false);
  const [initial, init] = useState<Entry[]>([]);
  return <div className="papers">
    <form className="archive-access" onSubmit={async event => {
      event.preventDefault();
      const key = String(new FormData(event.currentTarget).get("secret")).trim();
      wait(true);
      fail(false);
      try {
        init(await catalogue(key));
        unlock(key);
      } catch { fail(true); }
      finally { wait(false); }
    }}>
      <Cloud size={20}/>
      {access ? <>
        <strong>{en ? "Private cloud" : "Soukromý cloud"}</strong>
        <button type="button" onClick={() => { unlock(""); init([]); }}><Lock size={16}/>{en ? "Lock" : "Zamknout"}</button>
      </> : <>
        <input required name="secret" type="password" autoComplete="current-password"
          aria-label={en ? "Archive key" : "Klíč k archivu"} placeholder={en ? "Archive key" : "Klíč k archivu"}/>
        <button disabled={pending}>{en ? "Unlock cloud" : "Odemknout cloud"}</button>
        {failed && <p role="alert">{en ? "Check key and connection" : "Zkontroluj klíč a připojení"}</p>}
      </>}
    </form>
    <Library key={access ? "cloud" : "device"} access={access} initial={initial} en={en}/>
  </div>;
}

function Library({ access, initial, en }: { access: string; initial: Entry[]; en: boolean }) {
  const input = useRef<HTMLInputElement>(null);
  const [files, setFiles] = useState<Entry[]>(initial);
  const [query, search] = useState("");
  const [notes]=useState(()=>new Map<string,string>());
  const [compare, compareWith]=useState("");
  const [selected, select] = useState("");
  const [busy, setBusy] = useState(!access);
  const [error, setError] = useState<"storage" | "cloud" | "format" | null>(null);

  const syncing = !!access && busy;
  useEffect(() => {
    let active = true;
    if (access) {
      if (syncing) return;
      async function refresh() {
        try {
          const entries = await catalogue(access);
          if (active) setFiles(entries);
        } catch { if (active) setError("cloud"); }
      }
      window.addEventListener("focus", refresh);
      const timer = window.setInterval(() => { if (!document.hidden) void refresh(); }, 300000);
      return () => { active = false; window.clearInterval(timer); window.removeEventListener("focus", refresh); };
    }
    updateArchive().then(result => {
      if (active) setFiles(result);
    }, () => {
      if (active) setError("storage");
    }).finally(() => {
      if (active) setBusy(false);
    });
    return () => { active = false; };
  }, [access, syncing]);

  async function save(add: File[], remove?: Entry, migrate = false) {
    if (add.some(file => !/\.(pdf|txt|md|csv)$/i.test(file.name))) {
      setError("format");
      return;
    }
    setError(null);
    setBusy(true);
    try {
      let first = "";
      if (access) {
        if (migrate) add = await updateArchive();
        if (remove?.id) await deleteFile(access, remove.id);
        for (const file of add) {
          const id = await uploadFile(access, file);
          if (!first) first = id;
        }
        setFiles(await catalogue(access));
      } else {
        setFiles(await updateArchive(add, remove instanceof File ? remove : undefined));
      }
      if (add.length) {
        search("");
        select(first || fileKey(add[0]));
      }
    } catch {
      setError(access ? "cloud" : "storage");
    } finally {
      setBusy(false);
    }
  }

  const results = useMemo(() => files.filter(file => file.name.toLowerCase().includes(query.trim().toLowerCase())), [files, query]);
  const current = results.find(file => fileKey(file) === selected) ?? results[0];
  const other=files.find(f=>fileKey(f)===compare&&f!==current);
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
      <ReportPicker />
      <button disabled={busy} onClick={() => input.current?.click()}><Plus size={19}/>{upload}</button>
    </header>
    {access && <header>
      <button disabled={busy} onClick={() => void save([])}><RefreshCw size={16}/>{en ? "Refresh" : "Obnovit"}</button>
      <button disabled={busy} onClick={() => void save([], undefined, true)}>{en ? "Copy local archive to cloud" : "Zkopírovat místní archiv do cloudu"}</button>
      <p>PDF, TXT, MD, CSV · max. 512 MiB</p>
    </header>}
    {!access && <p>{en ? "Saved only in this browser" : "Uloženo pouze v tomto prohlížeči"} · PDF, TXT, MD, CSV</p>}
    {error && <p role="alert">{error === "cloud" ? (en ? "Cloud operation failed. Refresh to check saved files." : "Chyba cloudu. Obnov seznam a zkontroluj uložené soubory.") : error === "format"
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
              <small>{file.drive && "Drive · "}{new Date(file.lastModified).toLocaleString(en ? "en" : "cs", {dateStyle:"short", timeStyle:"short"})} · {Math.ceil(file.size / 1024)} KiB</small>
            </span>
          </button>)}
        </div>
      </aside>
      {current ? <div>
        <Suspense fallback={null}><ArchiveScene files={results} selected={current} choose={file => select(fileKey(file))}/></Suspense>
        {files.length>1&&<select className="compare" aria-label={en?"Compare":"Porovnat"} value={compare} onChange={e=>compareWith(e.target.value)}>
          <option value="">{en?"Compare documents":"Porovnat dokumenty"}</option>
          {files.filter(f=>f!==current).map(f=><option key={fileKey(f)} value={fileKey(f)}>{f.name} · {new Date(f.lastModified).toLocaleString()}</option>)}
        </select>}
        <div className={other?"pair":""}>
        <DocumentView key={fileKey(current)} access={access} entry={current} busy={busy} en={en} remove={() => {
          if (window.confirm((access ? (en ? "Delete cloud copy on all devices?" : "Smazat cloudovou kopii na všech zařízeních?") : en ? "Delete this file from the archive?" : "Smazat soubor z archivu?") + "\n" + current.name)) {
            void save([], current);
          }
        }}/>
        {other&&<DocumentView key={fileKey(other)} access={access} entry={other} busy en={en} remove={()=>{}}/>}
        </div>
        <textarea className="compare" key={"notes"+fileKey(current)} placeholder={en?"Notes for this session":"Poznámky do zamknutí archivu"} defaultValue={notes.get(fileKey(current))} onChange={e=>notes.set(fileKey(current),e.target.value)}/>
      </div> : <div className="papers-empty">
        <FileText size={42} strokeWidth={1}/>
        {busy ? "…" : files.length ? (en ? "No matching files" : "Žádné odpovídající soubory")
          : (en ? "Add your first paper or report." : "Přidej první článek nebo zprávu.")}
      </div>}
    </div>
  </div>;
}
