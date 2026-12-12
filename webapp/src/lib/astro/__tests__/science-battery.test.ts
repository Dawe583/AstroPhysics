import { describe, it, expect } from "vitest";
import { ASTRO_CONSTANTS, formatConstantValue, searchConstants } from "../constants";
import {
  schwarzschildRadius,
  hawkingTemperature,
  bekensteinHawkingEntropy,
  evaporationTimeSeconds,
  iscoRadius,
  photonSphereRadius,
  meanDensityInsideSchwarzschild,
  wienPeakWavelength,
} from "../blackholes";
import {
  keplerPeriod,
  keplerSemiMajor,
  orbitalVelocity,
  escapeVelocity,
  rocheLimit,
  hillSphere,
  synodicPeriodDays,
  conjunctionPhase,
  orbitalEnergy,
  rocheLobeRatio,
  getG,
  getMsun,
  solveKeplerEquation,
  orbitStateFromMeanAnomaly,
} from "../orbital";
import { distanceModulus, distanceFromModulus, apparentMag, eddingtonLuminosity } from "../photometry";
import {
  comovingDistanceMpc,
  expansionE,
  hubbleDistanceMpc,
  hubbleRedshift,
  lookbackTimeGyr,
} from "../cosmology";
import {
  PLANCK_H0,
  parallaxDistanceParsec,
  angleArcsec,
  distanceModulus as ladderDistanceModulus,
  distanceUncertaintyFraction,
  cepheidAbsoluteMagnitude,
  cepheidPeriodDays,
  milkyWayAbsoluteMagnitudeV,
  tullyFisherAbsoluteMagnitude,
  hubbleDistanceHorizonMpc,
  hubbleTimeGyr,
  expansionRate,
  comovingDistanceMpc as ladderComovingDistanceMpc,
  luminosityDistanceMpc,
  gaiaTenPercentHorizonParsec,
  typeIaPeakAbsoluteMagnitude,
  lookbackTimeGyr as ladderLookbackTimeGyr,
} from "../ladder";
import {
  planckLength,
  planckMass,
  planckTime,
  planckTemperature,
  planckEnergy,
  planckCharge,
  lightDeflectionAngle,
  casimirPressure,
  casimirEnergyPerArea,
  bekensteinBits,
  goedelThreshold,
  drakeEquation,
  kerrCTCRadiusCondition,
  hubbleDistanceMpcFlat,
  lcdmAgeGyr,
  ageAtScaleFactorGyr,
  lookbackTimeGyr as quantumLookbackTimeGyr,
} from "../quantum";
import { bptEfficiency, fermiMomentumNeutron, apparentSuperluminalBeta } from "../compact";
import {
  transitDepthPpm,
  geometricTransitProbability,
  kopparapuHZInner,
  kopparapuHZOuter,
  radialVelocityAmplitude,
  semiMajorFromPeriod,
  dopplerWavelength,
  redshiftFromWavelength,
  radialVelocityFromRedshift,
  wavelengthFromRedshift,
} from "../exo";
import {
  timeDilationFactor,
  twinParadox,
  circularOrbitSpeed,
  visVivaSpeed,
  hohmannDeltaV,
  relativisticRocketMassRatio,
  newtonianRocketMassRatio,
  getMuEarth,
} from "../rockets";
import { orbitalVelocityKmS } from "../../surge/satellites";
import { chirpMassSolar, gwStrainEstimate, inspiralTimeSeconds, hulseTaylorPdot } from "../gw";
import { planckRadiance, wienPeak, stefanBoltzmann, sampleBlackbody } from "../spectra";
import {
  LENGTH_TO_M,
  MASS_TO_KG,
  ENERGY_TO_J,
  SPEED_TO_MS,
  convertLength,
  convertMass,
  convertEnergy,
  convertSpeed,
  convertTemperature,
  jyToAbMag,
  abMagToJy,
  magDiffToFluxRatio,
} from "../units";
import { elementsOf, speedAtRadius, sampleConic } from "../kepler2d";
import { deriveGw, type GwEvent } from "../gwCatalog";

function constantValue(symbol: string): number {
  const found = ASTRO_CONSTANTS.find((c) => c.symbol === symbol);
  if (!found) throw new Error(`Chybí konstanta ${symbol}`);
  return found.value;
}

function expectRelative(actual: number, expected: number, tolerance: number): void {
  expect(Math.abs(actual - expected)).toBeLessThanOrEqual(tolerance * Math.abs(expected));
}

const MSUN = constantValue("M☉");
const RSUN = constantValue("R☉");
const AU = constantValue("AU");

