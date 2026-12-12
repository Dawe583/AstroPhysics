# AstroLab DESIGN.md —宇宙 / vesmírný instrument

> **Historical web design, not current directions.** Use the [Observatory atlas](docs/design/OBSERVATORY-ATLAS.md) for the active web interface. The original record below is retained for reference. This notice does not supersede mathematics, data, accessibility or distribution requirements.

Claim: AstroLab je profesionální astrofyzikální nástroj v prohlížeči — tmavá, přesná, tichá observatoř pro reálná data, ne studijní dashboard s časovačem.

Design read: deep-space instrument pro výzkumníky a studenty; futuristicky/minimalisticky; jediný signální akcent; hairline místo stínů; data jako protagonista.

## Zdroje principů (půjčeno, nekopírováno)

- Linear: čtyřstupňová surface ladder, hairline, jediný chromatický akcent, negativní tracking display type.
- NVIDIA: disciplinovaný jediný akcent, technická hustota, 2px geometrie, žádné dekorativní gradienty.
- taste-skill / vercel-web-design-guidelines: žádný AI-purple glow, žádné floating bloby, kontrast AA, 44px, jeden hlas písma.

## Tokens (override v `src/styles/void.css`, aktivní ve `data-theme="dark"`)

| role | token | hodnota |
|---|---|---|
| canvas | `--nm-bg` | `#05080f` |
| surface L1 | `--nm-surface` | `#0b1018` |
| surface L2 | `--nm-surface-2` | `#111823` |
| text | `--nm-text` | `#e8eef7` |
| muted | `--nm-muted` | `#94a3b8` |
| hairline | `--nm-glass-border` | `rgba(148,163,184,0.18)` |
| accent | `--nm-accent` | `#7dd3fc` (signální modrá) |
| accent pressed | `--nm-accent-strong` | `#bae6fd` |
| data positive | `--nm-green` | `#6ee7b7` |
| data warning | `--nm-orange` | `#fbbf24` |
| radius | `--r-*` | 6 / 10 / 14 / 999 |
| motion | `--dur-*` | 150 / 200 / 300 ms, ease-out-expo |

Pravidlo: v dark režimu `box-shadow` na L1/L2 = `none`, hraniční 1px hairline. Glass jen topbar/dock/sheet. Žádný gradient text, žádný `nm-glow` na kartách.

## Typografie

- Sora = UI tělo, Chakra Petch = display/data nadpisy, JetBrains Mono = čísla a provenance kódy (`tnum`).
- Škála 12/14/16/20/24/32; metadata 11px uppercase jen pro kategorii tabulek.
- žádné text-[8px]/text-[10px] v novém kódu.

## Komponenty

- `.obs-panel` — panel s hairline border, 14px radius, bez stínu.
- `.obs-kpi` — číslo v mono, velikost 32, label 12 uppercase, provenance badge.
- `.obs-badge` — `quoted` / `derived` / `cross-check` / `numeric` — vždy u čísla.
- `.obs-chart` — SVG `role="img"` + `aria-label` + vedlejší `<table>` jako textová alternativa.
- `.obs-opinion` — „co nevíme" blok; nikdy neprázdné, vždy jmenuje chybějící měření.

## Obsah (pořadí)

1. `/` Pozorování: vybraný systém (TRAPPIST-1 b) z reálné TESS fotometrie; verdikt, epoch-scan, provenance.
2. `/lab`, `/viz`: interaktivní výpočty a vizualizace.
3. `/research`, `/learn`, `/ladder`: výzkumné poznámky, výuka, vzdálenosti.
4. Studijní plánování (`/studies`, `/projects`, `/tasks`) zůstává dostupné, ale není hlavní tváří aplikace.

## Zakázáno

Žádný FocusTimer na úvodní stránce, žádné „ Studie · Výpočty · Pozorování" hero, žádné gradient headline, žádné vnořené karty, žádné fabricated nuly, žádné `?? 0`/`|| 0` pro chybějící data — místo toho „—" / „není k dispozici".

## Matematika

Každý matematický zápis v UI (hlavičky tabulek, chips, popisky os, jednotky) je LaTeX přes KaTeX (`MathFormula`), ne ASCII náhražka typu `Rp/R*` nebo `m1`. Krátké značky v inline režimu, plné rovnice v display režimu. Výjimka: SVG osové popisky mohou zůstat krátké Unicode, pokud je plný LaTeX zápis uveden v popisku pod grafem.
