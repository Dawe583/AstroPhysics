# Server gates — HEAD fef12c9 (merged tree, read-only verification)

- Worktree: `/Users/dawe/Developer/AstroPhysics/.worktrees/pwa-ipad` @ `fef12c9b1156eb8ca1c09ff2bccb68fe8c343f3e`
- Scratch: fresh `git archive HEAD` extract at `/private/var/folders/7x/j48g50ds3qb8vwhsfcbccl5c0000gn/T/opencode/gate-server` (no tracked files modified in worktree)
- Python: worktree `.venv/bin/python` (3.14.0), all commands `nice -n19`

## Gate 1a: ruff check server

Exit: **0**

```
All checks passed!
```

## Gate 1b: ruff format --check server

Exit: **0**

```
21 files already formatted
```

## Gate 2: pytest tests server/tests -q -o addopts="" -p no:warnings

Exit: **1**

```
.......................................................F................ [ 45%]
........................................................................ [ 90%]
...............                                                          [100%]
=================================== FAILURES ===================================
________________ test_csp_script_hash_matches_inline_bootstrap _________________

    def test_csp_script_hash_matches_inline_bootstrap():
        if not _INDEX_HTML.is_file():
            pytest.skip("webapp/index.html not available")
        html = _INDEX_HTML.read_text(encoding="utf-8")
        start = html.index("<script>") + len("<script>")
        inline = html[start : html.index("</script>", start)]
        digest = base64.b64encode(hashlib.sha256(inline.encode()).digest()).decode()
        policy = _csp_policy(TestClient(create_app_from_env({})))
    >       assert f"'sha256-{digest}'" in policy["script-src"]
    E       assert "'sha256-x/NJc0jykJi9nlokZTTDuT0nsD+7pZ3aSlNX3AH8irk='" in ("'self'", "'sha256-SZMTzv0ydx4279zJ9bnY9/FcYbpBgS71HeN6vMDigao='")

server/tests/test_app.py:163: AssertionError
========================= short test summary info ==========================
FAILED server/tests/test_app.py::test_csp_script_hash_matches_inline_bootstrap
1 failed, 158 passed in 112.21s (0:01:52)
```

Diagnosis (read-only): merge-integration mismatch, not flake.
- `server/app.py:33` `_CSP_SCRIPT_HASH = "'sha256-SZMTzv0ydx4279zJ9bnY9/FcYbpBgS71HeN6vMDigao='"` comes from parent 1 (main, 5b3909a), where it matched `webapp/index.html`'s inline bootstrap.
- `webapp/index.html` at HEAD comes from parent 2 (pwa-ipad, 546868b), whose inline bootstrap hashes to `sha256-x/NJc0jykJi9nlokZTTDuT0nsD+7pZ3aSlNX3AH8irk=`.
- The merge kept both sides; the CSP hash needs regenerating from the merged `webapp/index.html` (or the index inline script restored).

## Gate 3: mypy server --strict --allow-untyped-defs

Exit: **0**

```
Success: no issues found in 21 source files
```

## Verdict

| Gate | Exit | Verdict |
|------|------|---------|
| ruff check | 0 | PASS |
| ruff format --check | 0 | PASS |
| pytest tests server/tests | 1 | **FAIL** (1 failed, 158 passed) |
| mypy --strict | 0 | PASS |

Overall: **FAIL** on pytest due to the CSP script-hash mismatch at `server/tests/test_app.py:163`.