describe("konstantní tabulka – vnitřní relace (B2)", () => {
  it("ħ = h/2π", () => {
    expectRelative(constantValue("ħ"), constantValue("h") / (2 * Math.PI), 1e-9);
  });

  it("R = NA·kB a F = NA·e", () => {
    expectRelative(constantValue("R"), constantValue("NA") * constantValue("kB"), 1e-12);
    expectRelative(constantValue("F"), constantValue("NA") * constantValue("e"), 1e-12);
  });

  it("kvantové relace Φ₀ = h/(2e), RK = h/e², KJ = 2e/h, G₀ = 2e²/h", () => {
    const h = constantValue("h");
    const e = constantValue("e");
    expectRelative(constantValue("Φ₀"), h / (2 * e), 1e-12);
    expectRelative(constantValue("RK"), h / (e * e), 1e-12);
    expectRelative(constantValue("KJ"), (2 * e) / h, 1e-12);
    expectRelative(constantValue("G₀"), (2 * e * e) / h, 1e-12);
  });

  it("Vm = R·273,15/1e5 (molární objem při 273,15 K a 100 kPa)", () => {
    expectRelative(constantValue("Vm"), (constantValue("R") * 273.15) / 1e5, 1e-12);
  });

  it("σ = 2π⁵kB⁴/(15c²h³)", () => {
    const expected =
      (2 * Math.pow(Math.PI, 5) * Math.pow(constantValue("kB"), 4)) /
      (15 * Math.pow(constantValue("c"), 2) * Math.pow(constantValue("h"), 3));
    expectRelative(constantValue("σ"), expected, 1e-9);
  });

  it("Z₀ = μ₀·c a ε₀ = 1/(μ₀c²)", () => {
    const mu0 = constantValue("μ₀");
    const c = constantValue("c");
    expectRelative(constantValue("Z₀"), mu0 * c, 1e-9);
    expectRelative(constantValue("ε₀"), 1 / (mu0 * c * c), 1e-9);
  });

  it("α⁻¹ = 1/α", () => {
    expectRelative(constantValue("α⁻¹"), 1 / constantValue("α"), 1e-9);
  });
});

describe("černé díry (B4)", () => {
  it("Schwarzschildův poloměr Slunce je 2GM☉/c²", () => {
    expectRelative(schwarzschildRadius(MSUN), 2953.3393820668784, 1e-9);
  });

  it("ISCO = 3 r_s a fotonová sféra = 1,5 r_s", () => {
    const rs = schwarzschildRadius(MSUN);
    expectRelative(iscoRadius(rs), 8860.018146200635, 1e-9);
    expectRelative(photonSphereRadius(rs), 4430.009073100317, 1e-9);
    expect(iscoRadius(rs) / photonSphereRadius(rs)).toBeCloseTo(2, 12);
  });

  it("střední hustota uvnitř horizontu", () => {
    expectRelative(meanDensityInsideSchwarzschild(MSUN), 1.8428515995982211e19, 1e-9);
  });

  it("Hawkingova teplota a Bekensteinova–Hawkingova entropie", () => {
    expectRelative(hawkingTemperature(MSUN), 6.170073828591918e-8, 1e-9);
    expectRelative(bekensteinHawkingEntropy(MSUN), 1.0489548855362514e77, 1e-9);
  });

  it("doba vypaření", () => {
    expectRelative(evaporationTimeSeconds(MSUN), 6.613470759888249e74, 1e-9);
  });

  it("Wienovo maximum pro 5778 K je shodné se spektrálním modulem", () => {
    expectRelative(wienPeakWavelength(5778), 5.015181645898235e-7, 1e-9);
    expect(wienPeakWavelength(5778)).toBe(wienPeak(5778));
  });
});

