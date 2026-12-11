# Q-SUPABASE-PROJECT / step 1 — local scratch-Postgres apply of `supabase/`

- Date: 2026-12-11 (run 2026-12-11 23:5x – 2026-12-12 00:0x local)
- Context: `supabase/` verified at worktree `/Users/dawe/Developer/AstroPhysics/.worktrees/pwa-ipad`, branch `pwa-ipad`, HEAD **fdc490c** (read-only; no tracked file touched).
- Server: Homebrew PostgreSQL **17.11**, aarch64-apple-darwin27.0, scratch cluster on `127.0.0.1:55432`, unix socket in the scratch dir, superuser `postgres`, database `postgres`.
- All commands run under `nice -n19`. Scratch dir: `/private/var/folders/7x/j48g50ds3qb8vwhsfcbccl5c0000gn/T/opencode/pg-scratch` (removed at the end).

## Verdict per step

| # | Step | Result |
|---|------|--------|
| 1 | initdb + start + Supabase-like roles | **PASS** |
| 2a | Apply migration in order | **PASS** (rc 0, 4 s) |
| 2b | Apply `seed.sql` **as shipped** | **FAIL** (rc 3, `INSERT has more expressions than target columns`) |
| 2c | Apply seed after a local-only 2-char repair (not a repo change) | **PASS** (rc 0, 720 rows) |
| 3 | RLS enabled 8/8, policies as documented, 720-row count | **PASS** (after 2c) |
| 4 | Re-run seed for idempotency | **PASS for repaired seed** (3 runs, identical content checksums except `retrieved_at`); shipped seed fails identically every run |
| 5 | Stop cluster, delete scratch dir | **PASS** |

**Overall: FAIL as shipped.** The generated `seed.sql` at HEAD fdc490c cannot be applied to the schema it ships with. Root cause is in the generator, not the migration: `scripts/seed_content.py:146-157` wraps each `VALUES` tuple list in an extra `( … )`, producing `VALUES ((row1), (row2), …)` instead of `VALUES (row1), (row2), …`. After removing exactly that extra pair (13 statements × 2 chars, local experiment only), the seed applies cleanly, produces the documented 720 rows, and is idempotent.

---

## 1. Scratch cluster and roles

```
initdb -D $SCRATCH/data -U postgres --auth=trust -E UTF8 --locale=C
  running bootstrap script ... ok
  performing post-bootstrap initialization ... ok
  syncing data to disk ... ok
pg_ctl -D $SCRATCH/data -l $SCRATCH/server.log -o "-p 55432 -k $SCRATCH/socket -h 127.0.0.1" -w start
  waiting for server to start.... done
  server started
select version();  -> PostgreSQL 17.11 (Homebrew) on aarch64-apple-darwin27.0, compiled by Apple clang 21.0.0, 64-bit
```

Supabase-like roles (they are a platform prerequisite of the migration: it does `create policy … to anon, authenticated` and `grant select … to anon, authenticated`; roles are cluster-wide, so they must exist before the migration):

```sql
create role anon nologin;
create role authenticated nologin;
create role service_role nologin bypassrls;
```

```
    rolname    | rolcanlogin | rolbypassrls
---------------+-------------+--------------
 anon          | f           | f
 authenticated | f           | f
 service_role  | f           | t
```

No Supabase extensions are needed: the migration uses only core DDL (`text`, `text[]`, `jsonb`, a domain, generated column, GIN index).

## 2a. Migration apply

```
$ psql -h 127.0.0.1 -p 55432 -U postgres -d postgres -v ON_ERROR_STOP=1 \
    -f supabase/migrations/20261209000000_content_schema.sql
CREATE DOMAIN
CREATE TABLE / CREATE INDEX ×3 (papers)
CREATE TABLE / CREATE INDEX ×2 (gw_events)
CREATE TABLE / CREATE INDEX (systems)
CREATE TABLE (recent_results)
CREATE TABLE (glossary_terms)
CREATE TABLE / CREATE INDEX ×2 (timeline_events)
CREATE TABLE / CREATE INDEX (quiz_cards)
CREATE TABLE / CREATE INDEX (tess_products)
ALTER TABLE ×8          (enable row level security)
CREATE POLICY ×8        (public_read, SELECT to anon, authenticated, using true)
GRANT ×8                (select to anon, authenticated)
migration rc=0 elapsed_s=4
```

