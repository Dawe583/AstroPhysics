import { useMemo, useState } from "react";
import CalcCard, { NumField } from "./CalcCard";
import { keplerPeriod, keplerSemiMajor, orbitalVelocity, escapeVelocity, rocheLimit, orbitStateFromMeanAnomaly, orbitalEnergy, hillSphere, rocheLobeRatio, getG, synodicPeriodDays, conjunctionPhase } from "@/lib/astro/orbital";
import { hubbleDistanceMpc, hubbleRedshift, comovingDistanceMpc, luminosityDistanceMpc, lookbackTimeGyr } from "@/lib/astro/cosmology";
import { distanceModulus, distanceFromModulus, apparentMag, absoluteMag, eddingtonLuminosity } from "@/lib/astro/photometry";
import { wienPeak, stefanBoltzmann } from "@/lib/astro/spectra";
import { planckLength, planckMass, planckTime, planckTemperature } from "@/lib/astro/quantum";
import { useI18n } from "@/lib/i18n/store";

const AU = 149597870700;
const MSUN = 1.98847e30;
const DAY = 86400;
const YEAR = 365.25 * DAY;

function fmt(v: number, digits = 4): string {
  if (!Number.isFinite(v)) return "–";
  if (v !== 0 && (Math.abs(v) >= 1e12 || Math.abs(v) < 1e-3)) return v.toExponential(digits);
  return v.toPrecision(6);
}
function parseNum(s: string): number { const v = parseFloat(s); return Number.isFinite(v) ? v : NaN; }

export function KeplerCalc() {
  const { t } = useI18n();
  const [aAu, setAAu] = useState("1");
  const [mMsun, setMMsun] = useState("1");
  const [periodD, setPeriodD] = useState("365.25");
  const res = useMemo(() => {
    try {
      const T = keplerPeriod(parseNum(aAu) * AU, parseNum(mMsun) * MSUN);
      const a = keplerSemiMajor(parseNum(periodD) * DAY, parseNum(mMsun) * MSUN);
      const v = orbitalVelocity(parseNum(mMsun) * MSUN, parseNum(aAu) * AU);
      return { ok: true as const, text: t("T = {T} dne ({Ty} roku) · v = {v}\u00A0km/s · a z T: {a}\u00A0AU", { T: fmt(T / DAY), Ty: fmt(T / YEAR), v: fmt(v / 1000), a: fmt(a / AU) }) };
    } catch (e) { return { ok: false as const, text: e instanceof Error ? e.message : t("Chyba") }; }
  }, [aAu, mMsun, periodD, t]);
  return (
    <CalcCard title={t("Keplerův 3. zákon + orbitální rychlost")} formula={"T = 2\\pi\\sqrt{\\frac{a^3}{GM}},\\quad v = \\sqrt{\\frac{GM}{r}}"}
      explanation="Zadej velkou poloosu v AU a hmotnost středu v M☉. Druhý řádek počítá poloosu z periody (dny) — vhodné pro exoplanety i dvojhvězdy. Vše v SI, převod AU→m a M☉→kg probíhá uvnitř."
      resultText={res.text} noteText={`a=${aAu}\u00A0AU, M=${mMsun}\u00A0M☉, T_in=${periodD}\u00A0d`}>
      <NumField label={t("Velká poloosa a")} unit="AU" value={aAu} onChange={setAAu} min={0} />
      <NumField label={t("Hmotnost středu M")} unit="M☉" value={mMsun} onChange={setMMsun} min={0} />
      <NumField label={t("Perioda pro inverzi")} unit={t("dny")} value={periodD} onChange={setPeriodD} min={0} />
    </CalcCard>
  );
}

export function EscapeCalc() {
  const { t } = useI18n();
  const [m, setM] = useState("1");
  const [r, setR] = useState("1");
  const res = useMemo(() => {
    try {
      const v = escapeVelocity(parseNum(m) * MSUN, parseNum(r) * 6.957e8);
      return `v_esc = ${fmt(v / 1000)}\u00A0km/s`;
    } catch (e) { return e instanceof Error ? e.message : t("Chyba"); }
  }, [m, r, t]);
  return (
    <CalcCard title={t("Úniková rychlost")} formula={"v_{\\mathrm{esc}} = \\sqrt{\\frac{2GM}{R}}"}
      explanation={"Zadej hmotnost v M☉ a poloměr v R☉. Pro Zemi (3,0e-6\u00A0M☉; 0,00916\u00A0R☉) vyjde ≈ 11,2\u00A0km/s."}
      resultText={res} noteText={`M=${m}\u00A0M☉, R=${r}\u00A0R☉`}>
      <NumField label={t("Hmotnost M")} unit="M☉" value={m} onChange={setM} min={0} />
      <NumField label={t("Poloměr R")} unit="R☉" value={r} onChange={setR} min={0} />
    </CalcCard>
  );
}

