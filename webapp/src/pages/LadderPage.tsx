import { useMemo, useState } from "react";
import { ListChecks, Flask, Eye, Info, CheckCircle, X } from "@/lib/icons";
import { SectionHeader, NeuCard, NeuInput, NeuButton, NeuBadge } from "@/components/ui";
import { MathFormula } from "@/components/ui/MathFormula";
import { MathText } from "@/components/ui/MathText";
import {
  PLANCK_H0,
  SHOES_H0,
  PLANCK_OMEGA_M,
  PLANCK_OMEGA_LAMBDA,
  parallaxDistanceParsec,
  cepheidAbsoluteMagnitude,
  typeIaPeakAbsoluteMagnitude,
  distanceFromModulus,
  distanceUncertaintyFraction,
  tullyFisherAbsoluteMagnitude,
  TULLY_FISHER_SCATTER_MAGNITUDES,
  TYPE_IA_SCATTER_MAGNITUDES,
  hubbleRecessionVelocity,
  hubbleDistanceHorizonMpc,
  hubbleTimeGyr,
  comovingDistanceMpc,
  luminosityDistanceMpc,
  lookbackTimeGyr,
  angularDiameterDistanceMpc,
  redshiftOfMaximumAngularDiameterDistance,
  gaiaTenPercentHorizonParsec,
  runLadderChecks,
} from "@/lib/astro/ladder";
import { useI18n } from "@/lib/i18n/store";
import { localeTagFor } from "@/lib/utils";

function sup(e: number): string {
  const map: Record<string, string> = { "-": "⁻", "0": "⁰", "1": "¹", "2": "²", "3": "³", "4": "⁴", "5": "⁵", "6": "⁶", "7": "⁷", "8": "⁸", "9": "⁹" };
  return String(e).split("").map((c) => map[c] ?? c).join("");
}

function NumField({ label, value, onChange, unit }: { label: string; value: string; onChange: (v: string) => void; unit?: string }) {
  return (
    <div className="min-w-[140px] flex-1">
      <NeuInput label={unit ? `${label} [${unit}]` : label} value={value} onChange={onChange} type="number" />
    </div>
  );
}

function RungShell({ n, title, range, relationTex, children }: { n: number; title: string; range: string; relationTex: string; children: React.ReactNode }) {
  const t = useI18n((s) => s.t);
  return (
    <NeuCard className="p-5 sm:p-6">
      <div className="mb-1 flex items-center gap-3">
        <span className="nm-inset flex h-9 w-9 items-center justify-center rounded-full text-sm font-bold text-[var(--nm-accent)]">{n}</span>
        <div>
          <h3 className="text-base font-semibold text-[var(--nm-text)]" lang="cs">{title}</h3>
          <p className="text-xs text-[var(--nm-muted)]" lang="cs">{range}</p>
        </div>
      </div>
      <MathFormula tex={relationTex} display className="my-3 text-[15px]" label={t("Vztah: {title}", { title })} />
      {children}
    </NeuCard>
  );
}

function Breaks({ text }: { text: string }) {
  const t = useI18n((s) => s.t);
  return (
    <p className="mt-3 flex gap-2 text-[13px] leading-relaxed text-[var(--nm-muted)]">
      <Eye size={15} className="mt-0.5 shrink-0" aria-hidden="true" />
      <span><strong className="text-[var(--nm-text)]">{t("Co to rozbije: ")}</strong><span lang="cs">{text}</span></span>
    </p>
  );
}

function Handoff({ text }: { text: string }) {
  const t = useI18n((s) => s.t);
  return (
    <p className="mt-1.5 flex gap-2 text-[13px] leading-relaxed text-[var(--nm-muted)]">
      <Info size={15} className="mt-0.5 shrink-0" aria-hidden="true" />
      <span><strong className="text-[var(--nm-text)]">{t("Kalibrace: ")}</strong><span lang="cs">{text}</span></span>
    </p>
  );
}

function ResultLine({ label, value, check }: { label: string; value: string; check?: string }) {
  return (
    <div className="flex flex-wrap items-baseline justify-between gap-2 border-t border-black/5 pt-2 text-sm dark:border-white/10">
      <span className="text-[var(--nm-muted)]">{label}</span>
      <span className="tnum font-semibold text-[var(--nm-text)]">
        {value} {check && <span className="ml-1 text-xs font-normal text-[var(--nm-green)]">✓ {check}</span>}
      </span>
    </div>
  );
}

