# Python Package: `astrophysics_lab`

Fyzikální backend pro webové kalkulačky. Všechny funkce jsou odvozeny z jednotek a validují limity.

## Instalace

```bash
pip install -e .[server]
```

## Moduly

| Modul | Funkce | Popis |
|---|---|---|
| `constants` | `G_SI`, `C_SI`, `H_SI`, `HBAR_SI`, `KB_SI`, `SIGMA_SB_SI`, `M_P_SI`, `M_E_SI`, `SIGMA_T_SI`, `E_SI`, `EPS0_SI`, `M_SUN_SI`, `R_SUN_SI`, `L_SUN_SI`, `M_EARTH_SI`, `R_EARTH_SI`, `AU_SI`, `PC_SI`, `DAY_S`, `YEAR_S`, `KAPPA_ES_SI` | Fyzikální konstanty (CODATA 2018 z astropy) |
| `units` | `as_quantity`, `as_si`, `require_positive`, `require_nonnegative`, `require_range`, `hubble_constant_to_si` | Normalizace vstupů a limit checks |
| `orbital` | `kepler_period`, `kepler_semimajor_axis`, `escape_velocity`, `circular_velocity` | Kepler, úniková, kruhová |
| `cosmology` | `hubble_velocity`, `hubble_distance`, `hubble_time`, `critical_density`, `comoving_distance` | Hubble, kritická hustota, LCDM |
| `photometry` | `distance_modulus`, `distance_from_modulus`, `absolute_magnitude`, `apparent_magnitude`, `planck_radiance`, `stefan_boltzmann_luminosity`, `eddington_luminosity` | Modul, Planck, Eddington |

## Konvence

- **Vstup:** plain float (SI) nebo `astropy.units.Quantity`
- **Výstup:** `astropy.units.Quantity` s explicitní jednotkou
- **Chyby:** `ValueError` při neplatných limitech (negativní, nespočetné)
- **Self-test:** `tests/test_lab_*.py` zamyká hodnoty proti web Lab

## Příklad

```python
from astrophysics_lab import constants as C
from astrophysics_lab import orbital as O
from astrophysics_lab import cosmology as CO
from astrophysics_lab import photometry as P
import astropy.units as u

# Kepler: perioda Země na oběžné dráze AU
T = O.kepler_period(C.AU_SI, C.M_SUN_SI)
print(T.to(u.day))  # <Quantity 365.256 day>

# Hubble: recesní rychlost M87 (~16 Mpc)
v = CO.hubble_velocity(70.0, 16.0)  # H0 v km/s/Mpc, d v Mpc
print(v.to(u.km / u.s))  # <Quantity 1120 km/s>

# Distance modulus pro Andromedu (~0.74 Mpc)
mu = P.distance_modulus(740.0)  # kpc
print(mu)  # ~24.3 mag
```

## Cross-check s webem

Každá funkce v `astrophysics_lab` má ekvivalent v `webapp/src/lib/astro/`. Test `tests/test_lab_crosscheck.py` ověřuje, že Python a TS vrací stejné hodnoty (tolerance 1e-6).

## Reference

- [Architektura — Science Layer](architecture/science-layer.md)
- [API Reference — Server](api/server.md)
