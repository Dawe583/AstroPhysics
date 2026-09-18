# TypeScript API Reference — webapp/src/lib/astro

> **Location:** `webapp/src/lib/astro/`  
> **Purpose:** Pure computational functions ported 1:1 from Swift `AstroMath`. All functions are side-effect free, use SI units internally, and accept/return plain JavaScript numbers.

## Installation

```bash
cd webapp
npm install
```

## Quick Start

```typescript
import { 
  keplerPeriod, 
  escapeVelocity, 
  hubbleDistanceMpc,
  distanceModulus,
  eddingtonLuminosity 
} from '@/lib/astro';

// Kepler period (Earth orbit)
const T = keplerPeriod(1 * AU, 1 * MSUN);  // seconds
console.log(`Earth period: ${T / DAY} days`);

// Hubble distance
const d = hubbleDistanceMpc(0.01, 70);  // z=0.01, H0=70
console.log(`Distance: ${d} Mpc`);

// Distance modulus
const mu = distanceModulus(100);  // 100 pc
console.log(`Modulus: ${mu} mag`);
```

---

## Constants & Units

### `units.ts` — Unit Conversions

9 categories with conversion maps to SI base units:

| Category | Type | Units | Base |
|----------|------|-------|------|
| Length | `LengthUnit` | `m`, `km`, `ft`, `mi`, `AU`, `ly`, `pc` | metre |
| Mass | `MassUnit` | `kg`, `g`, `t`, `Msun`, `Mearth`, `Mjup`, `mp`, `u` | kilogram |
| Time | `TimeUnit` | `s`, `min`, `h`, `d`, `yr`, `kyr`, `Myr`, `Gyr` | second |
| Energy | `EnergyUnit` | `J`, `kJ`, `cal`, `kWh`, `erg`, `eV`, `keV`, `MeV`, `GeV`, `TeV` | joule |
| Temperature | `TemperatureUnit` | `K`, `C`, `F` | kelvin |
| Pressure | `PressureUnit` | `Pa`, `kPa`, `bar`, `atm`, `mmHg` | pascal |
| Angle | `AngleUnit` | `rad`, `deg`, `arcmin`, `arcsec`, `turn` | radian |
| Speed | `SpeedUnit` | `ms`, `kmh`, `kms`, `c`, `mach` | m/s |
| Data | `DataUnit` | `B`, `kB`, `MB`, `GB`, `TB` | byte |

Conversion maps exported:
- `LENGTH_TO_M`, `MASS_TO_KG`, `TIME_TO_S`, `ENERGY_TO_J`
- `PRESSURE_TO_PA`, `ANGLE_TO_RAD`, `SPEED_TO_MS`, `DATA_TO_B`

### `constants.ts` — Physical Constants

```typescript
interface AstroConstant {
  symbol: string;
  name: string;
  value: number;
  unit: string;
  description: string;
  category: "fundamentální" | "astronomická" | "částicová" | "kosmologická";
  uncertainty?: number | null;
  exact?: boolean;
}

export const ASTRO_CONSTANTS: AstroConstant[];
export function searchConstants(query: string): AstroConstant[];
export function formatConstantValue(v: number): string;
```

---

## `orbital.ts` — Orbital Mechanics

```typescript
const G = 6.6743e-11;  // m³ kg⁻¹ s⁻²
const MSUN = 1.98847e30;  // kg

export function getG(): number;
export function getMsun(): number;

export function keplerPeriod(aMeters: number, centralMassKg: number): number;
  // T = 2π √(a³/GM)  [seconds]

export function keplerSemiMajor(periodSeconds: number, centralMassKg: number): number;
  // a = (GM(T/2π)²)^(1/3)  [metres]

export function orbitalVelocity(centralMassKg: number, radiusMeters: number): number;
  // v = √(GM/r)  [m/s]

export function escapeVelocity(massKg: number, radiusMeters: number): number;
  // v_esc = √(2GM/R)  [m/s]

export function rocheLimit(
  primaryRadiusM: number,
  primaryDensity: number,
  secondaryDensity: number,
  fluid = false
): number;
  // Roche limit [metres]
```

**Input validation:** All functions throw `Error` if inputs are not finite positive numbers.

---

## `cosmology.ts` — Cosmology (Flat ΛCDM)

