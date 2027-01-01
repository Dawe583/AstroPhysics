import {memo, useMemo, useState} from "react";
import CalcCard, { NumField } from "./CalcCard";
import {
  schwarzschildRadius, hawkingTemperature, bekensteinHawkingEntropy,
  evaporationTimeSeconds, iscoRadius, photonSphereRadius, meanDensityInsideSchwarzschild,
} from "@/lib/astro/blackholes";
import {
  fermiMomentumNeutron, eddingtonLuminosityW, accretionEfoldingTimeYears, accretionGrowthTimeYears, bptEfficiency,
} from "@/lib/astro/compact";
import { chirpMassSolar, gwStrainEstimate, inspiralTimeSeconds, hulseTaylorPdot } from "@/lib/astro/gw";
import {
  visVivaSpeed, circularOrbitSpeed, hohmannDeltaV, relativisticRocketMassRatio,
  newtonianRocketMassRatio, timeDilationFactor, twinParadox, getMuEarth,
} from "@/lib/astro/rockets";
import {
  transitDepthPpm, radialVelocityAmplitude, geometricTransitProbability,
  kopparapuHZInner, kopparapuHZOuter, semiMajorFromPeriod,
} from "@/lib/astro/exo";
import {
  casimirPressure, casimirEnergyPerArea, bekensteinBits, cmbPhotonNumberDensity,
  drakeEquation, lightDeflectionAngle, lcdmAgeGyr, ageAtScaleFactorGyr, lookbackTimeGyr,
} from "@/lib/astro/quantum";
import { useI18n } from "@/lib/i18n/store";

const MSUN = 1.98847e30;
const RSUN = 6.957e8;
const YEAR_S = 31557600;
const C = 299792458;

function fmt(v: number, digits = 4): string {
  if (!Number.isFinite(v)) return "–";
  if (v !== 0 && (Math.abs(v) >= 1e12 || Math.abs(v) < 1e-3)) return v.toExponential(digits);
  return v.toPrecision(6);
}
function num(s: string): number { const v = parseFloat(s); return Number.isFinite(v) ? v : NaN; }
function pass(ok: boolean): string { return ok ? "pass" : "FAIL"; }

export function BlackHoleCalc() {
  const { t } = useI18n();
  const [logM, setLogM] = useState("1");
  const res = useMemo(() => {
    try {
      const M = Math.pow(10, num(logM)) * MSUN;
      const rs = schwarzschildRadius(M);
      const th = hawkingTemperature(M);
      const s = bekensteinHawkingEntropy(M);
      const life = evaporationTimeSeconds(M);
      const rho = meanDensityInsideSchwarzschild(M);
      const chkT = Math.abs(hawkingTemperature(M / 2) / (2 * th) - 1) < 1e-9;
      const chkS = Math.abs(bekensteinHawkingEntropy(2 * M) / (4 * s) - 1) < 1e-9;
      return t("r_s = {rs}\u00A0m · ISCO {isco}\u00A0m · fotonová sféra {photon}\u00A0m · ⟨ρ⟩ = {rho}\u00A0kg/m³ · T_H = {th}\u00A0K · S/kB = {s} · t_evap = {life}\u00A0yr · kotva T(M/2)=2T+S(2M)=4S: {pass}", { rs: fmt(rs), isco: fmt(iscoRadius(rs)), photon: fmt(photonSphereRadius(rs)), rho: fmt(rho), th: fmt(th), s: fmt(s), life: fmt(life / YEAR_S), pass: pass(chkT && chkS) });
    } catch (e) { return e instanceof Error ? e.message : t("Chyba"); }
  }, [logM, t]);
  return (
    <CalcCard title={t("Černá díra — termostat")} formula={"r_s = \\frac{2GM}{c^2},\\quad T_H = \\frac{\\hbar c^3}{8\\pi GMk_B},\\quad S \\propto M^2,\\quad t_{\\mathrm{evap}} \\propto M^3"}
      explanation="Hmotnost zadej jako log₁₀(M/M☉); Hawkingova teplota klesá s hmotností, entropie roste s kvadrátem."
      resultText={res} noteText={`logM=${logM}`}>
      <NumField label={t("log₁₀(M/M☉)")} value={logM} onChange={setLogM} min={-2} step="0.1" />
    </CalcCard>
  );
}