describe("orbitální mechanika (B5)", () => {
  it("Keplerův zákon pro AU a M☉", () => {
    const period = keplerPeriod(AU, MSUN);
    expectRelative(period, 31557718.872965652, 1e-9);
    expectRelative(period / constantValue("yr"), 1.0000037668569743, 1e-12);
  });

  it("kruhová a úniková rychlost; úniková = √2·kruhová", () => {
    expectRelative(orbitalVelocity(MSUN, AU), 29785.142169221024, 1e-9);
    const escape = escapeVelocity(MSUN, AU);
    expectRelative(escape, 42122.55201292316, 1e-9);
    expectRelative(escape / orbitalVelocity(MSUN, AU), Math.SQRT2, 1e-12);
  });

  it("inverze poloosy vrací AU", () => {
    expectRelative(keplerSemiMajor(31557718.872965652, MSUN), AU, 1e-12);
  });

  it("Keplerův přímý i zpětný výpočet používají tytéž jednotky a konstanty", () => {
    for (const [au, solar] of [[0.35, 0.8], [1, 1], [2.375, 4], [75, 12.5]]) {
      const period = keplerPeriod(au * AU, solar * MSUN);
      expectRelative(keplerSemiMajor(period, solar * MSUN) / AU, au, 1e-12);
    }
  });

  it("Rocheova mez: tuhé těleso ∛2, tekuté × 2,44/1,26", () => {
    expectRelative(rocheLimit(1, 1, 1), Math.cbrt(2), 1e-12);
    expectRelative(rocheLimit(1, 1, 1, true), Math.cbrt(2) * (2.44 / 1.26), 1e-12);
  });

  it("Hillova sféra, synodická perioda a fázový úhel", () => {
    expect(hillSphere(1000, 24, 1)).toBe(2000);
    expect(synodicPeriodDays(2, 3)).toBe(6);
    expect(conjunctionPhase(2, 4, 1)).toBe(0.25);
    expect(conjunctionPhase(2, 4, 4)).toBe(0);
  });

  it("měrná energie a apsidy", () => {
    expect(orbitalEnergy(2, 0.5, 4)).toEqual({ specificEnergy: -1, periapsis: 1, apoapsis: 3 });
  });

  it("Rocheův lalok (Eggleton) pro q = 1", () => {
    expectRelative(rocheLobeRatio(1), 0.49 / (0.6 + Math.log(2)), 1e-12);
    expectRelative(rocheLobeRatio(1), 0.3789205183804563, 1e-12);
  });

  it("getG a getMsun vrací tabulkové hodnoty", () => {
    expect(getG()).toBe(6.6743e-11);
    expect(getMsun()).toBe(1.98847e30);
  });

  it("řešení Keplerovy rovnice splňuje M = E − e·sin E", () => {
    for (const [m, e] of [
      [1, 0.5],
      [3, 0.9],
    ]) {
      const eccentric = solveKeplerEquation(m, e);
      expect(Math.abs(eccentric - e * Math.sin(eccentric) - m)).toBeLessThan(1e-12);
    }
  });

  it("stav na kruhové dráze z M = π/2", () => {
    const state = orbitStateFromMeanAnomaly(1, 0, Math.PI / 2, 1);
    expect(Math.abs(state.x)).toBeLessThan(1e-12);
    expect(state.y).toBeCloseTo(1, 12);
    expect(state.vx).toBeCloseTo(-1, 12);
    expect(Math.abs(state.vy)).toBeLessThan(1e-12);
    expect(state.radius).toBeCloseTo(1, 12);
  });
});

describe("fotometrie (B6)", () => {
  it("modul vzdálenosti v dekádách parseků", () => {
    expect(distanceModulus(10)).toBe(0);
    expect(distanceModulus(1)).toBe(-5);
    expect(distanceModulus(1000)).toBe(10);
    expect(distanceModulus(10000)).toBe(15);
  });

  it("inverze modulu vzdálenosti", () => {
    expect(distanceFromModulus(0)).toBe(10);
    expect(distanceFromModulus(15)).toBe(10000);
  });

  it("zdánlivá magnituda při 10 pc je absolutní", () => {
    expect(apparentMag(-19.3, 10)).toBe(-19.3);
  });

  it("Eddingtonova zářivost pro M☉", () => {
    const { watts, solar } = eddingtonLuminosity(MSUN);
    expectRelative(watts, 1.2571032001830631e31, 1e-9);
    expectRelative(solar, 32839.68652515839, 1e-9);
    expectRelative(watts, 1.2571031950620245e31, 1e-7);
  });
});

