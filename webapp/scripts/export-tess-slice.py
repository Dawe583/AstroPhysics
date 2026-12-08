#!/usr/bin/env python3
"""Offline exporter: TESS FITS light curve -> committed JSON artifact (science panel slices 1-2).

Reads a MAST TESS FITS product + its sidecar JSON, verifies sha256 and header
facts against the sidecar, computes full-resolution statistics, median-bins
the relative flux, and writes a compact deterministic JSON artifact.

Slice 2 adds repeatable --ephemeris/--pscomp ECSV inputs (space-separated,
\"\"\"quoted\"\"\" strings, \"\" = empty, header = first non-# line). For each
transiting planet the full-resolution finite+QUALITY==0 light curve is
folded on its ephemeris and a transit depth is measured against the
catalog PSComp depth. Planets without transit depth/duration are listed
under vylouceni instead of being folded.

The FITS file itself is never shipped; only this artifact is committed.
"""

import argparse
import hashlib
import json
import sys
from collections.abc import Sequence
from pathlib import Path

import numpy as np
from astropy.io import fits

EPHEMERIS_COLUMNS = [
    "pl_name",
    "hostname",
    "disc_pubdate",
    "pl_orbper",
    "pl_orbpererr1",
    "pl_orbpererr2",
    "pl_tranmid",
    "pl_tranmiderr1",
    "pl_tranmiderr2",
    "pl_orbeccen",
    "pl_imppar",
]
PSCOMP_COLUMNS = ["pl_name", "pl_trandep", "pl_trandur"]


def sha256_hex(path: Path) -> str:
    h = hashlib.sha256()
    with path.open("rb") as fh:
        for chunk in iter(lambda: fh.read(1024 * 1024), b""):
            h.update(chunk)
    return h.hexdigest()


def round6(x: float) -> float:
    return round(float(x), 6)


def _tokenize_ecsv_line(line: str, source: Path, lineno: int) -> list[str]:
    tokens: list[str] = []
    i = 0
    while i < len(line):
        while i < len(line) and line[i].isspace():
            i += 1
        if i >= len(line):
            break
        if line.startswith('"""', i):
            end = line.find('"""', i + 3)
            if end == -1:
                raise SystemExit(f"{source}:{lineno}: unterminated quoted string")
            tokens.append(line[i + 3 : end])
            i = end + 3
        elif line.startswith('""', i) and (i + 2 == len(line) or line[i + 2].isspace()):
            tokens.append("")
            i += 2
        else:
            end = i
            while end < len(line) and not line[end].isspace():
                end += 1
            tokens.append(line[i:end])
            i = end
    return tokens


def _parse_ecsv(path: Path, required: Sequence[str]) -> list[dict[str, str]]:
    header: list[str] | None = None
    rows: list[dict[str, str]] = []
    for lineno, raw in enumerate(path.read_text(encoding="utf-8").splitlines(), 1):
        stripped = raw.strip()
        if header is None:
            if not stripped or stripped.startswith("#"):
                continue
            header = stripped.split()
            missing = [c for c in required if c not in header]
            if missing:
                raise SystemExit(f"{path}:{lineno}: missing required columns {missing}")
            continue
        if not stripped or stripped.startswith("#"):
            continue
        tokens = _tokenize_ecsv_line(raw, path, lineno)
        if len(tokens) != len(header):
            raise SystemExit(
                f"{path}:{lineno}: expected {len(header)} fields, "
                f"got {len(tokens)}: {raw!r}"
            )
        rows.append(dict(zip(header, tokens)))
    if header is None:
        raise SystemExit(f"{path}: no header line found")
    return rows


def _text_or_none(token: str | None) -> str | None:
    return token if token else None


def _float_or_none(token: str | None) -> float | None:
    if token is None or token == "":
        return None
    value = float(token)
    return value if np.isfinite(value) else None


def _robust_sigma(values: np.ndarray, median: float | None = None) -> float:
    if values.size == 0:
        return 0.0
    med = float(np.median(values)) if median is None else median
    return float(1.4826 * np.median(np.abs(values - med)))


