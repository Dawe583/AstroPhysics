"""Orbital mechanics: Kepler third law, escape and circular velocity.

Formulas (identical to the web Lab calculators):

- Kepler period: ``T = 2*pi*sqrt(a^3 / (G*M))``
- Kepler semimajor axis: ``a = (G*M*(T/2pi)^2)^(1/3)``
- Escape velocity: ``v_esc = sqrt(2*G*M / R)``
- Circular velocity: ``v_circ = sqrt(G*M / R)``

Every function accepts plain SI floats (``a`` in m, ``M`` in kg, ``T`` in s,
``R`` in m) or :class:`astropy.units.Quantity`, validates limits
(finite, positive), and returns an astropy Quantity with an explicit unit.
"""
from __future__ import annotations

import astropy.units as u
import numpy as np
from astropy.units import Quantity

from . import constants as C
from .units import NumberOrQuantity, as_quantity, require_positive

_TWO_PI = 2.0 * np.pi


def kepler_period(semimajor_axis: NumberOrQuantity,
                  central_mass: NumberOrQuantity) -> Quantity:
    """Orbital period from Kepler's third law.

    Parameters
    ----------
    semimajor_axis:
        Semimajor axis ``a`` in metres (plain float) or Quantity of length.
    central_mass:
        Central mass ``M`` in kilograms (plain float) or Quantity of mass.

    Returns
    -------
    Quantity
        Period ``T = 2*pi*sqrt(a^3/(G*M))`` in seconds.

    Raises
    ------
    ValueError
        If ``a <= 0``, ``M <= 0``, or inputs are not finite.
    """
    a = as_quantity(semimajor_axis, u.m, "semimajor_axis")
    m = as_quantity(central_mass, u.kg, "central_mass")
    require_positive(a.value, "semimajor_axis")
    require_positive(m.value, "central_mass")
    a_si = a.to_value(u.m)
    m_si = m.to_value(u.kg)
    t = _TWO_PI * np.sqrt(a_si**3 / (C.G_SI * m_si))
    return Quantity(t, u.s)


def kepler_semimajor_axis(period: NumberOrQuantity,
                           central_mass: NumberOrQuantity) -> Quantity:
    """Semimajor axis from period (inverse Kepler third law).

    Parameters
    ----------
    period:
        Period ``T`` in seconds (plain float) or Quantity of time.
    central_mass:
        Central mass ``M`` in kilograms (plain float) or Quantity of mass.

    Returns
    -------
    Quantity
        ``a = (G*M*(T/2pi)^2)^(1/3)`` in metres.

    Raises
    ------
    ValueError
        If ``T <= 0``, ``M <= 0``, or inputs are not finite.
    """
    t = as_quantity(period, u.s, "period")
    m = as_quantity(central_mass, u.kg, "central_mass")
    require_positive(t.value, "period")
    require_positive(m.value, "central_mass")
    t_si = t.to_value(u.s)
    m_si = m.to_value(u.kg)
    a = (C.G_SI * m_si * (t_si / _TWO_PI) ** 2) ** (1.0 / 3.0)
    return Quantity(a, u.m)


def escape_velocity(mass: NumberOrQuantity, radius: NumberOrQuantity) -> Quantity:
    """Escape velocity ``v_esc = sqrt(2*G*M / R)``.

    Parameters
    ----------
    mass:
        Mass ``M`` in kilograms (plain float) or Quantity of mass.
    radius:
        Radius ``R`` in metres (plain float) or Quantity of length.

    Returns
    -------
    Quantity
        Escape velocity in m s^-1.

    Raises
    ------
    ValueError
        If ``M <= 0``, ``R <= 0``, or inputs are not finite.
    """
    m = as_quantity(mass, u.kg, "mass")
    r = as_quantity(radius, u.m, "radius")
    require_positive(m.value, "mass")
    require_positive(r.value, "radius")
    v = np.sqrt(2.0 * C.G_SI * m.to_value(u.kg) / r.to_value(u.m))
    return Quantity(v, u.m / u.s)


def circular_velocity(mass: NumberOrQuantity, radius: NumberOrQuantity) -> Quantity:
    """Circular orbit velocity ``v_circ = sqrt(G*M / R)``.

    Parameters
    ----------
    mass:
        Mass ``M`` in kilograms (plain float) or Quantity of mass.
    radius:
        Orbital radius ``R`` in metres (plain float) or Quantity of length.

    Returns
    -------
    Quantity
        Circular velocity in m s^-1 (``escape_velocity / sqrt(2)``).

    Raises
    ------
    ValueError
        If ``M <= 0``, ``R <= 0``, or inputs are not finite.
    """
    m = as_quantity(mass, u.kg, "mass")
    r = as_quantity(radius, u.m, "radius")
    require_positive(m.value, "mass")
    require_positive(r.value, "radius")
    v = np.sqrt(C.G_SI * m.to_value(u.kg) / r.to_value(u.m))
    return Quantity(v, u.m / u.s)


__all__ = [
    "kepler_period",
    "kepler_semimajor_axis",
    "escape_velocity",
    "circular_velocity",
]
