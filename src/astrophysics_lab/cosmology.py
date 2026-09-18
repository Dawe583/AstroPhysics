"""Cosmology: Hubble law, Hubble time, critical density, comoving distance.

Formulas (identical to the web Lab calculators):

- Hubble law: ``v = H0 * d``
- Inverse: ``d = v / H0``
- Hubble time: ``t_H = 1 / H0``
- Critical density: ``rho_c = 3*H0^2 / (8*pi*G)``
- Flat-LCDM comoving distance: ``d_C = c/H0 * int_0^z dz'/E(z')`` with
  ``E(z) = sqrt(Om*(1+z)^3 + Ol)`` (computed with :mod:`scipy.integrate`).

``H0`` accepts plain floats interpreted as km s^-1 Mpc^-1 or a Quantity
convertible to s^-1. Distances accept plain floats in Mpc (Hubble-law
functions) or Quantities of length; velocities accept plain floats in km/s
or Quantities of speed.
"""
from __future__ import annotations

import astropy.units as u
import numpy as np
from astropy.units import Quantity
from scipy import integrate

from . import constants as C
from .units import (
    NumberOrQuantity,
    as_quantity,
    hubble_constant_to_si,
    require_positive,
)

_MPC_SI = 3.0856775814913673e22  # m


def hubble_velocity(hubble_constant: NumberOrQuantity,
                    distance: NumberOrQuantity) -> Quantity:
    """Recession velocity ``v = H0 * d``.

    Parameters
    ----------
    hubble_constant:
        ``H0`` as plain float in km s^-1 Mpc^-1 or Quantity convertible to s^-1.
    distance:
        ``d`` as plain float in Mpc or Quantity of length.

    Returns
    -------
    Quantity
        Velocity in km s^-1.
    """
    h0_si = np.asanyarray(hubble_constant_to_si(hubble_constant), dtype=float)
    require_positive(h0_si, "hubble_constant")
    if isinstance(distance, Quantity):
        d_m = np.asanyarray(distance.to(u.m).value, dtype=float)
    else:
        d_m = np.asanyarray(distance, dtype=float) * _MPC_SI
    require_positive(d_m, "distance")
    v_si = h0_si * d_m  # m/s
    return Quantity(np.asanyarray(v_si) / 1000.0, u.km / u.s)


def hubble_distance(velocity: NumberOrQuantity,
                    hubble_constant: NumberOrQuantity) -> Quantity:
    """Distance from Hubble law ``d = v / H0``.

    Parameters
    ----------
    velocity:
        ``v`` as plain float in km/s or Quantity of speed.
    hubble_constant:
        ``H0`` as plain float in km s^-1 Mpc^-1 or Quantity convertible to s^-1.

    Returns
    -------
    Quantity
        Distance in Mpc.
    """
    h0_si = np.asanyarray(hubble_constant_to_si(hubble_constant), dtype=float)
    require_positive(h0_si, "hubble_constant")
    v_si = np.asanyarray(
        as_quantity(velocity, u.km / u.s, "velocity").to_value(u.m / u.s),
        dtype=float,
    )
    require_positive(v_si, "velocity")
    d_m = v_si / h0_si
    return Quantity(np.asanyarray(d_m) / _MPC_SI, u.Mpc)


def hubble_time(hubble_constant: NumberOrQuantity) -> Quantity:
    """Hubble time ``t_H = 1 / H0``.

    Returns
    -------
    Quantity
        Time in Gyr.
    """
    h0_si = np.asanyarray(hubble_constant_to_si(hubble_constant), dtype=float)
    require_positive(h0_si, "hubble_constant")
    t_s = 1.0 / h0_si
    return Quantity(np.asanyarray(t_s) / 1e9 / C.YEAR_S, u.Gyr)


def critical_density(hubble_constant: NumberOrQuantity) -> Quantity:
    """Critical density ``rho_c = 3*H0^2 / (8*pi*G)`` in kg m^-3."""
    h0_si = np.asanyarray(hubble_constant_to_si(hubble_constant), dtype=float)
    require_positive(h0_si, "hubble_constant")
    rho = 3.0 * h0_si**2 / (8.0 * np.pi * C.G_SI)
    return Quantity(np.asanyarray(rho), u.kg / u.m**3)


def comoving_distance(redshift: NumberOrQuantity,
                      hubble_constant: NumberOrQuantity = 70.0,
                      omega_matter: float = 0.3,
                      omega_lambda: float = 0.7) -> Quantity:
    """Flat-LCDM line-of-sight comoving distance in Mpc.

    Uses ``scipy.integrate.quad`` on ``E(z) = sqrt(Om*(1+z)^3 + Ol)``.

    Parameters
    ----------
    redshift:
        ``z >= 0`` (plain float/array).
    hubble_constant:
        ``H0`` as plain float in km s^-1 Mpc^-1 or Quantity.
    omega_matter, omega_lambda:
        Density parameters; must satisfy ``Om > 0``, ``Ol >= 0``.

    Returns
    -------
    Quantity
        Comoving distance in Mpc (0 for ``z == 0``).
    """
    z = np.asanyarray(redshift, dtype=float)
    if not np.all(np.isfinite(z)) or np.any(z < 0):
        raise ValueError(f"redshift must be finite and >= 0, got {redshift!r}")
    if not (np.isfinite(omega_matter) and np.isfinite(omega_lambda)):
        raise ValueError("density parameters must be finite")
    if omega_matter <= 0 or omega_lambda < 0:
        raise ValueError("require omega_matter > 0 and omega_lambda >= 0")
    h0_si = float(np.asanyarray(hubble_constant_to_si(hubble_constant), dtype=float))
    require_positive(h0_si, "hubble_constant")
    dh_m = C.C_SI / h0_si  # Hubble distance in m

    def _e_inv(zp: float) -> float:
        return 1.0 / float(np.sqrt(omega_matter * (1.0 + zp) ** 3 + omega_lambda))

    out = np.empty_like(z, dtype=float)
    for i, zi in np.ndenumerate(z):
        if zi == 0:
            out[i] = 0.0
        else:
            out[i] = (
                integrate.quad(_e_inv, 0.0, float(zi), limit=100)[0] * dh_m / _MPC_SI
            )
    return Quantity(out, u.Mpc)


__all__ = ["hubble_velocity", "hubble_distance", "hubble_time",
           "critical_density", "comoving_distance"]
