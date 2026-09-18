"""Orbital mechanics: Kepler, escape, circular velocity."""
import astropy.units as u
import numpy as np
import pytest

from astrophysics_lab import constants as C
from astrophysics_lab import orbital as O


def test_kepler_earth_year():
    T = O.kepler_period(C.AU_SI, C.M_SUN_SI)
    assert T.unit == u.s
    assert T.to_value(u.day) == pytest.approx(365.256, rel=1e-3)


def test_kepler_roundtrip():
    T = O.kepler_period(1.496e11, 1.98847e30)
    a = O.kepler_semimajor_axis(T, 1.98847e30)
    assert a.to_value(u.m) == pytest.approx(1.496e11, rel=1e-9)


def test_kepler_accepts_quantities():
    T = O.kepler_period(1.0 * u.AU, 1.0 * u.M_sun)
    assert T.to_value(u.day) == pytest.approx(365.256, rel=1e-3)


def test_escape_earth():
    v = O.escape_velocity(C.M_EARTH_SI, C.R_EARTH_SI)
    assert v.to_value(u.m / u.s) == pytest.approx(11186.0, rel=1e-3)


def test_circular_is_escape_over_sqrt2():
    v_esc = O.escape_velocity(C.M_EARTH_SI, C.R_EARTH_SI).value
    v_circ = O.circular_velocity(C.M_EARTH_SI, C.R_EARTH_SI).value
    assert v_circ == pytest.approx(v_esc / np.sqrt(2.0), rel=1e-12)
    assert v_circ == pytest.approx(7905.0, rel=1e-2)


def test_orbital_vectorised():
    v = O.escape_velocity(C.M_EARTH_SI, np.array([C.R_EARTH_SI, 2 * C.R_EARTH_SI]))
    assert v.shape == (2,)
    assert v[0].value > v[1].value


def test_orbital_invalid():
    with pytest.raises(ValueError):
        O.kepler_period(0.0, C.M_SUN_SI)
    with pytest.raises(ValueError):
        O.kepler_period(C.AU_SI, -1.0)
    with pytest.raises(ValueError):
        O.escape_velocity(C.M_EARTH_SI, 0.0)
    with pytest.raises(ValueError):
        O.circular_velocity(float("nan"), C.R_EARTH_SI)