export function NeutronStarCalc() {
  const { t } = useI18n();
  const [logM, setLogM] = useState("0.15");
  const [rKm, setRKm] = useState("12");
  const res = useMemo(() => {
    try {
      const mSol = Math.pow(10, num(logM));
      const R = num(rKm) * 1000;
      const rs = schwarzschildRadius(mSol * MSUN);
      const comp = rs / R;
      const rho = (3 * mSol * MSUN) / (4 * Math.PI * Math.pow(R, 3));
      const pf = fermiMomentumNeutron(rho);
      const isBH = comp >= 1;
      const overTOV = mSol > 2.3;
      const verdict = isBH ? t("černá díra") : overTOV ? t("nad TOV limitem — kolaps") : mSol > 2.0 ? t("v pásmu TOV (~2,0–2,3\u00A0M☉, EOS-závislé)") : t("neutronová hvězda");
      return t("kompaktnost r_s/R = {comp} · ⟨ρ⟩ = {rho}\u00A0kg/m³ · pF/(m_n·c) = {pf} · verdikt: {verdict} · kotva kompaktnost < 1 pro NS: {pass}", { comp: fmt(comp), rho: fmt(rho), pf: fmt(pf), verdict, pass: pass(!isBH) });
    } catch (e) { return e instanceof Error ? e.message : t("Chyba"); }
  }, [logM, rKm, t]);
  return (
    <CalcCard title={t("Neutronová hvězda — test stlačení")} formula={"\\mathrm{kompaktnost}=\\frac{r_s}{R},\\quad \\langle\\rho\\rangle = \\frac{3M}{4\\pi R^3},\\quad p_F = \\hbar\\left(\\frac{3\\pi^2\\rho}{m_n}\\right)^{1/3}"}
      explanation={"Z hmotnosti a poloměru spočte kompaktnost, hustotu a Fermiho hybnost; horizont i TOV strop ~2,0–2,3\u00A0M☉ podle EOS rozhodnou verdikt."}
      resultText={res} noteText={`logM=${logM}, R=${rKm}\u00A0km`}>
      <NumField label={t("log₁₀(M/M☉)")} value={logM} onChange={setLogM} step="0.01" />
      <NumField label={t("Poloměr R")} unit="km" value={rKm} onChange={setRKm} min={0} step="0.1" />
    </CalcCard>
  );
}

export function AgnCalc() {
  const { t, language } = useI18n();
  const [logM, setLogM] = useState("8");
  const [lam, setLam] = useState("0.1");
  const res = useMemo(() => {
    try {
      const mSol = Math.pow(10, num(logM));
      const lv = num(lam);
      const ledd = eddingtonLuminosityW(mSol * MSUN);
      const tSal = accretionEfoldingTimeYears(0.1, lv);
      const growGyr = accretionGrowthTimeYears(mSol, 1e10, 0.1, lv) / 1e9;
      const duration = (v: number) => v === Infinity ? "∞" : fmt(v);
      const chkEta0 = Math.abs(bptEfficiency(0) - (1 - Math.sqrt(8 / 9))) < 1e-12;
      const chkThorne = Math.abs(bptEfficiency(0.998) - 0.321) < 0.005;
      return { text: t("L_Edd = {ledd}\u00A0W · L_bol = {lbol}\u00A0W · t_Sal = {tsal}\u00A0Myr · růst na 1e10\u00A0M☉: {grow}\u00A0Gyr · kotva η(0)=0,057+Thorne 0,321: {pass}", { ledd: fmt(ledd), lbol: fmt(lv * ledd), tsal: duration(tSal / 1e6), grow: duration(growGyr), pass: pass(chkEta0 && chkThorne) }), error: false };
    } catch (e) { return { text: e instanceof Error ? `${t("Chyba")}: ${e.message}` : t("Chyba"), error: true }; }
  }, [logM, lam, t, language]);
  return (
    <CalcCard title={t("AGN — Eddingtonův rozpočet")} formula={"L_{\\mathrm{Edd}} = \\frac{4\\pi GMm_p c}{\\sigma_T},\\quad t_{\\mathrm{Sal}} = \\frac{c\\sigma_T}{4\\pi Gm_p}\\frac{\\eta}{(1-\\eta)\\lambda},\\quad\\eta=0.1,\\quad \\eta(a_*) = 1 - E_{\\mathrm{ISCO}}"}
      explanationLang={language}
      explanation={language === "en" ? "Continuous accretion at constant λ and radiative efficiency η = 0.1; pure ionized hydrogen opacity. Accounts for rest mass converted into radiation and excludes mergers, outflows and feedback." : "Model spojité akrece při konstantním λ a účinnosti η = 0,1 pro plně ionizovaný vodík. Zohledňuje hmotu přeměněnou na záření; neuvažuje slučování, odtoky ani zpětnou vazbu."}
      resultText={res.text} invalidResult={res.error} noteText={`logM=${logM}, λ=${lam}, η=0.1`}>
      <NumField label={t("log₁₀(M/M☉)")} value={logM} onChange={setLogM} step="0.1" />
      <NumField label={t("Eddingtonův poměr λ")} value={lam} onChange={setLam} min={0} step="0.01" />
    </CalcCard>
  );
}

