import {memo, useMemo, useState} from "react";
import CalcCard, { NumField } from "./CalcCard";
import {
  schwarzschildRadius, hawkingTemperature, bekensteinHawkingEntropy,
  evaporationTimeSeconds, iscoRadius, photonSphereRadius, meanDensityInsideSchwarzschild,
} from "@/lib/astro/blackholes";
import {
  fermiMomentumNeutron, eddingtonLuminosityW, salpeterTimeYears, bptEfficiency,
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
      return `r_s = ${fmt(rs)} m · ISCO ${fmt(iscoRadius(rs))} m · fotonová sféra ${fmt(photonSphereRadius(rs))} m · ⟨ρ⟩ = ${fmt(rho)} kg/m³ · T_H = ${fmt(th)} K · S/kB = ${fmt(s)} · t_evap = ${fmt(life / YEAR_S)} yr · kotva T(M/2)=2T+S(2M)=4S: ${pass(chkT && chkS)}`;
    } catch (e) { return e instanceof Error ? e.message : "Chyba"; }
  }, [logM]);
  return (
    <CalcCard title="Černá díra — termostat" formula={"r_s = \\frac{2GM}{c^2},\\quad T_H = \\frac{\\hbar c^3}{8\\pi GMk_B},\\quad S \\propto M^2,\\quad t_{\\mathrm{evap}} \\propto M^3"}
      explanation="Hmotnost zadej jako log₁₀(M/M☉); Hawkingova teplota klesá s hmotností, entropie roste s kvadrátem."
      resultText={res} noteText={`logM=${logM}`}>
      <NumField label="log₁₀(M/M☉)" value={logM} onChange={setLogM} min={-2} step="0.1" />
    </CalcCard>
  );
}

export function NeutronStarCalc() {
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
      const verdict = isBH ? "černá díra" : overTOV ? "nad TOV limitem — kolaps" : mSol > 2.0 ? "v pásmu TOV (~2,0–2,3 M☉, EOS-závislé)" : "neutronová hvězda";
      return `kompaktnost r_s/R = ${fmt(comp)} · ⟨ρ⟩ = ${fmt(rho)} kg/m³ · pF/(m_n·c) = ${fmt(pf)} · verdikt: ${verdict} · kotva kompaktnost < 1 pro NS: ${pass(!isBH)}`;
    } catch (e) { return e instanceof Error ? e.message : "Chyba"; }
  }, [logM, rKm]);
  return (
    <CalcCard title="Neutronová hvězda — test stlačení" formula={"\\mathrm{kompaktnost}=\\frac{r_s}{R},\\quad \\langle\\rho\\rangle = \\frac{3M}{4\\pi R^3},\\quad p_F = \\hbar\\left(\\frac{3\\pi^2\\rho}{m_n}\\right)^{1/3}"}
      explanation="Z hmotnosti a poloměru spočte kompaktnost, hustotu a Fermiho hybnost; horizont i TOV strop ~2,0–2,3 M☉ podle EOS rozhodnou verdikt."
      resultText={res} noteText={`logM=${logM}, R=${rKm} km`}>
      <NumField label="log₁₀(M/M☉)" value={logM} onChange={setLogM} step="0.01" />
      <NumField label="Poloměr R" unit="km" value={rKm} onChange={setRKm} min={0} step="0.1" />
    </CalcCard>
  );
}

