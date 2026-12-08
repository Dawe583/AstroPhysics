#!/usr/bin/env python3
"""Offline exporter: TESS FITS light curve -> committed JSON artifact (science panel slice 1).

Reads a MAST TESS FITS product + its sidecar JSON, verifies sha256 and header
facts against the sidecar, computes full-resolution statistics, median-bins
the relative flux, and writes a compact deterministic JSON artifact.

The FITS file itself is never shipped; only this artifact is committed.
"""

import argparse
import hashlib
import json
import sys
from pathlib import Path

import numpy as np
from astropy.io import fits


def sha256_hex(path: Path) -> str:
    h = hashlib.sha256()
    with path.open("rb") as fh:
        for chunk in iter(lambda: fh.read(1024 * 1024), b""):
            h.update(chunk)
    return h.hexdigest()


def round6(x: float) -> float:
    return round(float(x), 6)


def build_artifact(fits_path: Path, sidecar_path: Path, bin_minutes: int) -> dict:
    sidecar = json.loads(sidecar_path.read_text())
    digest = sha256_hex(fits_path)
    if digest != sidecar["sha256"]:
        raise SystemExit(
            f"sha256 mismatch: computed {digest} != sidecar {sidecar['sha256']}"
        )

    with fits.open(fits_path) as hdul:
        primary = hdul[0].header
        lc = hdul[1].header
        data = hdul[1].data
        tic = str(primary.get("TICID", sidecar["fits_ticid"]))
        sector = int(primary.get("SECTOR", sidecar["fits_sector"]))
        origin = str(primary.get("ORIGIN", sidecar["fits_origin"]))
        timedel_d = float(lc.get("TIMEDEL", sidecar["timedel_d"]))
        if tic != str(sidecar["fits_ticid"]):
            raise SystemExit(f"TICID mismatch: {tic} != {sidecar['fits_ticid']}")
        if sector != int(sidecar["fits_sector"]):
            raise SystemExit(f"SECTOR mismatch: {sector} != {sidecar['fits_sector']}")
        if origin != sidecar["fits_origin"]:
            raise SystemExit(f"ORIGIN mismatch: {origin} != {sidecar['fits_origin']}")
        if abs(timedel_d - float(sidecar["timedel_d"])) > 1e-12:
            raise SystemExit(f"TIMEDEL mismatch: {timedel_d} != {sidecar['timedel_d']}")
        time_all = np.asarray(data["TIME"], dtype=float)
        flux_all = np.asarray(data["PDCSAP_FLUX"], dtype=float)
        quality_all = np.asarray(data["QUALITY"])
        header = {
            "ORIGIN": origin,
            "BJDREFI": int(lc.get("BJDREFI", primary.get("BJDREFI"))),
            "TIMESYS": str(lc.get("TIMESYS", primary.get("TIMESYS"))),
        }

    n_rows = int(time_all.size)
    n_flagged = int(np.count_nonzero(quality_all))
    finite = np.isfinite(time_all) & np.isfinite(flux_all)
    t = time_all[finite]
    flux = flux_all[finite]
    order = np.argsort(t)
    t = t[order]
    flux = flux[order]
    n_finite = int(t.size)

    median_flux = float(np.median(flux))
    mad = float(np.median(np.abs(flux - median_flux)))
    robust_ppm = 1.4826 * mad / median_flux * 1e6 if median_flux else float("nan")

    cadence_d = timedel_d
    diffs = np.diff(t) if n_finite > 1 else np.array([])
    gap_threshold = 10 * cadence_d
    n_gaps = int(np.count_nonzero(diffs > gap_threshold)) if diffs.size else 0
    max_gap = float(diffs.max()) if diffs.size else 0.0

    rel = flux / median_flux
    width_d = bin_minutes / 1440.0
    t_min = float(t.min())
    idx = np.floor((t - t_min) / width_d).astype(int)
    points = []
    for b in range(int(idx.max()) + 1 if n_finite else 0):
        mask = idx == b
        if not np.any(mask):
            continue
        center = t_min + (b + 0.5) * width_d
        points.append([round6(center), round6(float(np.median(rel[mask])))])

    y_values = [p[1] for p in points]
    artifact = {
        "schema": 1,
        "target": sidecar.get("target", "L 98-59"),
        "product": {
            "prov": "quoted",
            "mast_product": sidecar["mast_product"],
            "fits_file": sidecar["fits"],
            "fits_bytes": fits_path.stat().st_size,
            "sha256": digest,
            "tic": tic,
            "sector": sector,
            "mission": sidecar["mission"],
            "author": sidecar["author"],
            "flux_origin": sidecar["flux_origin"],
            "cadence_s": round(cadence_d * 86400.0, 6),
            "time_format": sidecar["time_format"],
            "header": header,
        },
        "stats": {
            "prov": "numeric",
            "n_rows_archive": n_rows,
            "n_quality_flagged": n_flagged,
            "n_points_finite": n_finite,
            "median_flux_e_s": round(median_flux, 4),
            "robust_scatter_ppm": round(robust_ppm, 1),
            "btjd_min": round6(t_min),
            "btjd_max": round6(float(t.max())),
            "span_days": round6(float(t.max() - t_min)),
            "usable_fraction": round(n_finite / n_rows, 4) if n_rows else 0.0,
            "segments": n_gaps + 1,
            "gap_threshold_cadences": 10,
            "max_gap_days": round(max_gap, 4),
        },
        "series": {
            "prov": "derived",
            "x": "BTJD [d]",
            "y": "PDCSAP flux / median",
            "bin_minutes": bin_minutes,
            "binning": "median",
            "n_bins": len(points),
            "y_min": min(y_values) if y_values else None,
            "y_max": max(y_values) if y_values else None,
            "points": points,
        },
    }
    return artifact