describe("kosmologie vs žebřík (B7)", () => {
  const h0 = 70;
  const omegaM = 0.315;
  const omegaL = 0.685;

  it("komovni vzdálenost: lichoběžníky vs Simpson se shodují", () => {
    for (const z of [0.1, 0.5, 1, 2]) {
      expectRelative(
        comovingDistanceMpc(z, h0, omegaM, omegaL),
        ladderComovingDistanceMpc(z, h0, omegaM, omegaL),
        1e-6
      );
    }
  });

  it("lookback čas: lichoběžníky vs Simpson se shodují", () => {
    for (const z of [1, 2]) {
      expectRelative(lookbackTimeGyr(z, h0, omegaM, omegaL), ladderLookbackTimeGyr(z, h0, omegaM, omegaL), 1e-5);
    }
  });

  it("expanzní funkce v z = 0 je 1", () => {
    expect(expansionE(0)).toBeCloseTo(1, 15);
  });

  it("inverze Hubbleova zákona připouští nulu, ne zápornou či nekonečnou vzdálenost", () => {
    expect(hubbleRedshift(hubbleDistanceMpc(0, h0), h0)).toBe(0);
    for (const d of [-1, NaN, Infinity]) expect(() => hubbleRedshift(d, h0)).toThrow();
    expect(() => hubbleRedshift(0, 0)).toThrow();
  });

  it("Hubbleova vzdálenost je c/H0 a inverze vrací z = 1", () => {
    expectRelative(hubbleDistanceMpc(1, h0), 299792458 / (h0 * 1000), 1e-12);
    expect(hubbleRedshift(hubbleDistanceMpc(1, h0), h0)).toBeCloseTo(1, 12);
  });

  it("EdS komovni vzdálenost vs analytický tvar 2·D_H·(1−1/√(1+z))", () => {
    const dh = 299792458 / (70 * 1000);
    for (const z of [0.5, 1, 2]) {
      expectRelative(comovingDistanceMpc(z, 70, 1, 0), 2 * dh * (1 - 1 / Math.sqrt(1 + z)), 5e-6);
    }
  });
});

describe("kvantové škály a Planckovy jednotky (B8)", () => {
  it("Planckova délka vs tabulka", () => {
    expectRelative(planckLength(), 1.6162550244237053e-35, 1e-9);
    expectRelative(planckLength(), constantValue("ℓP"), 1e-6);
  });

  it("Planckova hmotnost vs tabulka", () => {
    expectRelative(planckMass(), 2.1764343427178984e-8, 1e-9);
    expectRelative(planckMass(), constantValue("mP"), 1e-6);
  });

  it("Planckův čas vs tabulka", () => {
    expectRelative(planckTime(), 5.391246448313604e-44, 1e-9);
    expectRelative(planckTime(), constantValue("tP"), 1e-6);
  });

  it("Planckova teplota vs tabulka", () => {
    expectRelative(planckTemperature(), 1.4167841621573426e32, 1e-9);
    expectRelative(planckTemperature(), constantValue("TP"), 1e-6);
  });

  it("Planckova energie a náboj", () => {
    expectRelative(planckEnergy(), 1956081636.6983728, 1e-9);
    expectRelative(planckCharge(), 1.8755460384151476e-18, 1e-9);
  });

  it("ohyb světla na limbu Slunce; kotva 1,751″", () => {
    const angle = lightDeflectionAngle(MSUN, RSUN);
    expectRelative(angle, 8.490267017584816e-6, 1e-9);
    expectRelative((angle * 648000) / Math.PI, 1.751, 1e-3);
  });

  it("Casimirova síla a energie, E = F·d/3", () => {
    const pressure = casimirPressure(1e-6);
    const energy = casimirEnergyPerArea(1e-6);
    expectRelative(pressure, -1.3001257732443657e-3, 1e-9);
    expectRelative(energy, -4.333752577481219e-10, 1e-9);
    expectRelative(energy, (pressure * 1e-6) / 3, 1e-9);
  });

  it("Bekensteinova mez pro R = E = 1 v SI", () => {
    expectRelative(bekensteinBits(1, 1), 2.867197064293303e26, 1e-9);
  });

  it("Gödelův práh a Drakeova rovnice", () => {
    expectRelative(goedelThreshold(), 0.8813735870195429, 1e-9);
    expect(drakeEquation(0.01, 1e6)).toBeCloseTo(10000, 6);
  });

  const hubbleDistanceMpcFlatValue = hubbleDistanceMpcFlat(67.36, 67.36);

  it("Kerrova CTC podmínka je ostrá v J/(Mc) = 1", () => {
    expect(kerrCTCRadiusCondition(1)).toBe(false);
    expect(kerrCTCRadiusCondition(1.0000001)).toBe(true);
  });

  it("hubbleDistanceMpcFlat(v, H0 = v) = 1 Mpc", () => {
    expect(hubbleDistanceMpcFlatValue).toBe(1);
  });

  it("věk vesmíru v plochém ΛCDM", () => {
    expectRelative(lcdmAgeGyr(), 13.795200389616948, 1e-9);
  });

  it("věk při a = 1 souhlasí s výchozím věkem přes jinou mřížku", () => {
    expectRelative(ageAtScaleFactorGyr(1), lcdmAgeGyr(), 2e-6);
  });

  it("lookback čas pro z = 1", () => {
    expectRelative(quantumLookbackTimeGyr(1), 7.953447243521213, 1e-9);
  });
});