export function AgnCalc() {
  const [logM, setLogM] = useState("8");
  const [lam, setLam] = useState("0.1");
  const res = useMemo(() => {
    try {
      const mSol = Math.pow(10, num(logM));
      const lv = num(lam);
      const ledd = eddingtonLuminosityW(mSol * MSUN);
      const tSal = salpeterTimeYears(0.1, lv);
      const efolds = Math.max(0, Math.log(1e10 / mSol));
      const growGyr = ((efolds * tSal) / 1e9);
      const chkEta0 = Math.abs(bptEfficiency(0) - (1 - Math.sqrt(8 / 9))) < 1e-12;
      const chkThorne = Math.abs(bptEfficiency(0.998) - 0.321) < 0.005;
      return `L_Edd = ${fmt(ledd)} W · L_bol = ${fmt(lv * ledd)} W · t_Sal = ${fmt(tSal / 1e6)} Myr · růst na 1e10 M☉: ${fmt(growGyr)} Gyr · kotva η(0)=0,057+Thorne 0,321: ${pass(chkEta0 && chkThorne)}`;
    } catch (e) { return e instanceof Error ? e.message : "Chyba"; }
  }, [logM, lam]);
  return (
    <CalcCard title="AGN — Eddingtonův rozpočet" formula={"L_{\\mathrm{Edd}} = \\frac{4\\pi GMm_p c}{\\sigma_T},\\quad t_{\\mathrm{Sal}} = 450\\,\\mathrm{Myr}\\,\\frac{\\eta}{\\lambda},\\quad \\eta(a_*) = 1 - E_{\\mathrm{ISCO}}"}
      explanation="Akrece na supermasivní díru má strop v Eddingtonově limitě; spin určuje účinnost přeměny hmoty na světlo."
      resultText={res} noteText={`logM=${logM}, λ=${lam}`}>
      <NumField label="log₁₀(M/M☉)" value={logM} onChange={setLogM} step="0.1" />
      <NumField label="Eddingtonův poměr λ" value={lam} onChange={setLam} min={0} step="0.01" />
    </CalcCard>
  );
}

export function CosmoLcdmCalc() {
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
      return `a = ${fmt(a)} · věk při z: ${fmt(ageZ)} Gyr · lookback: ${fmt(lb)} Gyr · věk dnes: ${fmt(t0)} Gyr · ohyb na limbu Slunce ${fmt(alpha)}″ · kotva 1,751″ + nγ=410,7: ${pass(chkLens && chkNg)}`;
    } catch (e) { return e instanceof Error ? e.message : "Chyba"; }
  }, [z]);
  return (
    <CalcCard title="Kosmologie — ploché ΛCDM" formula={"t_0 = \\int_0^1\\frac{da}{aH(a)},\\quad a = \\frac{1}{1+z},\\quad \\alpha = \\frac{4GM}{c^2 b}"}
      explanation="Planck parametry H₀=67,36 a Ωm=0,3153; kvadratura spočte věk vesmíru při daném rudém posuvu."
      resultText={res} noteText={`z=${z}`}>
      <NumField label="Rudý posuv z" value={z} onChange={setZ} min={0} step="0.01" />
    </CalcCard>
  );
}

export function GwCalc() {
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
      return `ℳ = ${fmt(mc)} M☉ · separace ${fmt(sep)} m · τ = ${fmt(tau)} s · h@410Mpc = ${fmt(h)} · Hulse–Taylor Ṗb = ${fmt(ht)} · kotva symetrie ℳ + HT do 10 %: ${pass(chkSym && chkHT)}`;
    } catch (e) { return e instanceof Error ? e.message : "Chyba"; }
  }, [m1, m2, f]);
  return (
    <CalcCard title="Gravitační vlny — chirp a strain" formula={"\\mathcal{M} = \\frac{(m_1m_2)^{3/5}}{(m_1+m_2)^{1/5}},\\quad \\tau \\propto \\frac{a^4}{m^2\\mu},\\quad h \\propto \\frac{\\mathcal{M}^{5/6}f^{2/3}}{D}"}
      explanation="Dvojhvězda černých děr třídy GW150914 ve 410 Mpc (objevový článek); křížová kotva je stáčení periastra Hulseova–Taylorova pulzaru."
      resultText={res} noteText={`m1=${m1}, m2=${m2} M☉, f=${f} Hz`}>
      <NumField label="m₁" unit="M☉" value={m1} onChange={setM1} min={0} step="0.1" />
      <NumField label="m₂" unit="M☉" value={m2} onChange={setM2} min={0} step="0.1" />
      <NumField label="Frekvence f" unit="Hz" value={f} onChange={setF} min={0} step="1" />
    </CalcCard>
  );
}