def dump_artifact(artifact: dict) -> str:
    return json.dumps(artifact, separators=(",", ":")) + "\n"


def diff_paths(a, b, prefix=""):
    paths = []
    if isinstance(a, dict) and isinstance(b, dict):
        for key in sorted(set(a) | set(b)):
            p = f"{prefix}.{key}" if prefix else key
            if key not in a or key not in b:
                paths.append(p)
            else:
                paths.extend(diff_paths(a[key], b[key], p))
    elif isinstance(a, list) and isinstance(b, list):
        if len(a) != len(b):
            paths.append(f"{prefix} (len {len(a)} != {len(b)})")
        else:
            for i, (x, y) in enumerate(zip(a, b)):
                paths.extend(diff_paths(x, y, f"{prefix}[{i}]"))
    elif a != b:
        paths.append(prefix)
    return paths


def main() -> int:
    repo_root = Path(__file__).resolve().parents[2]
    default_fits = repo_root / "exoplanets/data/photometry/tess/L-98-59.fits"
    default_sidecar = repo_root / "exoplanets/data/photometry/tess/L-98-59.json"
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--fits", type=Path, default=default_fits)
    parser.add_argument("--sidecar", type=Path, default=default_sidecar)
    parser.add_argument(
        "--out",
        type=Path,
        default=Path(__file__).resolve().parent.parent / "src/data/l98-59-s2.json",
    )
    parser.add_argument("--bin-minutes", type=int, default=10)
    parser.add_argument(
        "--check",
        action="store_true",
        help="regenerate in memory and compare with committed artifact; never writes",
    )
    args = parser.parse_args()

    artifact = build_artifact(args.fits, args.sidecar, args.bin_minutes)

    if args.check:
        if not args.out.exists():
            print(f"check failed: artifact missing: {args.out}", file=sys.stderr)
            return 1
        committed = json.loads(args.out.read_text())
        diffs = diff_paths(artifact, committed)
        if diffs:
            print("check failed, differing paths:", file=sys.stderr)
            for d in diffs[:50]:
                print(f"  {d}", file=sys.stderr)
            return 1
        print(
            f"check ok: {args.out} matches regenerated artifact ({artifact['series']['n_bins']} bins)"
        )
        return 0

    tmp = args.out.with_suffix(args.out.suffix + ".part")
    tmp.write_text(dump_artifact(artifact))
    tmp.replace(args.out)
    print(
        f"wrote {args.out} ({args.out.stat().st_size} B, {artifact['series']['n_bins']} bins)"
    )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
