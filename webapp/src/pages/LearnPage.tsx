import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactElement } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  GraduationCapIcon, Book, Atom, Clock, Sparkle, MagnifyingGlass, Eye,
  ArrowClockwise, CheckCircle,
} from "@/lib/icons";
import {
  SectionHeader, NeuCard, NeuTabs, NeuInput, NeuButton, NeuBadge, NeuModal,
} from "@/components/ui";
import { GLOSSARY_TERMS } from "@/lib/learn/glossary";
import { QUIZ_CARDS, quizTopics, type QuizCard, type QuizCardKind } from "@/lib/learn/quizbank";
import {
  loadSrsStore, saveSrsStore, gradeCard, countDue, masteredCount, resetSrs, mergeSrsStores, SRS_STORAGE_KEY,
  MASTERED_INTERVAL_DAYS, currentStreak, isDue, type SrsGrade, type SrsStore,
} from "@/lib/learn/srs";
import {
  generationColumns, gaugeBosons, higgsParticle, hypotheticalParticles,
  particleWidth,
  massTex, chargeTex, spinTex, symbolTex, particleWidthTex,
  type Particle,
} from "@/lib/learn/particles";
import { timelineByDecade, timelineTracks, TRACK_LABELS } from "@/lib/learn/timeline";

import { pluralWord } from "@/lib/utils";
import { useI18n } from "@/lib/i18n/store";
import { MathFormula } from "@/components/ui/MathFormula";
import { MathText } from "@/components/ui/MathText";
import { ScientificAtlas } from "./ScientificAtlas";
import "@/styles/study-atlas.css";
const KIND_LABEL: Record<QuizCardKind, string> = {
  definition: "Definice",
  formula: "Vzorec",
  number: "Číselný check",
  concept: "Koncept",
};

// ---------- Kvízy ----------

const GRADES: { id: SrsGrade; label: string; hint: string }[] = [
  { id: "again", label: "Znovu", hint: "Nevím" },
  { id: "hard", label: "Těžké", hint: "S námahou" },
  { id: "good", label: "Dobře", hint: "OK" },
  { id: "easy", label: "Lehké", hint: "Hned" },
];

function buildQueue(store: SrsStore, topic: string | null, now: number): string[] {
  const cards = topic ? QUIZ_CARDS.filter((c) => c.topic === topic) : QUIZ_CARDS;
  const order = new Map(QUIZ_CARDS.map((c, i) => [c.id, i]));
  const due = cards.filter((c) => isDue(store, c.id, now));
  due.sort((a, b) => {
    const da = store.cards[a.id]?.dueAt ?? 0;
    const db = store.cards[b.id]?.dueAt ?? 0;
    if (da !== db) return da - db;
    return (order.get(a.id) ?? 0) - (order.get(b.id) ?? 0);
  });
  return due.map((c) => c.id);
}

// Public IDs stay independent of the displayed language and deck order.
const topicInfo: Record<string, { id: string; en: string }> = {
  "Glosář": { id: "glossary", en: "Glossary" },
  "Žebříček": { id: "distance-ladder", en: "Distance ladder" },
  "Kvantování": { id: "quantization", en: "Quantization" },
  "Kritická dimenze": { id: "critical-dimension", en: "Critical dimension" },
  "Amplitudy": { id: "amplitudes", en: "Amplitudes" },
  "Spektrum": { id: "spectrum", en: "Spectrum" },
  "Hyperpohon": { id: "warp-drive", en: "Warp drive" },
  "Černé díry": { id: "black-holes", en: "Black holes" },
  "Akrece": { id: "accretion", en: "Accretion" },
  "Gravitační vlny": { id: "gravitational-waves", en: "Gravitational waves" },
  "Vakuum": { id: "vacuum", en: "Vacuum" },
  "Fermi": { id: "fermi", en: "Fermi" },
  "Exoplanety": { id: "exoplanets", en: "Exoplanets" },
  "Dynamika": { id: "dynamics", en: "Dynamics" },
  "Hvězdy": { id: "stars", en: "Stars" },
  "Pozorování": { id: "observing", en: "Observing" },
  "Relativita": { id: "relativity", en: "Relativity" },
  "Kosmologie": { id: "cosmology", en: "Cosmology" },
  "Atmosféry": { id: "atmospheres", en: "Atmospheres" },
  "Sluneční soustava": { id: "solar-system", en: "Solar system" },
  "Koncepty": { id: "concepts", en: "Concepts" },
};
const topics = quizTopics();
const topicLabel = (topic: string, language: string) => language === "en" ? topicInfo[topic]?.en ?? topic : topic;

