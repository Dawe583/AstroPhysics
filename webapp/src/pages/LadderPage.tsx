import { useMemo, useState } from "react";
import { ListChecks, Flask, Eye, Info, CheckCircle, X } from "@/lib/icons";
import { SectionHeader, NeuCard, NeuInput, NeuButton, NeuBadge } from "@/components/ui";
import { MathFormula } from "@/components/ui/MathFormula";
import {
  PLANCK_H0,
  PLANCK_H0_SIGMA,
  SHOES_H0,
  SHOES_H0_SIGMA,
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
import { ScaleIndex } from "./ScaleIndex";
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

function RungShell({ n, active, title, range, source, relationTex, children }: {
  n: number; active: number; title: string; range: string; source: string;
  relationTex: string; children: React.ReactNode;
}) {
  const { t, language } = useI18n();
  const index = n - 1;
  return (
    <section className="distance-reader" hidden={index !== active} role="tabpanel"
      id={"method-panel-" + index} aria-labelledby={"method-tab-" + index} tabIndex={0}>
      <div className="distance-relation min-w-0">
        <span className="atlas-kicker">{language === "en" ? "Method" : "Metoda"} {String(n).padStart(2, "0")} / 05</span>
        <h2>{title}</h2>
        <p>{range}</p>
        <MathFormula tex={relationTex} display label={t("Vztah: {title}", { title })} />
        {(n === 2 || n === 4) && <small className="distance-pan">
          {language === "en" ? "Long formula? Swipe or use ← →." : "Dlouhý vzorec posuneš prstem nebo ← →."}
        </small>}
        <p className="distance-source"><strong>{language === "en" ? "Basis" : "Východisko"}</strong>{source}</p>
      </div>
      <div className="distance-lab">{children}</div>
    </section>
  );
}

function Breaks({ text }: { text: string }) {
  const t = useI18n((s) => s.t);
  return (
    <p className="mt-3 flex gap-2 text-sm leading-relaxed text-[var(--nm-muted)]">
      <Eye size={15} className="mt-0.5 shrink-0" aria-hidden="true" />
      <span><strong className="text-[var(--nm-text)]">{t("Co to rozbije: ")}</strong><span>{text}</span></span>
    </p>
  );
}

function Handoff({ text }: { text: string }) {
  const t = useI18n((s) => s.t);
  return (
    <p className="mt-1.5 flex gap-2 text-sm leading-relaxed text-[var(--nm-muted)]">
      <Info size={15} className="mt-0.5 shrink-0" aria-hidden="true" />
      <span><strong className="text-[var(--nm-text)]">{t("Kalibrace: ")}</strong><span>{text}</span></span>
    </p>
  );
}

function ResultLine({ label, value, check }: { label: string; value: string; check?: string }) {
  return (
    <div className="distance-line">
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
  const en = language === "en";
  const [active, setActive] = useState(0);
  const localeTag = localeTagFor(language);
  const fmt = (v: number, digits = 3): string => {
    if (!Number.isFinite(v)) return "—";
    if (v !== 0 && (Math.abs(v) >= 1e6 || Math.abs(v) < 1e-3)) {
      const e = Math.floor(Math.log10(Math.abs(v)));
      const m = v / Math.pow(10, e);
      return `${m.toLocaleString(localeTag, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}×10${sup(e)}`;
    }
    return v.toLocaleString(localeTag, { maximumFractionDigits: digits });
  };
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
  const snD = snMu === "" ? NaN : distanceFromModulus(Number(snMu));
  const tfM = tullyFisherAbsoluteMagnitude(Number(tfV));
  const hubV = hubD === "" ? NaN : hubbleRecessionVelocity(Number(hubD), h0);

  const tensionPct = ((SHOES_H0 - PLANCK_H0) / PLANCK_H0) * 100;
  const peak = redshiftOfMaximumAngularDiameterDistance();

  const reading = (value: number, unit: string, digits = 3) =>
    Number.isFinite(value) ? fmt(value, digits) + "\u00A0" + unit : "—";
  const methods = [
    { title: en ? "Parallax" : "Paralaxa", detail: reading(parD, "pc") },
    { title: en ? "Cepheids" : "Cefeidy", detail: reading(cepM, "mag", 2) },
    { title: en ? "Type Ia" : "Supernovy Ia", detail: reading(snD, "pc") },
    { title: "Tully–Fisher", detail: reading(tfM, "mag", 2) },
    { title: en ? "Hubble flow" : "Hubbleův tok", detail: reading(hubV, "km/s", 1) },
  ];
  return (
    <div className="scale-route distance-desk">
      <SectionHeader level={1}
        eyebrow={t("Kosmologie")}
        title={t("Žebříček vzdáleností")}
        subtitle={t("Pět příček od paralaxy k Hubbleovu toku — každá kalibrovaná tou předchozí.")}
        icon={ListChecks}
      />
      <ScaleIndex name="method" label={en ? "Measurement method" : "Metoda měření"}
        selected={active} onSelect={setActive} entries={methods} />

      <RungShell n={1} active={active} title={en ? "Radar and parallax" : "Radar a paralaxa"}
        range={en ? "AU to ~5 kpc (Gaia 10% horizon)" : "AU až po ~5 kpc (Gaia 10% horizont)"}
        source={en ? "Parsec definition · 1 AU, 1 arcsecond" : "Definice parseku · 1 AU, 1 oblouková vteřina"}
        relationTex="d\,[\mathrm{pc}] = 1 / p\,[^{\prime\prime}]">
        <div className="flex flex-wrap gap-3">
          <NumField label={t("Paralaxa")} unit="mas" value={parMas} onChange={setParMas} />
        </div>
        <div className="distance-results" aria-live="polite" aria-atomic="true">
          <ResultLine label={t("Vzdálenost")} value={methods[0].detail} check={Number(parMas) === 100 ? "100\u00A0mas ⇒ 10\u00A0pc" : Number(parMas) === 10 ? "10\u00A0mas ⇒ 100\u00A0pc" : undefined} />
          <ResultLine label={t("Gaia 10% horizont")} value={`${fmt(gaiaTenPercentHorizonParsec())}\u00A0pc`} />
        </div>
        <Breaks text={en ? "Below about 0.02 mas, the example treats parallax as noise dominated. Negative measurements can occur. The next rung uses Cepheids." : "Pod ~0,02\u00A0mas je paralaxa neměřitelná (i záporná měření jsou jen šum) — pak musí nastoupit cefeidy."} />
        <Handoff text={en ? "No earlier rung: the parsec is defined geometrically using 1 AU." : "Žádná: definice parsecu z 1\u00A0AU. Základ, o který se opírá vše ostatní."} />
      </RungShell>

      <RungShell n={2} active={active} title={methods[1].title} range={en ? "10² pc to ~40 Mpc (HST)" : "10² pc až ~40 Mpc (HST)"}
        source="Feast & Catchpole (1997) · Hipparcos"
        relationTex="M_V = -2.81\log_{10}(P/\mathrm{den}) - 1.43">
        <div className="flex flex-wrap gap-3">
          <NumField label={t("Perioda")} unit={t("dny")} value={cepP} onChange={setCepP} />
        </div>
        <div className="distance-results" aria-live="polite" aria-atomic="true">
          <ResultLine label={t("Absolutní magnituda")} value={methods[1].detail} check={Math.abs(cepM + 4.24) < 0.005 ? t("P = 10\u00A0d ⇒ M = −4,24") : undefined} />
        </div>
        <Breaks text={en ? "This relation is for classical Population I Cepheids with periods of about 1–100 days. It omits metallicity and extinction; scatter is of order tenths of a magnitude." : "Bez metalicity a extinkce; jen klasické (populace I) cefeidy ~1–100\u00A0d. Rozptyl desetiny magnitudy."} />
        <Handoff text={en ? "Hipparcos trigonometric parallaxes set the zero point via rung 1 (Feast & Catchpole 1997)." : "Nulový bod z Hipparcos trigonometrických paralax — kalibrace příčkou 1 (Feast & Catchpole 1997)."} />
      </RungShell>

      <RungShell n={3} active={active} title={en ? "Type Ia supernovae" : "Supernovy Ia"} range={en ? "10⁶ pc to D_L(z = 1.914)" : "10⁶ pc až D_L(z = 1,914)"}
        source="Phillips (1993) · Riess et al. (2022)"
        relationTex="M_B = -19.3">
        <div className="flex flex-wrap gap-3">
          <NumField label={t("Modul vzdálenosti μ")} unit="mag" value={snMu} onChange={setSnMu} />
        </div>
        <div className="distance-results" aria-live="polite" aria-atomic="true">
          <ResultLine label={t("Vzdálenost")} value={methods[2].detail} />
          <ResultLine label={t("Rozptyl 0,15\u00A0mag")} value={t("≈ {pct}\u00A0% vzdálenosti", { pct: (distanceUncertaintyFraction(TYPE_IA_SCATTER_MAGNITUDES) * 100).toFixed(1) })} check={t("7% svíčka")} />
          <ResultLine label={t("Fiducialní maximum")} value={`${typeIaPeakAbsoluteMagnitude().toFixed(1)}\u00A0mag`} />
        </div>
        <Breaks text={en ? "Unusual subtypes (91bg, 91T, super-Chandra) fall outside this standardisation. Spectroscopic confirmation is needed." : "Pekuliární podtypy (91bg, 91T, super-Chandra) nejsou standardizovatelné; nutné spektroskopické potvrzení."} />
        <Handoff text={en ? "Cepheids in host galaxies set the zero point (SH0ES: M_B = −19.253 ± 0.027)." : "Kalibrace cefeidami v hostitelských galaxiích (SH0ES: M_B = −19,253 ± 0,027)."} />
      </RungShell>

      <RungShell n={4} active={active} title="Tully–Fisher" range={en ? "5×10⁶ to 1.5×10⁸ pc" : "5×10⁶ až 1,5×10⁸ pc"}
        source={en ? "Milky Way reference · model with α = 4" : "Referenční Mléčná dráha · model s α = 4"}
        relationTex="M = M_{MW} - 2.5\alpha\log_{10}(v / (220\,\mathrm{km\,s^{-1}}))">
        <div className="flex flex-wrap gap-3">
          <NumField label={t("Rotační rychlost")} unit="km/s" value={tfV} onChange={setTfV} />
        </div>
        <div className="distance-results" aria-live="polite" aria-atomic="true">
          <ResultLine label={t("Absolutní magnituda (α = 4)")} value={methods[3].detail} />
          <ResultLine label={t("Rozptyl 0,4\u00A0mag")} value={t("≈ {pct}\u00A0% vzdálenosti", { pct: (distanceUncertaintyFraction(TULLY_FISHER_SCATTER_MAGNITUDES) * 100).toFixed(0) })} check={t("20% odhad")} />
        </div>
        <Breaks text={en ? "Rotation-supported discs only, roughly 50–400 km/s. Correct for inclination; ellipticals require a different relation such as Faber–Jackson." : "Jen rotačně podpírané disky ~50–400\u00A0km/s; eliptické galaxie potřebují Faber-Jackson. Nutná korekce na sklon."} />
        <Handoff text={en ? "This example uses one galaxy, the Milky Way, as its anchor (M_MW ≈ −20.94 from the solar magnitude and luminosity). The result depends on that choice." : "Kotva na fotometrii jedné galaxie — Mléčné dráhy (M_MW ≈ −20,94 z M_☉ a L). V tom je síla i slabina žebříčku."} />
      </RungShell>

      <RungShell n={5} active={active} title={methods[4].title} range={en ? "7×10⁷ pc to D_L(z = 6)" : "7×10⁷ pc až D_L(z = 6)"}
        source="Planck (2020) · Riess et al. (2022) · Hogg (1999)"
        relationTex="v = H_0 d">
        <div className="flex flex-wrap items-end gap-3">
          <NumField label={t("Vzdálenost")} unit="Mpc" value={hubD} onChange={setHubD} />
          <div className="flex flex-wrap gap-2 pb-1">
            <NeuButton size="sm" aria-pressed={h0sel === "planck"} variant={h0sel === "planck" ? "primary" : "default"} onClick={() => setH0sel("planck")}>Planck {fmt(PLANCK_H0, 2)}</NeuButton>
            <NeuButton size="sm" aria-pressed={h0sel === "shoes"} variant={h0sel === "shoes" ? "primary" : "default"} onClick={() => setH0sel("shoes")}>SH0ES {fmt(SHOES_H0, 2)}</NeuButton>
          </div>
        </div>
        <div className="distance-results" aria-live="polite" aria-atomic="true">
          <ResultLine label={t("Recesní rychlost")} value={methods[4].detail} />
          <ResultLine label="D_C (z = 1)" value={`${fmt(comovingDistanceMpc(1, h0), 0)}\u00A0Mpc`} />
          <ResultLine label="D_L (z = 1)" value={`${fmt(luminosityDistanceMpc(1, h0), 0)}\u00A0Mpc`} />
          <ResultLine label="Lookback (z = 1)" value={`${fmt(lookbackTimeGyr(1, h0), 2)}\u00A0Gyr`} />
        </div>
        <Breaks text={en ? "Peculiar velocities can dominate below about 70 Mpc. Above z ≈ 0.1, replace the linear law with the full integral (Hogg)." : "Pod ~70\u00A0Mpc přehluší tok pekuliární rychlosti; nad z ≈ 0,1 lineární zákon neplatí — jen plný integrál (Hogg)."} />
        <Handoff text={en ? "Type Ia supernovae calibrate the local ladder. Its disagreement with the Planck inference is known as the Hubble tension." : "Kalibrace supernovami Ia — a právě zde se Planck a SH0ES rozcházejí: Hubble tension."} />
      </RungShell>

      <NeuCard className="distance-cosmos">
        <div className="distance-context">
          <span>{en ? "Active reference" : "Vybraná hodnota"} · {h0sel === "planck" ? "Planck" : "SH0ES"} · {fmt(h0, 2)} km/s/Mpc</span>
          <button type="button" className="atlas-action" onClick={() => {
            setActive(4);
            document.getElementById("method-tab-4")?.focus();
          }}>{en ? "Compare H₀" : "Porovnat H₀"}</button>
        </div>
        <h2 className="mb-1 flex items-center gap-2 text-base font-semibold text-[var(--nm-text)]">
          <Flask size={18} aria-hidden="true" /> {t("Kosmologie: Planck vs SH0ES")}
        </h2>
        <p className="mb-3 text-[13px] text-[var(--nm-muted)]">
          {en ? "The two reference values differ by " : "Rozdíl mezi oběma referenčními hodnotami je "}
          {fmt(SHOES_H0 - PLANCK_H0, 2)} km/s/Mpc ({fmt(tensionPct, 1)} % {en ? "relative to Planck" : "vůči hodnotě Planck"}).
          {" "}{en ? "Switch H₀ on rung 5 to compare the results at fixed density parameters."
            : "Na páté příčce přepni H₀ a porovnej výsledky při stejných hustotních parametrech."}
        </p>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {[
            { l: "H₀ (Planck)", v: t("{h0} ± {err}", { h0: fmt(PLANCK_H0, 2), err: fmt(PLANCK_H0_SIGMA, 2) }) },
            { l: "H₀ (SH0ES)", v: t("{h0} ± {err}", { h0: fmt(SHOES_H0, 2), err: fmt(SHOES_H0_SIGMA, 2) }) },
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

      <div className="distance-appendix">
        <NeuCard className="distance-evidence">
          <h2 className="mb-3 flex items-center gap-2 text-base font-semibold text-[var(--nm-text)]">
            <ListChecks size={18} aria-hidden="true" /> {t("Kontrolní identity")}
            <NeuBadge tone={allPass ? "green" : "red"}>{allPass ? t("VŠE PASS") : t("NĚCO FAIL")}</NeuBadge>
          </h2>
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

        <NeuCard className="distance-evidence">
          <h2 className="mb-2 text-base font-semibold text-[var(--nm-text)]">{t("Zdroje")}</h2>
          <ul className="space-y-1 text-[var(--nm-muted)]">
            <li>Feast &amp; Catchpole, MNRAS 286, L1 (1997) — {en ? "Hipparcos Cepheid zero point" : "nulový bod cefeid z Hipparcos"}.</li>
            <li>Phillips, ApJ 413, L105 (1993) — {en ? "Type Ia light-curve shape correction" : "korekce tvaru křivky SNe Ia"}.</li>
            <li>Riess et al. (SH0ES), ApJL 934, L7 (2022) — H₀ = {fmt(SHOES_H0, 2)} ± {fmt(SHOES_H0_SIGMA, 2)}.</li>
            <li>Planck Collaboration, A&amp;A 641, A6 (2020), Tab. 2 — H₀ = {fmt(PLANCK_H0, 2)}, Ω_m = {fmt(PLANCK_OMEGA_M, 4)}.</li>
            <li>Hogg, astro-ph/9905116 — {en ? "cosmological distance measures" : "míry vzdálenosti v kosmologii"}.</li>
          </ul>
        </NeuCard>
      </div>
    </div>
  );
}
