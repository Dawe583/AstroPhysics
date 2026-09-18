# Příspěvky

Děkuji za příspěvky! Toto je soukromý osobní projekt, ale příspěvky jsou vítány.

## Jak začít

1. Forkni repozitář.
2. Vytvoř větev: `git checkout -b feature/muj-feature`.
3. Implementuj změnu.
4. Napiš testy (viz níže).
5. Spusť CI: `pytest`, `npm run e2e`.
6. Odesli pull request.

## Konvence

- **Commity:** Conventional Commits (`feat:`, `fix:`, `chore:`, `docs:`).
- **Jazyk:** česká (kromě identifikátorů, názvů knihoven, cizích pojmů).
- **Kód:** `ruff` (Python), `oxlint` (TypeScript), `tsc -b` (typecheck).
- **Testy:** TDD — napiš testy jako první.

## Styl

- **Ponytail:** YAGNI, reuse-first, stdlib, native, one-liner.
- **Caveman:** stručná čeština, plný technický detail v reportech.
- **TDD:** red-green s `node:test` / `pytest`.
- **Žádné em/en dashes** — použij `-` nebo `–`.

## Typy změn

| Typ | Popis | Příklad |
|---|---|---|
| `feat:` | Nová funkce | `feat: add black hole calculator` |
| `fix:` | Oprava chyby | `fix: kepler period roundtrip` |
| `chore:` | Úklid, build, deps | `chore: bump katex to 0.18` |
| `docs:` | Dokumentace | `docs: add API reference` |
| `test:` | Přidání testu | `test: add crosscheck reference` |
| `refactor:` | Refactoring | `refactor: simplify syncStore` |

## CI

- `pytest` — Python testy (science + server).
- `npm run e2e` — Playwright (webapp).
- `npm run lint` — oxlint.
- `tsc -b` — TypeScript typecheck.

Merge je blokován při failu.

## Závazky

- **Žádné em/en dashes** — `-` nebo `–`.
- **Žádné mutable module globals** (výjimky: locks, rate limiters, immutable constants).
- **Žádné zastarělé API** — nahradit, nechat staré s deprecated značkou.
- **Žádné tajné klíče v repozitáři** — env proměnné, `.env` (v `.gitignore`).
