# Python API Reference — astrophysics_lab

> **Package:** `astrophysics_lab` (v0.1.0)  
> **Location:** `src/astrophysics_lab/`  
> **Purpose:** Verifiable backend for web calculators — all formulas match the TypeScript implementations in `webapp/src/lib/astro/`.

## Installation

```bash
# From repository root
pip install -e .
# Or with server dependencies
pip install -e .[server]
```

## Quick Start

```python
import astrophysics_lab as lab
from astrophysics_lab import constants as C

# Kepler period (Earth orbit)
T = lab.kepler_period(C.AU_SI, C.M_SUN_SI)
print(f"Earth period: {T.to_value('day'):.3f} days")

# Hubble velocity
v = lab.hubble_velocity(70.0, 100.0)  # H0=70 km/s/Mpc, d=100 Mpc
print(f"Recession velocity: {v.value:.1f} km/s")

# Distance modulus
mu = lab.distance_modulus(100.0)  # 100 pc
print(f"Distance modulus: {mu:.2f} mag")

# Eddington luminosity
L_edd = lab.eddington_luminosity(C.M_SUN_SI)
print(f"Eddington (1 M☉): {L_edd.to_value('W'):.2e} W")
```

---

## Module: `astrophysics_lab.constants`

Physical constants — both SI floats (`*_SI`) and Astropy Quantities (uppercase).

### Fundamental Constants (SI)

| Symbol | Value | Unit | Description |
|--------|-------|------|-------------|
| `G_SI` | `6.6743e-11` | m³ kg⁻¹ s⁻² | Gravitational constant |
| `C_SI` | `299792458` | m s⁻¹ | Speed of light |
| `H_SI` | `6.62607015e-34` | J s | Planck constant |
| `HBAR_SI` | `1.054571817e-34` | J s | Reduced Planck constant |
| `KB_SI` | `1.380649e-23` | J K⁻¹ | Boltzmann constant |
| `SIGMA_SB_SI` | `5.670374419e-8` | W m⁻² K⁻⁴ | Stefan-Boltzmann constant |
| `M_P_SI` | `1.67262192595e-27` | kg | Proton mass |
| `M_E_SI` | `9.1093837015e-31` | kg | Electron mass |
| `SIGMA_T_SI` | `6.652458705e-29` | m² | Thomson cross-section |
| `E_SI` | `1.602176634e-19` | C | Elementary charge |
| `EPS0_SI` | `8.8541878128e-12` | F m⁻¹ | Vacuum permittivity |

### Astronomical Constants (SI)

| Symbol | Value | Unit | Description |
|--------|-------|------|-------------|
| `M_SUN_SI` | `1.98847e30` | kg | Solar mass |
| `R_SUN_SI` | `6.957e8` | m | Solar radius |
| `L_SUN_SI` | `3.828e26` | W | Solar luminosity |
| `M_EARTH_SI` | `5.9722e24` | kg | Earth mass |
| `R_EARTH_SI` | `6.371e6` | m | Earth radius |
| `AU_SI` | `1.495978707e11` | m | Astronomical unit |
| `PC_SI` | `3.0856775814913673e16` | m | Parsec |

### Time Constants

| Symbol | Value | Unit |
|--------|-------|------|
| `DAY_S` | `86400.0` | s |
| `YEAR_S` | `31557600.0` | s (Julian year) |

### Opacity

| Symbol | Value | Unit | Description |
|--------|-------|------|-------------|
| `KAPPA_ES_SI` | `0.034` | m² kg⁻¹ | Electron-scattering opacity (pure H) |

### Astropy Quantity Aliases

All uppercase names (`G`, `C`, `H`, `HBAR`, `K_B`, `SIGMA_SB`, `M_P`, `M_E`, `SIGMA_T`, `M_SUN`, `R_SUN`, `L_SUN`, `M_EARTH`, `R_EARTH`, `AU`, `PC`) are `astropy.constants` quantities with units.

---

## Module: `astrophysics_lab.units`

Input normalization and limit validation.

### Types

```python
NumberOrQuantity = float | int | np.ndarray | astropy.units.Quantity
```

### Functions

#### `as_quantity(value, unit, name) -> Quantity`
Convert plain numbers (interpreted in `unit`) or Quantities to a Quantity in `unit`.