export function RedshiftCalc() {
  const { t } = useI18n();
  const [z, setZ] = useState("0.05");
  const [h0, setH0] = useState("70");
  const res = useMemo(() => {
    try {
      const zv = parseNum(z), hv = parseNum(h0);
      const dH = hubbleDistanceMpc(zv, hv);
      const dC = comovingDistanceMpc(zv, hv);
      const dL = luminosityDistanceMpc(zv, hv);
      const tt = lookbackTimeGyr(zv, hv);
      const zBack = hubbleRedshift(dH, hv);
      return t("Hubble: {dH}\u00A0Mpc · D_C (ΛCDM): {dC}\u00A0Mpc · D_L: {dL}\u00A0Mpc · lookback: {t}\u00A0Gyr · kontrola z: {zBack}", { dH: fmt(dH), dC: fmt(dC), dL: fmt(dL), t: fmt(tt), zBack: fmt(zBack) });
    } catch (e) { return e instanceof Error ? e.message : t("Chyba"); }
  }, [z, h0, t]);
  return (
    <CalcCard title={t("Rudý posuv ↔ vzdálenost")} formula={"d \\simeq \\frac{cz}{H_0},\\quad z\\ll1,\\quad D_C = \\frac{c}{H_0}\\int_0^z\\frac{dz\\prime}{E(z\\prime)},\\quad D_L = (1+z)D_C"}
      explanation={"Lineární Hubbleův zákon platí do z ≪ 1. Pro větší z použij numerickou ΛCDM integraci (Ωm = 0,315, ΩΛ = 0,685, lichoběžníky N=1000). H₀ nastavitelná 60–80\u00A0km/s/Mpc."}
      resultText={res} noteText={`z=${z}, H0=${h0}`}>
      <NumField label={t("Rudý posuv z")} value={z} onChange={setZ} min={0} step="0.001" />
      <NumField label={t("Hubbleova konstanta")} unit="km/s/Mpc" value={h0} onChange={setH0} min={1} />
    </CalcCard>
  );
}

export function DistModCalc() {
  const { t } = useI18n();
  const [dpc, setDpc] = useState("1000");
  const [mu, setMu] = useState("10");
  const res = useMemo(() => {
    try {
      const mod = distanceModulus(parseNum(dpc));
      const d = distanceFromModulus(parseNum(mu));
      const m = apparentMag(-4.5, parseNum(dpc));
      const M = absoluteMag(10, parseNum(dpc));
      return `μ(${fmt(parseNum(dpc))}\u00A0pc) = ${fmt(mod)}\u00A0mag · d(${fmt(parseNum(mu))}\u00A0mag) = ${fmt(d)}\u00A0pc · m(M=−4,5) = ${fmt(m)} · M(m=10) = ${fmt(M)}`;
    } catch (e) { return e instanceof Error ? e.message : t("Chyba"); }
  }, [dpc, mu, t]);
  return (
    <CalcCard title={t("Modul vzdálenosti")} formula={"\\mu = m - M = 5\\log_{10}(d_{\\mathrm{pc}}) - 5"}
      explanation="Vzdálenost zadávej v parsecích. Ukázka navíc přepočte zdánlivou magnitudu hvězdy s M = −4,5 a absolutní magnitudu objektu s m = 10 v téže vzdálenosti."
      resultText={res} noteText={`d=${dpc}\u00A0pc, μ_in=${mu}\u00A0mag`}>
      <NumField label={t("Vzdálenost d")} unit="pc" value={dpc} onChange={setDpc} min={0} />
      <NumField label={t("Modul μ pro inverzi")} unit="mag" value={mu} onChange={setMu} />
    </CalcCard>
  );
}