def _phase_days(t_btjd: np.ndarray, period_d: float, t0_jd: float) -> np.ndarray:
    return ((t_btjd - (t0_jd - 2457000.0) + period_d / 2.0) % period_d) - period_d / 2.0


def _planet_letter(pl_name: str) -> str:
    return pl_name.rsplit(maxsplit=1)[-1] if pl_name else pl_name


def _load_planets(
    ephemeris_paths: Sequence[Path],
    pscomp_paths: Sequence[Path],
    hostname: str | None,
) -> tuple[list[dict], list[dict]]:
    if pscomp_paths and not ephemeris_paths:
        raise SystemExit("--pscomp requires at least one --ephemeris")
    zdroje = [
        {"soubor": p.name, "sha256": sha256_hex(p)}
        for p in (*ephemeris_paths, *pscomp_paths)
    ]
    eph_rows: list[dict[str, str]] = []
    for p in ephemeris_paths:
        eph_rows.extend(_parse_ecsv(p, EPHEMERIS_COLUMNS))
    hosts = sorted(
        {h for r in eph_rows if (h := _text_or_none(r.get("hostname"))) is not None}
    )
    if hostname is None:
        if len(hosts) != 1:
            raise SystemExit(
                f"pass --hostname: ephemeris rows contain hostnames {hosts}"
            )
        hostname = hosts[0]
    ps_by_name: dict[str, dict[str, str]] = {}
    for p in pscomp_paths:
        for r in _parse_ecsv(p, PSCOMP_COLUMNS):
            if _text_or_none(r.get("hostname")) not in (None, hostname):
                continue
            name = _text_or_none(r.get("pl_name"))
            if name is None:
                continue
            if name in ps_by_name:
                raise SystemExit(f"duplicate pscomp row for pl_name={name!r}")
            ps_by_name[name] = r
    planets: list[dict] = []
    seen: set[str] = set()
    for r in eph_rows:
        if _text_or_none(r.get("hostname")) != hostname:
            continue
        name = _text_or_none(r.get("pl_name"))
        if name is None:
            raise SystemExit("ephemeris row without pl_name")
        if name in seen:
            raise SystemExit(f"duplicate ephemeris row for pl_name={name!r}")
        seen.add(name)
        ps = ps_by_name.get(name, {})
        planets.append(
            {
                "pl_name": name,
                "pismeno": _planet_letter(name),
                "hostname": hostname,
                "disc_pubdate": _text_or_none(r.get("disc_pubdate")),
                "pl_orbper": _float_or_none(r.get("pl_orbper")),
                "pl_orbpererr1": _float_or_none(r.get("pl_orbpererr1")),
                "pl_orbpererr2": _float_or_none(r.get("pl_orbpererr2")),
                "pl_tranmid": _float_or_none(r.get("pl_tranmid")),
                "pl_tranmiderr1": _float_or_none(r.get("pl_tranmiderr1")),
                "pl_tranmiderr2": _float_or_none(r.get("pl_tranmiderr2")),
                "pl_orbeccen": _float_or_none(r.get("pl_orbeccen")),
                "pl_imppar": _float_or_none(r.get("pl_imppar")),
                "pl_trandep": _float_or_none(ps.get("pl_trandep")),
                "pl_trandur": _float_or_none(ps.get("pl_trandur")),
            }
        )
    return planets, zdroje


def _exclusion_reason(planet: dict) -> tuple[str, list[str]] | None:
    missing = [c for c in ("pl_trandep", "pl_trandur") if planet[c] is None]
    if missing:
        return ("no_transit_rv", missing)
    missing_eph = [c for c in ("pl_orbper", "pl_tranmid") if planet[c] is None]
    if missing_eph:
        return ("missing_ephemeris", missing_eph)
    invalid = [c for c in ("pl_orbper", "pl_trandur") if float(planet[c]) <= 0]
    if invalid:
        return ("invalid_ephemeris", invalid)
    return None


