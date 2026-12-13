import { memo, useRef, useState } from "react";
import { useDashboard } from "@/store";
import { NeuCard, NeuButton, NeuInput, NeuBadge, EmptyState } from "@/components/ui";
import { FloppyDisk, Trash, BookIcon, ArrowSquareOut } from "@/lib/icons";
import type { LibraryStatus, LibraryKind } from "@/lib/research/types";
import { toBibTeX } from "@/lib/research/citations";
import { buildArxivIdUrl } from "@/lib/research/externals";
import { useI18n } from "@/lib/i18n/store";

const statusLabels: Record<LibraryStatus, string> = { "to-read": "K přečtení", reading: "Čtu", done: "Hotovo" };
const statusTones: Record<LibraryStatus, "neutral" | "blue" | "green"> = { "to-read": "neutral", reading: "blue", done: "green" };

function LibraryPanelInner() {
  const { t, language } = useI18n();
  const library = useDashboard((s) => s.library);
  const addLibraryItem = useDashboard((s) => s.addLibraryItem);
  const updateLibraryItem = useDashboard((s) => s.updateLibraryItem);
  const deleteLibraryItem = useDashboard((s) => s.deleteLibraryItem);
  const [fTitle, setFTitle] = useState("");
  const [fAuthors, setFAuthors] = useState("");
  const [fYear, setFYear] = useState("");
  const [fKind, setFKind] = useState<LibraryKind>("paper");
  const [fDoi, setFDoi] = useState("");
  const [fArxiv, setFArxiv] = useState("");
  const [fStatus, setFStatus] = useState<LibraryStatus>("to-read");
  const [fRating, setFRating] = useState(0);
  const [filter, setFilter] = useState<"all" | LibraryStatus>("all");
  const allFilter = useRef<HTMLButtonElement>(null);
  const activeFilter = useRef<HTMLButtonElement>(null);
  const [copied, setCopied] = useState<string | null>(null);

  const save = () => {
    if (!fTitle.trim()) { alert(t("Vyplň název")); return; }
    addLibraryItem({
      id: crypto.randomUUID(), title: fTitle.trim(), authors: fAuthors.trim() || "Neznámý autor",
      year: fYear.trim(), kind: fKind, doi: fDoi.trim() || undefined, arxiv: fArxiv.trim() || undefined,
      status: fStatus, rating: fRating,
    });
    // A successful save should never hide the new entry behind a stale filter.
    if (filter !== "all" && filter !== fStatus) setFilter("all");
    setFTitle(""); setFAuthors(""); setFYear(""); setFDoi(""); setFArxiv(""); setFRating(0);
  };

  const changeStatus = (id: string, status: LibraryStatus) => {
    // Move focus before the current select disappears from the filtered list.
    if (filter !== "all" && filter !== status) activeFilter.current?.focus();
    updateLibraryItem(id, { status });
  };

  const copyBib = async (id: string, bib: string) => {
    try { await navigator.clipboard.writeText(bib); setCopied(id); setTimeout(() => setCopied(null), 1500); }
    catch { alert(bib); }
  };

  const shown = library.filter((i) => (filter === "all" ? true : i.status === filter));

  return (
    <div>
      <h2 className="sr-only">{t("Knihovna")}</h2>
      <NeuCard variant="raised-lg" className="mb-6 p-6">
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          <NeuInput placeholder={t("Název *")} ariaLabel={t("Název záznamu")} value={fTitle} onChange={setFTitle} />
          <NeuInput placeholder={t("Autoři (např. Novák, Svoboda)")} ariaLabel={t("Autoři")} value={fAuthors} onChange={setFAuthors} />
          <NeuInput placeholder={t("Rok (např. 2024)")} ariaLabel={t("Rok vydání")} value={fYear} onChange={setFYear} />
          <div className="flex flex-wrap gap-2">
            <div className="flex gap-2" role="group" aria-label={t("Druh záznamu")}>
            {(["paper", "book"] as LibraryKind[]).map((k) => (
              <button key={k} type="button" onClick={() => setFKind(k)} aria-pressed={fKind === k}
                className={`nm-btn rounded-full px-4 py-1.5 text-xs font-semibold ${fKind === k ? "pressed text-[var(--nm-accent)]" : ""}`}>
                {k === "paper" ? t("Článek") : t("Kniha")}
              </button>
            ))}
            </div>
            <label className="flex items-center gap-1 text-xs ml-auto">{t("Hodnocení:")}
              <select value={fRating} onChange={(e) => setFRating(Number(e.target.value))} className="nm-input px-2 py-1 text-sm">
                {[0, 1, 2, 3, 4, 5].map((r) => <option key={r} value={r}>{r === 0 ? "—" : "★".repeat(r)}</option>)}
              </select>
            </label>
          </div>
          <NeuInput placeholder={t("DOI (např. 10.1051/0004-6361/…)")} ariaLabel={t("DOI")} value={fDoi} onChange={setFDoi} />
          <NeuInput placeholder={t("arXiv ID (např. 2401.12345)")} ariaLabel={t("arXiv ID")} value={fArxiv} onChange={setFArxiv} />
        </div>
        <div className="flex flex-wrap items-center gap-2 mt-3">
          <div className="flex flex-wrap gap-2" role="group" aria-label={t("Stav nového záznamu")}>
          {(Object.keys(statusLabels) as LibraryStatus[]).map((s) => (
            <button key={s} type="button" onClick={() => setFStatus(s)} aria-pressed={fStatus === s}
              className={`nm-btn rounded-full px-4 py-1.5 text-xs font-semibold ${fStatus === s ? "pressed text-[var(--nm-accent)]" : ""}`}>
              {t(statusLabels[s])}
            </button>
          ))}
          </div>
          <NeuButton variant="primary" icon={FloppyDisk} onClick={save} className="ml-auto">{t("Přidat do knihovny")}</NeuButton>
        </div>
      </NeuCard>

      <div className="mb-4 flex flex-wrap gap-2" role="group" aria-label={t("Filtrovat knihovnu podle stavu")}>
        {(["all", "to-read", "reading", "done"] as const).map((f) => (
          <button key={f} type="button" ref={f === "all" ? allFilter : filter === f ? activeFilter : undefined}
            onClick={() => setFilter(f)} aria-pressed={filter === f}
            className={`nm-btn rounded-full px-4 py-1.5 text-xs font-semibold ${filter === f ? "pressed text-[var(--nm-accent)]" : ""}`}>
            {f === "all" ? t("Vše ({count})", { count: String(library.length) }) : t(statusLabels[f])}
          </button>
        ))}
      </div>

      {library.length === 0 ? (
        <EmptyState icon={BookIcon} text={t("Knihovna je prázdná. Přidej první paper nebo knihu.")} />
      ) : shown.length === 0 ? (
        <EmptyState icon={BookIcon}
          text={language === "en" ? "No records match this status." : "Žádný záznam neodpovídá vybranému stavu."}
          action={<NeuButton onClick={() => {
            setFilter("all");
            allFilter.current?.focus();
          }}>{language === "en" ? "Show entire library" : "Zobrazit celou knihovnu"}</NeuButton>}
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {shown.map((i) => {
            const link = i.doi ? `https://doi.org/${i.doi}` : i.arxiv ? buildArxivIdUrl(i.arxiv) : i.url;
            return (
              <NeuCard key={i.id} variant="raised" className="p-5 flex min-w-0 flex-col gap-2 [overflow-wrap:anywhere]">
                <div className="flex flex-wrap items-center gap-2">
                  <NeuBadge tone={statusTones[i.status]}>{t(statusLabels[i.status])}</NeuBadge>
                  <NeuBadge tone="neutral">{i.kind === "paper" ? t("Článek") : t("Kniha")}</NeuBadge>
                  {i.contested && <NeuBadge tone="orange">{t("sporné")}</NeuBadge>}
                  {i.rating > 0 && <span className="text-xs text-[var(--nm-tone-orange)]">{"★".repeat(i.rating)}</span>}
                  <button type="button" title={t("Smazat")} aria-label={t("Smazat záznam {title}", { title: i.title })} onClick={() => { if (window.confirm(t("Smazat záznam?"))) deleteLibraryItem(i.id); }}
                    className="nm-btn p-1.5 rounded-lg ml-auto"><Trash size={13} weight="light" /></button>
                </div>
                <h3 className="font-semibold text-sm">{i.title}</h3>
                <p className="text-xs text-[var(--nm-muted)]">{i.authors}{i.year ? ` · ${i.year}` : ""}</p>
                {(i.doi || i.arxiv) && (
                  <p className="text-[11px] text-[var(--nm-muted)] font-mono break-all">
                    {i.doi ? `DOI: ${i.doi}` : ""}{i.doi && i.arxiv ? " · " : ""}{i.arxiv ? `arXiv: ${i.arxiv}` : ""}
                  </p>
                )}
                <div className="flex flex-wrap gap-2 mt-1">
                  {link && (
                    <a href={link} target="_blank" rel="noopener noreferrer"
                      className="text-[11px] text-[var(--nm-accent)] flex items-center gap-1 hover:underline">
                      <ArrowSquareOut size={11} weight="light" /> {t("Otevřít")} {i.doi ? "DOI" : i.arxiv ? "arXiv" : t("odkaz")}
                    </a>
                  )}
                  <button type="button" onClick={() => copyBib(i.id, toBibTeX(i))}
                    className="nm-btn rounded-full px-3 py-1 text-[11px] font-semibold">
                    {copied === i.id ? t("Zkopírováno ✓") : t("Kopírovat BibTeX")}
                  </button>
                  <select value={i.status} aria-label={t("Stav záznamu {title}", { title: i.title })} onChange={(e) => changeStatus(i.id, e.target.value as LibraryStatus)}
                    className="nm-input px-2 py-1 text-[11px] ml-auto">
                    {(Object.keys(statusLabels) as LibraryStatus[]).map((s) => <option key={s} value={s}>{t(statusLabels[s])}</option>)}
                  </select>
                </div>
              </NeuCard>
            );
          })}
        </div>
      )}
    </div>
  );

}

export default memo(LibraryPanelInner);
