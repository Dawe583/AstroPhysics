#!/usr/bin/env python3
"""Generate supabase/seed.sql from committed repo data (papers, GW, systems, learn, TESS).

Stdlib only. Reads JSON data files plus the TS learn sources (glossary /
timeline / quizbank seed arrays) via field extraction with loud asserts,
rebuilds the quiz deck mirroring quizbank.ts buildDeck(), and emits
idempotent INSERT ... ON CONFLICT statements. Repo -> DB is one-way:
never edit seed.sql by hand; regenerate it after any content change.

Run: nice -n19 <main-venv-python> scripts/seed_content.py
"""

import hashlib
import json
import os
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DATA = ROOT / "webapp/src/data"
LEARN = ROOT / "webapp/src/lib/learn"
OUT = ROOT / "supabase/seed.sql"


def sha256_hex(path: Path) -> str:
    h = hashlib.sha256()
    h.update(path.read_bytes())
    return h.hexdigest()


# ---------- TS source extraction (string-aware, fail-loud) ----------


def split_array_objects(text: str, marker: str) -> list[str]:
    start = text.index(marker)
    i = text.index("= [", start) + 3
    objects: list[str] = []
    depth = 0
    in_str = False
    esc = False
    obj_start: int | None = None
    while i < len(text):
        ch = text[i]
        if in_str:
            if esc:
                esc = False
            elif ch == "\\":
                esc = True
            elif ch == '"':
                in_str = False
            i += 1
            continue
        if ch == '"':
            in_str = True
        elif ch == "{":
            if depth == 0:
                obj_start = i
            depth += 1
        elif ch == "}":
            depth -= 1
            if depth == 0 and obj_start is not None:
                objects.append(text[obj_start : i + 1])
                obj_start = None
        elif ch == "]" and depth == 0:
            break
        i += 1
    return objects


FIELD_RE = re.compile(
    r'"?([A-Za-z_][A-Za-z0-9_]*)"?\s*:\s*'
    r'("(?:[^"\\]|\\.)*"|true|false|null|-?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?)'
)


def parse_fields(obj_text: str) -> dict:
    out = {}
    for m in FIELD_RE.finditer(obj_text):
        key, raw = m.group(1), m.group(2)
        if raw.startswith('"'):
            out[key] = json.loads(raw)
        elif raw == "true":
            out[key] = True
        elif raw == "false":
            out[key] = False
        elif raw == "null":
            out[key] = None
        else:
            out[key] = (
                float(raw) if ("." in raw or "e" in raw or "E" in raw) else int(raw)
            )
    return out


def extract_array(ts_text: str, marker: str) -> list[dict]:
    objs = split_array_objects(ts_text, marker)
    rows = [parse_fields(o) for o in objs]
    return rows


def topic_const(ts_text: str, name: str) -> str:
    m = re.search(rf'export const {name} = ("(?:[^"\\]|\\.)*")', ts_text)
    if not m:
        raise SystemExit(f"missing const {name}")
    return json.loads(m.group(1))


# ---------- SQL helpers ----------


def sql_str(v) -> str:
    if v is None:
        return "NULL"
    return "'" + str(v).replace("'", "''") + "'"


def sql_num(v) -> str:
    if v is None:
        return "NULL"
    if isinstance(v, bool):
        return "true" if v else "false"
    return repr(v)


def sql_text_arr(v) -> str:
    if not v:
        return "ARRAY[]::text[]"
    return "ARRAY[" + ",".join(sql_str(x) for x in v) + "]"


def sql_jsonb(v) -> str:
    return sql_str(json.dumps(v, ensure_ascii=False, separators=(",", ":"))) + "::jsonb"


def err_pair(v):
    """src [hi, lo] list or scalar float -> (lo, hi) signed offsets or (None, None)."""
    if v is None:
        return None, None
    if isinstance(v, list):
        hi, lo = v[0], v[1]
        return lo, hi
    return -v, v


