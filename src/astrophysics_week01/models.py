"""Small, transparent numerical models used by the Week 1 notebook."""
from __future__ import annotations

from collections.abc import Callable

import numpy as np


def central_difference(f: Callable[[float], float], x: float, h: float = 1e-5) -> float:
    """Estimate f'(x) with the second-order central difference formula."""
    if h <= 0:
        raise ValueError("h must be positive")
    return (f(x + h) - f(x - h)) / (2.0 * h)


def trapezoid_integral(
    f: Callable[[float], float], a: float, b: float, n: int = 1000
) -> float:
    """Integrate f on [a, b] with the composite trapezoid rule."""
    if n < 1:
        raise ValueError("n must be at least 1")
    xs = np.linspace(a, b, n + 1)
    return float(np.trapezoid([f(float(x)) for x in xs], xs))


def rk4_step(
    rhs: Callable[[float, float], float], t: float, y: float, dt: float
) -> float:
    """One classical RK4 step for y' = rhs(t, y)."""
    if dt <= 0:
        raise ValueError("dt must be positive")
    k1 = rhs(t, y)
    k2 = rhs(t + dt / 2.0, y + dt * k1 / 2.0)
    k3 = rhs(t + dt / 2.0, y + dt * k2 / 2.0)
    k4 = rhs(t + dt, y + dt * k3)
    return y + dt * (k1 + 2 * k2 + 2 * k3 + k4) / 6.0


def monte_carlo_pi(samples: int, seed: int = 42) -> float:
    """Estimate pi by sampling a unit square and counting points in a quarter circle."""
    if samples < 1:
        raise ValueError("samples must be positive")
    rng = np.random.default_rng(seed)
    points = rng.random((samples, 2))
    inside = np.sum(np.sum(points * points, axis=1) <= 1.0)
    return 4.0 * float(inside) / samples