describe("kompaktní objekty (B9)", () => {
  it("η(0) = 1 − √(8/9) z E_ISCO(r = 6)", () => {
    expect(bptEfficiency(0)).toBeCloseTo(1 - Math.sqrt(8 / 9), 12);
  });

  it("η(0,998) sleduje kotvu v komentáři ≈ 0,321", () => {
    expectRelative(bptEfficiency(0.998), 0.3209941656162, 1e-9);
    expect(bptEfficiency(0.998)).toBeCloseTo(0.321, 3);
  });

  it("Fermiho hybnost neutronů a její kubická škála", () => {
    expectRelative(fermiMomentumNeutron(1e15), 0.05471013340933153, 1e-9);
    expectRelative(fermiMomentumNeutron(8e15) / fermiMomentumNeutron(1e15), 2, 1e-12);
  });

  it("zdánlivá nadsvětelná rychlost: β = 0,8, cos θ = 0,8 → 4/3", () => {
    expectRelative(apparentSuperluminalBeta(0.8, 0.8), 4 / 3, 1e-12);
  });

  it("vyhazuje na pólu a na nekladné hustotě", () => {
    expect(() => apparentSuperluminalBeta(1, 1)).toThrow();
    expect(() => fermiMomentumNeutron(0)).toThrow();
  });
});

describe("exoplanety (B10)", () => {
  it("hloubka tranzitu pro Rp/R* = 0,01 je 100 ppm", () => {
    expect(transitDepthPpm(0.01)).toBeCloseTo(100, 9);
  });

  it("geometrická pravděpodobnost tranzitu = R☉/AU", () => {
    expectRelative(geometricTransitProbability(1, 1), 6.957e8 / 1.495978707e11, 1e-12);
  });

  it("Kopparapu HZ pro L = 1, Teff = 5780 K", () => {
    expectRelative(kopparapuHZInner(1), Math.sqrt(1 / 1.107), 1e-12);
    expectRelative(kopparapuHZOuter(1), Math.sqrt(1 / 0.356), 1e-12);
    expect(kopparapuHZInner(1)).toBeLessThan(1);
    expect(kopparapuHZOuter(1)).toBeGreaterThan(1);
  });

  it("amplituda radiální rychlosti pro 1 M⊕, 1 M☉, 365,25 d", () => {
    expectRelative(radialVelocityAmplitude(1, 1, 365.25), 0.08945679636122726, 1e-9);
  });

  it("poloosa z periody: nominálně AU, s odchylkou GM☉ vs IAU pod 1e-5", () => {
    const semiMajor = semiMajorFromPeriod(365.25, 1);
    expectRelative(semiMajor, 149597495025.3242, 1e-9);
    expect(Math.abs(semiMajor / AU - 1)).toBeLessThan(1e-5);
  });

  it("Dopplerův posun při β = 0,5 je √3·λ₀", () => {
    expectRelative(dopplerWavelength(1e-6, 0.5 * 299792458), 1e-6 * Math.sqrt(3), 1e-12);
  });

  it("rudý posuv z vlnových délek", () => {
    expect(redshiftFromWavelength(1, 1.5)).toBe(0.5);
    expect(wavelengthFromRedshift(2, 1)).toBe(4);
  });

  it("relativistická radiální rychlost pro z = 1 je 0,6c", () => {
    expect(radialVelocityFromRedshift(1)).toBeCloseTo(179875474.8, 6);
  });
});

describe("rakety a dráhy (B11)", () => {
  it("Lorentzův faktor na 3-4-5 trojúhelníku", () => {
    expect(timeDilationFactor(0)).toBe(1);
    expect(timeDilationFactor(0.6)).toBe(1.25);
  });

  it("dvojčecí paradox pro β = 0,8 a 10 let", () => {
    expectRelative(twinParadox(0.8, 10).earthYears, 50 / 3, 1e-12);
    expect(twinParadox(0.8, 10).shipYears).toBe(10);
  });

  it("kruhová rychlost ze μ Země", () => {
    expectRelative(circularOrbitSpeed(getMuEarth(), 6791000), 7661.29207172976, 1e-9);
  });

  it("křížová kontrola se surge satellites pro výšku 420 km", () => {
    expectRelative(circularOrbitSpeed(getMuEarth(), 6791000), orbitalVelocityKmS(420) * 1000, 1e-6);
  });

  it("vis-viva při a = r splývá s kruhovou", () => {
    expect(visVivaSpeed(getMuEarth(), 6791000, 6791000)).toBe(circularOrbitSpeed(getMuEarth(), 6791000));
  });

  it("Hohmannův přenos mezi shodnými drahami: Δv = 0, čas = π√(a³/μ)", () => {
    const transfer = hohmannDeltaV(getMuEarth(), 7e6, 7e6);
    expect(transfer.dv1).toBe(0);
    expect(transfer.dv2).toBe(0);
    expect(transfer.total).toBe(0);
    expectRelative(transfer.transferTimeS, 2914.258341321741, 1e-9);
  });

  it("relativistický a newtonovský hmotnostní poměr", () => {
    expectRelative(relativisticRocketMassRatio(0.01, 0.01), 2.7183724448006217, 1e-9);
    expectRelative(newtonianRocketMassRatio(0.01, 0.01), Math.E, 1e-15);
  });

  it("getMuEarth vrací literál modulu", () => {
    expect(getMuEarth()).toBe(3.986004356509e14);
  });
});