export function RocketCalc() {
  const [beta, setBeta] = useState("0.5");
  const [ve, setVe] = useState("30");
  const res = useMemo(() => {
    try {
      const b = num(beta);
      const vex = num(ve) / 299792.458;
      const rRel = relativisticRocketMassRatio(b, vex);
      const rNew = newtonianRocketMassRatio(b, vex);
      const chkPhoton = Math.abs(relativisticRocketMassRatio(0.5, 1) - Math.sqrt(3)) < 1e-12;
      return `v_e = ${fmt(num(ve))} km/s (${fmt(vex)} c) · R_rel = ${fmt(rRel)} · R_newt = ${fmt(rNew)} · kotva foton@β=0,5 → √3: ${pass(chkPhoton)}`;
    } catch (e) { return e instanceof Error ? e.message : "Chyba"; }
  }, [beta, ve]);
  return (
    <CalcCard title="Raketa — cena poloviny c" formula={"R_{\\mathrm{rel}} = \\exp\\left(\\frac{\\operatorname{artanh}(\\beta)}{v_e}\\right),\\quad R_{\\mathrm{newt}} = \\exp\\left(\\frac{\\beta}{v_e}\\right)"}
      explanation="Ciolkovského rovnice relativisticky i newtonovsky; výfuk zadej v km/s (chemie 4,5 · ion 30 · fúze 4000 · foton 299792)."
      resultText={res} noteText={`β=${beta}, ve=${ve} km/s`}>
      <NumField label="Cílová rychlost β" value={beta} onChange={setBeta} min={0} step="0.01" />
      <NumField label="Výfuková rychlost" unit="km/s" value={ve} onChange={setVe} min={0} step="any" />
    </CalcCard>
  );
}

export function ExoCalc() {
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
      return `δ = ${fmt(ppm)} ppm · a = ${fmt(aAU)} AU · K = ${fmt(k)} m/s · p = ${fmt(prob)} % · HZ ${fmt(hzIn)}–${fmt(hzOut)} AU · kotva Země 83,9 ppm: ${pass(chkEarth)}`;
    } catch (e) { return e instanceof Error ? e.message : "Chyba"; }
  }, [rpRs, logP, mStar, logL]);
  return (
    <CalcCard title="Exoplaneta — uviděl by nás Kepler?" formula={"\\delta = \\left(\\frac{R_p}{R_*}\\right)^2,\\quad p = \\frac{R_*}{a},\\quad \\mathrm{HZ}=[0{,}95;1{,}67]\\sqrt{L}"}
      explanation="Hloubka tranzitu, RV poloviční amplituda pro planetu o hustotě Jupiteru a geometrická pravděpodobnost tranzitu."
      resultText={res} noteText={`Rp/R*=${rpRs}, logP=${logP}, M*=${mStar}, logL=${logL}`}>
      <NumField label="Rp/R*" value={rpRs} onChange={setRpRs} min={0} step="0.0001" />
      <NumField label="log₁₀(P/dny)" value={logP} onChange={setLogP} step="0.01" />
      <NumField label="M*" unit="M☉" value={mStar} onChange={setMStar} min={0} step="0.02" />
      <NumField label="log₁₀(L/L☉)" value={logL} onChange={setLogL} step="0.01" />
    </CalcCard>
  );
}

