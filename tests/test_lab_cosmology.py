"""Cosmology: Hubble law, Hubble time, critical density, comoving distance."""
import pytest
import astropy.units as u
from astrophysics_lab import cosmology as K


def test_hubble_velocity():
    v = K.hubble_velocity(70.0, 100.0)
    assert v.unit == u.km / u.s
    assert v.value == pytest.approx(7000.0, rel=1e-9)


def test_hubble_distance_inverse():
    d = K.hubble_distance(7000.0, 70.0)
    assert d.unit == u.Mpc
    assert d.value == pytest.approx(100.0, rel=1e-9)


def test_hubble_accepts_quantities():
    v = K.hubble_velocity(70 * u.km / u.s / u.Mpc, 100 * u.Mpc)
    assert v.value == pytest.approx(7000.0, rel=1e-9)
    d = K.hubble_distance(7000 * u.km / u.s, 70 * u.km / u.s / u.Mpc)
    assert d.value == pytest.approx(100.0, rel=1e-9)


def test_hubble_time_70():
    t = K.hubble_time(70.0)
    assert t.unit == u.Gyr
    assert t.value == pytest.approx(13.97, rel=1e-2)


def test_critical_density_70():
    rho = K.critical_density(70.0)
    assert rho.unit == u.kg / u.m**3
    assert rho.value == pytest.approx(9.2e-27, rel=2e-2)


def test_comoving_distance_zero_and_small_z():
    d0 = K.comoving_distance(0.0, 70.0)
    assert d0.value == pytest.approx(0.0, abs=1e-12)
    # small z: d_C ~= c*z/H0
    import numpy as np
    c = 299792458.0
    h0_si = 70.0 * 1000.0 / 3.0856775814913673e22
    expect_mpc = c * 0.01 / h0_si / 3.0856775814913673e22
    assert K.comoving_distance(0.01, 70.0).value == pytest.approx(expect_mpc, rel=2e-2)


def test_cosmology_invalid():
    with pytest.raises(ValueError):
        K.hubble_velocity(0.0, 100.0)
    with pytest.raises(ValueError):
        K.hubble_velocity(70.0, -5.0)
    with pytest.raises(ValueError):
        K.hubble_distance(7000.0, 0.0)
    with pytest.raises(ValueError):
        K.hubble_time(-70.0)
    with pytest.raises(ValueError):
        K.comoving_distance(-0.1, 70.0)
