import { useMemo, useState } from "react";
import CalcCard, { NumField } from "./CalcCard";
import { keplerPeriod, keplerSemiMajor, orbitalVelocity, escapeVelocity, rocheLimit, orbitStateFromMeanAnomaly, orbitalEnergy, hillSphere, rocheLobeRatio, getG, synodicPeriodDays, conjunctionPhase } from "@/lib/astro/orbital";
import { hubbleDistanceMpc, hubbleRedshift, comovingDistanceMpc, luminosityDistanceMpc, lookbackTimeGyr } from "@/lib/astro/cosmology";
import { distanceModulus, distanceFromModulus, apparentMag, absoluteMag, eddingtonLuminosity } from "@/lib/astro/photometry";
import { wienPeak, stefanBoltzmann } from "@/lib/astro/spectra";
import { planckLength, planckMass, planckTime, planckTemperature } from "@/lib/astro/quantum";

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
  const [aAu, setAAu] = useState("1");
  const [mMsun, setMMsun] = useState("1");
  const [periodD, setPeriodD] = useState("365.25");
  const res = useMemo(() => {
    try {
      const T = keplerPeriod(parseNum(aAu) * AU, parseNum(mMsun) * MSUN);
      const a = keplerSemiMajor(parseNum(periodD) * DAY, parseNum(mMsun) * MSUN);
      const v = orbitalVelocity(parseNum(mMsun) * MSUN, parseNum(aAu) * AU);
      return { ok: true as const, text: `T = ${fmt(T / DAY)} dne (${fmt(T / YEAR)} roku) · v = ${fmt(v / 1000)} km/s · a z T: ${fmt(a / AU)} AU` };
    } catch (e) { return { ok: false as const, text: e instanceof Error ? e.message : "Chyba" }; }
  }, [aAu, mMsun, periodD]);
  return (
    <CalcCard title="Keplerův 3. zákon + orbitální rychlost" formula={"T = 2\\pi\\sqrt{\\frac{a^3}{GM}},\\quad v = \\sqrt{\\frac{GM}{r}}"}
      explanation="Zadej velkou poloosu v AU a hmotnost středu v M☉. Druhý řádek počítá poloosu z periody (dny) — vhodné pro exoplanety i dvojhvězdy. Vše v SI, převod AU→m a M☉→kg probíhá uvnitř."
      resultText={res.text} noteText={`a=${aAu} AU, M=${mMsun} M☉, T_in=${periodD} d`}>
      <NumField label="Velká poloosa a" unit="AU" value={aAu} onChange={setAAu} min={0} />
      <NumField label="Hmotnost středu M" unit="M☉" value={mMsun} onChange={setMMsun} min={0} />
      <NumField label="Perioda pro inverzi" unit="dny" value={periodD} onChange={setPeriodD} min={0} />
    </CalcCard>
  );
}

export function EscapeCalc() {
  const [m, setM] = useState("1");
  const [r, setR] = useState("1");
  const res = useMemo(() => {
    try {
      const v = escapeVelocity(parseNum(m) * MSUN, parseNum(r) * 6.957e8);
      return `v_esc = ${fmt(v / 1000)} km/s`;
    } catch (e) { return e instanceof Error ? e.message : "Chyba"; }
  }, [m, r]);
  return (
    <CalcCard title="Úniková rychlost" formula={"v_{\\mathrm{esc}} = \\sqrt{\\frac{2GM}{R}}"}
      explanation="Zadej hmotnost v M☉ a poloměr v R☉. Pro Zemi (3,0e-6 M☉; 0,00916 R☉) vyjde ≈ 11,2 km/s."
      resultText={res} noteText={`M=${m} M☉, R=${r} R☉`}>
      <NumField label="Hmotnost M" unit="M☉" value={m} onChange={setM} min={0} />
      <NumField label="Poloměr R" unit="R☉" value={r} onChange={setR} min={0} />
    </CalcCard>
  );
}

