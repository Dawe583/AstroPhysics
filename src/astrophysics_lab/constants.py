"""Physical constants for the Astrophysics Lab backend.

All constants are provided twice:

- as plain SI floats (``*_SI``) for transparent use in web-Lab cross-checks,
- as :mod:`astropy.constants` / :mod:`astropy.units` quantities (uppercase names).

Values follow CODATA 2018 as exposed by :mod:`astropy.constants`
(astropy 6+ / 8.x). A small self-test in ``tests/test_lab_constants.py``
locks the SI values so the web calculators and this backend cannot drift apart.
"""
from __future__ import annotations

import astropy.constants as _ac
import astropy.units as u

# --- Fundamental constants (SI floats) ---
G_SI: float = float(_ac.G.value)        # m^3 kg^-1 s^-2
C_SI: float = float(_ac.c.value)        # m s^-1
H_SI: float = float(_ac.h.value)        # J s
HBAR_SI: float = float(_ac.hbar.value)  # J s
KB_SI: float = float(_ac.k_B.value)     # J K^-1
SIGMA_SB_SI: float = float(_ac.sigma_sb.value)  # W m^-2 K^-4
M_P_SI: float = float(_ac.m_p.value)    # kg
M_E_SI: float = float(_ac.m_e.value)    # kg
SIGMA_T_SI: float = float(_ac.sigma_T.value)  # m^2 (Thomson cross-section)
E_SI: float = float(_ac.e.value)        # C
EPS0_SI: float = float(_ac.eps0.value)  # F m^-1

# --- Astronomical constants (SI floats) ---
M_SUN_SI: float = float(_ac.M_sun.value)  # kg
R_SUN_SI: float = float(_ac.R_sun.value)  # m
L_SUN_SI: float = float(_ac.L_sun.value)  # W
M_EARTH_SI: float = float(_ac.M_earth.value)  # kg
R_EARTH_SI: float = float(_ac.R_earth.value)  # m
AU_SI: float = float(_ac.au.value)        # m
PC_SI: float = float(_ac.pc.value)        # m

# --- Time units ---
DAY_S: float = 86400.0
YEAR_S: float = 365.25 * DAY_S  # Julian year, s

# --- Electron-scattering opacity for pure hydrogen (SI) ---
# 0.34 cm^2 g^-1 == 0.034 m^2 kg^-1. Used by the Eddington formula.
KAPPA_ES_SI: float = 0.034  # m^2 kg^-1

# --- Quantity aliases (astropy) ---
G = _ac.G
C = _ac.c
H = _ac.h
HBAR = _ac.hbar
K_B = _ac.k_B
SIGMA_SB = _ac.sigma_sb
M_P = _ac.m_p
M_E = _ac.m_e
SIGMA_T = _ac.sigma_T
M_SUN = _ac.M_sun
R_SUN = _ac.R_sun
L_SUN = _ac.L_sun
M_EARTH = _ac.M_earth
R_EARTH = _ac.R_earth
AU = _ac.au
PC = _ac.pc

__all__ = [
    "G_SI", "C_SI", "H_SI", "HBAR_SI", "KB_SI", "SIGMA_SB_SI",
    "M_P_SI", "M_E_SI", "SIGMA_T_SI", "E_SI", "EPS0_SI",
    "M_SUN_SI", "R_SUN_SI", "L_SUN_SI", "M_EARTH_SI", "R_EARTH_SI",
    "AU_SI", "PC_SI", "DAY_S", "YEAR_S", "KAPPA_ES_SI",
    "G", "C", "H", "HBAR", "K_B", "SIGMA_SB", "M_P", "M_E", "SIGMA_T",
    "M_SUN", "R_SUN", "L_SUN", "M_EARTH", "R_EARTH", "AU", "PC",
]
