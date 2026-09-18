"""Unit normalisation and limit checks."""
import astropy.units as u
import pytest

from astrophysics_lab import units as U


ONE_KM_IN_METERS = 1000.0

def test_as_quantity_plain_and_quantity():
    q = U.as_quantity(ONE_KM_IN_METERS, u.m, "x")
    assert q.value == ONE_KM_IN_METERS and q.unit == u.m
    q2 = U.as_quantity(1.0 * u.km, u.m, "x")
    assert q2.value == pytest.approx(ONE_KM_IN_METERS)


def test_as_quantity_bad_conversion():
    with pytest.raises(ValueError):
        U.as_quantity(1.0 * u.kg, u.m, "x")


def test_require_positive_rejects():
    with pytest.raises(ValueError):
        U.require_positive(0.0, "x")
    with pytest.raises(ValueError):
        U.require_positive(-3.0, "x")
    with pytest.raises(ValueError):
        U.require_positive(float("nan"), "x")
    with pytest.raises(ValueError):
        U.require_positive(float("inf"), "x")
    U.require_positive([1.0, 2.0], "x")  # must not raise


def test_require_nonnegative_and_range():
    U.require_nonnegative(0.0, "x")
    with pytest.raises(ValueError):
        U.require_nonnegative(-1e-9, "x")
    U.require_range(0.5, "z", 0.0, 1.0)
    with pytest.raises(ValueError):
        U.require_range(1.5, "z", 0.0, 1.0)


def test_h0_to_si():
    # 70 km/s/Mpc -> ~2.269e-18 s^-1
    h0 = U.hubble_constant_to_si(70.0)
    assert float(h0) == pytest.approx(2.2685e-18, rel=1e-3)
    h0q = U.hubble_constant_to_si(70.0 * u.km / u.s / u.Mpc)
    assert float(h0q) == pytest.approx(float(h0), rel=1e-12)