export function RedshiftCalc() {
  const [z, setZ] = useState("0.05");
  const [h0, setH0] = useState("70");
  const res = useMemo(() => {
    try {
      const zv = parseNum(z), hv = parseNum(h0);
      const dH = hubbleDistanceMpc(zv, hv);
      const dC = comovingDistanceMpc(zv, hv);
      const dL = luminosityDistanceMpc(zv, hv);
      const t = lookbackTimeGyr(zv, hv);
      const zBack = hubbleRedshift(dH, hv);
      return `Hubble: ${fmt(dH)} Mpc · D_C (ΛCDM): ${fmt(dC)} Mpc · D_L: ${fmt(dL)} Mpc · lookback: ${fmt(t)} Gyr · kontrola z: ${fmt(zBack)}`;
    } catch (e) { return e instanceof Error ? e.message : "Chyba"; }
  }, [z, h0]);
  return (
    <CalcCard title="Rudý posuv ↔ vzdálenost" formula={"d = \\frac{cz}{H_0}\\;\\text{(malé }z\\text{)},\\quad D_C = \\frac{c}{H_0}\\int_0^z\\frac{dz\\prime}{E(z\\prime)},\\quad D_L = (1+z)D_C"}
      explanation="Lineární Hubbleův zákon platí do z ≪ 1. Pro větší z použij numerickou ΛCDM integraci (Ωm = 0,315, ΩΛ = 0,685, lichoběžníky N=1000). H₀ nastavitelná 60–80 km/s/Mpc."
      resultText={res} noteText={`z=${z}, H0=${h0}`}>
      <NumField label="Rudý posuv z" value={z} onChange={setZ} min={0} step="0.001" />
      <NumField label="Hubbleova konstanta" unit="km/s/Mpc" value={h0} onChange={setH0} min={1} />
    </CalcCard>
  );
}

export function DistModCalc() {
  const [dpc, setDpc] = useState("1000");
  const [mu, setMu] = useState("10");
  const res = useMemo(() => {
    try {
      const mod = distanceModulus(parseNum(dpc));
      const d = distanceFromModulus(parseNum(mu));
      const m = apparentMag(-4.5, parseNum(dpc));
      const M = absoluteMag(10, parseNum(dpc));
      return `μ(${fmt(parseNum(dpc))} pc) = ${fmt(mod)} mag · d(${fmt(parseNum(mu))} mag) = ${fmt(d)} pc · m(M=−4,5) = ${fmt(m)} · M(m=10) = ${fmt(M)}`;
    } catch (e) { return e instanceof Error ? e.message : "Chyba"; }
  }, [dpc, mu]);
  return (
    <CalcCard title="Modul vzdálenosti" formula={"\\mu = m - M = 5\\log_{10}(d_{\\mathrm{pc}}) - 5"}
      explanation="Vzdálenost zadávej v parsecích. Ukázka navíc přepočte zdánlivou magnitudu hvězdy s M = −4,5 a absolutní magnitudu objektu s m = 10 v téže vzdálenosti."
      resultText={res} noteText={`d=${dpc} pc, μ_in=${mu} mag`}>
      <NumField label="Vzdálenost d" unit="pc" value={dpc} onChange={setDpc} min={0} />
      <NumField label="Modul μ pro inverzi" unit="mag" value={mu} onChange={setMu} />
    </CalcCard>
  );
}

export function EddingtonCalc() {
  const [m, setM] = useState("10");
  const res = useMemo(() => {
    try {
      const { watts, solar } = eddingtonLuminosity(parseNum(m) * MSUN);
      return `L_edd = ${fmt(watts)} W ≈ ${fmt(solar)} L☉`;
    } catch (e) { return e instanceof Error ? e.message : "Chyba"; }
  }, [m]);
  return (
    <CalcCard title="Eddingtonova limita" formula={"L_{\\mathrm{Edd}} \\approx 1{,}257\\times10^{31}\\left(\\frac{M}{M_\\odot}\\right)\\,\\mathrm{W}"}
      explanation="Rovnováha zářivého tlaku (thomsonův rozptyl na elektronech) a gravitace pro čistý vodík. Nad limitou hvězda odfukuje obálku — důležité pro hmotné hvězdy a akreci na kompaktní objekty."
      resultText={res} noteText={`M=${m} M☉`}>
      <NumField label="Hmotnost M" unit="M☉" value={m} onChange={setM} min={0} />
    </CalcCard>
  );
}

export function RocheCalc() {
  const [r, setR] = useState("1");
  const [rhop, setRhop] = useState("1408");
  const [rhos, setRhos] = useState("5515");
  const res = useMemo(() => {
    try {
      const rigid = rocheLimit(parseNum(r) * 6.957e8, parseNum(rhop), parseNum(rhos), false);
      const fluid = rocheLimit(parseNum(r) * 6.957e8, parseNum(rhop), parseNum(rhos), true);
      return `tuhá: ${fmt(rigid / 1000)} km (${fmt(rigid / AU)} AU) · tekutá: ${fmt(fluid / 1000)} km`;
    } catch (e) { return e instanceof Error ? e.message : "Chyba"; }
  }, [r, rhop, rhos]);
  return (
    <CalcCard title="Rocheova mez" formula={"d = R_p\\left(\\frac{2\\rho_p}{\\rho_s}\\right)^{1/3}\\;\\text{(tuhá)},\\quad d_{\\mathrm{tekutá}} = d\\,\\frac{2{,}44}{1{,}26}"}
      explanation="Vzdálenost, uvnitř níž slapové síly roztrhají měsíc/družici. Poloměr primáru v R☉, hustoty v kg/m³. Předvolba Slunce–Země."
      resultText={res} noteText={`R=${r} R☉, ρp=${rhop}, ρs=${rhos} kg/m³`}>
      <NumField label="Poloměr primáru" unit="R☉" value={r} onChange={setR} min={0} />
      <NumField label="Hustota primáru" unit="kg/m³" value={rhop} onChange={setRhop} min={0} />
      <NumField label="Hustota sekundáru" unit="kg/m³" value={rhos} onChange={setRhos} min={0} />
    </CalcCard>
  );
}

