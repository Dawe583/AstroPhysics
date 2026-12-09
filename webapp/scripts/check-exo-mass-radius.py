#!/usr/bin/env python3
"""Offline internal-consistency guard for exo-mass-radius.json (N12 sketch).

Read-only. Default mode checks only the committed artifact: exact top-level
keys (BU5-A shape guard, no shape change), n_plotted == len(planets), row
shape/types, finite positive mass/radius, unique names, mass ordering, and
canonical compact bytes with no trailing newline. It does NOT verify the
upstream TAP snapshot (no query/raw response is committed) and does NOT
define what the sha256 field hashes.

Optional --ecsv mode rebuilds rows from a local pscomppars ECSV snapshot and
reports drift counts; it exits 1 on any mismatch and never writes. Rounding
in rebuild mode must be chosen explicitly (--round-digits none|3) until
Q-N12-ROUND is decided.
"""

import argparse
import hashlib
import json
import math
import sys
from pathlib import Path

KEYS = {"source", "sha256", "n_total", "n_plotted", "planets"}


def fail(msg: str) -> int:
    print(f"check-exo-mass-radius: FAIL {msg}", file=sys.stderr)
    return 1


def tokenize(line: str) -> list[str]:
    out: list[str] = []
    i = 0
    while i < len(line):
        while i < len(line) and line[i].isspace():
            i += 1
        if i >= len(line):
            break
        if line.startswith('"""', i):
            end = line.find('"""', i + 3)
            if end == -1:
                raise SystemExit("unterminated quoted string")
            out.append(line[i + 3 : end])
            i = end + 3
        elif line.startswith('""', i) and (i + 2 == len(line) or line[i + 2].isspace()):
            out.append("")
            i += 2
        else:
            end = i
            while end < len(line) and not line[end].isspace():
                end += 1
            out.append(line[i:end])
            i = end
    return out


def rebuild(ecsv: Path, round_digits: int | None) -> tuple[list, str]:
    digest = hashlib.sha256(ecsv.read_bytes()).hexdigest()
    lines = ecsv.read_text(encoding="utf-8").splitlines()
    header_at = next(
        (i for i, l in enumerate(lines) if l.strip() and not l.strip().startswith("#")),
        None,
    )
    if header_at is None:
        raise SystemExit(f"{ecsv}: no header line")
    header = lines[header_at].split()
    for col in ("pl_name", "pl_bmasse", "pl_rade", "discoverymethod"):
        if col not in header:
            raise SystemExit(f"{ecsv}: missing column {col}")
    rows = []
    for line in lines[header_at + 1 :]:
        if not line.strip() or line.strip().startswith("#"):
            continue
        toks = tokenize(line)
        if len(toks) != len(header):
            raise SystemExit(f"{ecsv}: field-count mismatch: {line[:120]!r}")
        rows.append(dict(zip(header, toks)))
    def val(token: str) -> float:
        x = float(token)
        return round(x, round_digits) if round_digits is not None else x
    # Stable sort by mass only: ties keep input order (no invented tie-break).
    planets = sorted(
        (
            [r["pl_name"], val(r["pl_bmasse"]), val(r["pl_rade"]), r["discoverymethod"]]
            for r in rows
            if r["pl_bmasse"] != "" and r["pl_rade"] != ""
        ),
        key=lambda row: row[1],
    )
    return planets, digest


def main() -> int:
    root = Path(__file__).resolve().parents[2]
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--artifact", type=Path, default=root / "webapp/src/data/exo-mass-radius.json")
    parser.add_argument("--ecsv", type=Path, default=None, help="optional pscomppars ECSV snapshot")
    parser.add_argument("--round-digits", type=int, default=None, choices=[0, 1, 2, 3, 4, 5, 6],
                        help="required with --ecsv unless --no-rounding is given")
    parser.add_argument("--no-rounding", action="store_true", help="rebuild without rounding")
    args = parser.parse_args()

    raw = args.artifact.read_bytes()
    data = json.loads(raw)
    if set(data) != KEYS:
        return fail(f"top-level keys {sorted(data)} != {sorted(KEYS)}")
    if not isinstance(data["source"], str) or not data["source"]:
        return fail("source must be a non-empty string")
    sha = data["sha256"]
    if not (isinstance(sha, str) and len(sha) == 64 and all(c in "0123456789abcdef" for c in sha)):
        return fail("sha256 field is not 64 lowercase hex chars (format only; definition is Q-SHA)")
    planets = data["planets"]
    if data["n_plotted"] != len(planets):
        return fail(f"n_plotted={data['n_plotted']} != len(planets)={len(planets)}")
    if not isinstance(data["n_total"], int) or data["n_total"] < len(planets):
        return fail(f"n_total={data['n_total']!r} inconsistent with len(planets)")
    names = [r[0] for r in planets]
    if len(set(names)) != len(names):
        return fail("duplicate planet names")
    for r in planets:
        if len(r) != 4 or not isinstance(r[0], str) or not r[0] or not isinstance(r[3], str) or not r[3]:
            return fail(f"bad row shape: {r!r}")
        for x in (r[1], r[2]):
            if not isinstance(x, (int, float)) or not math.isfinite(x) or x <= 0:
                return fail(f"non-finite/non-positive value in row {r[0]!r}")
    if any(planets[i][1] > planets[i + 1][1] for i in range(len(planets) - 1)):
        return fail("masses are not non-decreasing (caption ordering assumption)")
    if json.dumps(data, separators=(",", ":")).encode() != raw:
        return fail("artifact bytes != canonical compact dump (no trailing newline)")

    if args.ecsv is not None:
        if args.round_digits is None and not args.no_rounding:
            return fail("choose --round-digits N or --no-rounding explicitly (Q-N12-ROUND)")
        expected, digest = rebuild(args.ecsv, args.round_digits)
        same_sha = digest == sha
        by_name_exp = {r[0]: r for r in expected}
        by_name_act = {r[0]: r for r in planets}
        common = set(by_name_exp) & set(by_name_act)
        diff = sum(1 for n in common if by_name_exp[n] != by_name_act[n])
        print(f"ecsv sha256={digest} field_sha_match={same_sha}")
        print(f"counts: artifact={len(planets)} ecsv_both_present={len(expected)} "
              f"only_artifact={len(by_name_act) - len(common)} "
              f"only_ecsv={len(by_name_exp) - len(common)} differing_common={diff}")
        if planets != expected:
            return fail("artifact != ECSV rebuild (drift or stale input; see counts above)")
    print(f"check ok: {args.artifact} ({len(planets)} planets, canonical bytes, ordering ok)")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