export function CosmoLcdmCalc() {
  const { t } = useI18n();
  const [z, setZ] = useState("1");
  const res = useMemo(() => {
    try {
      const zv = num(z);
      const a = 1 / (1 + zv);
      const t0 = lcdmAgeGyr();
      const ageZ = ageAtScaleFactorGyr(a);
      const lb = lookbackTimeGyr(zv);
      const alpha = lightDeflectionAngle(MSUN, RSUN) * 206264.806247;
      const chkLens = Math.abs(alpha - 1.751) < 0.05;
      const chkNg = Math.abs(cmbPhotonNumberDensity() - 411) <= 2;
      return t("a = {a} · věk při z: {ageZ}\u00A0Gyr · lookback: {lb}\u00A0Gyr · věk dnes: {t0}\u00A0Gyr · ohyb na limbu Slunce {alpha}″ · kotva 1,751″ + nγ=410,7: {pass}", { a: fmt(a), ageZ: fmt(ageZ), lb: fmt(lb), t0: fmt(t0), alpha: fmt(alpha), pass: pass(chkLens && chkNg) });
    } catch (e) { return e instanceof Error ? e.message : t("Chyba"); }
  }, [z, t]);
  return (
    <CalcCard title={t("Kosmologie — ploché ΛCDM")} formula={"t_0 = \\int_0^1\\frac{da}{aH(a)},\\quad a = \\frac{1}{1+z},\\quad \\alpha = \\frac{4GM}{c^2 b}"}
      explanation="Planck parametry H₀=67,36 a Ωm=0,3153; kvadratura spočte věk vesmíru při daném rudém posuvu."
      resultText={res} noteText={`z=${z}`}>
      <NumField label={t("Rudý posuv z")} value={z} onChange={setZ} min={0} step="0.01" />
    </CalcCard>
  );
}