export function HohmannCalc() {
  const [r1, setR1] = useState("6678");
  const [r2, setR2] = useState("42164");
  const res = useMemo(() => {
    try {
      const mu = getMuEarth();
      const h = hohmannDeltaV(mu, num(r1) * 1000, num(r2) * 1000);
      const vp = visVivaSpeed(mu, ((num(r1) + num(r2)) / 2) * 1000, num(r1) * 1000);
      const vc = circularOrbitSpeed(mu, num(r1) * 1000);
      const chkLeoGeo = num(r1) === 6678 && num(r2) === 42164 ? Math.abs(h.total - 3890) < 120 : true;
      return `Δv₁ = ${fmt(h.dv1)} m/s · Δv₂ = ${fmt(h.dv2)} m/s · celkem ${fmt(h.total)} m/s · TOF ${fmt(h.transferTimeS / 3600)} h · v_circ(r₁) ${fmt(vc)} m/s, v_peri ${fmt(vp)} m/s · kotva LEO→GEO 3,89 km/s: ${pass(chkLeoGeo)}`;
    } catch (e) { return e instanceof Error ? e.message : "Chyba"; }
  }, [r1, r2]);
  return (
    <CalcCard title="Dráha — Hohmannův přenos" formula={"\\Delta v_{1,2}\\;\\text{z vis-viva},\\quad \\mathrm{TOF} = \\pi\\sqrt{\\frac{a_t^3}{\\mu}}"}
      explanation="Dvoupulzní minimum mezi kruhovými drahami kolem Země; předvolba LEO 6678 km → GEO 42164 km."
      resultText={res} noteText={`r1=${r1}, r2=${r2} km`}>
      <NumField label="Vnitřní poloměr r₁" unit="km" value={r1} onChange={setR1} min={0} step="10" />
      <NumField label="Vnější poloměr r₂" unit="km" value={r2} onChange={setR2} min={0} step="100" />
    </CalcCard>
  );
}

export function DilationCalc() {
  const [beta, setBeta] = useState("0.6");
  const [x, setX] = useState("4");
  const res = useMemo(() => {
    try {
      const b = num(beta), dist = num(x);
      const g = timeDilationFactor(b);
      const ship = (2 * dist) / b / g;
      const t = twinParadox(b, ship);
      const gap = t.earthYears - t.shipYears;
      const jump = 2 * b * dist;
      const chk = Math.abs(b - 0.6) < 1e-9 && Math.abs(dist - 4) < 1e-9
        ? Math.abs(t.earthYears - 40 / 3) < 1e-9 && Math.abs(gap - 8 / 3) < 1e-9
        : Math.abs(t.shipYears - t.earthYears / g) < 1e-9;
      return `γ = ${fmt(g)} · doma ${fmt(t.earthYears)} yr / loď ${fmt(t.shipYears)} yr · deficit ${fmt(gap)} yr · skok současnosti 2βx = ${fmt(jump)} yr · kotva preset 40/3–32/3–8/3: ${pass(chk)}`;
    } catch (e) { return e instanceof Error ? e.message : "Chyba"; }
  }, [beta, x]);
  return (
    <CalcCard title="Dilatace — účetnictví dvojčat" formula={"\\gamma = \\frac{1}{\\sqrt{1-\\beta^2}},\\quad t_{\\mathrm{zeme}} = \\gamma t_{\\mathrm{lod}},\\quad \\mathrm{skok}=2\\beta x"}
      explanation="Zpáteční cesta s okamžitým obratem; preset β=0,6 a x=4 ly dává přesné zlomky 40/3, 32/3 a 8/3 roku."
      resultText={res} noteText={`β=${beta}, x=${x} ly`}>
      <NumField label="β = v/c" value={beta} onChange={setBeta} min={0} step="0.001" />
      <NumField label="Vzdálenost x" unit="ly" value={x} onChange={setX} min={0} step="0.1" />
    </CalcCard>
  );
}