```typescript
export function hubbleDistanceMpc(z: number, h0 = 70): number;
  // d [Mpc] = c·z / H0  (linear, small z)

export function hubbleRedshift(distanceMpc: number, h0 = 70): number;
  // z = H0·d / c

export function expansionE(z: number, omegaM = 0.315, omegaL = 0.685): number;
  // E(z) = √(Ωm(1+z)³ + ΩΛ)

export function comovingDistanceMpc(z: number, h0 = 70, omegaM = 0.315, omegaL = 0.685): number;
  // D_C = c/H0 ∫₀ᶻ dz'/E(z')  [Mpc] — numerical integration (trapezoidal, N=2048)

export function luminosityDistanceMpc(z: number, h0 = 70, omegaM = 0.315, omegaL = 0.685): number;
  // D_L = (1+z)·D_C  [Mpc]

export function lookbackTimeGyr(z: number, h0 = 70, omegaM = 0.315, omegaL = 0.685): number;
  // Lookback time [Gyr]
```

**Constants:**
- `C = 299792458` m/s
- `MPC_M = 3.08567758149137e22` m

**Validation:** `z ≥ 0`, `h0 > 0`, `omegaM > 0`, `omegaL ≥ 0`.

---

## `photometry.ts` — Photometry & Radiation

```typescript
export function distanceModulus(distancePc: number): number;
  // μ = 5·log10(d) − 5  [mag]

export function distanceFromModulus(mu: number): number;
  // d = 10^((μ+5)/5)  [pc]

export function apparentMag(absMag: number, distancePc: number): number;
  // m = M + 5·log10(d) − 5  [mag]

export function absoluteMag(appMag: number, distancePc: number): number;
  // M = m − 5·log10(d) + 5  [mag]

export function eddingtonLuminosity(massKg: number): { watts: number; solar: number };
  // L_Edd = 1.26e31 × (M/M☉)  [W] + [L☉]
```

---

## `spectra.ts` — Spectra & Blackbody

```typescript
export function planckRadiance(wavelengthM: number, tempK: number): number;
  // B_λ(T) [W·sr⁻¹·m⁻³]

export function wienPeak(tempK: number): number;
  // λ_max = b / T  [m]

export function stefanBoltzmann(tempK: number): number;
  // F = σT⁴  [W·m⁻²]

export interface SpectrumPoint {
  wavelengthNm: number;
  radiance: number;
}

export function sampleBlackbody(tempK: number, minNm = 100, maxNm = 3000, points = 200): SpectrumPoint[];
  // Log-spaced sampling for plotting
```

---

## `ladder.ts` — Cosmic Distance Ladder

5 rungs: Parallax → Cepheids → SNe Ia → Tully-Fisher → Hubble Flow.

```typescript
export interface CurvePoint { z: number; mpc: number; }

// Rung 1: Parallax
export function parallaxDistanceParsec(parallaxMas: number): number;
export function parallaxArcsec(distancePc: number): number;
export function angleArcsec(sizePc: number, distancePc: number): number;

// Rung 2: Cepheids
export function cepheidAbsoluteMagnitude(periodDays: number): number;
export function cepheidPeriodDays(absMag: number): number;

// Rung 3: Type Ia Supernovae
export function typeIaPeakAbsoluteMagnitude(): number;  // -19.3

// Rung 4: Tully-Fisher
export function tullyFisherAbsoluteMagnitude(logVrot: number): number;

// Rung 5: Hubble Flow
export function hubbleDistanceHorizonMpc(h0: number): number;
export function hubbleTimeGyr(h0: number): number;
export function hubbleRecessionVelocity(distanceMpc: number, h0: number): number;
export function hubbleDistanceMpc(z: number, h0: number): number;
export function expansionRate(z: number, h0: number, omegaM: number, omegaL: number): number;
export function comovingDistanceMpc(z: number, h0: number, omegaM: number, omegaL: number): number;
export function transverseComovingDistanceMpc(z: number, h0: number, omegaM: number, omegaL: number): number;
export function transverseFromComovingMpc(comovingMpc: number, z: number): number;
export function comovingDistanceCurveMpc(zMax: number, h0: number, omegaM: number, omegaL: number, stepsPerSegment?: number): CurvePoint[];
export function luminosityDistanceMpc(z: number, h0: number, omegaM: number, omegaL: number): number;
export function angularDiameterDistanceMpc(z: number, h0: number, omegaM: number, omegaL: number): number;
export function redshiftOfMaximumAngularDiameterDistance(omegaM: number, omegaL: number): number;
export function lookbackTimeGyr(z: number, h0: number, omegaM: number, omegaL: number): number;
export function angularSizeArcsec(sizeKpc: number, z: number, h0: number, omegaM: number, omegaL: number): number;

// Reference anchors (GAIA, LMC, Virgo, Proxima)
export const GAIA_BRIGHT_PARALLAX_SIGMA_MAS = 0.02;
export function gaiaTenPercentHorizonParsec(): number;
export const PROXIMA_PARALLAX_MAS = 768.5;
export const LMC_ECLIPSING_BINARY_DISTANCE_PARSEC = 49590;
export const VIRGO_DISTANCE_MPC = 16.5;

// Ladder checks
export interface LadderCheck {
  name: string;
  passed: boolean;
  detail: string;
}
export function runLadderChecks(): LadderCheck[];
  // Returns 11 cross-checks for the ladder
```