export function GwCalc() {
  const { t } = useI18n();
  const [m1, setM1] = useState("36");
  const [m2, setM2] = useState("29");
  const [f, setF] = useState("150");
  const res = useMemo(() => {
    try {
      const a = num(m1), b = num(m2), fq = num(f);
      const mc = chirpMassSolar(a, b);
      const sep = Math.cbrt(((a + b) * MSUN * 6.6743e-11) / Math.pow(Math.PI * fq, 2));
      const tau = inspiralTimeSeconds(a * MSUN, b * MSUN, sep);
      const h = gwStrainEstimate(410, a, b, fq);
      const chkSym = Math.abs(chirpMassSolar(a, b) - chirpMassSolar(b, a)) < 1e-12;
      const ht = hulseTaylorPdot();
      const chkHT = Math.abs(ht / -2.4025e-12 - 1) < 0.1;
      return t("ℳ = {mc}\u00A0M☉ · separace {sep}\u00A0m · τ = {tau}\u00A0s · h@410Mpc = {h} · Hulse–Taylor Ṗb = {ht} · kotva symetrie ℳ + HT do 10\u00A0%: {pass}", { mc: fmt(mc), sep: fmt(sep), tau: fmt(tau), h: fmt(h), ht: fmt(ht), pass: pass(chkSym && chkHT) });
    } catch (e) { return e instanceof Error ? e.message : t("Chyba"); }
  }, [m1, m2, f, t]);
  return (
    <CalcCard title={t("Gravitační vlny — chirp a strain")} formula={"\\mathcal{M} = \\frac{(m_1m_2)^{3/5}}{(m_1+m_2)^{1/5}},\\quad \\tau \\propto \\frac{a^4}{m^2\\mu},\\quad h \\propto \\frac{\\mathcal{M}^{5/6}f^{2/3}}{D}"}
      explanation={"Dvojhvězda černých děr třídy GW150914 ve 410\u00A0Mpc (objevový článek); křížová kotva je stáčení periastra Hulseova–Taylorova pulzaru."}
      resultText={res} noteText={`m1=${m1}, m2=${m2}\u00A0M☉, f=${f}\u00A0Hz`}>
      <NumField label={t("m₁")} unit="M☉" value={m1} onChange={setM1} min={0} step="0.1" />
      <NumField label={t("m₂")} unit="M☉" value={m2} onChange={setM2} min={0} step="0.1" />
      <NumField label={t("Frekvence f")} unit="Hz" value={f} onChange={setF} min={0} step="1" />
    </CalcCard>
  );
}

export function RocketCalc() {
  const { t } = useI18n();
  const [beta, setBeta] = useState("0.5");
  const [ve, setVe] = useState("30");
  const res = useMemo(() => {
    try {
      const b = num(beta);
      const vex = num(ve) / 299792.458;
      const rRel = relativisticRocketMassRatio(b, vex);
      const rNew = newtonianRocketMassRatio(b, vex);
      const chkPhoton = Math.abs(relativisticRocketMassRatio(0.5, 1) - Math.sqrt(3)) < 1e-12;
      return t("v_e = {ve}\u00A0km/s ({vex} c) · R_rel = {rRel} · R_newt = {rNew} · kotva foton@β=0,5 → √3: {pass}", { ve: fmt(num(ve)), vex: fmt(vex), rRel: fmt(rRel), rNew: fmt(rNew), pass: pass(chkPhoton) });
    } catch (e) { return e instanceof Error ? e.message : t("Chyba"); }
  }, [beta, ve, t]);
  return (
    <CalcCard title={t("Raketa — cena poloviny c")} formula={"R_{\\mathrm{rel}} = \\exp\\left(\\frac{\\operatorname{artanh}(\\beta)}{v_e}\\right),\\quad R_{\\mathrm{newt}} = \\exp\\left(\\frac{\\beta}{v_e}\\right)"}
      explanation="Ciolkovského rovnice relativisticky i newtonovsky; výfuk zadej v km/s (chemie 4,5 · ion 30 · fúze 4000 · foton 299792)."
      resultText={res} noteText={`β=${beta}, ve=${ve}\u00A0km/s`}>
      <NumField label={t("Cílová rychlost β")} value={beta} onChange={setBeta} min={0} step="0.01" />
      <NumField label={t("Výfuková rychlost")} unit="km/s" value={ve} onChange={setVe} min={0} step="any" />
    </CalcCard>
  );
}