No errors, no warnings.

## 2b. Seed apply **as shipped — FAIL**

```
$ psql -h 127.0.0.1 -p 55432 -U postgres -d postgres -v ON_ERROR_STOP=1 -f supabase/seed.sql
BEGIN
psql:supabase/seed.sql:113: ERROR:  INSERT has more expressions than target columns
LINE 16: ('astro-ph/0501171', 'astro-ph/0501171', '10.1086/466512', '...
         ^
seed rc=3 elapsed_s=1
```

Second run, same command → identical error, `rc=3`. The seed is a single `BEGIN; … COMMIT;` transaction; after the failure every table is empty (measured):

```
papers|0 gw_events|0 systems|0 recent_results|0 glossary_terms|0 timeline_events|0 quiz_cards|0 tess_products|0
```

The README-style command **without** `ON_ERROR_STOP` hides this: `psql … -f supabase/seed.sql` exits **0** while printing 13 errors and ending in `ROLLBACK`:

```
psql rc=0
error lines: 13
   1 psql:supabase/seed.sql:113: ERROR:  INSERT has more expressions than target columns
  12 psql:supabase/seed.sql:<line>: ERROR:  current transaction is aborted, commands ignored until end of transaction block
last lines: … ROLLBACK
```

### Root cause

`scripts/seed_content.py:146-157`:

```python
def insert_sql(table: str, pk: str, columns: list[str], value_rows: list[str]) -> str:
    ...
    out.append(
        f"INSERT INTO public.{table} ({cols}) VALUES (\n"
        + ",\n".join(chunk)
        + f"\n) ON CONFLICT ({pk}) DO UPDATE SET {updates};"
    )
```

`value_rows` entries already carry their own parentheses (`('10.1086/148307', …)`), so each emitted statement is one outer row of up to 100 record expressions: `VALUES ((r1), (r2), …)`. Postgres accepts this for a single tuple (`VALUES ((r))` flattens to 14 columns — a one-row smoke test would pass) but rejects it at the 15th expression for the 14-column `papers` target: `LINE 16` of the statement = `seed.sql:27` = tuple 15. There are 13 such statements (one per INSERT chunk).

This is invisible to a static column audit: a field-count parser over all 720 tuple lines finds 720/720 tuples matching their target column counts (14/28/19/9/8/10/11/21). N49's DML-shape audit was correct about the tuples and still missed the row-constructor wrapper.

## 2c. Local repair experiment (no repo change)

Applied only to a copy in the scratch dir, equivalent to deleting the extra paren pair in `insert_sql`:

```
sed -e 's/ VALUES ($/ VALUES/' -e 's/^) ON CONFLICT/ON CONFLICT/' supabase/seed.sql > $SCRATCH/seed-repaired.sql
```

- shipped: `431010 B`, sha256 `8d9c112e5e655712b806883a05b6d8f757cf09a5568296e88d07aa5ce0ee8794`
- repaired: `430958 B` (13 × 4 bytes), sha256 `fe55d0dc7bc2b055b7d39bb3297f696c170f04cfa256a87dd451d29a8ca8d2a1`

```
$ psql … -v ON_ERROR_STOP=1 -f $SCRATCH/seed-repaired.sql
BEGIN
INSERT 0 100 / 100 / 81        (papers)
INSERT 0 17                   (gw_events)
INSERT 0 6                    (systems)
INSERT 0 12                   (recent_results)
INSERT 0 100 / 17             (glossary_terms)
INSERT 0 78                   (timeline_events)
INSERT 0 100 / 100 / 8         (quiz_cards)
INSERT 0 1                    (tess_products)
COMMIT
repaired-seed rc=0 elapsed_s=0
```

## 3. Verification after the repaired apply

Row counts (README §Tables and the seed manifest agree):

```
        t        |  n
-----------------+-----
 papers          | 281
 gw_events       |  17
 systems         |   6
 recent_results  |  12
 glossary_terms  | 117
 timeline_events |  78
 quiz_cards      | 208
 tess_products   |   1
 TOTAL           | 720
```

RLS enabled, 8/8:

```
    tablename     | rowsecurity
------------------+-------------
 glossary_terms   | t
 gw_events        | t
 papers           | t
 quiz_cards       | t
 recent_results   | t
 systems          | t
 tess_products    | t
 timeline_events  | t
```

