"""Import gate: every package the lab panels and checks depend on, or fail.

Why this file exists
--------------------
`uv sync` once removed `sympy`, `mpmath`, `setuptools` and eight astro
packages that nothing had declared. `run_all.py` still exited looking
healthy to anyone not reading the tail, because every lab panel reads
server values through `pick()` and an ImportError is indistinguishable
from a panel that simply has nothing to show. Three rounds of "verified"
did not catch it. This gate does, and it runs FIRST, before the 651
assertions, so a broken environment cannot be mistaken for a passing one.

Run standalone:  python tests/check_environment.py
Exit code 0 only when every import resolves.
"""

from __future__ import annotations

import sys
import traceback

# (module, why the project needs it)
REQUIRED: list[tuple[str, str]] = [
    ("numpy", "arrays, the base of everything"),
    ("scipy", "optimisation, integration, statistics"),
    ("matplotlib", "Agg rendering for the server's figures"),
    ("astropy", "FITS, units, coordinates, WCS, time, cosmology"),
    ("photutils", "aperture + PSF photometry, source detection"),
    ("specutils", "spectra, continuum, line identification"),
    ("lightkurve", "MAST / Kepler / TESS light curves"),
    ("batman", "transit light-curve model"),
    ("emcee", "MCMC sampling"),
    ("corner", "corner plots"),
    ("rebound", "N-body orbit integration"),
    ("astroquery", "ADS search, spectral line service"),
    ("astroplan", "target visibility, airmass"),
    ("sympy", "27 of the check batteries"),
    ("mpmath", "high-precision arithmetic in the check batteries"),
    # Not imported by name anywhere, but batman/openmp.py does
    # `from distutils.ccompiler import ...`. distutils left the stdlib in
    # 3.12; setuptools is the shim. Without it `import batman` raises
    # ModuleNotFoundError and the Light Curve panel empties silently.
    ("setuptools", "re-provides the distutils shim batman needs on 3.12+"),
    ("fastapi", "the local server"),
    ("uvicorn", "the local server's ASGI runner"),
]


def main() -> int:
    failures: list[tuple[str, str, str]] = []

    print("ENVIRONMENT GATE")
    print("=" * 62)
    for module, why in REQUIRED:
        try:
            __import__(module)
            version = getattr(sys.modules[module], "__version__", "?")
            print(f"  OK    {module:12} {version:12} {why}")
        except Exception as exc:  # noqa: BLE001 - the point is to catch all
            failures.append((module, why, f"{type(exc).__name__}: {exc}"))
            print(f"  FAIL  {module:12} {'':12} {type(exc).__name__}: {exc}")

    print("=" * 62)
    if failures:
        print(f"\n{len(failures)} of {len(REQUIRED)} imports FAILED.")
        print("The panels that need these will render empty with a clean")
        print("console. Fix with:  uv sync     (from ~/Developer/AstroPhysics)")
        print("If a package is missing from pyproject.toml, add it there --")
        print("installing it by hand makes this failure come back.")
        print()
        print(traceback.format_exc() if len(failures) == 1 else "")
        return 1

    print(f"\nall {len(REQUIRED)} imports resolve on "
          f"Python {sys.version.split()[0]}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())