export function EddingtonCalc() {
  const { t } = useI18n();
  const [m, setM] = useState("10");
  const res = useMemo(() => {
    try {
      const { watts, solar } = eddingtonLuminosity(parseNum(m) * MSUN);
      return `L_edd = ${fmt(watts)}\u00A0W ≈ ${fmt(solar)}\u00A0L☉`;
    } catch (e) { return e instanceof Error ? e.message : t("Chyba"); }
  }, [m, t]);
  return (
    <CalcCard title={t("Eddingtonova limita")} formula={"L_{\\mathrm{Edd}} \\approx 1{,}257\\times10^{31}\\left(\\frac{M}{M_\\odot}\\right)\\,\\mathrm{W}"}
      explanation="Rovnováha zářivého tlaku (thomsonův rozptyl na elektronech) a gravitace pro čistý vodík. Nad limitou hvězda odfukuje obálku — důležité pro hmotné hvězdy a akreci na kompaktní objekty."
      resultText={res} noteText={`M=${m}\u00A0M☉`}>
      <NumField label={t("Hmotnost M")} unit="M☉" value={m} onChange={setM} min={0} />
    </CalcCard>
  );
}

export function RocheCalc() {
  const { t } = useI18n();
  const [r, setR] = useState("1");
  const [rhop, setRhop] = useState("1408");
  const [rhos, setRhos] = useState("5515");
  const res = useMemo(() => {
    try {
      const rigid = rocheLimit(parseNum(r) * 6.957e8, parseNum(rhop), parseNum(rhos), false);
      const fluid = rocheLimit(parseNum(r) * 6.957e8, parseNum(rhop), parseNum(rhos), true);
      return t("tuhá: {rigid}\u00A0km ({rigidAu}\u00A0AU) · tekutá: {fluid}\u00A0km", { rigid: fmt(rigid / 1000), rigidAu: fmt(rigid / AU), fluid: fmt(fluid / 1000) });
    } catch (e) { return e instanceof Error ? e.message : t("Chyba"); }
  }, [r, rhop, rhos, t]);
  return (
    <CalcCard title={t("Rocheova mez")} formula={"d = R_p\\left(\\frac{2\\rho_p}{\\rho_s}\\right)^{1/3}\\;\\text{(rigid)},\\quad d_{\\mathrm{liquid}} = d\\,\\frac{2{,}44}{1{,}26}"}
      explanation="Vzdálenost, uvnitř níž slapové síly roztrhají měsíc/družici. Poloměr primáru v R☉, hustoty v kg/m³. Předvolba Slunce–Země."
      resultText={res} noteText={`R=${r}\u00A0R☉, ρp=${rhop}, ρs=${rhos}\u00A0kg/m³`}>
      <NumField label={t("Poloměr primáru")} unit="R☉" value={r} onChange={setR} min={0} />
      <NumField label={t("Hustota primáru")} unit="kg/m³" value={rhop} onChange={setRhop} min={0} />
      <NumField label={t("Hustota sekundáru")} unit="kg/m³" value={rhos} onChange={setRhos} min={0} />
    </CalcCard>
  );
}

export function WienCalc() {
  const { t } = useI18n();
  const [tK, setTK] = useState("5778");
  const res = useMemo(() => {
    try {
      const tv = parseNum(tK);
      return `λ_max = ${fmt(wienPeak(tv) * 1e9)}\u00A0nm · F = σT⁴ = ${fmt(stefanBoltzmann(tv))}\u00A0W/m²`;
    } catch (e) { return e instanceof Error ? e.message : t("Chyba"); }
  }, [tK, t]);
  return (
    <CalcCard title={t("Wien + Stefan–Boltzmann")} formula={"\\lambda_{\\max} = \\frac{b}{T},\\quad F = \\sigma T^4"}
      explanation={"Rychlý odhad barvy hvězdy (Wien) a vyzařovaného toku z jednotky plochy (Stefan–Boltzmann). Slunce 5778\u00A0K → ~500\u00A0nm."}
      resultText={res} noteText={`T=${tK}\u00A0K`}>
      <NumField label={t("Teplota T")} unit="K" value={tK} onChange={setTK} min={0} />
    </CalcCard>
  );
}