export function CasimirCalc() {
  const [logD, setLogD] = useState("-6");
  const res = useMemo(() => {
    try {
      const d = Math.pow(10, num(logD));
      const p = Math.abs(casimirPressure(d));
      const e = Math.abs(casimirEnergyPerArea(d));
      const chk = Math.abs(Math.abs(casimirPressure(1e-6)) - 1.3e-3) / 1.3e-3 < 0.02;
      return `d = ${fmt(d)} m · |F/A| = ${fmt(p)} Pa (${fmt(p / 101325)} atm) · síla na 1 cm² ${fmt(p * 1e-4)} N · |E/A| = ${fmt(e)} J/m² · mód c/2d = ${fmt(C / (2 * d))} Hz · kotva 1,30 mPa @ 1 µm: ${pass(chk)}`;
    } catch (e) { return e instanceof Error ? e.message : "Chyba"; }
  }, [logD]);
  return (
    <CalcCard title="Casimir — stlačené vakuum" formula={"\\left|\\frac{F}{A}\\right| = \\frac{\\pi^2\\hbar c}{240d^4},\\quad \\left|\\frac{E}{A}\\right| = \\frac{\\pi^2\\hbar c}{720d^3}"}
      explanation="Přitažlivý tlak vakua mezi vodivými deskami roste se čtvrtou mocninou zúžení mezery."
      resultText={res} noteText={`logD=${logD}`}>
      <NumField label="log₁₀(d/m)" value={logD} onChange={setLogD} step="0.01" />
    </CalcCard>
  );
}

export function HolographyCalc() {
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
      return `N_max = ${fmt(bound)} bitů · CMB obsah ${fmt(written)} bitů · rezerva ${fmt(margin)} dekád${collapsed ? " · UVNITŘ horizontu — kolaps" : ""} · kotva ~1,7e123 bitů: ${pass(chk)}`;
    } catch (e) { return e instanceof Error ? e.message : "Chyba"; }
  }, [logM, logR]);
  return (
    <CalcCard title="Holografie — jak plná je koule?" formula={"N_{\\max} = \\frac{2\\pi RE}{\\hbar c\\ln 2},\\quad N_{\\mathrm{CMB}} = \\frac{3{,}602\\,n_\\gamma V}{\\ln 2}"}
      explanation="Bekensteinova mez proti fotonovému obsahu z CMB; předvolba je pozorovatelný vesmír s rezervou ~34 dekád."
      resultText={res} noteText={`logM=${logM}, logR=${logR}`}>
      <NumField label="log₁₀(M/kg)" value={logM} onChange={setLogM} step="0.02" />
      <NumField label="log₁₀(R/m)" value={logR} onChange={setLogR} step="0.02" />
    </CalcCard>
  );
}

export function DrakeCalc() {
  const [logL, setLogL] = useState("-1");
  const [logT, setLogT] = useState("4");
  const res = useMemo(() => {
    try {
      const lam = Math.pow(10, num(logL));
      const L = Math.pow(10, num(logT));
      const n = drakeEquation(lam, L);
      const chk = Math.abs(drakeEquation(1.5e-3, 1e4) - 15) < 1e-9;
      const verdict = n < 1 ? "sami v Galaxii" : n < 1e4 ? "řídký klub" : "hemží se";
      return `N = λ·L = ${fmt(n)} · při L=100 yr: ${fmt(lam * 1e2)} · při L=1e8 yr: ${fmt(lam * 1e8)} · verdikt: ${verdict} · kotva klasika N=15: ${pass(chk)}`;
    } catch (e) { return e instanceof Error ? e.message : "Chyba"; }
  }, [logL, logT]);
  return (
    <CalcCard title="Drake — sčítání ticha" formula={"N = \\lambda L"}
      explanation="Rovnováha rození civilizací mírou λ a jejich dožití L; klasika λ=1,5e-3/rok a L=1e4 let dává N=15."
      resultText={res} noteText={`logλ=${logL}, logL=${logT}`}>
      <NumField label="log₁₀(λ/rok)" value={logL} onChange={setLogL} step="0.01" />
      <NumField label="log₁₀(L/roky)" value={logT} onChange={setLogT} step="0.01" />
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