export function WienCalc() {
  const [t, setT] = useState("5778");
  const res = useMemo(() => {
    try {
      const tv = parseNum(t);
      return `λ_max = ${fmt(wienPeak(tv) * 1e9)} nm · F = σT⁴ = ${fmt(stefanBoltzmann(tv))} W/m²`;
    } catch (e) { return e instanceof Error ? e.message : "Chyba"; }
  }, [t]);
  return (
    <CalcCard title="Wien + Stefan–Boltzmann" formula={"\\lambda_{\\max} = \\frac{b}{T},\\quad F = \\sigma T^4"}
      explanation="Rychlý odhad barvy hvězdy (Wien) a vyzařovaného toku z jednotky plochy (Stefan–Boltzmann). Slunce 5778 K → ~500 nm."
      resultText={res} noteText={`T=${t} K`}>
      <NumField label="Teplota T" unit="K" value={t} onChange={setT} min={0} />
    </CalcCard>
  );
}

export function KeplerEquationCalc() {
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
      return { ok: true as const, text: `E = ${fmt((s.eccentricAnomaly * 180) / Math.PI)}° · r = ${fmt(s.radius / AU)} AU · ν = ${fmt((s.trueAnomaly * 180) / Math.PI)}° · ε = ${fmt(en.specificEnergy)} J/kg · r_p = ${fmt(en.periapsis / AU)} AU · r_a = ${fmt(en.apoapsis / AU)} AU · r_H = ${fmt(rh / AU)} AU · r_L/a (q=1) = ${fmt(rl)} · kontrola ε(stav) − ε(a) = ${fmt(epsFromState - en.specificEnergy)} J/kg` };
    } catch (err) { return { ok: false as const, text: err instanceof Error ? err.message : "Chyba" }; }
  }, [aAu, ecc, meanDeg, mMsun]);
  return (
    <CalcCard title="Keplerova rovnice + energie dráhy" formula={"M = E - e\\sin E,\\quad \\varepsilon = -\\frac{\\mu}{2a}"}
      explanation="Z hmotnosti středu v M☉ a velké poloosy v AU spočítá gravitační parametr μ = GM, řeší Keplerovu rovnici pro střední anomálii M, vrací excentrickou anomálii E, pravé anomálii ν, okamžitý radius, měrnou energii ε, periapsu/apoapsu, Hillovu sféru Země a Eggletonův Rocheův lalok pro q = 1. Excentricita musí být v [0, 1)."
      resultText={res.text} noteText={`a=${aAu} AU, e=${ecc}, M=${meanDeg}°, M_central=${mMsun} M☉`}>
      <NumField label="Velká poloosa a" unit="AU" value={aAu} onChange={setAAu} min={0} />
      <NumField label="Excentricita e" unit="–" value={ecc} onChange={setEcc} min={0} />
      <NumField label="Střední anomálie M" unit="°" value={meanDeg} onChange={setMeanDeg} />
      <NumField label="Hmotnost středu" unit="M☉" value={mMsun} onChange={setMMsun} min={0} />
    </CalcCard>
  );
}

export function PlanckSynodicCalc() {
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
      return { ok: true as const, text: `l_P = ${fmt(lp)} m · t_P = ${fmt(tp)} s · m_P = ${fmt(mp)} kg · T_P = ${fmt(tPlanck)} K · T_syn = ${fmt(syn)} d · φ(T_syn) = ${fmt(phase)}` };
    } catch (err) {
      return { ok: false as const, text: err instanceof Error ? err.message : "Chyba" };
    }
  }, [pa, pb]);
  return (
    <CalcCard title="Planckovy jednotky + synodická perioda" formula={"\\ell_P = \\sqrt{\\frac{\\hbar G}{c^3}},\\quad T_{syn} = \\frac{T_A T_B}{|T_A - T_B|}"}
      explanation="Planckovy jednotky jsou odvozené z ħ, G, c (a kB pro teplotu). Synodická perioda je doba mezi dvěma konjunkcemi dvou oběžných period; fázový úhel φ(T_syn) musí vyjít 0."
      resultText={res.text} noteText={`T_A=${pa} d, T_B=${pb} d`}>
      <NumField label="Perioda A" unit="dny" value={pa} onChange={setPa} min={0} />
      <NumField label="Perioda B" unit="dny" value={pb} onChange={setPb} min={0} />
    </CalcCard>
  );
}