Policies (exactly one per table, as documented, no write policies):

```
    tablename     | policyname  |        roles         |  cmd   | qual
------------------+-------------+----------------------+--------+------
 glossary_terms   | public_read | {anon,authenticated} | SELECT | true
 gw_events        | public_read | {anon,authenticated} | SELECT | true
 papers           | public_read | {anon,authenticated} | SELECT | true
 quiz_cards       | public_read | {anon,authenticated} | SELECT | true
 recent_results   | public_read | {anon,authenticated} | SELECT | true
 systems          | public_read | {anon,authenticated} | SELECT | true
 tess_products    | public_read | {anon,authenticated} | SELECT | true
 timeline_events  | public_read | {anon,authenticated} | SELECT | true
```

Grants: `SELECT` only, for `anon` and `authenticated` (16 rows = 8 tables × 2 roles). **`service_role` has no grants at all** in the migration.

Role behaviour (measured):

```
anon          SELECT papers -> 281 rows (RLS public-read works)
anon          INSERT/UPDATE/DELETE -> ERROR: permission denied for table papers
authenticated SELECT papers -> 281
authenticated INSERT -> ERROR: permission denied for table papers
service_role  SELECT -> ERROR: permission denied for table papers
service_role  INSERT -> ERROR: permission denied for table papers   (BYPASSRLS does not help without a grant)
```

Data integrity checks (all pass):

```
prov domain values: papers/gw_events/systems/recent_results quoted; glossary_terms/timeline_events/quiz_cards derived;
                    tess product_prov quoted (stats numeric, series derived per migration defaults)
papers contested: 14 true / 267 false
quiz_cards FK orphans (glossary_term_id -> glossary_terms): 0   (91 rows have NULL glossary_term_id)
timeline_events generated decade mismatch: 0
tess_products: n_bins 3579 = jsonb_array_length(points) 3579 (table CHECK holds)
retrieved_at: 0 NULLs in all 8 tables; one single timestamp per run (transaction now())
quiz_cards kinds: definition 117, formula 21, number 26, concept 44   (= 208)
timeline tracks: 8 distinct values allowed by the CHECK; systems radius_status 3 measured / 3 inferred
```

## 4. Idempotency / determinism

The shipped seed cannot be re-run (fails identically, see 2b). The repaired seed was applied 3× total; after each run a content fingerprint `md5(string_agg((to_jsonb(row) - 'retrieved_at')::text … order by pk))` was computed:

```
        t        |  n  | fingerprint (identical after runs 1, 2, 3)
-----------------+-----+------------------------------------------
 glossary_terms  | 117 | 672c699188c4fa4bf503514a54423533
 gw_events       |  17 | c9901ba527c5f10d97d62173eac341d7
 papers          | 281 | 44a95129216eb853d390fb8f4493f4d7
 quiz_cards      | 208 | 47de10f05ac4e0273a0f7fe92a58c14a
 recent_results  |  12 | 2824a8b9820cd1f44fd19767875088be
 systems         |   6 | f589184816362b3a5bd501f58fbb1594
 tess_products   |   1 | 5f98a6fe2e1cff1ce94f8b2ac79f7290
 timeline_events |  78 | f1778d98b5b21f68add93cab9f6ce2e3
```

Row identity and all column content are stable (upsert `ON CONFLICT … DO UPDATE`). The only changing column is `retrieved_at`, which is `now()` and is **rewritten on every run**:

```
run 1: 2026-12-12 00:03:29.679861+01
run 2: 2026-12-12 00:04:26.580119+01
run 3: 2026-12-12 00:04:27.004256+01
```

That matches README "Honest limits" (stamped at seed-apply time), but means a re-seed is not byte-deterministic in the DB and every row's timestamp moves to the last apply.

## 5. Deviations between repo claims and actual apply