export function KeplerEquationCalc() {
  const { t } = useI18n();
  const [aAu, setAAu] = useState("1");
  const [ecc, setEcc] = useState("0.0167");
  const [meanDeg, setMeanDeg] = useState("0");
  const [mMsun, setMMsun] = useState("1");
  const res = useMemo(() => {
    try {
      const a = parseNum(aAu) * AU;
      const e = parseNum(ecc);
      const M = (parseNum(meanDeg) * Math.PI) / 180;
      const mu = getG() * parseNum(mMsun) * MSUN;
      const s = orbitStateFromMeanAnomaly(a, e, M, mu);
      const en = orbitalEnergy(a, e, mu);
      const epsFromState = (s.vx * s.vx + s.vy * s.vy) / 2 - mu / s.radius;
      const rh = hillSphere(a, 5.97217e24, parseNum(mMsun) * MSUN);
      const rl = rocheLobeRatio(1);
      return { ok: true as const, text: t("E = {E}° · r = {r}\u00A0AU · ν = {nu}° · ε = {eps}\u00A0J/kg · r_p = {rp}\u00A0AU · r_a = {ra}\u00A0AU · r_H = {rh}\u00A0AU · r_L/a (q=1) = {rl} · kontrola ε(stav) − ε(a) = {chk}\u00A0J/kg", { E: fmt((s.eccentricAnomaly * 180) / Math.PI), r: fmt(s.radius / AU), nu: fmt((s.trueAnomaly * 180) / Math.PI), eps: fmt(en.specificEnergy), rp: fmt(en.periapsis / AU), ra: fmt(en.apoapsis / AU), rh: fmt(rh / AU), rl: fmt(rl), chk: fmt(epsFromState - en.specificEnergy) }) };
    } catch (err) { return { ok: false as const, text: err instanceof Error ? err.message : t("Chyba") }; }
  }, [aAu, ecc, meanDeg, mMsun, t]);
  return (
    <CalcCard title={t("Keplerova rovnice + energie dráhy")} formula={"M = E - e\\sin E,\\quad \\varepsilon = -\\frac{\\mu}{2a}"}
      explanation="Z hmotnosti středu v M☉ a velké poloosy v AU spočítá gravitační parametr μ = GM, řeší Keplerovu rovnici pro střední anomálii M, vrací excentrickou anomálii E, pravé anomálii ν, okamžitý radius, měrnou energii ε, periapsu/apoapsu, Hillovu sféru Země a Eggletonův Rocheův lalok pro q = 1. Excentricita musí být v [0, 1)."
      resultText={res.text} noteText={`a=${aAu}\u00A0AU, e=${ecc}, M=${meanDeg}°, M_central=${mMsun}\u00A0M☉`}>
      <NumField label={t("Velká poloosa a")} unit="AU" value={aAu} onChange={setAAu} min={0} />
      <NumField label={t("Excentricita e")} unit="–" value={ecc} onChange={setEcc} min={0} />
      <NumField label={t("Střední anomálie M")} unit="°" value={meanDeg} onChange={setMeanDeg} />
      <NumField label={t("Hmotnost středu")} unit="M☉" value={mMsun} onChange={setMMsun} min={0} />
    </CalcCard>
  );
}

export function PlanckSynodicCalc() {
  const { t } = useI18n();
  const [pa, setPa] = useState("365.256");
  const [pb, setPb] = useState("686.98");
  const res = useMemo(() => {
    try {
      const lp = planckLength();
      const tp = planckTime();
      const mp = planckMass();
      const tPlanck = planckTemperature();
      const syn = synodicPeriodDays(parseNum(pa), parseNum(pb));
      const phase = conjunctionPhase(parseNum(pa), parseNum(pb), syn);
      return { ok: true as const, text: `l_P = ${fmt(lp)}\u00A0m · t_P = ${fmt(tp)}\u00A0s · m_P = ${fmt(mp)}\u00A0kg · T_P = ${fmt(tPlanck)}\u00A0K · T_syn = ${fmt(syn)}\u00A0d · φ(T_syn) = ${fmt(phase)}` };
    } catch (err) {
      return { ok: false as const, text: err instanceof Error ? err.message : t("Chyba") };
    }
  }, [pa, pb, t]);
  return (
    <CalcCard title={t("Planckovy jednotky + synodická perioda")} formula={"\\ell_P = \\sqrt{\\frac{\\hbar G}{c^3}},\\quad T_{syn} = \\frac{T_A T_B}{|T_A - T_B|}"}
      explanation="Planckovy jednotky jsou odvozené z ħ, G, c (a kB pro teplotu). Synodická perioda je doba mezi dvěma konjunkcemi dvou oběžných period; fázový úhel φ(T_syn) musí vyjít 0."
      resultText={res.text} noteText={`T_A=${pa}\u00A0d, T_B=${pb}\u00A0d`}>
      <NumField label={t("Perioda A")} unit={t("dny")} value={pa} onChange={setPa} min={0} />
      <NumField label={t("Perioda B")} unit={t("dny")} value={pb} onChange={setPb} min={0} />
    </CalcCard>
  );
}