def _build_folds(
    planets: list[dict], t_q0: np.ndarray, rel_q0: np.ndarray
) -> tuple[list[dict], list[dict]]:
    foldable: list[dict] = []
    vylouceni: list[dict] = []
    for p in planets:
        exclusion = _exclusion_reason(p)
        if exclusion is None:
            foldable.append(p)
        else:
            reason, missing = exclusion
            vylouceni.append(
                {
                    "pl_name": p["pl_name"],
                    "pismeno": p["pismeno"],
                    "duvod": reason,
                    "chybejici": missing,
                }
            )
    phases = {
        p["pl_name"]: _phase_days(t_q0, float(p["pl_orbper"]), float(p["pl_tranmid"]))
        for p in foldable
    }
    global_sigma = _robust_sigma(rel_q0) if rel_q0.size else 0.0
    folds: list[dict] = []
    for p in foldable:
        period_d = float(p["pl_orbper"])
        dur_h = float(p["pl_trandur"])
        dur_d = dur_h / 24.0
        width_d = dur_d / 8.0
        half_window_d = 2.0 * dur_d
        phase = phases[p["pl_name"]]
        body = []
        for b in range(32):
            lo = -half_window_d + b * width_d
            hi = lo + width_d
            mask = (
                (phase >= lo) & (phase < hi)
                if b < 31
                else (phase >= lo) & (phase <= hi)
            )
            n = int(np.count_nonzero(mask))
            if n == 0:
                continue
            rel_bin = rel_q0[mask]
            median_rel = float(np.median(rel_bin))
            sigma_bin = _robust_sigma(rel_bin, median_rel)
            if n < 2 or sigma_bin == 0.0:
                sigma_bin = global_sigma
            err_ppm = 1.253 * sigma_bin / float(np.sqrt(n)) * 1e6
            body.append(
                [
                    round6(lo + width_d / 2.0),
                    round6(median_rel),
                    n,
                    round(float(err_ppm), 1),
                ]
            )
        in_mask = np.abs(phase) < dur_d / 2.0
        out_mask = (np.abs(phase) > dur_d / 2.0) & (np.abs(phase) <= half_window_d)
        for other in foldable:
            if other["pl_name"] == p["pl_name"]:
                continue
            other_dur_d = float(other["pl_trandur"]) / 24.0
            other_in = np.abs(phases[other["pl_name"]]) < other_dur_d / 2.0
            in_mask &= ~other_in
            out_mask &= ~other_in
        rel_in = rel_q0[in_mask]
        rel_out = rel_q0[out_mask]
        catalog_ppm_raw = float(p["pl_trandep"]) * 10000.0
        depth_ppm: float | None
        depth_err_ppm: float | None
        delta_ppm: float | None
        if rel_in.size and rel_out.size:
            median_in = float(np.median(rel_in))
            median_out = float(np.median(rel_out))
            depth_raw = (median_out - median_in) * 1e6
            err_raw = (
                _robust_sigma(rel_out, median_out)
                * float(np.sqrt(1.0 / rel_in.size + 1.0 / rel_out.size))
                * 1e6
            )
            depth_ppm = round(depth_raw, 1)
            depth_err_ppm = round(float(err_raw), 1)
            delta_ppm = round(depth_raw - catalog_ppm_raw, 1)
        else:
            depth_ppm = None
            depth_err_ppm = None
            delta_ppm = None
        folds.append(
            {
                "pl_name": p["pl_name"],
                "pismeno": p["pismeno"],
                "period_d": period_d,
                "t0_btjd": round6(float(p["pl_tranmid"]) - 2457000.0),
                "dur_h": dur_h,
                "dur_d": round6(dur_d),
                "biny": {
                    "prov": "derived",
                    "x": "phase [d]",
                    "y": "PDCSAP flux / median (finite+QUALITY==0)",
                    "bin_width_d": round6(width_d),
                    "okno_d": round6(half_window_d),
                    "n_bins": len(body),
                    "body": body,
                },
                "hloubka": {
                    "prov": "numeric",
                    "metoda": "median in/out; other planets masked",
                    "depth_ppm": depth_ppm,
                    "err_ppm": depth_err_ppm,
                    "n_in": int(rel_in.size),
                    "n_out": int(rel_out.size),
                    "catalog_ppm": round(catalog_ppm_raw, 1),
                    "delta_ppm": delta_ppm,
                },
            }
        )
    return folds, vylouceni