| # | Claim (source) | Measured |
|---|----------------|----------|
| D1 | Seed is go-live-ready modulo project/credentials; column-level DML shape verified (N49 verdict + B2). | **Seed does not apply at all**: extra row-constructor parentheses around every `VALUES` chunk (`scripts/seed_content.py:153-155`). Critical. |
| D2 | `quiz_cards (208 = 117 def + 47 formula + 44 concept)` (README:23-24). | 208 = 117 definition + **21 formula + 26 number** + 44 concept. README split is stale. |
| D3 | "writes only via migrations or the `service_role` key" (migration:125). | Locally `service_role` has no table grants: SELECT and INSERT both denied. On Supabase, platform default privileges may grant it; unverified here. |
| D4 | N49 evidence: seed `429538 B`, sha256 `c039cc8a…` (N49:6, terminal state). | HEAD fdc490c seed is `431010 B`, sha256 `8d9c112e…`. N49's byte-level evidence no longer matches HEAD (expected drift, but it was the only apply-readiness evidence). |
| D5 | README go-live step 3: `psql "<DATABASE_URL>" -f supabase/seed.sql`. | Without `ON_ERROR_STOP` psql exits **0** despite 13 errors and a full `ROLLBACK`. The command silently applies nothing. |
| D6 | 720 rows, per-table 281/17/6/12/117/78/208/1 (README, N49). | Confirmed exactly, after D1 repair. |
| D7 | RLS public read on 8 tables, no write policies (README, N49). | Confirmed exactly. Owner (`postgres`) bypasses RLS (no `FORCE ROW LEVEL SECURITY`), as N49 already caveated. |
| D8 | Migration assumes Supabase platform | Confirmed: roles `anon`/`authenticated`/`service_role` must pre-exist; created manually here. No extensions needed. |
| D9 | Seed determinism (N49: byte-identical regeneration ×2). | Regeneration determinism is a generator property (unchanged here); DB apply is idempotent in content but `retrieved_at` is refreshed each run. |
| D10 | Migration is a normal one-shot migration | Re-running it fails (`create domain prov_kind` already exists). Not idempotent, as expected for a migration; note for the runbook. |

## 6. What remains before a live Supabase project

1. **Fix the generator** (`scripts/seed_content.py` `insert_sql`: drop the extra `(` after `VALUES` and the matching `)` before `ON CONFLICT`), regenerate `supabase/seed.sql`, and re-run the repo gates (`seed_content.py --check`, `seed.sql` size/manifest).
2. **Re-run this apply test on the fixed artifact** (ideally as a repo gate, since N49 shows static audit is insufficient).
3. Settle `Q-OPEN-N02` / provenance schema before seeding a live DB (N49 B4: domain covers 3 of 6 claim classes, `source_ref` NULL, `retrieved_at` is apply time).
4. Owner provides the Supabase project, region/plan and credentials (`Q-SUPABASE-PROJECT`).
5. Live smoke test (README step 4): anon PostgREST `SELECT` succeeds, anon `INSERT` denied; additionally verify `service_role` write access on the real project (D3).
6. Units / error-mapping review against upstream catalog headers (N49 B3), and a backup/restore + re-seed runbook (N49 B5).
7. Optional: app integration (`@supabase/supabase-js`) is not present and not needed for a projection DB.

## 7. Cleanup

```
pg_ctl -D $SCRATCH/data -m fast -w stop   -> waiting for server to shut down.... done / server stopped (rc 0)
rm -rf $SCRATCH                          -> scratch exists after rm: no
```

No source changes: only this report (and the empty `logs/` dir removed) was written, under `.ua/q-work/supabase-local/`; the worktree's tracked files were never modified.

---

# Round 2 (2026-12-12) — re-verify after generator fix

- Context: worktree `pwa-ipad`. At test time HEAD was `3f42346` **plus uncommitted working-tree changes** (`M scripts/seed_content.py`, `M supabase/seed.sql`); those changes were committed as `7d2445c` ("fix(seed): valid INSERT syntax (drop extra VALUES parens), regenerate seed.sql") while this round was running. The tested seed is byte-identical to `7d2445c:supabase/seed.sql` (same sha256). Files only read, never modified.
- Seed under test: `432327 B`, sha256 `c00f097db64755d36840abdeb2b33e76586b7e11ef2b2ab664a60f8fa4271263`; 720 tuple lines; 0 occurrences of ` VALUES ($`; 0 occurrences of `^) ON CONFLICT`. `scripts/seed_content.py:153-155` now emits `... VALUES\n` + rows + `\nON CONFLICT ...` with no wrapper.
- Environment: fresh scratch cluster, same as round 1 — Homebrew PostgreSQL 17.11, `127.0.0.1:55432`, superuser `postgres`, database `postgres`, roles `anon` (nologin), `authenticated` (nologin), `service_role` (nologin, bypassrls). All commands `nice -n19`.

## R2.1 Apply