describe("gravitační vlny (B12)", () => {
  it("chirp mass GW150914 (stejná formule jako gwCatalog)", () => {
    expect(chirpMassSolar(34.6, 30.0)).toBeCloseTo(28.033150494, 3);
  });

  it("strain ve 400 Mpc a jeho 1/D zákon", () => {
    const strain = gwStrainEstimate(400);
    expectRelative(strain, 2.1783687027801617e-21, 1e-9);
    expectRelative(strain * 400, 8.713474811120648e-19, 1e-9);
  });

  it("čas do splynutí pro dvě sluneční hmoty na R☉", () => {
    expectRelative(inspiralTimeSeconds(MSUN, MSUN, RSUN), 2369830425334910.5, 1e-9);
  });

  it("Hulse–Taylor Ṗb: literál a shoda s měřenou kotvou v komentáři", () => {
    const pdot = hulseTaylorPdot();
    expectRelative(pdot, -2.4001975000868665e-12, 1e-9);
    expectRelative(pdot, -2.4025e-12, 5e-3);
  });
});

describe("spektra (B13)", () => {
  it("Stefan–Boltzmannova konstanta a T⁴", () => {
    expect(stefanBoltzmann(1)).toBe(constantValue("σ"));
    expect((stefanBoltzmann(2) / stefanBoltzmann(1))).toBe(16);
  });

  it("zářivý tok pro 5778 K", () => {
    expectRelative(stefanBoltzmann(5778), 63200699.73478983, 1e-9);
  });

  it("Wienovo maximum a Planckova funkce v maximu", () => {
    const peak = wienPeak(5778);
    expectRelative(peak, 5.015181645898235e-7, 1e-9);
    expectRelative(planckRadiance(peak, 5778), 2.6376255458234258e13, 1e-9);
  });

  it("vzorkování černého tělesa: maximum je do 3 % od Wienova zákona", () => {
    const spectrum = sampleBlackbody(5778);
    const peak = spectrum.reduce((a, b) => (b.radiance > a.radiance ? b : a));
    expect(peak.wavelengthNm).toBeCloseTo(509.76893426636525, 9);
    expectRelative(peak.wavelengthNm, wienPeak(5778) * 1e9, 3e-2);
  });

  it("exponent > 700 vrací nulu", () => {
    expect(planckRadiance(50e-9, 100)).toBe(0);
  });
});

describe("jednotky (B14)", () => {
  it("teplota: −40 °C = −40 °F, 0 °C = 273,15 K, 212 °F = 373,15 K", () => {
    expect(convertTemperature(-40, "C", "F")).toBeCloseTo(-40, 9);
    expect(convertTemperature(0, "C", "K")).toBe(273.15);
    expect(convertTemperature(212, "F", "K")).toBeCloseTo(373.15, 9);
  });

  it("AB magnituda: nulový bod 3631 Jy, m(3631 Jy) ≈ −6,56e−5", () => {
    const zeroPointMag = jyToAbMag(3631);
    expect(zeroPointMag).toBeCloseTo(-6.562228223039313e-5, 9);
    expect(zeroPointMag).not.toBe(0);
    expect(abMagToJy(0)).toBe(3631);
  });

  it("poměr toků z rozdílu magnitud", () => {
    expect(magDiffToFluxRatio(5)).toBeCloseTo(0.01, 12);
    expect(magDiffToFluxRatio(-5)).toBeCloseTo(100, 12);
  });

  it("převody mezi tabulkovými jednotkami", () => {
    expectRelative(convertLength(1, "pc", "ly"), 3.2615637771674364, 1e-12);
    expect(convertMass(1, "Msun", "kg")).toBe(1.98847e30);
    expect(convertEnergy(1, "eV", "J")).toBe(1.602176634e-19);
    expect(convertSpeed(1, "c", "ms")).toBe(299792458);
  });

  it("tabulky jednotek se shodují s tabulkou konstant", () => {
    expect(MASS_TO_KG.Msun).toBe(constantValue("M☉"));
    expect(ENERGY_TO_J.eV).toBe(constantValue("eV"));
    expect(ENERGY_TO_J.eV).toBe(constantValue("e"));
    expect(SPEED_TO_MS.c).toBe(constantValue("c"));
    expect(LENGTH_TO_M.pc).toBe(constantValue("pc"));
    expect(LENGTH_TO_M.ly).toBe(constantValue("ly"));
    expect(LENGTH_TO_M.AU).toBe(constantValue("AU"));
  });

  it("nekončné číslo vyhazuje", () => {
    expect(() => convertLength(Number.NaN, "m", "km")).toThrow();
  });
});

