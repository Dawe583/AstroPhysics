"""Photometry and radiation: distance modulus, Planck, Eddington."""
import astropy.units as u
import numpy as np
import pytest

from astrophysics_lab import constants as C
from astrophysics_lab import photometry as P


def test_distance_modulus_reference_points():
    assert P.distance_modulus(10.0) == pytest.approx(0.0, abs=1e-12)
    assert P.distance_modulus(100.0) == pytest.approx(5.0, rel=1e-12)
    assert P.distance_modulus(1e6) == pytest.approx(25.0, rel=1e-12)
    assert P.distance_modulus(10.0 * u.pc) == pytest.approx(0.0, abs=1e-12)


def test_distance_roundtrip():
    for mu in (-5.0, 0.0, 5.0, 25.0, 35.0):
        d = P.distance_from_modulus(mu)
        assert P.distance_modulus(d) == pytest.approx(mu, rel=1e-9)


def test_magnitudes():
    # Sun: M_V=4.83, d=10pc -> m=4.83
    assert P.apparent_magnitude(4.83, 10.0) == pytest.approx(4.83, rel=1e-12)
    assert P.absolute_magnitude(4.83, 10.0) == pytest.approx(4.83, rel=1e-12)
    # m - M = mu
    assert P.apparent_magnitude(0.0, 100.0) == pytest.approx(5.0, rel=1e-12)


def test_planck_sun_peak_order_of_magnitude():
    B = P.planck_radiance(500e-9, 5778.0)
    assert B.unit == u.W / u.m**3 / u.sr
    # independent closed-form check (~2.6e13)
    h, c, k = C.H_SI, C.C_SI, C.KB_SI
    lam, T = 500e-9, 5778.0
    expect = (2*h*c**2/lam**5) / (np.exp(h*c/(lam*k*T)) - 1)
    assert B.value == pytest.approx(expect, rel=1e-9)
    # Planck radiance at 500nm, 5778K is ~2.6e13
    PLANCK_500NM_5778K_MIN = 1e13
    PLANCK_500NM_5778K_MAX = 1e14
    assert PLANCK_500NM_5778K_MIN < B.value < PLANCK_500NM_5778K_MAX


def test_planck_wien_peak_hotter_is_bluer_and_brighter():
    b_cool = P.planck_radiance(500e-9, 4000.0).value
    b_hot = P.planck_radiance(500e-9, 8000.0).value
    assert b_hot > b_cool


def test_stefan_boltzmann_sun():
    L = P.stefan_boltzmann_luminosity(C.R_SUN_SI, 5778.0)
    assert L.to_value(u.W) == pytest.approx(C.L_SUN_SI, rel=2e-2)


def test_eddington_sun():
    L = P.eddington_luminosity(C.M_SUN_SI)
    assert L.unit == u.W
    assert L.value == pytest.approx(1.26e31, rel=2e-2)


def test_photometry_invalid():
    with pytest.raises(ValueError):
        P.distance_modulus(0.0)
    with pytest.raises(ValueError):
        P.distance_modulus(-10.0)
    with pytest.raises(ValueError):
        P.planck_radiance(0.0, 5778.0)
    with pytest.raises(ValueError):
        P.planck_radiance(500e-9, 0.0)
    with pytest.raises(ValueError):
        P.eddington_luminosity(-1.0)
    with pytest.raises(ValueError):
        P.distance_from_modulus(float("inf"))
