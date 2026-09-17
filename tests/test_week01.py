import math

import pytest

from astrophysics_week01 import (
    central_difference,
    monte_carlo_pi,
    rk4_step,
    trapezoid_integral,
)


def test_central_difference_quadratic():
    estimate = central_difference(lambda x: x * x, 3.0, h=1e-5)
    assert estimate == pytest.approx(6.0, rel=1e-8)


def test_trapezoid_integral_sine():
    n = 2000
    estimate = trapezoid_integral(math.sin, 0.0, math.pi, n=n)
    refined = trapezoid_integral(math.sin, 0.0, math.pi, n=2 * n)
    error = abs(estimate - 2.0)
    refined_error = abs(refined - 2.0)
    error_bound = math.pi**3 / (12 * n**2)
    assert 0 < error <= error_bound
    assert refined_error <= error_bound / 4
    assert error / refined_error == pytest.approx(4.0, rel=1e-5)


def test_rk4_exponential_growth():
    y = rk4_step(lambda _t, value: value, 0.0, 1.0, 0.1)
    assert y == pytest.approx(math.exp(0.1), rel=1e-6)


def test_monte_carlo_is_reproducible_and_reasonable():
    first = monte_carlo_pi(100_000, seed=7)
    second = monte_carlo_pi(100_000, seed=7)
    assert first == second
    assert first == pytest.approx(math.pi, abs=0.02)


def test_invalid_inputs():
    with pytest.raises(ValueError):
        central_difference(lambda x: x, 0.0, h=0)
    with pytest.raises(ValueError):
        trapezoid_integral(lambda x: x, 0.0, 1.0, n=0)
    with pytest.raises(ValueError):
        monte_carlo_pi(0)