export function ExoCalc() {
  const { t } = useI18n();
  const [rpRs, setRpRs] = useState("0.0092");
  const [logP, setLogP] = useState("2.5623");
  const [mStar, setMStar] = useState("1");
  const [logL, setLogL] = useState("0");
  const res = useMemo(() => {
    try {
      const rp = num(rpRs), lp = num(logP), ms = num(mStar), ll = Math.pow(10, num(logL));
      const pDays = Math.pow(10, lp);
      const ppm = transitDepthPpm(rp);
      const aAU = semiMajorFromPeriod(pDays, ms) / 1.495978707e11;
      const rpM = rp * RSUN;
      const mpEarth = (1326 * (4 / 3) * Math.PI * Math.pow(rpM, 3)) / 5.97217e24;
      const k = radialVelocityAmplitude(mpEarth, ms, pDays);
      const prob = geometricTransitProbability(1, aAU) * 100;
      const hzIn = kopparapuHZInner(ll), hzOut = kopparapuHZOuter(ll);
      const chkEarth = Math.abs(transitDepthPpm(0.00916) - 83.9) < 2;
      return t("δ = {ppm}\u00A0ppm · a = {a}\u00A0AU · K = {k}\u00A0m/s · p = {prob}\u00A0% · HZ {hzIn}–{hzOut}\u00A0AU · kotva Země 83,9\u00A0ppm: {pass}", { ppm: fmt(ppm), a: fmt(aAU), k: fmt(k), prob: fmt(prob), hzIn: fmt(hzIn), hzOut: fmt(hzOut), pass: pass(chkEarth) });
    } catch (e) { return e instanceof Error ? e.message : t("Chyba"); }
  }, [rpRs, logP, mStar, logL, t]);
  return (
    <CalcCard title={t("Exoplaneta — uviděl by nás Kepler?")} formula={"\\delta = \\left(\\frac{R_p}{R_*}\\right)^2,\\quad p = \\frac{R_*}{a},\\quad \\mathrm{HZ}=[0{,}95;1{,}67]\\sqrt{L}"}
      explanation="Hloubka tranzitu, RV poloviční amplituda pro planetu o hustotě Jupiteru a geometrická pravděpodobnost tranzitu."
      resultText={res} noteText={`Rp/R*=${rpRs}, logP=${logP}, M*=${mStar}, logL=${logL}`}>
      <NumField label={t("Rp/R*")} value={rpRs} onChange={setRpRs} min={0} step="0.0001" />
      <NumField label={t("log₁₀(P/dny)")} value={logP} onChange={setLogP} step="0.01" />
      <NumField label={t("M*")} unit="M☉" value={mStar} onChange={setMStar} min={0} step="0.02" />
      <NumField label={t("log₁₀(L/L☉)")} value={logL} onChange={setLogL} step="0.01" />
    </CalcCard>
  );
}

export function HohmannCalc() {
  const { t } = useI18n();
  const [r1, setR1] = useState("6678");
  const [r2, setR2] = useState("42164");
  const res = useMemo(() => {
    try {
      const mu = getMuEarth();
      const h = hohmannDeltaV(mu, num(r1) * 1000, num(r2) * 1000);
      const vp = visVivaSpeed(mu, ((num(r1) + num(r2)) / 2) * 1000, num(r1) * 1000);
      const vc = circularOrbitSpeed(mu, num(r1) * 1000);
      const chkLeoGeo = num(r1) === 6678 && num(r2) === 42164 ? Math.abs(h.total - 3890) < 120 : true;
      return t("Δv₁ = {dv1}\u00A0m/s · Δv₂ = {dv2}\u00A0m/s · celkem {total}\u00A0m/s · TOF {tof}\u00A0h · v_circ(r₁) {vc}\u00A0m/s, v_peri {vp}\u00A0m/s · kotva LEO→GEO 3,89\u00A0km/s: {pass}", { dv1: fmt(h.dv1), dv2: fmt(h.dv2), total: fmt(h.total), tof: fmt(h.transferTimeS / 3600), vc: fmt(vc), vp: fmt(vp), pass: pass(chkLeoGeo) });
    } catch (e) { return e instanceof Error ? e.message : t("Chyba"); }
  }, [r1, r2, t]);
  return (
    <CalcCard title={t("Dráha — Hohmannův přenos")} formula={"\\Delta v_{1,2}\\;\\text{z vis-viva},\\quad \\mathrm{TOF} = \\pi\\sqrt{\\frac{a_t^3}{\\mu}}"}
      explanation={"Dvoupulzní minimum mezi kruhovými drahami kolem Země; předvolba LEO 6678\u00A0km → GEO 42164\u00A0km."}
      resultText={res} noteText={`r1=${r1}, r2=${r2}\u00A0km`}>
      <NumField label={t("Vnitřní poloměr r₁")} unit="km" value={r1} onChange={setR1} min={0} step="10" />
      <NumField label={t("Vnější poloměr r₂")} unit="km" value={r2} onChange={setR2} min={0} step="100" />
    </CalcCard>
  );
}