describe("kepler2d v jednotkovém měřítku (B15)", () => {
  it("kruhová dráha r = v = μ = 1", () => {
    const el = elementsOf({ x: 1, y: 0 }, { x: 0, y: 1 }, 1);
    expect(el.e).toBeCloseTo(0, 12);
    expect(el.kind).toBe("circular");
    expect(el.a).toBeCloseTo(1, 12);
    expect(el.p).toBeCloseTo(1, 12);
    expect(el.rp).toBeCloseTo(1, 12);
    expect(el.ra).toBeCloseTo(1, 12);
    expect(el.energy).toBeCloseTo(-0.5, 12);
    expect(el.periodS).not.toBeNull();
    expect(el.periodS ?? Number.NaN).toBeCloseTo(2 * Math.PI, 12);
  });

  it("parabolická úniková dráha: a = ra = ∞, perioda null", () => {
    const el = elementsOf({ x: 1, y: 0 }, { x: 0, y: Math.SQRT2 }, 1);
    expect(el.kind).toBe("parabolic");
    expect(el.a).toBe(Infinity);
    expect(el.ra).toBe(Infinity);
    expect(el.periodS).toBeNull();
  });

  it("vis-viva pro parabolu (1/a = 0)", () => {
    expect(speedAtRadius(1, Infinity, 1)).toBeCloseTo(Math.SQRT2, 12);
  });

  it("vzorkování kružnice: 361 bodů o poloměru 1", () => {
    const el = elementsOf({ x: 1, y: 0 }, { x: 0, y: 1 }, 1);
    const points = sampleConic(el, 1, 361);
    expect(points).toHaveLength(361);
    for (const p of points) expect(Math.hypot(p.x, p.y)).toBeCloseTo(1, 12);
  });

  it("nulový stav vyhazuje", () => {
    expect(() => elementsOf({ x: 0, y: 0 }, { x: 1, y: 0 }, 1)).toThrow();
  });
});

describe("žebřík – přímé kotvy (B16)", () => {
  it("neplatná paralaxa vrací NaN", () => {
    for (const p of [0, -1, Number.NaN]) expect(Number.isNaN(parallaxDistanceParsec(p))).toBe(true);
  });

  it("úhlová velikost: 1 rad v obloukových vteřinách", () => {
    expect(angleArcsec(1, 1)).toBeCloseTo(648000 / Math.PI, 12);
  });

  it("modul vzdálenosti žebříku při 10 pc", () => {
    expect(ladderDistanceModulus(10)).toBe(0);
  });

  it("zlomková chyba vzdálenosti z rozptylu magnitud", () => {
    expectRelative(distanceUncertaintyFraction(0.15), 0.07151930523760641, 1e-9);
    expectRelative(distanceUncertaintyFraction(0.4), 0.20226443461741295, 1e-9);
    expect(Math.abs(distanceUncertaintyFraction(0.15) - 0.07)).toBeLessThan(0.005);
    expect(Math.abs(distanceUncertaintyFraction(0.4) - 0.2)).toBeLessThan(0.005);
  });

  it("cefeidy: Leavittův zákon a jeho inverze", () => {
    expect(cepheidAbsoluteMagnitude(10)).toBeCloseTo(-4.24, 12);
    expectRelative(cepheidPeriodDays(-4.24), 10, 1e-12);
  });

  it("absolutní magnituda Mléčné dráhy a Tully–Fisherova škála", () => {
    expect(milkyWayAbsoluteMagnitudeV()).toBeCloseTo(4.81 - 2.5 * Math.log10(2e10), 12);
    expect(tullyFisherAbsoluteMagnitude(220)).toBe(milkyWayAbsoluteMagnitudeV());
    expectRelative(tullyFisherAbsoluteMagnitude(440), -23.952874945799767, 1e-9);
  });

  it("Hubbleova vzdálenost horizontu a Hubbleův čas pro Planck H0", () => {
    expectRelative(hubbleDistanceHorizonMpc(PLANCK_H0), 4450.600623515439, 1e-9);
    expect(hubbleDistanceHorizonMpc(PLANCK_H0)).toBeCloseTo(4451, 0);
    expectRelative(hubbleTimeGyr(PLANCK_H0), 14.515917780296752, 1e-9);
    expect(hubbleTimeGyr(PLANCK_H0)).toBeCloseTo(14.5, 1);
  });

  it("expanzní rychlost v z = 0 a komovni vzdálenost v z = 0", () => {
    expect(expansionRate(0)).toBeCloseTo(1, 15);
    expect(ladderComovingDistanceMpc(0)).toBe(0);
    expect(Number.isNaN(ladderComovingDistanceMpc(-1))).toBe(true);
  });

  it("luminiscenční vzdálenost v plochém modelu = 2·D_C pro z = 1", () => {
    expectRelative(luminosityDistanceMpc(1), 2 * ladderComovingDistanceMpc(1), 1e-12);
  });

  it("horizont 10 % paralaxy Gaia a fiducialní M_Ia", () => {
    expect(gaiaTenPercentHorizonParsec()).toBeCloseTo(5000, 6);
    expect(typeIaPeakAbsoluteMagnitude()).toBe(-19.3);
  });
});

