"""Photometry and radiation: distance modulus, Planck law, Eddington limit.

Formulas (identical to the web Lab calculators):

- Distance modulus: ``mu = 5*log10(d / 10 pc)``
- Inverse: ``d = 10^(mu/5 + 1) pc``
- Absolute magnitude: ``M = m - mu``; apparent: ``m = M + mu``
- Planck spectral radiance: ``B_lam(T) = 2*h*c^2/lam^5 / (exp(h*c/(lam*k*T)) - 1)``
- Stefan-Boltzmann luminosity: ``L = 4*pi*R^2*sigma*T^4``
- Eddington luminosity: ``L_Edd = 4*pi*G*M*m_p*c / sigma_T``

Distance inputs accept plain floats in parsecs or Quantities of length.
Magnitudes are plain floats (dimensionless mag). Wavelengths accept plain
floats in metres or Quantities; temperatures in kelvin.
"""
from __future__ import annotations

import astropy.units as u
import numpy as np
from astropy.units import Quantity

from . import constants as C
from .units import NumberOrQuantity, as_quantity, require_positive


def distance_modulus(distance: NumberOrQuantity) -> float | np.ndarray:
    """Distance modulus ``mu = 5*log10(d / 10 pc)`` in magnitudes.

    Parameters
    ----------
    distance:
        Distance ``d`` as plain float in parsecs or Quantity of length.
    """
    if isinstance(distance, Quantity):
        d_pc = np.asanyarray(distance.to(u.pc).value, dtype=float)
    else:
        d_pc = np.asanyarray(distance, dtype=float)
    require_positive(d_pc, "distance")
    mu = 5.0 * np.log10(d_pc / 10.0)
    return float(mu) if mu.ndim == 0 else mu


def distance_from_modulus(mu: float | np.ndarray) -> Quantity:
    """Distance in parsecs from modulus: ``d = 10^(mu/5 + 1) pc``."""
    arr = np.asanyarray(mu, dtype=float)
    if not np.all(np.isfinite(arr)):
        raise ValueError(f"distance modulus must be finite, got {mu!r}")
    d_pc = 10.0 ** (arr / 5.0 + 1.0)
    return Quantity(d_pc, u.pc)


def absolute_magnitude(apparent_m: float | np.ndarray,
                       distance: NumberOrQuantity) -> float | np.ndarray:
    """Absolute magnitude ``M = m - 5*log10(d/10pc)``."""
    m = np.asanyarray(apparent_m, dtype=float)
    if not np.all(np.isfinite(m)):
        raise ValueError("apparent magnitude must be finite")
    mu = np.asanyarray(distance_modulus(distance), dtype=float)
    out = m - mu
    return float(out) if out.ndim == 0 else out


def apparent_magnitude(absolute_M: float | np.ndarray,
                       distance: NumberOrQuantity) -> float | np.ndarray:
    """Apparent magnitude ``m = M + 5*log10(d/10pc)``."""
    bigm = np.asanyarray(absolute_M, dtype=float)
    if not np.all(np.isfinite(bigm)):
        raise ValueError("absolute magnitude must be finite")
    mu = np.asanyarray(distance_modulus(distance), dtype=float)
    out = bigm + mu
    return float(out) if out.ndim == 0 else out


def planck_radiance(wavelength: NumberOrQuantity,
                    temperature: NumberOrQuantity) -> Quantity:
    """Planck spectral radiance ``B_lambda(T)`` in W m^-3 sr^-1.

    Parameters
    ----------
    wavelength:
        ``lambda`` as plain float in metres or Quantity of length.
    temperature:
        ``T`` as plain float in kelvin or Quantity of temperature.
    """
    lam = as_quantity(wavelength, u.m, "wavelength")
    temp = as_quantity(temperature, u.K, "temperature")
    require_positive(lam.value, "wavelength")
    require_positive(temp.value, "temperature")
    lam_si = np.asanyarray(lam.to_value(u.m), dtype=float)
    t_si = np.asanyarray(temp.to_value(u.K), dtype=float)
    x = C.H_SI * C.C_SI / (lam_si * C.KB_SI * t_si)
    # Guard against overflow in exp for very large x: B -> 0 there.
    with np.errstate(over="ignore", divide="ignore", invalid="ignore"):
        denom = np.expm1(x)  # exp(x)-1, more accurate for small x
        b = (2.0 * C.H_SI * C.C_SI**2 / lam_si**5) / denom
    b = np.where(np.isfinite(b) & (b >= 0), b, 0.0)
    return Quantity(b, u.W / u.m**3 / u.sr)


def stefan_boltzmann_luminosity(radius: NumberOrQuantity,
                                temperature: NumberOrQuantity) -> Quantity:
    """Total luminosity ``L = 4*pi*R^2*sigma*T^4`` in watts."""
    r = as_quantity(radius, u.m, "radius")
    temp = as_quantity(temperature, u.K, "temperature")
    require_positive(r.value, "radius")
    require_positive(temp.value, "temperature")
    r_si = np.asanyarray(r.to_value(u.m), dtype=float)
    t_si = np.asanyarray(temp.to_value(u.K), dtype=float)
    lum = 4.0 * np.pi * r_si**2 * C.SIGMA_SB_SI * t_si**4
    return Quantity(lum, u.W)


def eddington_luminosity(mass: NumberOrQuantity) -> Quantity:
    """Eddington luminosity ``L_Edd = 4*pi*G*M*m_p*c / sigma_T`` in watts.

    Uses the Thomson cross-section; valid for fully ionized hydrogen.
    For one solar mass this is ~1.26e31 W.
    """
    m = as_quantity(mass, u.kg, "mass")
    require_positive(m.value, "mass")
    m_si = np.asanyarray(m.to_value(u.kg), dtype=float)
    led = 4.0 * np.pi * C.G_SI * m_si * C.M_P_SI * C.C_SI / C.SIGMA_T_SI
    return Quantity(led, u.W)


__all__ = ["distance_modulus", "distance_from_modulus", "absolute_magnitude",
           "apparent_magnitude", "planck_radiance",
           "stefan_boltzmann_luminosity", "eddington_luminosity"]
