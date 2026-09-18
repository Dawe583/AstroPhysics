"""Unit helpers and limit checks for the Astrophysics Lab backend.

Every science function in :mod:`astrophysics_lab.orbital`,
:mod:`astrophysics_lab.cosmology` and :mod:`astrophysics_lab.photometry`
accepts either plain floats (interpreted in the SI unit documented on that
function) or :class:`astropy.units.Quantity` objects. The helpers here
normalize those inputs and enforce physical limits (positivity, finiteness,
sane ranges) so web-Lab calculators get the same validation as Python.
"""
from __future__ import annotations

from typing import Union

import astropy.units as u
import numpy as np
from astropy.units import Quantity

NumberOrQuantity = float | int | np.ndarray | Quantity


def as_quantity(value: NumberOrQuantity, unit: u.Unit | str, name: str) -> Quantity:
    """Return ``value`` as a Quantity in ``unit``.

    Parameters
    ----------
    value:
        Plain number / array (interpreted as ``unit``) or Quantity.
    unit:
        Target unit (string or astropy Unit).
    name:
        Parameter name used in error messages.

    Returns
    -------
    Quantity
        ``value`` converted to ``unit``.
    """
    target = u.Unit(unit)
    if isinstance(value, Quantity):
        try:
            return value.to(target)
        except Exception as exc:
            raise ValueError(
                f"{name}: cannot convert {value.unit} to {target}"
            ) from exc
    arr = np.asanyarray(value, dtype=float)
    return Quantity(arr, target)


def as_si(value: NumberOrQuantity, unit: u.Unit | str, name: str) -> np.ndarray:
    """Return the SI value(s) of ``value`` interpreted as ``unit`` if plain."""
    return np.asanyarray(as_quantity(value, unit, name).value, dtype=float)


def require_positive(x: np.ndarray | float, name: str) -> None:
    """Raise ValueError if any element of ``x`` is not finite and > 0."""
    arr = np.asanyarray(x, dtype=float)
    if not np.all(np.isfinite(arr)):
        raise ValueError(f"{name} must be finite, got {x!r}")
    if np.any(arr <= 0):
        raise ValueError(f"{name} must be positive, got {x!r}")


def require_nonnegative(x: np.ndarray | float, name: str) -> None:
    """Raise ValueError if any element of ``x`` is not finite and >= 0."""
    arr = np.asanyarray(x, dtype=float)
    if not np.all(np.isfinite(arr)):
        raise ValueError(f"{name} must be finite, got {x!r}")
    if np.any(arr < 0):
        raise ValueError(f"{name} must be non-negative, got {x!r}")


def require_range(x: np.ndarray | float, name: str, lo: float, hi: float) -> None:
    """Raise ValueError if any element of ``x`` falls outside ``[lo, hi]``."""
    arr = np.asanyarray(x, dtype=float)
    if not np.all(np.isfinite(arr)):
        raise ValueError(f"{name} must be finite, got {x!r}")
    if np.any((arr < lo) | (arr > hi)):
        raise ValueError(f"{name} must be within [{lo}, {hi}], got {x!r}")


def hubble_constant_to_si(h0: NumberOrQuantity) -> np.ndarray:
    """Convert H0 to SI (s^-1).

    Accepts plain floats interpreted as km s^-1 Mpc^-1, or a Quantity
    convertible to s^-1 (e.g. ``70 * u.km / u.s / u.Mpc``).
    """
    if isinstance(h0, Quantity):
        return np.asanyarray(h0.to(u.s**-1).value, dtype=float)
    arr = np.asanyarray(h0, dtype=float)
    # km/s/Mpc -> 1/s : 1 Mpc = 3.085677581e22 m
    return arr * 1000.0 / 3.0856775814913673e22


__all__ = [
    "NumberOrQuantity",
    "as_quantity",
    "as_si",
    "require_positive",
    "require_nonnegative",
    "require_range",
    "hubble_constant_to_si",
]
