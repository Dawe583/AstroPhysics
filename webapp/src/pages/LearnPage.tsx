import {memo, useEffect, useMemo, useState} from "react";
import { Link } from "react-router-dom";
import {
  GraduationCapIcon, Book, Atom, Clock, Sparkle, MagnifyingGlass, Eye,
  ArrowClockwise, CheckCircle,
} from "@/lib/icons";
import {
  SectionHeader, NeuCard, NeuTabs, NeuInput, NeuButton, NeuBadge, NeuModal, MathFormula,
} from "@/components/ui";
import { GLOSSARY_TERMS } from "@/lib/learn/glossary";
import { QUIZ_CARDS, quizTopics, type QuizCard, type QuizCardKind } from "@/lib/learn/quizbank";
import {
  loadSrsStore, saveSrsStore, gradeCard, countDue, masteredCount, resetSrs,
  MASTERED_INTERVAL_DAYS, type SrsGrade, type SrsStore,
} from "@/lib/learn/srs";
import {
  generationColumns, gaugeBosons, higgsParticle, hypotheticalParticles,
  massDisplay, chargeDisplay, spinDisplay, displaySymbol, particleWidth,
  type Particle,
} from "@/lib/learn/particles";
import { timelineByDecade, timelineTracks, TRACK_LABELS } from "@/lib/learn/timeline";

const KIND_LABEL: Record<QuizCardKind, string> = {
  definition: "Definice",
  formula: "Vzorec",
  number: "Číselný check",
  concept: "Koncept",
};

// ---------- Kvízy ----------

const GRADES: { id: SrsGrade; label: string; hint: string }[] = [
  { id: "again", label: "Znovu", hint: "Nevěděl jsem" },
  { id: "hard", label: "Těžké", hint: "S námahou" },
  { id: "good", label: "Dobře", hint: "OK" },
  { id: "easy", label: "Lehké", hint: "Hned" },
];

function buildQueue(store: SrsStore, topic: string | null, now: number): string[] {
  const cards = topic ? QUIZ_CARDS.filter((c) => c.topic === topic) : QUIZ_CARDS;
  const due = cards.filter((c) => {
    const s = store.cards[c.id];
    return !s || s.dueAt <= now;
  });
  const order = new Map(QUIZ_CARDS.map((c, i) => [c.id, i]));
  due.sort((a, b) => (order.get(a.id) ?? 0) - (order.get(b.id) ?? 0));
  return due.map((c) => c.id);
}