export default function LadderPage() {
  const language = useI18n((s) => s.language);
  const t = useI18n((s) => s.t);
  const localeTag = localeTagFor(language);
  const fmt = (v: number, digits = 3): string => {
    if (!Number.isFinite(v)) return "—";
    if (v !== 0 && (Math.abs(v) >= 1e6 || Math.abs(v) < 1e-3)) {
      const e = Math.floor(Math.log10(Math.abs(v)));
      const m = v / Math.pow(10, e);
      return `${m.toFixed(2)}×10${sup(e)}`;
    }
    return v.toLocaleString(localeTag, { maximumFractionDigits: digits });
  };
  const texNumber = (v: number, digits = 2): string => fmt(v, digits).replace(",", "{,}");
  const [parMas, setParMas] = useState("100");
  const [cepP, setCepP] = useState("10");
  const [snMu, setSnMu] = useState("35");
  const [tfV, setTfV] = useState("220");
  const [hubD, setHubD] = useState("100");
  const [h0sel, setH0sel] = useState<"planck" | "shoes">("planck");
  const h0 = h0sel === "planck" ? PLANCK_H0 : SHOES_H0;

  const checks = useMemo(() => runLadderChecks(), []);
  const allPass = checks.every((c) => c.passed);

  const parD = parallaxDistanceParsec(Number(parMas) / 1000);
  const cepM = cepheidAbsoluteMagnitude(Number(cepP));
  const snD = distanceFromModulus(Number(snMu));
  const tfM = tullyFisherAbsoluteMagnitude(Number(tfV));
  const hubV = hubbleRecessionVelocity(Number(hubD), h0);

  const tensionPct = ((SHOES_H0 - PLANCK_H0) / PLANCK_H0) * 100;
  const h0Difference = texNumber(SHOES_H0 - PLANCK_H0);
  const h0TensionPercent = texNumber(tensionPct, 1);
  const peak = redshiftOfMaximumAngularDiameterDistance();

  return (
    <div className="mx-auto w-full max-w-3xl space-y-6 pb-24">
      <SectionHeader level={1}
        eyebrow={t("Kosmologie")}
        title={t("Žebříček vzdáleností")}
        subtitle={t("Pět příček od paralaxy k Hubbleovu toku — každá kalibrovaná tou předchozí.")}
        icon={ListChecks}
      />
      <h2 className="sr-only">{t("Žebříček vzdáleností")}</h2>

      <RungShell n={1} title="Radar a paralaxa" range="AU až po ~5\u00A0kpc (Gaia 10% horizont)" relationTex="d\,[\mathrm{pc}] = 1 / p\,[^{\prime\prime}]">
        <div className="flex flex-wrap gap-3">
          <NumField label={t("Paralaxa")} unit="mas" value={parMas} onChange={setParMas} />
        </div>
        <div className="mt-2 space-y-1">
          <ResultLine label={t("Vzdálenost")} value={`${fmt(parD)}\u00A0pc`} check={Math.abs(parD - 10) < 1e-9 ? "10\u00A0mas ⇒ 100\u00A0pc" : undefined} />
          <ResultLine label={t("Gaia 10% horizont")} value={`${fmt(gaiaTenPercentHorizonParsec())}\u00A0pc`} />
        </div>
        <Breaks text="Pod ~0,02\u00A0mas je paralaxa neměřitelná (i záporná měření jsou jen šum) — pak musí nastoupit cefeidy." />
        <Handoff text="Žádná: definice parsecu z 1\u00A0AU. Základ, o který se opírá vše ostatní." />
      </RungShell>

      <RungShell n={2} title="Cefeidy" range="10² pc až ~40\u00A0Mpc (HST)" relationTex="M_V = -2.81\log_{10}(P/\mathrm{den}) - 1.43">
        <div className="flex flex-wrap gap-3">
          <NumField label={t("Perioda")} unit={t("dny")} value={cepP} onChange={setCepP} />
        </div>
        <div className="mt-2 space-y-1">
          <ResultLine label={t("Absolutní magnituda")} value={Number.isFinite(cepM) ? cepM.toFixed(2) + " mag" : "—"} check={Math.abs(cepM + 4.24) < 0.005 ? t("P = 10\u00A0d ⇒ M = −4,24") : undefined} />
        </div>
        <Breaks text="Bez metalicity a extinkce; jen klasické (populace I) cefeidy ~1–100\u00A0d. Rozptyl desetiny magnitudy." />
        <Handoff text="Nulový bod z Hipparcos trigonometrických paralax — kalibrace příčkou 1 (Feast & Catchpole 1997)." />
      </RungShell>

      <RungShell n={3} title="Supernovy Ia" range="10⁶ pc až D_L(z = 1,914)" relationTex="M_B = -19.3">
        <div className="flex flex-wrap gap-3">
          <NumField label={t("Modul vzdálenosti μ")} unit="mag" value={snMu} onChange={setSnMu} />
        </div>
        <div className="mt-2 space-y-1">
          <ResultLine label={t("Vzdálenost")} value={`${fmt(snD)}\u00A0pc`} />
          <ResultLine label={t("Rozptyl 0,15\u00A0mag")} value={t("≈ {pct}\u00A0% vzdálenosti", { pct: (distanceUncertaintyFraction(TYPE_IA_SCATTER_MAGNITUDES) * 100).toFixed(1) })} check={t("7% svíčka")} />
          <ResultLine label={t("Fiducialní maximum")} value={`${typeIaPeakAbsoluteMagnitude().toFixed(1)}\u00A0mag`} />
        </div>
        <Breaks text="Pekuliární podtypy (91bg, 91T, super-Chandra) nejsou standardizovatelné; nutné spektroskopické potvrzení." />
        <Handoff text="Kalibrace cefeidami v hostitelských galaxiích (SH0ES: M_B = −19,253 ± 0,027)." />
      </RungShell>

      <RungShell n={4} title="Tully-Fisher" range="5×10⁶ až 1,5×10⁸ pc" relationTex="M = M_{MW} - 2.5\alpha\log_{10}(v / (220\,\mathrm{km\,s^{-1}}))">
        <div className="flex flex-wrap gap-3">
          <NumField label={t("Rotační rychlost")} unit="km/s" value={tfV} onChange={setTfV} />
        </div>
        <div className="mt-2 space-y-1">
          <ResultLine label={t("Absolutní magnituda (α = 4)")} value={Number.isFinite(tfM) ? tfM.toFixed(2) + " mag" : "—"} />
          <ResultLine label={t("Rozptyl 0,4\u00A0mag")} value={t("≈ {pct}\u00A0% vzdálenosti", { pct: (distanceUncertaintyFraction(TULLY_FISHER_SCATTER_MAGNITUDES) * 100).toFixed(0) })} check={t("20% odhad")} />
        </div>
        <Breaks text="Jen rotačně podpírané disky ~50–400\u00A0km/s; eliptické galaxie potřebují Faber-Jackson. Nutná korekce na sklon." />
        <Handoff text="Kotva na fotometrii jedné galaxie — Mléčné dráhy (M_MW ≈ −20,94 z M_☉ a L). V tom je síla i slabina žebříčku." />
      </RungShell>

      <RungShell n={5} title="Hubbleův tok" range="7×10⁷ pc až D_L(z = 6)" relationTex="v = H_0 d">
        <div className="flex flex-wrap items-end gap-3">
          <NumField label={t("Vzdálenost")} unit="Mpc" value={hubD} onChange={setHubD} />
          <div className="flex gap-2 pb-1">
            <NeuButton size="sm" variant={h0sel === "planck" ? "primary" : "default"} onClick={() => setH0sel("planck")}>Planck {PLANCK_H0}</NeuButton>
            <NeuButton size="sm" variant={h0sel === "shoes" ? "primary" : "default"} onClick={() => setH0sel("shoes")}>SH0ES {SHOES_H0}</NeuButton>
          </div>
        </div>
        <div className="mt-2 space-y-1">
          <ResultLine label={t("Recesní rychlost")} value={`${fmt(hubV, 1)}\u00A0km/s`} />
          <ResultLine label="D_C (z = 1)" value={`${fmt(comovingDistanceMpc(1, h0), 0)}\u00A0Mpc`} />
          <ResultLine label="D_L (z = 1)" value={`${fmt(luminosityDistanceMpc(1, h0), 0)}\u00A0Mpc`} />
          <ResultLine label="Lookback (z = 1)" value={`${fmt(lookbackTimeGyr(1, h0), 2)}\u00A0Gyr`} />
        </div>
        <Breaks text="Pod ~70\u00A0Mpc přehluší tok pekuliární rychlosti; nad z ≈ 0,1 lineární zákon neplatí — jen plný integrál (Hogg)." />
        <Handoff text="Kalibrace supernovami Ia — a právě zde se Planck a SH0ES rozcházejí: Hubble tension." />
      </RungShell>

      <NeuCard className="p-5 sm:p-6">
        <h3 className="mb-1 flex items-center gap-2 text-base font-semibold text-[var(--nm-text)]">
          <Flask size={18} aria-hidden="true" /> {t("Kosmologie: Planck vs SH0ES")}
        </h3>
        <p className="mb-3 text-[13px] text-[var(--nm-muted)]" lang="cs">
          <MathText text={`Přepínač \\(H_0\\) výše mění 5. příčku. Rozdíl \\(\\Delta H_0 = ${h0Difference}\\,\\mathrm{km\\,s^{-1}\\,Mpc^{-1}}\\) je \\(${h0TensionPercent}\\,\\%\\) — v tom žije celá Hubble tension.`} lang="cs" />
        </p>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {[
            { l: "H₀ (Planck)", v: <MathFormula tex={`H_0^{\\mathrm{Planck}} = ${texNumber(PLANCK_H0)} \\pm ${texNumber(0.54)}\\,\\mathrm{km\\,s^{-1}\\,Mpc^{-1}}`} label={`H₀ (Planck): ${fmt(PLANCK_H0, 2)} ± ${fmt(0.54, 2)} km/s/Mpc`} /> },
            { l: "H₀ (SH0ES)", v: <MathFormula tex={`H_0^{\\mathrm{SH0ES}} = ${texNumber(SHOES_H0)} \\pm ${texNumber(1.04)}\\,\\mathrm{km\\,s^{-1}\\,Mpc^{-1}}`} label={`H₀ (SH0ES): ${fmt(SHOES_H0, 2)} ± ${fmt(1.04, 2)} km/s/Mpc`} /> },
            { l: t("Hubbleova délka"), v: `${fmt(hubbleDistanceHorizonMpc(h0), 0)}\u00A0Mpc` },
            { l: t("Hubbleův čas"), v: `${fmt(hubbleTimeGyr(h0), 2)}\u00A0Gyr` },
          ].map((s) => (
            <div key={s.l} className="nm-inset rounded-xl px-3 py-2.5 text-center">
              <div className="tnum text-sm font-bold text-[var(--nm-text)]">{s.v}</div>
              <div className="mt-0.5 text-[11px] text-[var(--nm-muted)]">{s.l}</div>
            </div>
          ))}
        </div>
        <div className="mt-3 space-y-1">
          <ResultLine label={t("D_A vrcholí při")} value={Number.isFinite(peak) ? `z ≈ ${peak.toFixed(2)}` : "—"} />
          <ResultLine label={t("D_A (z = 2,3)")} value={`${fmt(angularDiameterDistanceMpc(2.3, h0), 0)}\u00A0Mpc`} check="D_L/D_A = (1+z)²" />
          <ResultLine label="Ω_m / Ω_Λ" value={`${PLANCK_OMEGA_M} / ${PLANCK_OMEGA_LAMBDA.toFixed(4)}`} />
        </div>
      </NeuCard>

      <NeuCard className="p-5 sm:p-6">
        <h3 className="mb-3 flex items-center gap-2 text-base font-semibold text-[var(--nm-text)]">
          <ListChecks size={18} aria-hidden="true" /> {t("Kontrolní identity")}
          <NeuBadge tone={allPass ? "green" : "red"}>{allPass ? t("VŠE PASS") : t("NĚCO FAIL")}</NeuBadge>
        </h3>
        <ul className="space-y-1.5">
          {checks.map((c) => (
            <li key={c.label} className="flex items-start gap-2 text-[13px] text-[var(--nm-muted)]">
              {c.passed
                ? <CheckCircle size={15} className="mt-0.5 shrink-0 text-[var(--nm-green)]" aria-hidden="true" />
                : <X size={15} className="mt-0.5 shrink-0 text-red-500" aria-hidden="true" />}
              <span className="sr-only">({c.passed ? "pass" : "fail"})</span>
              <span>{t(c.label)}</span>
            </li>
          ))}
        </ul>
      </NeuCard>

      <NeuCard className="p-5 sm:p-6">
        <h3 className="mb-2 text-base font-semibold text-[var(--nm-text)]">{t("Zdroje")}</h3>
        <ul className="list-disc space-y-1 pl-5 text-[13px] text-[var(--nm-muted)]">
          <li>Feast &amp; Catchpole, MNRAS 286, L1 (1997) — nulový bod cefeid z Hipparcos.</li>
          <li>Phillips, ApJ 413, L105 (1993) — korekce tvaru křivky SNe Ia.</li>
          <li>Riess et al. (SH0ES), ApJL 934, L7 (2022) — H₀ = 73,04 ± 1,04.</li>
          <li>Planck Collaboration, A&amp;A 641, A6 (2020), Tab. 2 — H₀ = 67,36, Ω_m = 0,3153.</li>
          <li>Hogg, astro-ph/9905116 — míry vzdálenosti v kosmologii.</li>
        </ul>
      </NeuCard>
    </div>
  );
}
