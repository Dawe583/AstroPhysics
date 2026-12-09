# V-FORM-1 — NeuInput describedby / invalid / error pattern

- Node: implementation node V-FORM-1 (from N24 H2). Target: `webapp/src/components/ui/NeuInput.tsx` only.
- Worktree: `.worktrees/pwa-ipad`, HEAD `0ad98c4be1a4b860893f7808c4e029fd0bd6b354` (file last touched in `08aa625`).
- Method: read-only audit + one temporary local patch (applied, verified, reverted). No commit/push/install/server/full gates.
- Deliverable: `patch.diff` next to this report (coordinator applies it).

## Current state at HEAD (file:line evidence)

`webapp/src/components/ui/NeuInput.tsx`:

| line | code | state |
|---|---|---|
| 32 | `const hintId = hint ? \`${inputId}-hint\` : undefined;` | id computed from prop only |
| 33 | `const errorId = error ? \`${inputId}-error\` : undefined;` | ok |
| 57 | `aria-invalid={error ? true : undefined}` | **already satisfies** "aria-invalid=true on error" (absent, not false, when valid) |
| 58 | `aria-describedby={[hintId, errorId].filter(Boolean).join(" ") \|\| undefined}` | **already includes error id when error, hint id when hint** |
| 64 | `{hint && !error && <p id={hintId} …>{hint}</p>}` | **BUG: hint node unmounted while error is shown, but `hintId` stays in describedby → dangling id** |
| 65 | `{error && <p id={errorId} role="alert" …>{error}</p>}` | **already satisfies** "error element with role=alert"; alert-on-insert is the standard persistent-error pattern |

So the only real defect is the render guard at line 64 contradicting the id composition at line 58. `aria-invalid` and `role="alert"` need no diff; adding `aria-errormessage` would be redundant while `errorId` is already in `aria-describedby` (kept out per minimal-change rule).

## Patch (1 line)

```diff
-      {hint && !error && <p id={hintId} className="mt-2 text-xs text-[var(--nm-muted)]">{hint}</p>}
+      {hint && <p id={hintId} className="mt-2 text-xs text-[var(--nm-muted)]">{hint}</p>}
```

The hint stays mounted whenever `hint` is passed, so every token in `aria-describedby` resolves. No props, copy, or markup added; the register-auth hint "Nejméně 8 znaků." (existing string, `AccountSection.tsx:89`) now remains visible while the error is shown instead of disappearing exactly when it is needed.

## before / after describedby composition

Given `inputId = X`:

| props | before `aria-describedby` | before DOM ids | after `aria-describedby` | after DOM ids |
|---|---|---|---|---|
| hint + error | `X-hint X-error` | `X-error` only → **`X-hint` dangles** | `X-hint X-error` | `X-hint X-error` |
| error only | `X-error` | `X-error` | `X-error` | `X-error` |
| hint only | `X-hint` | `X-hint` | `X-hint` | `X-hint` |
| neither | `undefined` | — | `undefined` | — |

## Consumer sweep (grep, this worktree)

- `<NeuInput` JSX usages: **48** across **19** `.tsx` files (`grep -rn "<NeuInput" webapp/src --include='*.tsx'`).
- Callsites passing `hint=` or `error=`: **1 component, 2 props** — `AccountSection.tsx:88` (`error`) and `:89` (`hint`), both on the same password field. Every other callsite passes neither, so its rendered output is byte-identical.
- Affected behavior: register mode (`AccountSection.tsx:82-92`) now shows hint + error together; login mode (no hint) unchanged.

## Verification run (temporary apply → revert)

- `oxlint webapp/src/components/ui/NeuInput.tsx` → clean, no output, exit 0.
- `vitest run --maxWorkers=1` (webapp, patch applied) → **13 test files passed, 198 tests passed**, 8.73 s.
- Reverted with `git checkout -- webapp/src/components/ui/NeuInput.tsx`; `git status --porcelain` shows no change to that file afterwards. Note: this is a shared worktree with concurrent sibling nodes (other untracked agent dirs and test files appeared during the run), so the vitest run executed against the tree as found, not an isolated checkout. Only this report and `patch.diff` are written by this node.
- No existing test covers `NeuInput` describedby/hint/error (grep for `NeuInput` in `*.test.tsx` → 0 hits), so the suite is a regression check, not a proof of the fix.

## Limits

- **Rendered behavior / screen-reader announcement UNVERIFIED**: no browser, Playwright, or AT run (node limits: no server, no full gates). The DOM-composition claim follows from the JSX conditional; the announcement claim follows from `role="alert"` only by standard semantics.
- `aria-invalid` remains set while retyping (N24 M6) and the auth server-error mapping (N24 H1) are outside this node's file scope.
