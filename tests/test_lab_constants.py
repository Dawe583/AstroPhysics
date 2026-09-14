"""Lock physical constants so web Lab and backend cannot drift."""
import astropy.units as u
from astrophysics_lab import constants as C


def test_g_si_matches_astropy():
    import astropy.constants as ac
    assert C.G_SI == ac.G.value


def test_key_si_values_sane():
    assert C.C_SI == 299792458.0
    assert C.AU_SI == 149597870700.0
    assert 3.08e16 < C.PC_SI < 3.09e16
    assert 1.988e30 < C.M_SUN_SI < 1.990e30
    assert 6.95e8 < C.R_SUN_SI < 6.97e8
    assert C.DAY_S == 86400.0
    assert C.YEAR_S == 365.25 * 86400.0
    assert C.KAPPA_ES_SI == 0.034


def test_quantity_aliases_have_units():
    assert C.G.unit == u.m**3 / u.kg / u.s**2
    assert C.M_SUN.unit == u.kg
    assert C.AU.unit == u.m