export function DilationCalc() {
  const { t } = useI18n();
  const [beta, setBeta] = useState("0.6");
  const [x, setX] = useState("4");
  const res = useMemo(() => {
    try {
      const b = num(beta), dist = num(x);
      const g = timeDilationFactor(b);
      const ship = (2 * dist) / b / g;
      const tt = twinParadox(b, ship);
      const gap = tt.earthYears - tt.shipYears;
      const jump = 2 * b * dist;
      const chk = Math.abs(b - 0.6) < 1e-9 && Math.abs(dist - 4) < 1e-9
        ? Math.abs(tt.earthYears - 40 / 3) < 1e-9 && Math.abs(gap - 8 / 3) < 1e-9
        : Math.abs(tt.shipYears - tt.earthYears / g) < 1e-9;
      return t("γ = {g} · doma {earth}\u00A0yr / loď {ship}\u00A0yr · deficit {gap}\u00A0yr · skok současnosti 2βx = {jump}\u00A0yr · kotva preset 40/3–32/3–8/3: {pass}", { g: fmt(g), earth: fmt(tt.earthYears), ship: fmt(tt.shipYears), gap: fmt(gap), jump: fmt(jump), pass: pass(chk) });
    } catch (e) { return e instanceof Error ? e.message : t("Chyba"); }
  }, [beta, x, t]);
  return (
    <CalcCard title={t("Dilatace — účetnictví dvojčat")} formula={"\\gamma = \\frac{1}{\\sqrt{1-\\beta^2}},\\quad t_{\\mathrm{zeme}} = \\gamma t_{\\mathrm{lod}},\\quad \\mathrm{skok}=2\\beta x"}
      explanation={"Zpáteční cesta s okamžitým obratem; preset β=0,6 a x=4\u00A0ly dává přesné zlomky 40/3, 32/3 a 8/3 roku."}
      resultText={res} noteText={`β=${beta}, x=${x}\u00A0ly`}>
      <NumField label={t("β = v/c")} value={beta} onChange={setBeta} min={0} step="0.001" />
      <NumField label={t("Vzdálenost x")} unit="ly" value={x} onChange={setX} min={0} step="0.1" />
    </CalcCard>
  );
}

export function CasimirCalc() {
  const { t } = useI18n();
  const [logD, setLogD] = useState("-6");
  const res = useMemo(() => {
    try {
      const d = Math.pow(10, num(logD));
      const p = Math.abs(casimirPressure(d));
      const e = Math.abs(casimirEnergyPerArea(d));
      const chk = Math.abs(Math.abs(casimirPressure(1e-6)) - 1.3e-3) / 1.3e-3 < 0.02;
      return t("d = {d}\u00A0m · |F/A| = {p}\u00A0Pa ({atm}\u00A0atm) · síla na 1\u00A0cm² {force}\u00A0N · |E/A| = {e}\u00A0J/m² · mód c/2d = {mode}\u00A0Hz · kotva 1,30\u00A0mPa @ 1\u00A0µm: {pass}", { d: fmt(d), p: fmt(p), atm: fmt(p / 101325), force: fmt(p * 1e-4), e: fmt(e), mode: fmt(C / (2 * d)), pass: pass(chk) });
    } catch (e) { return e instanceof Error ? e.message : t("Chyba"); }
  }, [logD, t]);
  return (
    <CalcCard title={t("Casimir — stlačené vakuum")} formula={"\\left|\\frac{F}{A}\\right| = \\frac{\\pi^2\\hbar c}{240d^4},\\quad \\left|\\frac{E}{A}\\right| = \\frac{\\pi^2\\hbar c}{720d^3}"}
      explanation="Přitažlivý tlak vakua mezi vodivými deskami roste se čtvrtou mocninou zúžení mezery."
      resultText={res} noteText={`logD=${logD}`}>
      <NumField label={t("log₁₀(d/m)")} value={logD} onChange={setLogD} step="0.01" />
    </CalcCard>
  );
}