---

## `exo.ts` — Exoplanets

```typescript
export function transitDepthPpm(rpOverRstar: number): number;
  // δ = (Rp/R*)² × 1e6  [ppm]

export function radialVelocityAmplitude(
  planetMassEarth: number, 
  starMassSolar: number, 
  periodDays: number
): number;
  // K [m/s]

export function geometricTransitProbability(
  starRadiusSolar: number, 
  semiMajorAU: number
): number;
  // p = R*/a

export function kopparapuHZInner(luminositySolar: number, teffStar = 5780): number;
export function kopparapuHZOuter(luminositySolar: number, teffStar = 5780): number;
  // Habitable zone boundaries [AU]

export function semiMajorFromPeriod(periodDays: number, starMassSolar: number): number;
  // a [AU] from Kepler's law
```

---

## `gw.ts` — Gravitational Waves

```typescript
export function chirpMassSolar(m1Solar: number, m2Solar: number): number;
  // ℳ = (m1·m2)^0.6 / (m1+m2)^0.2  [M☉]

export function gwStrainEstimate(
  distanceMpc: number, 
  m1Solar = 36, 
  m2Solar = 29, 
  freqHz = 150
): number;
  // Strain h for GW150914-like binary

export const gw150914StrainEstimate = gwStrainEstimate;

export function inspiralTimeSeconds(m1Kg: number, m2Kg: number, separationM: number): number;
  // τ = 5/256 · c⁵·a⁴ / (G³·m²·μ)  [s]

export function hulseTaylorPdot(): number;
  // Ṗ for PSR B1913+16  [s/s]
```

---

## `blackholes.ts` — Black Hole Physics

```typescript
export function schwarzschildRadius(massKg: number): number;
  // r_s = 2GM/c²  [m]

export function hawkingTemperature(massKg: number): number;
  // T_H = ħc³/(8πGMk_B)  [K]

export function bekensteinHawkingEntropy(massKg: number): number;
  // S/k_B = πc³r_s²/(Għ)  [dimensionless]

export function evaporationTimeSeconds(massKg: number): number;
  // t = 5120πG²M³/(ħc⁴)  [s]

export function iscoRadius(rSchwarz: number): number;
  // r_ISCO = 3·r_s  [m] (Schwarzschild)

export function photonSphereRadius(rSchwarz: number): number;
  // r_ph = 1.5·r_s  [m]

export function meanDensityInsideSchwarzschild(massKg: number): number;
  // ρ = 3M/(4πr_s³)  [kg/m³]

export function wienPeakWavelength(tempK: number): number;
  // λ_max = b/T  [m]
```

---

## `compact.ts` — Compact Objects & AGN

```typescript
export function fermiMomentumNeutron(densityKgM3: number): number;
  // p_F/(m_n·c)  [dimensionless]

export function eddingtonLuminosityW(massKg: number): number;
  // L_Edd = 4πGM·m_p·c/σ_T  [W]

export function salpeterTimeYears(efficiency: number, eddingtonRatio = 1.0): number;
  // t_Sal = 450 Myr · η/f_Edd  [years]

export function iscoRadiusOverM(spin: number): number;
  // r_ISCO/M for Kerr BH

export function bptEfficiency(spin: number): number;
  // η = 1 - E_ISCO  (accretion efficiency)

export function apparentSuperluminalBeta(betaJet: number, cosTheta: number): number;
  // β_app = β·sinθ/(1-β·cosθ)
```