function QuizTab() {
  const [store, setStore] = useState<SrsStore>(() => loadSrsStore());
  const [topic, setTopic] = useState<string | null>(null);
  const [queue, setQueue] = useState<string[]>(() => buildQueue(loadSrsStore(), null, Date.now()));
  const [revealed, setRevealed] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);

  useEffect(() => {
    setQueue(buildQueue(store, topic, Date.now()));
    setRevealed(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [topic]);

  const total = queue.length;
  const current: QuizCard | undefined = queue.length > 0 ? QUIZ_CARDS.find((c) => c.id === queue[0]) : undefined;
  const topics = useMemo(() => quizTopics(), []);
  const allIds = useMemo(() => QUIZ_CARDS.map((c) => c.id), []);
  const due = countDue(store, topic ? QUIZ_CARDS.filter((c) => c.topic === topic).map((c) => c.id) : allIds);
  const mastered = masteredCount(store, allIds);

  const grade = (g: SrsGrade): void => {
    if (!current) return;
    const next = gradeCard(store, current.id, g);
    setStore(next);
    saveSrsStore(next);
    setRevealed(false);
    setQueue((q) => {
      const rest = q.slice(1);
      if (g === "again") return [...rest, current.id];
      return rest.length > 0 ? rest : buildQueue(next, topic, Date.now());
    });
  };

  const doReset = (): void => {
    const fresh = resetSrs();
    setStore(fresh);
    setQueue(buildQueue(fresh, topic, Date.now()));
    setRevealed(false);
    setConfirmReset(false);
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        {[
          { l: "Ke zopakování", v: `${due}`, s: topic ?? "Vše" },
          { l: "Streak", v: `${store.streakDays}`, s: "dní v řadě" },
          { l: "Zvládnuto", v: `${mastered}`, s: `z ${QUIZ_CARDS.length}, interval ≥ ${MASTERED_INTERVAL_DAYS} d` },
        ].map((s) => (
          <div key={s.l} className="nm-inset rounded-xl px-3 py-2.5 text-center">
            <div className="tnum text-lg font-bold text-[var(--nm-text)]">{s.v}</div>
            <div className="mt-0.5 text-[11px] text-[var(--nm-muted)]">{s.l} · {s.s}</div>
          </div>
        ))}
      </div>

      <div className="flex flex-wrap gap-1.5">
        <NeuButton size="sm" variant={topic === null ? "primary" : "default"} onClick={() => setTopic(null)}>
          Vše ({countDue(store, allIds)})
        </NeuButton>
        {topics.map((t) => (
          <NeuButton key={t} size="sm" variant={topic === t ? "primary" : "default"} onClick={() => setTopic(t)}>
            {t} ({countDue(store, QUIZ_CARDS.filter((c) => c.topic === t).map((c) => c.id))})
          </NeuButton>
        ))}
      </div>

      {current ? (
        <NeuCard className="p-5 sm:p-6">
          <div className="mb-1 flex items-center justify-between text-xs text-[var(--nm-muted)]">
            <span><NeuBadge tone="neutral">{KIND_LABEL[current.kind]}</NeuBadge> <span className="ml-1">{current.topic}</span></span>
            <span className="tnum">{total} v sezení</span>
          </div>
          <p className="mt-3 text-xl font-medium text-[var(--nm-text)]">{current.front}</p>
          {!revealed ? (
            <>
              <p className="mt-1 text-[13px] text-[var(--nm-muted)]">Definuj / napiš vztah, pak se zkontroluj.</p>
              <NeuButton variant="primary" className="mt-4 w-full" icon={Eye} onClick={() => setRevealed(true)}>
                Ukázat odpověď
              </NeuButton>
            </>
          ) : (
            <>
              <p className="mt-3 border-t border-black/5 pt-3 text-[15px] leading-relaxed text-[var(--nm-text)] dark:border-white/10">
                {current.back}
              </p>
              {current.equation && (
                <MathFormula tex={current.equation} display className="mt-2 text-[15px]" label={`Rovnice: ${current.front}`} />
              )}
              <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4">
                {GRADES.map((g) => (
                  <NeuButton key={g.id} size="sm" onClick={() => grade(g.id)} title={g.hint}>
                    {g.label}
                  </NeuButton>
                ))}
              </div>
            </>
          )}
        </NeuCard>
      ) : (
        <NeuCard className="p-6 text-center">
          <CheckCircle size={28} className="mx-auto text-emerald-500" aria-hidden="true" />
          <p className="mt-2 font-medium text-[var(--nm-text)]">Hotovo — nic není splatného.</p>
          <p className="mt-1 text-[13px] text-[var(--nm-muted)]">Zkus jiné téma, nebo se vrať zítra. Streak roste s každým dnem hodnocení.</p>
        </NeuCard>
      )}

      <div className="flex items-center justify-between">
        <p className="text-xs text-[var(--nm-muted)]">Opakování podle SM-2 se ukládá do prohlížeče. Karty samotné zůstanou.</p>
        {confirmReset ? (
          <div className="flex gap-2">
            <NeuButton size="sm" variant="danger" onClick={doReset}>Opravdu resetovat</NeuButton>
            <NeuButton size="sm" onClick={() => setConfirmReset(false)}>Zpět</NeuButton>
          </div>
        ) : (
          <NeuButton size="sm" variant="ghost" icon={ArrowClockwise} onClick={() => setConfirmReset(true)}>
            Reset pokroku
          </NeuButton>
        )}
      </div>
    </div>
  );
}

// ---------- Glosář ----------

function GlossaryTab() {
  const [q, setQ] = useState("");
  const [cs, setCs] = useState(false);
  const list = useMemo(() => {
    const needle = q.trim().toLowerCase();
    if (!needle) return GLOSSARY_TERMS;
    return GLOSSARY_TERMS.filter((t) =>
      `${t.termEN} ${t.termCS} ${t.definitionEN} ${t.definitionCS}`.toLowerCase().includes(needle),
    );
  }, [q]);
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <div className="min-w-[200px] flex-1">
          <NeuInput value={q} onChange={setQ} placeholder="Hledat pojem…" icon={MagnifyingGlass} ariaLabel="Hledat v glosáři" />
        </div>
        <div className="flex gap-2">
          <NeuButton size="sm" variant={!cs ? "primary" : "default"} onClick={() => setCs(false)}>EN</NeuButton>
          <NeuButton size="sm" variant={cs ? "primary" : "default"} onClick={() => setCs(true)}>CS</NeuButton>
        </div>
      </div>
      <p className="text-xs text-[var(--nm-muted)]">{list.length} z {GLOSSARY_TERMS.length} pojmů</p>
      <div className="grid gap-3 sm:grid-cols-2">
        {list.map((t) => (
          <NeuCard key={t.id} className="p-4">
            <h4 className="text-sm font-semibold text-[var(--nm-text)]">{cs ? t.termCS : t.termEN}</h4>
            <p className="mt-1 text-[13px] leading-relaxed text-[var(--nm-muted)]">{cs ? t.definitionCS : t.definitionEN}</p>
          </NeuCard>
        ))}
      </div>
    </div>
  );
}