```python
from astrophysics_lab.units import as_quantity
import astropy.units as u

q = as_quantity(1.0, u.au, "semimajor_axis")  # 1 AU
q2 = as_quantity(1.0 * u.km, u.m, "distance")  # 1000 m
```

**Raises:** `ValueError` if conversion fails.

#### `as_si(value, unit, name) -> np.ndarray`
Return SI float array of value interpreted as `unit`.

#### `require_positive(x, name) -> None`
Raise `ValueError` if any element of `x` is not finite and > 0.

#### `require_nonnegative(x, name) -> None`
Raise `ValueError` if any element of `x` is not finite and ≥ 0.

#### `require_range(x, name, lo, hi) -> None`
Raise `ValueError` if any element of `x` falls outside `[lo, hi]`.

#### `hubble_constant_to_si(h0) -> np.ndarray`
Convert H₀ to SI (s⁻¹). Accepts plain floats as km s⁻¹ Mpc⁻¹ or Quantity convertible to s⁻¹.

---

## Module: `astrophysics_lab.orbital`

Kepler's laws, escape/circular velocity.

### Functions

#### `kepler_period(semimajor_axis, central_mass) -> Quantity`
Orbital period from Kepler's third law.

**Formula:** `T = 2π √(a³ / (G·M))`

| Parameter | Type | Unit (if plain) | Description |
|-----------|------|-----------------|-------------|
| `semimajor_axis` | NumberOrQuantity | m | Semimajor axis `a` |
| `central_mass` | NumberOrQuantity | kg | Central mass `M` |

**Returns:** Period `T` in seconds.

**Raises:** `ValueError` if `a ≤ 0`, `M ≤ 0`, or non-finite.

#### `kepler_semimajor_axis(period, central_mass) -> Quantity`
Semimajor axis from period (inverse Kepler).

**Formula:** `a = (G·M·(T/2π)²)^(1/3)`

| Parameter | Type | Unit (if plain) | Description |
|-----------|------|-----------------|-------------|
| `period` | NumberOrQuantity | s | Orbital period `T` |
| `central_mass` | NumberOrQuantity | kg | Central mass `M` |

**Returns:** Semimajor axis `a` in metres.

#### `escape_velocity(mass, radius) -> Quantity`
Escape velocity from spherical body.

**Formula:** `v_esc = √(2·G·M / R)`

| Parameter | Type | Unit (if plain) | Description |
|-----------|------|-----------------|-------------|
| `mass` | NumberOrQuantity | kg | Body mass `M` |
| `radius` | NumberOrQuantity | m | Body radius `R` |

**Returns:** Escape velocity in m/s.

#### `circular_velocity(mass, radius) -> Quantity`
Circular orbital velocity.

**Formula:** `v_circ = √(G·M / R)`

| Parameter | Type | Unit (if plain) | Description |
|-----------|------|-----------------|-------------|
| `mass` | NumberOrQuantity | kg | Central mass `M` |
| `radius` | NumberOrQuantity | m | Orbital radius `R` |

**Returns:** Circular velocity in m/s.

---

## Module: `astrophysics_lab.cosmology`

Hubble law, critical density, comoving distance.

### Functions

#### `hubble_velocity(hubble_constant, distance) -> Quantity`
Recession velocity `v = H₀·d`.

| Parameter | Type | Unit (if plain) | Description |
|-----------|------|-----------------|-------------|
| `hubble_constant` | NumberOrQuantity | km s⁻¹ Mpc⁻¹ | H₀ |
| `distance` | NumberOrQuantity | Mpc | Distance `d` |

**Returns:** Velocity in km/s.

#### `hubble_distance(velocity, hubble_constant) -> Quantity`
Distance from Hubble law `d = v / H₀`.

| Parameter | Type | Unit (if plain) | Description |
|-----------|------|-----------------|-------------|
| `velocity` | NumberOrQuantity | km/s | Recession velocity `v` |
| `hubble_constant` | NumberOrQuantity | km s⁻¹ Mpc⁻¹ | H₀ |

**Returns:** Distance in Mpc.

#### `hubble_time(hubble_constant) -> Quantity`
Hubble time `t_H = 1 / H₀`.

**Returns:** Time in Gyr.

#### `critical_density(hubble_constant) -> Quantity`
Critical density `ρ_c = 3·H₀² / (8π·G)`.