def build_artifact(
    fits_path: Path,
    sidecar_path: Path,
    bin_minutes: int,
    ephemeris_paths: Sequence[Path] = (),
    pscomp_paths: Sequence[Path] = (),
    hostname: str | None = None,
) -> dict:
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
        bjdrefi_raw = lc.get("BJDREFI", primary.get("BJDREFI"))
        timesys_raw = lc.get("TIMESYS", primary.get("TIMESYS"))
        if ephemeris_paths or pscomp_paths:
            if (
                bjdrefi_raw is None
                or str(timesys_raw) != "TDB"
                or int(bjdrefi_raw) != 2457000
            ):
                raise SystemExit(
                    "folding requires BJDREFI=2457000 and TIMESYS=TDB, got "
                    f"BJDREFI={bjdrefi_raw!r} TIMESYS={timesys_raw!r}"
                )
        time_all = np.asarray(data["TIME"], dtype=float)
        flux_all = np.asarray(data["PDCSAP_FLUX"], dtype=float)
        quality_all = np.asarray(data["QUALITY"])
        header = {
            "ORIGIN": origin,
            "BJDREFI": int(bjdrefi_raw),
            "TIMESYS": str(timesys_raw),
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

    finite_q0 = finite & (quality_all == 0)
    t_q0 = time_all[finite_q0]
    flux_q0 = flux_all[finite_q0]
    order_q0 = np.argsort(t_q0)
    t_q0 = t_q0[order_q0]
    flux_q0 = flux_q0[order_q0]
    n_finite_q0 = int(t_q0.size)
    fold_median_flux = float(np.median(flux_q0)) if n_finite_q0 else float("nan")
    rel_q0 = flux_q0 / fold_median_flux if n_finite_q0 else flux_q0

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

    if ephemeris_paths or pscomp_paths:
        planets, zdroje = _load_planets(ephemeris_paths, pscomp_paths, hostname)
    else:
        planets, zdroje = [], []
    folds, vylouceni = _build_folds(planets, t_q0, rel_q0)

    stats = {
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
    }
    if n_finite_q0 != n_finite:
        stats["n_finite_q0"] = n_finite_q0

    artifact = {
        "schema": 2,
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
        "stats": stats,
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
        "ephemeris": {
            "prov": "quoted",
            "zdroje": zdroje,
            "planety": planets,
        },
        "folds": folds,
        "vylouceni": vylouceni,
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
        "--ephemeris",
        type=Path,
        action="append",
        default=[],
        help="repeatable: NASA Exoplanet Archive ephemeris ECSV",
    )
    parser.add_argument(
        "--pscomp",
        type=Path,
        action="append",
        default=[],
        help="repeatable: NASA Exoplanet Archive PSComp ECSV",
    )
    parser.add_argument(
        "--hostname",
        type=str,
        default=None,
        help="host to fold for; default: the single hostname in --ephemeris rows",
    )
    parser.add_argument(
        "--check",
        action="store_true",
        help="regenerate in memory and compare with committed artifact; never writes",
    )
    args = parser.parse_args()

    artifact = build_artifact(
        args.fits,
        args.sidecar,
        args.bin_minutes,
        args.ephemeris,
        args.pscomp,
        args.hostname,
    )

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
            f"check ok: {args.out} matches regenerated artifact "
            f"({artifact['series']['n_bins']} bins, {len(artifact['folds'])} folds)"
        )
        return 0

    tmp = args.out.with_suffix(args.out.suffix + ".part")
    tmp.write_text(dump_artifact(artifact))
    tmp.replace(args.out)
    print(
        f"wrote {args.out} ({args.out.stat().st_size} B, "
        f"{artifact['series']['n_bins']} bins, {len(artifact['folds'])} folds)"
    )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
