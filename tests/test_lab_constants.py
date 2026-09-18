"""Lock physical constants so web Lab and backend cannot drift."""
import astropy.constants as ac
import astropy.units as u

from astrophysics_lab import constants as C

# Expected values from CODATA / IAU
C_LIGHT = 299792458.0
AU_SI = 149597870700.0
PC_SI_MIN = 3.08e16
PC_SI_MAX = 3.09e16
M_SUN_SI_MIN = 1.988e30
M_SUN_SI_MAX = 1.990e30
R_SUN_SI_MIN = 6.95e8
R_SUN_SI_MAX = 6.97e8
DAY_S = 86400.0
KAPPA_ES_SI = 0.034


def test_g_si_matches_astropy():
    assert ac.G.value == C.G_SI


def test_key_si_values_sane():
    assert C.C_SI == C_LIGHT
    assert C.AU_SI == AU_SI
    assert PC_SI_MIN < C.PC_SI < PC_SI_MAX
    assert M_SUN_SI_MIN < C.M_SUN_SI < M_SUN_SI_MAX
    assert R_SUN_SI_MIN < C.R_SUN_SI < R_SUN_SI_MAX
    assert C.DAY_S == DAY_S
    assert C.YEAR_S == 365.25 * DAY_S
    assert C.KAPPA_ES_SI == KAPPA_ES_SI


def test_quantity_aliases_have_units():
    assert C.G.unit == u.m**3 / u.kg / u.s**2
    assert C.M_SUN.unit == u.kg
    assert C.AU.unit == u.m