Migration:

```
$ psql -h 127.0.0.1 -p 55432 -U postgres -d postgres -v ON_ERROR_STOP=1 \
    -f supabase/migrations/20261209000000_content_schema.sql
migration rc=0 elapsed_s=0
statement tags:
   8 ALTER TABLE
   1 CREATE DOMAIN
  10 CREATE INDEX
   8 CREATE POLICY
   8 CREATE TABLE
   8 GRANT
no errors/warnings
```

Seed (unmodified, straight from the worktree):

```
$ psql -h 127.0.0.1 -p 55432 -U postgres -d postgres -v ON_ERROR_STOP=1 -f supabase/seed.sql
BEGIN
INSERT 0 100
INSERT 0 100
INSERT 0 81
INSERT 0 17
INSERT 0 6
INSERT 0 12
INSERT 0 100
INSERT 0 17
INSERT 0 78
INSERT 0 100
INSERT 0 100
INSERT 0 8
INSERT 0 1
COMMIT
seed rc=0 elapsed_s=0
```

## R2.2 Assertions

Row counts (per-table split identical to round 1):

```
        t        |  n
-----------------+-----
 papers          | 281
 gw_events       |  17
 systems         |   6
 recent_results  |  12
 glossary_terms  | 117
 timeline_events |  78
 quiz_cards      | 208
 tess_products   |   1
 TOTAL           | 720
```

RLS and policies:

```
 rls_on | tables
--------+--------
      8 |      8

    tablename     | rowsecurity
------------------+-------------
 glossary_terms   | t
 gw_events        | t
 papers           | t
 quiz_cards       | t
 recent_results   | t
 systems          | t
 tess_products    | t
 timeline_events  | t

    tablename     | policyname  |        roles         |  cmd   | qual
------------------+-------------+----------------------+--------+------
 glossary_terms   | public_read | {anon,authenticated} | SELECT | true
 gw_events        | public_read | {anon,authenticated} | SELECT | true
 papers           | public_read | {anon,authenticated} | SELECT | true
 quiz_cards       | public_read | {anon,authenticated} | SELECT | true
 recent_results   | public_read | {anon,authenticated} | SELECT | true
 systems          | public_read | {anon,authenticated} | SELECT | true
 tess_products    | public_read | {anon,authenticated} | SELECT | true
 timeline_events  | public_read | {anon,authenticated} | SELECT | true
```

Role behaviour:

```
== anon SELECT papers ==
 papers_visible
----------------
            281
rc=0
== anon INSERT papers ==   ERROR:  permission denied for table papers   rc=1
== anon UPDATE papers ==   ERROR:  permission denied for table papers   rc=1
== anon DELETE papers ==   ERROR:  permission denied for table papers   rc=1
== authenticated SELECT papers ==   281 visible   rc=0
== authenticated INSERT papers ==   ERROR:  permission denied for table papers   rc=1
== service_role INSERT papers ==    ERROR:  permission denied for table papers   rc=1
```

Note: the `service_role` write denial is the same D3 nuance as round 1 — the migration grants nothing to `service_role`; on a real Supabase project platform default privileges may change this (unverified).

The session hit an `ECONNRESET` after these assertions. The cluster was still running; its state was re-confirmed before shutdown:

```
TOTAL 720; rls_on 8 / tables 8; anon_visible_papers 281; anon INSERT -> ERROR: permission denied for table papers (rc=1)
```

No content fingerprint was taken in round 2 (cluster already deleted), so no claim is made about content equality with round 1 beyond identical row counts.

## R2.3 Verdict and cleanup

**PASS.** The round-1 blocker D1 is resolved: the shipped seed applies unmodified with `ON_ERROR_STOP=1`, `rc=0`, 720 rows, RLS 8/8, anon read works, writes denied. D2–D5, D9 and D10 from round 1 remain documentation / verification notes (README quiz split, `service_role` grants, README command without `ON_ERROR_STOP`, `retrieved_at` refresh, one-shot migration); none blocks the apply.

```
pg_ctl -D $SCRATCH/data -m fast -w stop   -> waiting for server to shut down.... done / server stopped (rc 0)
rm -rf $SCRATCH                          -> scratch exists after rm: no
```

The generator fix + regenerated seed are now committed as `7d2445c`; the artifact verified here is byte-identical to that commit's `supabase/seed.sql`.