**Returns:** Density in kg/m³.

#### `comoving_distance(redshift, hubble_constant=70.0, omega_matter=0.3, omega_lambda=0.7) -> Quantity`
Flat-ΛCDM line-of-sight comoving distance.

**Formula:** `D_C = c/H₀ ∫₀ᶻ dz' / E(z')` with `E(z) = √(Ω_m(1+z)³ + Ω_Λ)`

| Parameter | Type | Unit (if plain) | Description |
|-----------|------|-----------------|-------------|
| `redshift` | NumberOrQuantity | — | Redshift `z ≥ 0` |
| `hubble_constant` | NumberOrQuantity | km s⁻¹ Mpc⁻¹ | H₀ (default 70) |
| `omega_matter` | float | — | Ω_m > 0 |
| `omega_lambda` | float | — | Ω_Λ ≥ 0 |

**Returns:** Comoving distance in Mpc (0 for `z=0`).

---

## Module: `astrophysics_lab.photometry`

Distance modulus, Planck law, Eddington limit.

### Functions

#### `distance_modulus(distance) -> float | np.ndarray`
Distance modulus `μ = 5·log₁₀(d / 10 pc)`.

| Parameter | Type | Unit (if plain) | Description |
|-----------|------|-----------------|-------------|
| `distance` | NumberOrQuantity | pc | Distance `d` |

**Returns:** Modulus in magnitudes.

#### `distance_from_modulus(mu) -> Quantity`
Distance from modulus `d = 10^(μ/5 + 1) pc`.

| Parameter | Type | Description |
|-----------|------|-------------|
| `mu` | float or np.ndarray | Distance modulus |

**Returns:** Distance in parsecs.

#### `absolute_magnitude(apparent_m, distance) -> float | np.ndarray`
Absolute magnitude `M = m - μ`.

#### `apparent_magnitude(absolute_M, distance) -> float | np.ndarray`
Apparent magnitude `m = M + μ`.

#### `planck_radiance(wavelength, temperature) -> Quantity`
Planck spectral radiance `B_λ(T)` in W·m⁻³·sr⁻¹.

**Formula:** `B_λ = 2hc²/λ⁵ / (exp(hc/λkT) - 1)`

| Parameter | Type | Unit (if plain) | Description |
|-----------|------|-----------------|-------------|
| `wavelength` | NumberOrQuantity | m | Wavelength `λ` |
| `temperature` | NumberOrQuantity | K | Temperature `T` |

**Returns:** Radiance in W·m⁻³·sr⁻¹.

#### `stefan_boltzmann_luminosity(radius, temperature) -> Quantity`
Total luminosity `L = 4πR²σT⁴`.

| Parameter | Type | Unit (if plain) | Description |
|-----------|------|-----------------|-------------|
| `radius` | NumberOrQuantity | m | Radius `R` |
| `temperature` | NumberOrQuantity | K | Temperature `T` |

**Returns:** Luminosity in watts.

#### `eddington_luminosity(mass) -> Quantity`
Eddington luminosity `L_Edd = 4πG·M·m_p·c / σ_T`.

| Parameter | Type | Unit (if plain) | Description |
|-----------|------|-----------------|-------------|
| `mass` | NumberOrQuantity | kg | Mass `M` |

**Returns:** Luminosity in watts (~1.26×10³¹ W per M☉).

---

## Testing & Cross-Checks

Run the test suite to verify cross-consistency with web calculators:

```bash
pytest tests/ -q
```

Key reference values locked in `tests/test_lab_crosscheck.py`:

| Quantity | Reference Value |
|----------|-----------------|
| Earth orbital period | 365.256 days |
| Earth escape velocity | 11186 m/s |
| Distance modulus @ 100 pc | 5.00 mag |
| Hubble velocity @ 100 Mpc, H₀=70 | 7000 km/s |
| Hubble time @ H₀=70 | 13.97 Gyr |
| Eddington luminosity (1 M☉) | 1.26×10³¹ W |

---

## Version History

| Version | Date | Changes |
|---------|------|---------|
| 0.1.0 | 2025-09 | Initial release with orbital, cosmology, photometry, constants, units |

---

*Generated from source docstrings. For the TypeScript web calculator equivalents, see [TypeScript API Reference](../typescript/typescript-api.md).*