def insert_sql(table: str, pk: str, columns: list[str], value_rows: list[str]) -> str:
    out = []
    cols = ", ".join(columns)
    updates = ", ".join(f"{c} = EXCLUDED.{c}" for c in columns if c != pk)
    for i in range(0, len(value_rows), 100):
        chunk = value_rows[i : i + 100]
        out.append(
            f"INSERT INTO public.{table} ({cols}) VALUES (\n"
            + ",\n".join(chunk)
            + f"\n) ON CONFLICT ({pk}) DO UPDATE SET {updates};"
        )
    return "\n".join(out)


# ---------- load sources ----------


def load_json(name: str):
    return json.loads((DATA / name).read_text())


def main() -> int:
    manifest: list[str] = []

    def note(name: str, count: int) -> None:
        p = DATA / name if (DATA / name).exists() else LEARN / name
        manifest.append(f"{name}: {count} rows sha256={sha256_hex(p)[:12]}")

    papers = load_json("paper-catalog.json")
    gw_events = load_json("gw-events.json")
    systems = load_json("target-systems.json")
    recent = load_json("recent-results.json")
    tess = load_json("l98-59-s2.json")

    glossary_ts = (LEARN / "glossary.ts").read_text()
    timeline_ts = (LEARN / "timeline.ts").read_text()
    quizbank_ts = (LEARN / "quizbank.ts").read_text()
    glossary = extract_array(glossary_ts, "export const GLOSSARY_TERMS")
    timeline = extract_array(timeline_ts, "export const TIMELINE")
    formula_seeds = extract_array(quizbank_ts, "const FORMULA_SEEDS")
    concept_seeds = extract_array(quizbank_ts, "const CONCEPT_SEEDS")
    glossary_topic = topic_const(quizbank_ts, "GLOSSARY_TOPIC")
    concept_topic = topic_const(quizbank_ts, "CONCEPT_TOPIC")

    # asserts (fail before any SQL is emitted)
    assert len({t["id"] for t in glossary}) == len(glossary), "duplicate glossary ids"
    for t in glossary:
        for f in ("termEN", "termCS", "definitionEN", "definitionCS"):
            assert str(t.get(f, "")).strip(), f"glossary {t.get('id')} empty {f}"
    assert len({e["id"] for e in timeline}) == len(timeline), "duplicate timeline ids"
    tracks = {
        "quantum",
        "relativity",
        "cosmology",
        "astro",
        "strings",
        "bh",
        "gw",
        "warp",
    }
    for e in timeline:
        assert e["track"] in tracks, f"timeline {e['id']} bad track {e['track']}"
        assert e["decade"] == (e["year"] // 10) * 10, (
            f"timeline {e['id']} decade mismatch"
        )
    both_null = [p for p in papers if not p.get("arxiv") and not p.get("doi")]
    print(f"papers with neither arxiv nor doi (fallback key): {len(both_null)}")
    assert len({p["arxiv"] for p in papers if p.get("arxiv")}) == sum(
        1 for p in papers if p.get("arxiv")
    )
    for field in ("doi", "title"):
        values = [p[field] for p in papers if p.get(field)]
        assert len(values) == len(set(values)), f"duplicate paper {field}"
    assert tess["series"]["n_bins"] == len(tess["series"]["points"]), (
        "tess n_bins mismatch"
    )

    # rebuild quiz deck mirroring quizbank.ts buildDeck()
    deck: dict[str, dict] = {}

    def push(card: dict) -> None:
        deck.setdefault(card["id"], card)

    for t in glossary:
        if not t["termEN"].strip() or not t["definitionEN"].strip():
            continue
        push(
            {
                "id": f"def.{t['id']}",
                "front": t["termEN"],
                "back": t["definitionEN"],
                "equation": None,
                "topic": glossary_topic,
                "kind": "definition",
                "lang": "en",
                "glossary_term_id": t["id"],
            }
        )
    for f in formula_seeds:
        push(
            {
                "id": f"eq.{f['id']}",
                "front": f"Uve\u010f vztah: {f['title']}.",
                "back": f["back"],
                "equation": f.get("equation"),
                "topic": f["group"],
                "kind": "number" if f.get("numeric") else "formula",
                "lang": None,
                "glossary_term_id": None,
            }
        )
    for c in concept_seeds:
        push(
            {
                "id": f"kb.{c['id']}",
                "front": c["title"],
                "back": c["summary"],
                "equation": c.get("equation"),
                "topic": concept_topic,
                "kind": "concept",
                "lang": None,
                "glossary_term_id": None,
            }
        )
    quiz_cards = list(deck.values())
    print(
        f"deck rebuilt: {len(quiz_cards)} cards (glossary {len(glossary)}, formulas {len(formula_seeds)}, concepts {len(concept_seeds)})"
    )

    note("paper-catalog.json", len(papers))
    note("gw-events.json", len(gw_events))
    note("target-systems.json", len(systems))
    note("recent-results.json", len(recent))
    for nm, cnt in [("glossary.ts", len(glossary)), ("timeline.ts", len(timeline))]:
        manifest.append(f"{nm}: {cnt} rows sha256={sha256_hex(LEARN / nm)[:12]}")
    manifest.append(
        f"l98-59-s2.json: 1 product sha256={sha256_hex(DATA / 'l98-59-s2.json')[:12]}"
    )

    # ---------- rows ----------
    paper_rows = []
    for p in papers:
        key = (
            p.get("arxiv")
            or p.get("doi")
            or "noarxiv:" + hashlib.md5(p["title"].encode()).hexdigest()[:12]
        )
        paper_rows.append(
            "("
            + ", ".join(
                [
                    sql_str(key),
                    sql_str(p.get("arxiv")),
                    sql_str(p.get("doi")),
                    sql_str(p["title"]),
                    sql_text_arr(p["authors"]),
                    sql_num(p["year"]),
                    sql_str(p.get("primaryCategory")),
                    sql_text_arr(p["topics"]),
                    sql_str(p.get("annotation")),
                    "true" if p.get("contested") else "false",
                    sql_str(p.get("url")),
                    sql_str("quoted"),
                    "NULL",
                    "now()",
                ]
            )
            + ")"
        )

    gw_rows = []
    for e in gw_events:
        gw_rows.append(
            "("
            + ", ".join(
                [
                    sql_str(e["id"]),
                    sql_str(e["date"]),
                    sql_str(e["cat"]),
                    sql_str(e.get("src_ref")),
                    sql_str(e.get("class_src")),
                    sql_str(e.get("mass_frame")),
                    sql_num(e.get("ci_level")),
                    sql_num(e["m1"]),
                    sql_num(e["m1lo"]),
                    sql_num(e["m1hi"]),
                    sql_num(e["m2"]),
                    sql_num(e["m2lo"]),
                    sql_num(e["m2hi"]),
                    sql_num(e["mc"]),
                    sql_num(e["mclo"]),
                    sql_num(e["mchi"]),
                    sql_num(e["dl"]),
                    sql_num(e["dllo"]),
                    sql_num(e["dlhi"]),
                    sql_num(e["z"]),
                    sql_num(e["snr"]),
                    sql_num(e.get("mf")),
                    sql_num(e.get("far")),
                    sql_num(e.get("pastro")),
                    sql_str(e.get("note")),
                    sql_str("quoted"),
                    sql_str(e.get("src_ref")),
                    "now()",
                ]
            )
            + ")"
        )

    system_rows = []
    for s in systems:
        t0_lo, t0_hi = err_pair(s.get("T0e"))
        pe_lo, pe_hi = err_pair(s.get("Pe"))
        system_rows.append(
            "("
            + ", ".join(
                [
                    sql_str(s["id"]),
                    sql_str(s["host"]),
                    sql_num(s.get("P")),
                    sql_num(pe_lo),
                    sql_num(pe_hi),
                    sql_num(s.get("T0")),
                    sql_num(t0_lo),
                    sql_num(t0_hi),
                    sql_num(s.get("Rp")),
                    sql_num(s.get("Mp")),
                    "true" if s.get("msini") else "false",
                    sql_num(s.get("dep")),
                    sql_num(s.get("dur")),
                    sql_num(s.get("d")),
                    sql_num(s.get("Teff")),
                    sql_str(s["radiusStatus"]),
                    sql_str(s["source"]),
                    sql_str("quoted"),
                    "now()",
                ]
            )
            + ")"
        )

    recent_rows = [
        "("
        + ", ".join(
            [
                sql_str(r["id"]),
                sql_str(r["title"]),
                sql_str(r["numbers"]),
                sql_str(r.get("uncertainty")),
                sql_str(r["status"]),
                sql_str(r.get("source")),
                sql_str(r.get("url")),
                sql_str("quoted"),
                "now()",
            ]
        )
        + ")"
        for r in recent
    ]

    glossary_rows = [
        "("
        + ", ".join(
            [
                sql_str(t["id"]),
                sql_str(t["termEN"]),
                sql_str(t["termCS"]),
                sql_str(t["definitionEN"]),
                sql_str(t["definitionCS"]),
                sql_str("derived"),
                sql_str("webapp/src/lib/learn/glossary.ts"),
                "now()",
            ]
        )
        + ")"
        for t in glossary
    ]

    timeline_rows = [
        "("
        + ", ".join(
            [
                sql_str(e["id"]),
                sql_num(e["year"]),
                sql_str(e["track"]),
                sql_str(e["title"]),
                sql_str(e["text"]),
                sql_str(e.get("equation")),
                sql_str(e.get("link")),
                sql_str("derived"),
                sql_str("webapp/src/lib/learn/timeline.ts"),
                "now()",
            ]
        )
        + ")"
        for e in timeline
    ]

    quiz_rows = [
        "("
        + ", ".join(
            [
                sql_str(c["id"]),
                sql_str(c["front"]),
                sql_str(c["back"]),
                sql_str(c.get("equation")),
                sql_str(c["topic"]),
                sql_str(c["kind"]),
                sql_str(c.get("lang")),
                sql_str(c.get("glossary_term_id")),
                sql_str("derived"),
                "NULL",
                "now()",
            ]
        )
        + ")"
        for c in quiz_cards
    ]

    prod = tess["product"]
    series_meta = {k: v for k, v in tess["series"].items() if k != "points"}
    tess_row = (
        "("
        + ", ".join(
            [
                sql_str(prod["mast_product"]),
                sql_str(prod["sha256"]),
                sql_str(tess["target"]),
                sql_str(prod.get("tic")),
                sql_num(prod.get("sector")),
                sql_str(prod.get("mission")),
                sql_str(prod.get("author")),
                sql_str(prod.get("flux_origin")),
                sql_num(prod.get("cadence_s")),
                sql_str(prod.get("time_format")),
                sql_str(prod.get("fits_file")),
                sql_num(prod.get("fits_bytes")),
                sql_jsonb(prod["header"]),
                sql_jsonb(tess["stats"]),
                sql_jsonb(series_meta),
                sql_jsonb(tess["series"]["points"]),
                sql_str("quoted"),
                sql_str("numeric"),
                sql_str("derived"),
                sql_str("webapp/scripts/export-tess-slice.py"),
                "now()",
            ]
        )
        + ")"
    )

    sql = "\n".join(
        [
            "-- GENERATED by scripts/seed_content.py — do not edit by hand.",
            "-- Source of truth: webapp/src/data/*.json + webapp/src/lib/learn/*.ts (repo).",
            "-- Manifest:",
            *[f"--   {m}" for m in manifest],
            "BEGIN;",
            insert_sql(
                "papers",
                "paper_key",
                [
                    "paper_key",
                    "arxiv",
                    "doi",
                    "title",
                    "authors",
                    "year",
                    "primary_category",
                    "topics",
                    "annotation",
                    "contested",
                    "url",
                    "prov",
                    "source_ref",
                    "retrieved_at",
                ],
                paper_rows,
            ),
            insert_sql(
                "gw_events",
                "event_id",
                [
                    "event_id",
                    "event_date",
                    "catalog",
                    "src_ref",
                    "class_src",
                    "mass_frame",
                    "ci_level",
                    "m1",
                    "m1_lo",
                    "m1_hi",
                    "m2",
                    "m2_lo",
                    "m2_hi",
                    "mc",
                    "mc_lo",
                    "mc_hi",
                    "dl_mpc",
                    "dl_lo",
                    "dl_hi",
                    "z",
                    "snr",
                    "mf_hz",
                    "far_per_year",
                    "p_astro",
                    "note",
                    "prov",
                    "source_ref",
                    "retrieved_at",
                ],
                gw_rows,
            ),
            insert_sql(
                "systems",
                "id",
                [
                    "id",
                    "host",
                    "period_d",
                    "period_err_lo",
                    "period_err_hi",
                    "t0_bjd",
                    "t0_err_lo",
                    "t0_err_hi",
                    "radius_re",
                    "mass_me",
                    "msini",
                    "depth_pct",
                    "duration_h",
                    "dist_pc",
                    "teff_k",
                    "radius_status",
                    "source_ref",
                    "prov",
                    "retrieved_at",
                ],
                system_rows,
            ),
            insert_sql(
                "recent_results",
                "id",
                [
                    "id",
                    "title",
                    "numbers",
                    "uncertainty",
                    "status_raw",
                    "source_ref",
                    "url",
                    "prov",
                    "retrieved_at",
                ],
                recent_rows,
            ),
            insert_sql(
                "glossary_terms",
                "id",
                [
                    "id",
                    "term_en",
                    "term_cs",
                    "definition_en",
                    "definition_cs",
                    "prov",
                    "source_ref",
                    "retrieved_at",
                ],
                glossary_rows,
            ),
            insert_sql(
                "timeline_events",
                "id",
                [
                    "id",
                    "year",
                    "track",
                    "title",
                    "body",
                    "equation",
                    "link",
                    "prov",
                    "source_ref",
                    "retrieved_at",
                ],
                timeline_rows,
            ),
            insert_sql(
                "quiz_cards",
                "id",
                [
                    "id",
                    "front",
                    "back",
                    "equation",
                    "topic",
                    "kind",
                    "lang",
                    "glossary_term_id",
                    "prov",
                    "source_ref",
                    "retrieved_at",
                ],
                quiz_rows,
            ),
            insert_sql(
                "tess_products",
                "mast_product",
                [
                    "mast_product",
                    "sha256",
                    "target",
                    "tic",
                    "sector",
                    "mission",
                    "author",
                    "flux_origin",
                    "cadence_s",
                    "time_format",
                    "fits_file",
                    "fits_bytes",
                    "header",
                    "stats",
                    "series_meta",
                    "points",
                    "product_prov",
                    "stats_prov",
                    "series_prov",
                    "source_ref",
                    "retrieved_at",
                ],
                [tess_row],
            ),
            "COMMIT;",
            "",
        ]
    )
    if "--check" in sys.argv[1:]:
        committed = OUT.read_bytes() if OUT.exists() else b""
        if committed != sql.encode():
            print(
                f"seed check FAIL: {OUT} differs from regenerated SQL "
                f"({len(committed)} vs {len(sql.encode())} B)",
                file=sys.stderr,
            )
            return 1
        print(f"seed check ok: {OUT} matches regenerated SQL ({OUT.stat().st_size} B)")
        return 0
    tmp = OUT.with_suffix(OUT.suffix + f".{os.getpid()}.part")
    tmp.write_text(sql)
    os.replace(tmp, OUT)
    print("\n".join(manifest))
    print(f"wrote {OUT} ({OUT.stat().st_size} B)")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