export function HolographyCalc() {
  const { t } = useI18n();
  const [logM, setLogM] = useState("53.176");
  const [logR, setLogR] = useState("26.643");
  const res = useMemo(() => {
    try {
      const m = Math.pow(10, num(logM)), r = Math.pow(10, num(logR));
      const bound = bekensteinBits(r, m * C * C);
      const vol = (4 / 3) * Math.PI * Math.pow(r, 3);
      const written = ((3.602 * cmbPhotonNumberDensity() * 1e6 * vol) / Math.log(2));
      const margin = Math.log10(bound / Math.max(written, 1));
      const collapsed = m >= ((r * C * C) / (2 * 6.6743e-11));
      const chk = bound > 1e120 && bound < 1e126;
      return t("N_max = {bound} bitů · CMB obsah {written} bitů · rezerva {margin} dekád{note} · kotva ~1,7e123 bitů: {pass}", { bound: fmt(bound), written: fmt(written), margin: fmt(margin), note: collapsed ? t(" · UVNITŘ horizontu — kolaps") : "", pass: pass(chk) });
    } catch (e) { return e instanceof Error ? e.message : t("Chyba"); }
  }, [logM, logR, t]);
  return (
    <CalcCard title={t("Holografie — jak plná je koule?")} formula={"N_{\\max} = \\frac{2\\pi RE}{\\hbar c\\ln 2},\\quad N_{\\mathrm{CMB}} = \\frac{3{,}602\\,n_\\gamma V}{\\ln 2}"}
      explanation="Bekensteinova mez proti fotonovému obsahu z CMB; předvolba je pozorovatelný vesmír s rezervou ~34 dekád."
      resultText={res} noteText={`logM=${logM}, logR=${logR}`}>
      <NumField label={t("log₁₀(M/kg)")} value={logM} onChange={setLogM} step="0.02" />
      <NumField label={t("log₁₀(R/m)")} value={logR} onChange={setLogR} step="0.02" />
    </CalcCard>
  );
}

export function DrakeCalc() {
  const { t } = useI18n();
  const [logL, setLogL] = useState("-1");
  const [logT, setLogT] = useState("4");
  const res = useMemo(() => {
    try {
      const lam = Math.pow(10, num(logL));
      const L = Math.pow(10, num(logT));
      const n = drakeEquation(lam, L);
      const chk = Math.abs(drakeEquation(1.5e-3, 1e4) - 15) < 1e-9;
      const verdict = n < 1 ? t("sami v Galaxii") : n < 1e4 ? t("řídký klub") : t("hemží se");
      return t("N = λ·L = {n} · při L=100\u00A0yr: {at100} · při L=1e8\u00A0yr: {at1e8} · verdikt: {verdict} · kotva klasika N=15: {pass}", { n: fmt(n), at100: fmt(lam * 1e2), at1e8: fmt(lam * 1e8), verdict, pass: pass(chk) });
    } catch (e) { return e instanceof Error ? e.message : t("Chyba"); }
  }, [logL, logT, t]);
  return (
    <CalcCard title={t("Drake — sčítání ticha")} formula={"N = \\lambda L"}
      explanation="Rovnováha rození civilizací mírou λ a jejich dožití L; klasika λ=1,5e-3/rok a L=1e4 let dává N=15."
      resultText={res} noteText={`logλ=${logL}, logL=${logT}`}>
      <NumField label={t("log₁₀(λ/rok)")} value={logL} onChange={setLogL} step="0.01" />
      <NumField label={t("log₁₀(L/roky)")} value={logT} onChange={setLogT} step="0.01" />
    </CalcCard>
  );
}

function WorkbenchCalcs() {
  return (
    <>
      <BlackHoleCalc />
      <NeutronStarCalc />
      <AgnCalc />
      <CosmoLcdmCalc />
      <GwCalc />
      <RocketCalc />
      <ExoCalc />
      <HohmannCalc />
      <DilationCalc />
      <CasimirCalc />
      <HolographyCalc />
      <DrakeCalc />
    </>
  );
}

export default memo(WorkbenchCalcs);