---

## `quantum.ts` — Quantum & Fundamental Physics

```typescript
export function casimirPressure(gapM: number): number;
  // F/A = −π²ħc/(240·d⁴)  [Pa]

export function casimirEnergyPerArea(gapM: number): number;
  // E/A = −π²ħc/(720·d³)  [J/m²]

export function bekensteinBits(radiusM: number, energyJ: number): number;
  // N = 2πRE/(ħc·ln2)  [bits]

export function cmbPhotonNumberDensity(): number;
  // n_γ  [m⁻³]

export function drakeEquation(
  Rstar: number, fp: number, ne: number, fl: number, 
  fi: number, fc: number, L: number
): number;
  // N = R* × fp × ne × fl × fi × fc × L

export function goedelThreshold(): number;
  // Ω threshold for Gödel universe

export function kerrCTCRadiusCondition(spin: number): number;
  // r < a²/M  (CTC condition)

export function lightDeflectionAngle(impactParameterM: number, massKg: number): number;
  // α = 4GM/(c²·b)  [radians]

export function lcdmAgeGyr(h0: number, omegaM: number, omegaL: number): number;
export function ageAtScaleFactorGyr(a: number, h0: number, omegaM: number, omegaL: number): number;
export function lookbackTimeGyr(z: number, h0: number, omegaM: number, omegaL: number): number;
export function hubbleDistanceMpcFlat(h0: number): number;
```

---

## `rockets.ts` — Orbital Mechanics & Rockets

```typescript
export function getMuEarth(): number;
  // μ_⊕ = 3.986004356509e14  [m³/s²]

export function visVivaSpeed(mu: number, semiMajorM: number, radiusM: number): number;
  // v = √(μ(2/r − 1/a))  [m/s]

export function circularOrbitSpeed(mu: number, radiusM: number): number;
  // v = √(μ/r)  [m/s]

export interface HohmannResult {
  dv1: number;
  dv2: number;
  total: number;
  transferTimeS: number;
}
export function hohmannDeltaV(mu: number, r1: number, r2: number): HohmannResult;

export function relativisticRocketMassRatio(deltaV: number, exhaustVelocity: number): number;
export function newtonianRocketMassRatio(deltaV: number, exhaustVelocity: number): number;

export interface TwinResult {
  stayHomeAge: number;
  travelerAge: number;
  ratio: number;
}
export function twinParadox(vOverC: number, distanceLy: number): TwinResult;

export function timeDilationFactor(vOverC: number): number;
  // γ = 1/√(1-β²)
```

---

## Usage in React Components

See `webapp/src/components/lab/Calculators.tsx` for example integration:

```tsx
import { keplerPeriod, escapeVelocity } from '@/lib/astro/orbital';
import { hubbleDistanceMpc } from '@/lib/astro/cosmology';

function MyCalculator() {
  const [a, setA] = useState(1);  // AU
  const [M, setM] = useState(1);  // M☉
  
  const T = useMemo(() => keplerPeriod(a * AU, M * MSUN), [a, M]);
  const vEsc = useMemo(() => escapeVelocity(M * MSUN, a * AU), [a, M]);
  
  return <div>Period: {T / DAY} days, Escape: {vEsc / 1000} km/s</div>;
}
```

---

## Cross-Check with Python Backend

All formulas are numerically verified against `astrophysics_lab` (Python). Run cross-check:

```bash
# Python side
cd /path/to/AstroPhysics
pytest tests/test_lab_crosscheck.py -v

# Web side (in Calculators.tsx — values displayed in UI)
```

Reference values (from `tests/test_lab_crosscheck.py`):

| Test | Python | TypeScript | Tolerance |
|------|--------|------------|-----------|
| Earth period | 365.256 d | 365.256 d | 1e-3 |
| Earth escape | 11186 m/s | 11186 m/s | 1e-3 |
| Distance modulus (100 pc) | 5.0 mag | 5.0 mag | exact |
| Hubble v (100 Mpc, H₀=70) | 7000 km/s | 7000 km/s | 1e-9 |
| Hubble time (H₀=70) | 13.97 Gyr | 13.97 Gyr | 1e-3 |
| Eddington (1 M☉) | 1.26e31 W | 1.26e31 W | 1e-3 |

---

*Generated from source. For Python backend equivalent, see [Python API Reference](../python/python-api.md).*