describe("gwCatalog – hraniční větve (B19)", () => {
  const event: GwEvent = {
    id: "TEST",
    date: "2026-01-01",
    cat: "test",
    m1: 10,
    m1lo: 9,
    m1hi: 11,
    m2: 10,
    m2lo: 9,
    m2hi: 11,
    mc: 8.705505632961241,
    mclo: 8,
    mchi: 9,
    dl: 400,
    dllo: 380,
    dlhi: 420,
    z: 0.09,
    snr: 20,
    mf: null,
    far: null,
    pastro: null,
    note: "",
  };

  it("zbytek nad celkovou hmotností: remnanta > total", () => {
    const derived = deriveGw({ ...event, mf: 25 });
    expect(derived.totalMass).toBe(20);
    expect(derived.remnantMass).toBe(25);
    expect(derived.remnantExceedsTotal).toBe(true);
    expect(derived.radiatedMass).toBeNull();
  });

  it("hranice mf == total platí jako překročení (ostré <)", () => {
    const derived = deriveGw({ ...event, mf: 20 });
    expect(derived.remnantExceedsTotal).toBe(true);
    expect(derived.radiatedMass).toBeNull();
  });

  it("zbytek pod celkovou hmotností: vyzářená hmotnost = total − mf", () => {
    const derived = deriveGw({ ...event, mf: 19.9 });
    expect(derived.remnantExceedsTotal).toBe(false);
    expect(derived.radiatedMass).toBeCloseTo(0.1, 9);
  });
});

describe("kontrakty – výjimky a clamp (B20)", () => {
  it("neplatné vstupy vyhazují", () => {
    expect(() => schwarzschildRadius(0)).toThrow();
    expect(() => keplerPeriod(0, 1)).toThrow();
    expect(() => dopplerWavelength(1, 299792458)).toThrow();
    expect(() => distanceModulus(0)).toThrow();
  });

  it("bptEfficiency přijímá retrográdní spin a vyhazuje mimo |a*| <= 1", () => {
    expect(bptEfficiency(-0.5)).toBeLessThan(bptEfficiency(0));
    expect(bptEfficiency(-0.5)).toBeGreaterThan(bptEfficiency(-1));
    expect(bptEfficiency(1)).toBe(bptEfficiency(0.9998));
    expect(() => bptEfficiency(2)).toThrow();
    expect(() => bptEfficiency(-2)).toThrow();
  });
});

describe("konstanty – hledání a formát (B23)", () => {
  it("prázdný dotaz vrací celou tabulku", () => {
    expect(searchConstants("")).toHaveLength(ASTRO_CONSTANTS.length);
    expect(searchConstants("")).toHaveLength(55);
  });

  it("dotaz planck vrací očekávané symboly v pořadí tabulky", () => {
    expect(searchConstants("planck").map((c) => c.symbol)).toEqual([
      "h",
      "ħ",
      "b",
      "ℓP",
      "tP",
      "mP",
      "TP",
      "Ωm",
      "ΩΛ",
    ]);
  });

  it("formátování hodnot", () => {
    expect(formatConstantValue(0)).toBe("0");
    expect(formatConstantValue(299792458)).toBe("2.99792×10^8");
    expect(formatConstantValue(5e-8)).toBe("5.00000×10^-8");
    expect(formatConstantValue(12345)).toBe("12345");
  });
});
