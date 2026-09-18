# Python balíčky

## `astrophysics_lab` (`src/astrophysics_lab/`)

Fyzikální backend pro webové kalkulačky. Všechny funkce jsou odvozeny z jednotek a validují limity.

### Moduly

| Modul | Funkce | Popis |
|---|---|---|
| `constants` | `G_SI`, `C_SI`, `H_SI`, `HBAR_SI`, `KB_SI`, `SIGMA_SB_SI`, `M_P_SI`, `M_E_SI`, `SIGMA_T_SI`, `E_SI`, `EPS0_SI`, `M_SUN_SI`, `R_SUN_SI`, `L_SUN_SI`, `M_EARTH_SI`, `R_EARTH_SI`, `AU_SI`, `PC_SI`, `DAY_S`, `YEAR_S`, `KAPPA_ES_SI` | Fyzikální konstanty (CODATA 2018 z astropy) |
| `units` | `as_quantity`, `as_si`, `require_positive`, `require_nonnegative`, `require_range`, `hubble_constant_to_si` | Normalizace vstupů a limit checks |
| `orbital` | `kepler_period`, `kepler_semimajor_axis`, `escape_velocity`, `circular_velocity` | Kepler, úniková, kruhová |
| `cosmology` | `hubble_velocity`, `hubble_distance`, `hubble_time`, `critical_density`, `comoving_distance` | Hubble, kritická hustota, LCDM |
| `photometry` | `distance_modulus`, `distance_from_modulus`, `absolute_magnitude`, `apparent_magnitude`, `planck_radiance`, `stefan_boltzmann_luminosity`, `eddington_luminosity` | Modul, Planck, Eddington |

### Konvence

- Vstup: plain float (SI) nebo `astropy.units.Quantity`.
- Výstup: `astropy.units.Quantity` s explicitní jednotkou.
- Chyba: `ValueError` při neplatném vstupu (negative, infinite, NaN).
- Self-check: `tests/test_lab_crosscheck.py` obsahuje `WEB_LAB_REFERENCE` pro cross-check s TypeScript.

### Reference hodnoty (cross-check)

```python
WEB_LAB_REFERENCE = {
    "earth_period_days": 365.256,
    "earth_escape_m_s": 11186.0,
    "mu_100pc_mag": 5.0,
    "hubble_v_100mpc_kms": 7000.0,
    "hubble_time_Gyr": 13.97,
    "eddington_sun_W": 1.26e31,
}
```

## `astrophysics_week01` (`src/astrophysics_week01/`)

Numerické nástroje pro první studijní blok.

| Funkce | Popis |
|---|---|
| `central_difference(f, x, h=1e-5)` | Druhá řádová centrální derivace |
| `trapezoid_integral(f, a, b, n=1000)` | Kompozitní trapezoidní integrace |
| `rk4_step(rhs, t, y, dt)` | Jeden RK4 krok pro y' = rhs(t,y) |
| `monte_carlo_pi(samples, seed=42)` | Monte Carlo odhad π |

Testy: `tests/test_week01.py`.