// ---------- Zoo ----------

function ParticleCell({ p, onOpen }: { p: Particle; onOpen: (p: Particle) => void }) {
  return (
    <button
      onClick={() => onOpen(p)}
      className="nm-raised-sm rounded-xl px-2 py-3 text-center transition-transform hover:scale-[1.03]"
      aria-label={`${p.name}, detail`}
    >
      <div className="text-xl font-bold text-[var(--nm-accent)]">{displaySymbol(p)}</div>
      <div className="mt-0.5 truncate text-[11px] font-medium text-[var(--nm-text)]">{p.name}</div>
      <div className="tnum text-[10px] text-[var(--nm-muted)]">{massDisplay(p)}</div>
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
  const rowNames = ["Kvark +2/3", "Kvark −1/3", "Nabitý lepton", "Neutrino"];
  return (
    <div className="space-y-5">
      <p className="text-[13px] text-[var(--nm-muted)]">Sloupce jsou generace, pak nosiče sil a skalár. Klepni na buňku pro detail (PDG 2024).</p>
      {[1, 2, 3].map((g, gi) => (
        <div key={g}>
          <h4 className="mb-2 text-xs font-bold uppercase tracking-widest text-[var(--nm-muted)]">Generace {["I", "II", "III"][gi]}</h4>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4">
            {labels.map((k, ri) => {
              const col = cols[gi];
              const p: Particle | undefined = k === "upQuark" ? col.upQuark : k === "downQuark" ? col.downQuark : k === "chargedLepton" ? col.chargedLepton : col.neutrino;
              if (!p) return <div key={k} />;
              return (
                <div key={k}>
                  <div className="mb-1 text-[10px] uppercase tracking-wide text-[var(--nm-muted)]">{rowNames[ri]}</div>
                  <ParticleCell p={p} onOpen={setOpen} />
                </div>
              );
            })}
          </div>
        </div>
      ))}
      <div>
        <h4 className="mb-2 text-xs font-bold uppercase tracking-widest text-[var(--nm-muted)]">Bosony</h4>
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4">
          {bosons.map((p) => <ParticleCell key={p.id} p={p} onOpen={setOpen} />)}
        </div>
      </div>
      <div className="grid gap-2 sm:grid-cols-2">
        {higgs && (
          <div>
            <h4 className="mb-2 text-xs font-bold uppercase tracking-widest text-[var(--nm-muted)]">Skalár</h4>
            <ParticleCell p={higgs} onOpen={setOpen} />
          </div>
        )}
        {hypo.length > 0 && (
          <div>
            <h4 className="mb-2 text-xs font-bold uppercase tracking-widest text-[var(--nm-muted)]">Nepozorováno</h4>
            <div className="grid gap-2">
              {hypo.map((p) => <ParticleCell key={p.id} p={p} onOpen={setOpen} />)}
            </div>
          </div>
        )}
      </div>
      <NeuModal open={open !== null} onClose={() => setOpen(null)} title={open ? open.name : ""}>
        {open && (
          <div className="space-y-2 text-sm">
            <div className="text-center text-4xl font-bold text-[var(--nm-accent)]">{displaySymbol(open)}</div>
            <dl className="grid grid-cols-1 gap-x-4 gap-y-1.5 sm:grid-cols-2">
              <dt className="text-[var(--nm-muted)]">Hmotnost</dt><dd className="tnum text-right">{massDisplay(open)}{open.massNote ? ` (${open.massNote})` : ""}</dd>
              <dt className="text-[var(--nm-muted)]">Náboj</dt><dd className="tnum text-right">{chargeDisplay(open)} e</dd>
              <dt className="text-[var(--nm-muted)]">Spin</dt><dd className="tnum text-right">{spinDisplay(open)}</dd>
              <dt className="text-[var(--nm-muted)]">Rodina</dt><dd className="text-right">{open.family}</dd>
              <dt className="text-[var(--nm-muted)]">Antičástice</dt><dd className="text-right">{open.antiparticle}</dd>
              <dt className="text-[var(--nm-muted)]">Objeveno</dt><dd className="tnum text-right">{open.discovered === 0 ? "nepozorováno" : open.discovered}</dd>
              {particleWidth(open.id) !== undefined && (
                <>
                  <dt className="text-[var(--nm-muted)]">Šířka Γ (PDG)</dt>
                  <dd className="tnum text-right">{particleWidth(open.id)} MeV</dd>
                </>
              )}
            </dl>
            <p className="border-t border-black/5 pt-2 text-[13px] leading-relaxed text-[var(--nm-muted)] dark:border-white/10">{open.blurb}</p>
          </div>
        )}
      </NeuModal>
    </div>
  );
}

// ---------- Timeline ----------

function TimelineTab() {
  const [track, setTrack] = useState<string | null>(null);
  const tracks = useMemo(() => timelineTracks(), []);
  const groups = useMemo(() => timelineByDecade(track), [track]);
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-1.5">
        <NeuButton size="sm" variant={track === null ? "primary" : "default"} onClick={() => setTrack(null)}>Vše</NeuButton>
        {tracks.map((t) => (
          <NeuButton key={t} size="sm" variant={track === t ? "primary" : "default"} onClick={() => setTrack(t)}>
            {TRACK_LABELS[t] ?? t}
          </NeuButton>
        ))}
      </div>
      {groups.map((g) => (
        <div key={g.decade}>
          <h4 className="tnum mb-2 text-xs font-bold uppercase tracking-widest text-[var(--nm-muted)]">{g.decade}. léta</h4>
          <div className="relative space-y-2 border-l-2 border-[var(--nm-accent)] pl-4">
            {g.items.map((e) => (
              <NeuCard key={e.id} className="p-3.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="tnum text-xs font-bold text-[var(--nm-accent)]">{e.year}</span>
                  <NeuBadge tone="neutral">{TRACK_LABELS[e.track] ?? e.track}</NeuBadge>
                </div>
                <h5 className="mt-1 text-sm font-semibold text-[var(--nm-text)]">{e.title}</h5>
                <p className="mt-0.5 text-[13px] text-[var(--nm-muted)]">{e.text}</p>
                {e.equation && (
                  <MathFormula
                    tex={e.equation}
                    display
                    className="mt-2 text-[13px]"
                    label={`Rovnice časové osy: ${e.title}`}
                  />
                )}
              </NeuCard>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

// ---------- Koncepty ----------

function ConceptsTab() {
  const concepts = useMemo(() => QUIZ_CARDS.filter((c) => c.kind === "concept"), []);
  return (
    <div className="space-y-3">
      <p className="text-[13px] text-[var(--nm-muted)]">
        Koncepty z KnowledgeBase — argumenty k zapamatování. Prolinky vedou na žebříček a laboratoř.
      </p>
      <div className="grid gap-3 sm:grid-cols-2">
        {concepts.map((c) => (
          <NeuCard key={c.id} className="p-4">
            <h4 className="text-sm font-semibold text-[var(--nm-text)]">{c.front}</h4>
            <p className="mt-1 text-[13px] leading-relaxed text-[var(--nm-muted)]">{c.back}</p>
            {c.equation && (
              <MathFormula tex={c.equation} display className="mt-2 text-[13px]" label={`Rovnice konceptu: ${c.front}`} />
            )}
          </NeuCard>
        ))}
      </div>
      <div className="flex flex-wrap gap-2">
        <Link to="/ladder" className="nm-btn inline-flex items-center justify-center rounded-full px-4 py-2 text-[13px] font-medium">Otevřít žebříček</Link>
        <Link to="/lab" className="nm-btn inline-flex items-center justify-center rounded-full px-4 py-2 text-[13px] font-medium">Otevřít laboratoř</Link>
      </div>
    </div>
  );
}

// ---------- Stránka ----------

function LearnPage() {
  const [tab, setTab] = useState("quiz");
  return (
    <div className="mx-auto w-full max-w-4xl space-y-6 pb-24">
      <SectionHeader
        eyebrow="Výuka"
        title="Learn"
        subtitle={`${QUIZ_CARDS.length} karet · ${GLOSSARY_TERMS.length} pojmů · zoo · osa času.`}
        icon={GraduationCapIcon}
      />
      <NeuTabs
        active={tab}
        onChange={setTab}
        tabs={[
          { id: "quiz", label: "Kvízy", icon: GraduationCapIcon },
          { id: "glossary", label: "Glosář", icon: Book },
          { id: "zoo", label: "Zoo", icon: Atom },
          { id: "timeline", label: "Osa", icon: Clock },
          { id: "concepts", label: "Koncepty", icon: Sparkle },
        ]}
      />
      {tab === "quiz" && <QuizTab />}
      {tab === "glossary" && <GlossaryTab />}
      {tab === "zoo" && <ZooTab />}
      {tab === "timeline" && <TimelineTab />}
      {tab === "concepts" && <ConceptsTab />}
    </div>
  );
}

export default memo(LearnPage);
