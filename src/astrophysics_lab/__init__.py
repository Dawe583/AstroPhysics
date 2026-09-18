"""Astrophysics Lab: verifiable backend for the web calculators.

Modules
-------
- :mod:`astrophysics_lab.constants` — physical constants (SI + Quantity).
- :mod:`astrophysics_lab.units` — unit normalisation and limit checks.
- :mod:`astrophysics_lab.orbital` — Kepler third law, escape/circular velocity.
- :mod:`astrophysics_lab.cosmology` — Hubble law, Hubble time, critical density.
- :mod:`astrophysics_lab.photometry` — distance modulus, Planck, Eddington.

All science functions accept plain SI floats or astropy Quantities,
validate limits (raising :class:`ValueError`), and document the exact
formula so the web Lab and this backend stay cross-checked.
"""
from . import constants, cosmology, orbital, photometry, units
from .cosmology import (
                         comoving_distance,
                         critical_density,
                         hubble_distance,
                         hubble_time,
                         hubble_velocity,
)
from .orbital import (
                         circular_velocity,
                         escape_velocity,
                         kepler_period,
                         kepler_semimajor_axis,
)
from .photometry import (
                         absolute_magnitude,
                         apparent_magnitude,
                         distance_from_modulus,
                         distance_modulus,
                         eddington_luminosity,
                         planck_radiance,
                         stefan_boltzmann_luminosity,
)

__all__ = [
    "constants", "units", "orbital", "cosmology", "photometry",
    "kepler_period", "kepler_semimajor_axis",
    "escape_velocity", "circular_velocity",
    "hubble_velocity", "hubble_distance", "hubble_time",
    "critical_density", "comoving_distance",
    "distance_modulus", "distance_from_modulus",
    "absolute_magnitude",
    "apparent_magnitude", "planck_radiance",
    "stefan_boltzmann_luminosity",
    "eddington_luminosity",
]

__version__ = "0.1.0"