function QuizTab() {
  const language = useI18n((s) => s.language);
  const t = useI18n((s) => s.t);
  const [store, setStore] = useState<SrsStore>(() => loadSrsStore());
  const [params, setParams] = useSearchParams();
  const requested = params.getAll("topic");
  const topic = requested.length === 1 ? topics.find((name) => topicInfo[name]?.id === requested[0]) ?? null : null;
  const unknownTopic = requested.length > 0 && !topic;
  const setTopic = (name: string | null) => {
    const next = new URLSearchParams(params);
    next.set("tab", "quiz");
    if (name) next.set("topic", topicInfo[name].id);
    else next.delete("topic");
    setParams(next, { replace: true, preventScrollReset: true });
  };
  const [expanded, setExpanded] = useState(false);
  const [queue, setQueue] = useState<string[]>(() => buildQueue(store, topic, Date.now()));
  const [revealed, setRevealed] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const [saveFailed, setSaveFailed] = useState(false);
  const [resetFailed, setResetFailed] = useState(false);
  const [gradeAnnounce, setGradeAnnounce] = useState("");
  const [topicAnnounce, setTopicAnnounce] = useState("");
  const storeRef = useRef<SrsStore>(store);
  const quizRef = useRef<HTMLDivElement>(null);
  const resetRef = useRef<HTMLDivElement>(null);
  const pendingFocus = useRef<"grades" | "reveal" | "reset" | "confirm" | null>(null);
  useEffect(() => { storeRef.current = store; }, [store]);

  useEffect(() => {
    const onStorage = (e: StorageEvent): void => {
      if (e.key !== SRS_STORAGE_KEY || !e.newValue) return;
      const remote = loadSrsStore();
      setStore((prev) => mergeSrsStores(prev, remote));
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  useLayoutEffect(() => {
    setQueue(buildQueue(storeRef.current, topic, Date.now()));
    setRevealed(false);
    setGradeAnnounce("");
  }, [topic]);

  // Keep the selected filter visible without moving focus or scrolling the page.
  useLayoutEffect(() => {
    if (expanded) return;
    const strip = quizRef.current?.querySelector<HTMLElement>("#topic-index");
    const selected = strip?.querySelector<HTMLElement>('[aria-pressed="true"]');
    if (!strip || !selected) return;
    const reveal = () => {
      const area = strip.getBoundingClientRect();
      const bounds = selected.getBoundingClientRect();
      if (bounds.left < area.left) strip.scrollLeft += bounds.left - area.left;
      else if (bounds.right > area.right) strip.scrollLeft += bounds.right - area.right;
    };
    reveal();
    const observer = new ResizeObserver(reveal);
    observer.observe(strip);
    for (const button of strip.children) observer.observe(button);
    return () => observer.disconnect();
  }, [topic, expanded, language]);

  const announceKey = useRef(`${topic ?? ""}|${language}`);
  useEffect(() => {
    const key = `${topic ?? ""}|${language}`;
    if (announceKey.current === key) return;
    announceKey.current = key;
    const topicIds = topic ? QUIZ_CARDS.filter((c) => c.topic === topic).map((c) => c.id) : QUIZ_CARDS.map((c) => c.id);
    const dueCount = countDue(storeRef.current, topicIds);
    const cardWord = pluralWord(language, dueCount, language === "en" ? { one: "card", other: "cards" } : { one: "karta", few: "karty", other: "karet" });
    setTopicAnnounce(t("Téma {topic}: {count} {word} ke zopakování.", { topic: topic ? topicLabel(topic, language) : t("Vše"), count: String(dueCount), word: cardWord }));
  }, [topic, language, t]);

  const total = queue.length;
  const current: QuizCard | undefined = queue.length > 0 ? QUIZ_CARDS.find((c) => c.id === queue[0]) : undefined;
  const allIds = useMemo(() => QUIZ_CARDS.map((c) => c.id), []);
  const ids = topic ? QUIZ_CARDS.filter((c) => c.topic === topic).map((c) => c.id) : allIds;
  const reviewed = ids.filter(id => store.cards[id]).length;
  const reviewedLabel = language === "en" ? "Cards rated" : "Ohodnocené karty";
  const due = countDue(store, ids);
  const mastered = masteredCount(store, ids);
  const streak = currentStreak(store);
  const streakWord = pluralWord(language, streak, language === "en" ? { one: "day", other: "days" } : { one: "den", few: "dny", other: "dní" });
  const streakLabel = language === "en" ? `${streakWord} in a row` : `${streakWord} v řadě`;

  const grade = useCallback((g: SrsGrade): void => {
    if (!current) return;
    pendingFocus.current = "reveal";
    const base = mergeSrsStores(loadSrsStore(), store);
    const next = gradeCard(base, current.id, g);
    setStore(next);
    setGradeAnnounce(t("Hodnocení {label}. {count} ohodnocení, série {streak}.", { label: t(GRADES.find((x) => x.id === g)?.label ?? g), count: String(next.reviewCount), streak: String(next.streakDays) }));
    setSaveFailed(!saveSrsStore(next));
    setResetFailed(false);
    setRevealed(false);
    setQueue((q) => {
      const rest = q.slice(1);
      if (g === "again") return [...rest, current.id];
      return rest.length > 0 ? rest : buildQueue(next, topic, Date.now());
    });
  }, [store, current, topic, t]);

  useEffect(() => {
    const target = pendingFocus.current;
    if (!target) return;
    pendingFocus.current = null;
    const scope = target === "reset" || target === "confirm" ? resetRef.current : quizRef.current;
    const selector = target === "grades" ? "[data-focus='grades'] button" : target === "reveal" ? "[data-focus='reveal'] button" : "button";
    const el = scope?.querySelector<HTMLElement>(selector);
    (el ?? quizRef.current?.querySelector<HTMLElement>("h3") ?? quizRef.current?.closest<HTMLElement>("[role='tabpanel']"))?.focus();
  });

  useEffect(() => {
    if (!revealed) return;
    const onKey = (e: KeyboardEvent): void => {
      const t = e.target as HTMLElement | null;
      if (e.repeat || e.altKey || e.ctrlKey || e.metaKey || e.isComposing || e.defaultPrevented) return;
      if (t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.tagName === "SELECT" || t.closest('[role="dialog"]') || t.isContentEditable)) return;
      const i = ["1", "2", "3", "4"].indexOf(e.key);
      if (i >= 0) { e.preventDefault(); grade(GRADES[i].id); }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [revealed, grade]);

  const doReset = (): void => {
    const { store: fresh, ok } = resetSrs();
    if (!ok) {
      setResetFailed(true);
      return;
    }
    setResetFailed(false);
    setStore(fresh);
    pendingFocus.current = "reset";
    setQueue(buildQueue(fresh, topic, Date.now()));
    setRevealed(false);
    setConfirmReset(false);
    setSaveFailed(false);
  };

  return (
    <div className="space-y-4" ref={quizRef}>
      {saveFailed && <p role="status" className="text-sm text-[var(--nm-red)]">{t("Pokrok se neukládá, ukládání do prohlížeče selhalo.")}</p>}
      {resetFailed && <p role="status" className="text-sm text-[var(--nm-red)]">{t("Reset se nezdařil, pokrok zůstal uložený. Zkus to znovu.")}</p>}

      <div className="topic-head">
        <span className="atlas-kicker">{t("Téma")}</span>
        <button type="button" aria-expanded={expanded} aria-controls="topic-index" onClick={() => setExpanded(!expanded)}>
          {expanded ? (language === "en" ? "Collapse topics" : "Sbalit témata") : (language === "en" ? "All topics" : "Všechna témata")}
          <span aria-hidden="true">{expanded ? "−" : "+"}</span>
        </button>
      </div>
      <div id="topic-index" className="study-topics" data-expanded={expanded} data-local-scroll role="group" aria-label={t("Téma")}>
        <NeuButton size="sm" variant={topic === null ? "primary" : "default"} aria-pressed={topic === null} onClick={() => setTopic(null)}>
          {t("Vše ({count})", { count: String(countDue(store, allIds)) })}
        </NeuButton>
        {topics.map((t) => (
          <NeuButton key={t} size="sm" variant={topic === t ? "primary" : "default"} aria-pressed={topic === t} onClick={() => setTopic(t)}>
            {topicLabel(t, language)} ({countDue(store, QUIZ_CARDS.filter((c) => c.topic === t).map((c) => c.id))})
          </NeuButton>
        ))}
      </div>
      <span className={unknownTopic ? "text-sm text-[var(--nm-muted)]" : "sr-only"} role="status" aria-atomic="true">
        {unknownTopic
          ? (language === "en" ? "The topic in this link is unavailable. Showing all topics." : "Téma z odkazu není dostupné. Zobrazují se všechna témata.")
          : topicAnnounce}
      </span>

      <div className="study-desk">
        {current ? (
          <NeuCard className="active-question study-card">
            <div className="mb-1 flex items-center justify-between text-xs text-[var(--nm-muted)]">
              <span><NeuBadge tone="neutral">{t(KIND_LABEL[current.kind])}</NeuBadge> <span className="ml-1">{topicLabel(current.topic, language)}</span></span>
              <span className="tnum">{t("zbývá {total}", { total: String(total) })}</span>
            </div>
            <h3 className="mt-3 text-xl font-medium text-[var(--nm-text)]" lang={current.lang ?? "cs"} tabIndex={-1}><MathText text={current.front} lang={current.lang ?? "cs"} /></h3>
            <span className="sr-only" role="status" aria-atomic="true">{revealed && <>{language === "en" ? "Answer: " : "Odpověď: "}<MathText text={current.back} lang={current.lang ?? "cs"} /></>}</span>
            <span className="sr-only" role="status" aria-atomic="true">{gradeAnnounce}</span>
            {!revealed ? (
              <>
                <p className="mt-1 text-sm text-[var(--nm-muted)]">{t("Definuj / napiš vztah, pak se zkontroluj.")}</p>
                <div data-focus="reveal">
                  <NeuButton variant="primary" className="mt-4 w-full" icon={Eye} onClick={() => { pendingFocus.current = "grades"; setRevealed(true); }}>
                    {t("Ukázat odpověď")}
                  </NeuButton>
                </div>
              </>
            ) : (
              <>
                <p className="study-answer" lang={current.lang ?? "cs"}>
                  <MathText text={current.back} lang={current.lang ?? "cs"} />
                </p>
                {current.equation && (
                  <MathFormula tex={current.equation} display className="mt-2 text-base" label={`${language === "en" ? "Formula" : "Vzorec"}: ${current.front}`} />
                )}
                <div className="study-rating">
                  <p className="atlas-kicker">{language === "en" ? "Rate recall · next review" : "Hodnocení · další opakování"}</p>
                  <div data-focus="grades">
                    {GRADES.map((g, index) => {
                      // Simulate the grade with the same pure scheduler, never writing a preview.
                      const days = gradeCard(store, current.id, g.id, 0).cards[current.id].intervalDays;
                      const interval = g.id === "again"
                        ? (language === "en" ? "Back of deck" : "Na konec")
                        : `+${days} d`;
                      return (
                        <div key={g.id}>
                          <NeuButton size="sm" onClick={() => grade(g.id)} ariaLabel={t(g.label)} aria-describedby={`grade-${g.id}`}>
                            <kbd aria-hidden="true">{index + 1}</kbd>{t(g.label)}
                          </NeuButton>
                          <div id={`grade-${g.id}`}>
                            <span className="study-grade-hint">{index + 1} · {t(g.hint)}</span>{interval}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </>
            )}
          </NeuCard>
        ) : (
          <NeuCard className="p-6 text-center">
            <CheckCircle size={28} className="mx-auto text-[var(--nm-green)]" aria-hidden="true" />
            <h3 className="mt-2 text-xl font-medium text-[var(--nm-text)]" tabIndex={-1}>{t("Hotovo — nic není splatného.")}</h3>
            <p className="mt-1 text-sm text-[var(--nm-muted)]">{t("Zkus jiné téma, nebo se vrať zítra. Série roste s každým dnem hodnocení.")}</p>
          </NeuCard>
        )}

        <aside className="study-readout" aria-label={language === "en" ? "Review record" : "Záznam opakování"}>
          <div>
            <span className="atlas-kicker">{reviewedLabel}</span>
            <strong>{reviewed} / {ids.length}</strong>
          </div>
          <div className="study-scale" role="progressbar" aria-label={reviewedLabel}
            aria-valuemin={0} aria-valuemax={ids.length} aria-valuenow={reviewed}>
            <div style={{ width: (100 * reviewed / ids.length) + "%" }} />
          </div>
          <dl className="study-stats">
            <div>
              <dt>{t("Ke zopakování")}<small>{topic ? topicLabel(topic, language) : t("Vše")}</small></dt>
              <dd>{due}</dd>
            </div>
            <div>
              <dt>{t("Zvládnuto")}<small>{t("z {count}, interval ≥ {days}\u00A0d", { count: String(ids.length), days: String(MASTERED_INTERVAL_DAYS) })}</small></dt>
              <dd>{mastered}</dd>
            </div>
            <div>
              <dt>{t("Série")}<small>{streakLabel}</small></dt>
              <dd>{streak}</dd>
            </div>
          </dl>
        </aside>
      </div>

      <div className="study-reset" ref={resetRef}>
        <p className="text-xs text-[var(--nm-muted)]">{t("Opakování podle SM-2 se ukládá do prohlížeče. Karty samotné zůstanou.")}</p>
        {confirmReset ? (
          <div className="flex gap-2">
            <NeuButton size="sm" variant="danger" onClick={doReset}>{t("Opravdu resetovat")}</NeuButton>
            <NeuButton size="sm" onClick={() => { pendingFocus.current = "reset"; setConfirmReset(false); setResetFailed(false); }}>{t("Zpět")}</NeuButton>
          </div>
        ) : (
          <NeuButton size="sm" variant="ghost" icon={ArrowClockwise} onClick={() => { pendingFocus.current = "confirm"; setConfirmReset(true); }}>
            {t("Reset pokroku")}
          </NeuButton>
        )}
      </div>
    </div>
  );
}

// ---------- Glosář ----------

function GlossaryTab() {
  const t = useI18n((s) => s.t);
  const [q, setQ] = useState("");
  const [cs, setCs] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);
  const list = useMemo(() => {
    const fold = (x: string): string => x.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "").replace(/[$\\{}]/g, "");
    const needle = fold(q.trim());
    if (!needle) return GLOSSARY_TERMS;
    return GLOSSARY_TERMS.filter((t) =>
      fold(`${t.termEN} ${t.termCS} ${t.definitionEN} ${t.definitionCS}`).includes(needle),
    );
  }, [q]);
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <div className="min-w-[200px] flex-1" ref={searchRef}>
          <NeuInput value={q} onChange={setQ} placeholder={t("Hledat pojem…")} icon={MagnifyingGlass} ariaLabel={t("Hledat v glosáři")} />
        </div>
        {q && (
          <NeuButton size="sm" variant="ghost" onClick={() => { setQ(""); searchRef.current?.querySelector<HTMLInputElement>("input")?.focus(); }}>
            {t("Vymazat")}
          </NeuButton>
        )}
        <div className="flex gap-2" role="group" aria-label={t("Jazyk definic")}>
          <NeuButton size="sm" variant={!cs ? "primary" : "default"} aria-pressed={!cs} onClick={() => setCs(false)}>EN</NeuButton>
          <NeuButton size="sm" variant={cs ? "primary" : "default"} aria-pressed={cs} onClick={() => setCs(true)}>CS</NeuButton>
        </div>
      </div>
      <p className="text-xs text-[var(--nm-muted)]" role="status" aria-atomic="true">{t("{count} z {total} pojmů", { count: String(list.length), total: String(GLOSSARY_TERMS.length) })}</p>
      {list.length === 0 ? (
        <p className="text-sm text-[var(--nm-muted)]">{t("Žádný pojem neodpovídá hledání.")}</p>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2">
          {list.map((t) => (
            <NeuCard key={t.id} className="p-4">
              <h3 className="text-sm font-semibold text-[var(--nm-text)]" lang={cs ? "cs" : "en"}>{cs ? t.termCS : t.termEN}</h3>
              <div className="mt-1 text-sm leading-relaxed text-[var(--nm-muted)]" lang={cs ? "cs" : "en"}><MathText text={cs ? t.definitionCS : t.definitionEN} /></div>
            </NeuCard>
          ))}
        </div>
      )}
    </div>
  );
}

// ---------- Částice ----------

function ParticleCell({ p, onOpen }: { p: Particle; onOpen: (p: Particle) => void }) {
  return (
    <button
      onClick={() => onOpen(p)}
      className="obs-panel w-full min-w-0 overflow-hidden rounded-xl px-2 py-3 text-center shadow-none"
      aria-label={`${p.name}, detail`} lang="en"
    >
      <div className="truncate text-xl font-bold text-[var(--nm-accent)]"><MathFormula tex={symbolTex(p)} label={p.name} /></div>
      <div className="mt-0.5 truncate text-xs font-medium text-[var(--nm-text)]" lang="en">{p.name}</div>
      <div className="tnum truncate text-xs text-[var(--nm-muted)]"><MathFormula tex={massTex(p)} label="hmotnost" />{p.massNote ? ` (${p.massNote})` : ""}</div>
    </button>
  );
}

function ZooTab() {
  const [open, setOpen] = useState<Particle | null>(null);
  const cols = useMemo(() => generationColumns(), []);
  const bosons = useMemo(() => gaugeBosons(), []);
  const higgs = higgsParticle();
  const hypo = useMemo(() => hypotheticalParticles(), []);
  const labels: (keyof (typeof cols)[number])[] = ["upQuark", "downQuark", "chargedLepton", "neutrino"];
  const rowNames: { label: string; tex?: string; chargeLabel?: string }[] = [
    { label: "Kvark", tex: "+\\tfrac{2}{3}", chargeLabel: "Náboj kvarku plus dvě třetiny" },
    { label: "Kvark", tex: "-\\tfrac{1}{3}", chargeLabel: "Náboj kvarku minus jedna třetina" },
    { label: "Nabitý lepton" },
    { label: "Neutrino" },
  ];
  return (
    <div className="space-y-5">
      <p className="text-sm text-[var(--nm-muted)]">Sloupce jsou generace, pak nosiče sil a skalár. Klepni na buňku pro detail (PDG 2024).</p>
      {[1, 2, 3].map((g, gi) => (
        <div key={g}>
          <h3 className="mb-2 text-xs font-bold uppercase tracking-widest text-[var(--nm-muted)]">Generace {["I", "II", "III"][gi]}</h3>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {labels.map((k, ri) => {
              const col = cols[gi];
              const p: Particle | undefined = k === "upQuark" ? col.upQuark : k === "downQuark" ? col.downQuark : k === "chargedLepton" ? col.chargedLepton : col.neutrino;
              if (!p) return <div key={k} />;
              return (
                <div key={k} className="min-w-0">
                  <div className="mb-1 text-xs uppercase tracking-wide text-[var(--nm-muted)]">{rowNames[ri].label}{rowNames[ri].tex && <> <MathFormula tex={rowNames[ri].tex} label={rowNames[ri].chargeLabel ?? `Náboj ${rowNames[ri].label}`} /></>}</div>
                  <ParticleCell p={p} onOpen={setOpen} />
                </div>
              );
            })}
          </div>
        </div>
      ))}
      <div>
        <h3 className="mb-2 text-xs font-bold uppercase tracking-widest text-[var(--nm-muted)]">Bosony</h3>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {bosons.map((p) => <ParticleCell key={p.id} p={p} onOpen={setOpen} />)}
        </div>
      </div>
      <div className="grid gap-2 sm:grid-cols-2">
        {higgs && (
          <div>
            <h3 className="mb-2 text-xs font-bold uppercase tracking-widest text-[var(--nm-muted)]">Skalár</h3>
            <ParticleCell p={higgs} onOpen={setOpen} />
          </div>
        )}
        {hypo.length > 0 && (
          <div>
            <h3 className="mb-2 text-xs font-bold uppercase tracking-widest text-[var(--nm-muted)]">Nepozorováno</h3>
            <div className="grid gap-2">
              {hypo.map((p) => <ParticleCell key={p.id} p={p} onOpen={setOpen} />)}
            </div>
          </div>
        )}
      </div>
      <NeuModal open={open !== null} onClose={() => setOpen(null)} title={open ? open.name : ""}>
        {open && (
          <div className="space-y-2 text-sm">
            <div className="text-center text-[32px] font-bold text-[var(--nm-accent)]"><MathFormula tex={symbolTex(open)} display label={open.name} /></div>
            <dl className="grid grid-cols-2 gap-x-4 gap-y-1.5">
              <dt className="text-[var(--nm-muted)]">Hmotnost</dt><dd className="text-right"><MathFormula tex={massTex(open)} label="hmotnost" />{open.massNote ? <span lang="en"> ({open.massNote})</span> : ""}</dd>
              <dt className="text-[var(--nm-muted)]">Náboj</dt><dd className="text-right"><MathFormula tex={`${chargeTex(open)}\\,e`} label="náboj" /></dd>
              <dt className="text-[var(--nm-muted)]">Spin</dt><dd className="text-right"><MathFormula tex={spinTex(open)} label="spin" /></dd>
              <dt className="text-[var(--nm-muted)]">Rodina</dt><dd className="text-right" lang="en">{open.family}</dd>
              <dt className="text-[var(--nm-muted)]">Antičástice</dt><dd className="text-right" lang="en">{open.antiparticle}</dd>
              <dt className="text-[var(--nm-muted)]">Objeveno</dt><dd className="tnum text-right">{open.discovered === 0 ? "nepozorováno" : open.discovered}</dd>
              {particleWidth(open.id) !== undefined && (
                <>
                  <dt className="text-[var(--nm-muted)]">Šířka Γ (PDG)</dt>
                  <dd className="text-right"><MathFormula tex={`\\Gamma = ${particleWidthTex(open.id)}`} label="šířka" /></dd>
                </>
              )}
            </dl>
            <div className="border-t border-[color-mix(in_srgb,var(--nm-text)_10%,transparent)] pt-2 text-sm leading-relaxed text-[var(--nm-muted)]" lang="en"><MathText text={open.blurb} lang="en" /></div>
          </div>
        )}
      </NeuModal>
    </div>
  );
}

// ---------- Timeline ----------

function TimelineTab() {
  const language = useI18n((s) => s.language);
  const t = useI18n((s) => s.t);
  const [track, setTrack] = useState<string | null>(null);
  const tracks = useMemo(() => timelineTracks(), []);
  const groups = useMemo(() => timelineByDecade(track), [track]);
  const count = groups.reduce((n, g) => n + g.items.length, 0);
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-1.5" role="group" aria-label={t("Oblast")}>
        <NeuButton size="sm" variant={track === null ? "primary" : "default"} aria-pressed={track === null} onClick={() => setTrack(null)}>{t("Vše")}</NeuButton>
        {tracks.map((t) => (
          <NeuButton key={t} size="sm" variant={track === t ? "primary" : "default"} aria-pressed={track === t} onClick={() => setTrack(t)}>
            {TRACK_LABELS[t] ?? t}
          </NeuButton>
        ))}
      </div>
      <p className="sr-only" role="status" aria-atomic="true">
        {`${track ? TRACK_LABELS[track] ?? track : t("Vše")}: ${count} ${pluralWord(language, count, language === "en" ? { one: "event", other: "events" } : { one: "událost", few: "události", other: "událostí" })}`}
      </p>
      {groups.map((g) => (
        <div key={g.decade}>
          <h3 className="tnum mb-2 text-xs font-bold uppercase tracking-widest text-[var(--nm-muted)]">{g.decade}–{g.decade + 9}</h3>
          <ol className="relative space-y-2 border-l border-[var(--nm-glass-border)] pl-4">
            {g.items.map((e) => (
              <li key={e.id}>
              <NeuCard className="p-3.5">
                <div className="flex flex-wrap items-center gap-2">
                  <time className="tnum text-xs font-bold text-[var(--nm-accent)]" dateTime={`${e.year}`}>{e.year}</time>
                  <NeuBadge tone="neutral">{TRACK_LABELS[e.track] ?? e.track}</NeuBadge>
                </div>
                <h4 className="mt-1 text-sm font-semibold text-[var(--nm-text)]" lang="en">{e.title}</h4>
                <div className="mt-0.5 text-sm text-[var(--nm-muted)]" lang="en"><MathText text={e.text} lang="en" /></div>
                {e.equation && (
                  <MathFormula tex={e.equation} display className="mt-2 text-sm" label={`Rovnice časové osy: ${e.title}`} />
                )}
              </NeuCard>
              </li>
            ))}
          </ol>
        </div>
      ))}
    </div>
  );
}

// ---------- Koncepty ----------

function ConceptsTab() {
  const t = useI18n((s) => s.t);
  const concepts = useMemo(() => QUIZ_CARDS.filter((c) => c.kind === "concept"), []);
  return (
    <div className="space-y-3">
      <p className="text-sm text-[var(--nm-muted)]">
        {t("Koncepty z KnowledgeBase — argumenty k zapamatování. Prolinky vedou na žebříček a laboratoř.")}
      </p>
      <div className="grid gap-3 sm:grid-cols-2">
        {concepts.map((c) => (
          <NeuCard key={c.id} className="p-4">
            <h3 className="text-sm font-semibold text-[var(--nm-text)]" lang="cs"><MathText text={c.front} /></h3>
            <p className="mt-1 text-sm leading-relaxed text-[var(--nm-muted)]" lang="cs"><MathText text={c.back} /></p>
            {c.equation && (
              <MathFormula tex={c.equation} display className="mt-2 text-sm" label={`Vzorec: ${c.front}`} />
            )}
          </NeuCard>
        ))}
      </div>
      <div className="flex flex-wrap gap-2">
        <Link to="/ladder" className="obs-link">{t("Otevřít žebříček")}</Link>
        <Link to="/lab" className="obs-link">{t("Otevřít laboratoř")}</Link>
      </div>
    </div>
  );
}

// ---------- Stránka ----------

export default function LearnPage() {
  const { t, language } = useI18n();
  const [params, setParams] = useSearchParams();
  const tab = params.get("tab") || "quiz";
  const setTab = (id: string): void => { setParams((p) => { p.set("tab", id); return p; }, { replace: true }); };
  const panels: { id: string; label: string; render: () => ReactElement }[] = [
    { id: "quiz", label: t("Kvízy"), render: () => <QuizTab /> },
    { id: "glossary", label: t("Glosář"), render: () => <GlossaryTab /> },
    { id: "zoo", label: t("Částice"), render: () => <ZooTab /> },
    { id: "timeline", label: t("Časová osa"), render: () => <TimelineTab /> },
    { id: "concepts", label: t("Koncepty"), render: () => <ConceptsTab /> },
    { id: "atlas", label: t("Vědecký atlas"), render: () => <ScientificAtlas /> },
  ];
  const activeTab = panels.some((pn) => pn.id === tab) ? tab : "quiz";
  return (
    <section className="instrument-page field-guide mx-auto w-full max-w-5xl">
      <SectionHeader
        level={1}
        eyebrow={t("Výuka")}
        title={t("Učení")}
        subtitle={activeTab === "atlas"
          ? (language === "en" ? "How do we tell observations from predictions?" : "Co je pozorování a co předpověď modelu?")
          : language === "en"
            ? `${QUIZ_CARDS.length} cards · ${GLOSSARY_TERMS.length} terms · PDG 2024 · local spaced repetition.`
            : `${QUIZ_CARDS.length} karet · ${GLOSSARY_TERMS.length} pojmů · PDG 2024 · lokální opakování.`}
        icon={GraduationCapIcon}
      />
      <NeuTabs
        active={activeTab}
        onChange={setTab}
        ariaLabel={t("Režimy učení")}
        tabs={panels.map((pn, i) => ({ id: pn.id, label: pn.label, icon: [GraduationCapIcon, Book, Atom, Clock, Sparkle, Book][i] }))}
      />
      {panels.map((pn) => (
        <div
          key={pn.id}
          role="tabpanel"
          id={`neu-tabpanel-${pn.id}`}
          aria-labelledby={`neu-tab-${pn.id}`}
          hidden={activeTab !== pn.id}
          tabIndex={0}
        >
          <h2 className="sr-only">{pn.label}</h2>
          {activeTab === pn.id && pn.render()}
        </div>
      ))}
      {activeTab !== "atlas" && <>
        <p className="reader-note">{language === "en"
          ? "Concepts and cards are summaries, not proofs. Formulas and values are sourced; missing uncertainties are not zero."
          : "Koncepty a karty jsou shrnutí, ne důkaz. Vzorce a čísla mají zdroj, nejistota není nahrazena nulou."}</p>
        <p className="obs-source">{language === "en"
          ? "Sources: PDG 2024 · Planck 2018 · SM-2 · progress is stored only in this browser (localStorage), without sync."
          : "Zdroje: PDG 2024 · Planck 2018 · SM-2 · pokrok uložený jen v prohlížeči (localStorage), bez synchronizace."}</p>
      </>}
    </section>
  );
}
