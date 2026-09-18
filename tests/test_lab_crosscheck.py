"""Integration: web-Lab cross-check values from a single place.

These are the reference numbers the notebook
``notebooks/week13_lab_crosscheck.ipynb`` and any web Lab page must reproduce.
If a web formula changes, update it here first so pytest catches the drift.
"""
import astropy.units as u
import pytest

import astrophysics_lab as lab
from astrophysics_lab import constants as C
from astrophysics_lab import cosmology as K
from astrophysics_lab import orbital as O
from astrophysics_lab import photometry as P

WEB_LAB_REFERENCE = {
    "earth_period_days": 365.256,
    "earth_escape_m_s": 11186.0,
    "mu_100pc_mag": 5.0,
    "hubble_v_100mpc_kms": 7000.0,
    "hubble_time_Gyr": 13.97,
    "eddington_sun_W": 1.26e31,
}


def test_earth_period_matches_web():
    T = O.kepler_period(C.AU_SI, C.M_SUN_SI).to_value(u.day)
    assert pytest.approx(WEB_LAB_REFERENCE["earth_period_days"], rel=1e-3) == T


def test_earth_escape_matches_web():
    v = O.escape_velocity(C.M_EARTH_SI, C.R_EARTH_SI).to_value(u.m / u.s)
    assert v == pytest.approx(WEB_LAB_REFERENCE["earth_escape_m_s"], rel=1e-3)


def test_distance_modulus_matches_web():
    assert P.distance_modulus(100.0) == pytest.approx(WEB_LAB_REFERENCE["mu_100pc_mag"])


def test_hubble_matches_web():
    v = K.hubble_velocity(70.0, 100.0).value
    assert v == pytest.approx(WEB_LAB_REFERENCE["hubble_v_100mpc_kms"], rel=1e-9)
    t = K.hubble_time(70.0).value
    assert t == pytest.approx(WEB_LAB_REFERENCE["hubble_time_Gyr"], rel=1e-2)


def test_eddington_matches_web():
    L = P.eddington_luminosity(C.M_SUN_SI).value
    assert pytest.approx(WEB_LAB_REFERENCE["eddington_sun_W"], rel=2e-2) == L


def test_package_imports():
    assert lab.__version__ == "0.1.0"
    for fn in ("kepler_period", "escape_velocity", "hubble_velocity",
               "distance_modulus", "planck_radiance", "eddington_luminosity"):
        assert callable(getattr(lab, fn)), fn
