# Učení (Learn)

Stránka `/learn` slouží k aktivnímu opakování a procvičování pojmů z astrofyziky a souvisejících oborů.

## Obsah záložek

| Záložka | Popis |
|---|---|
| **Kvízy** | Karteikarty s rozloženým opakováním (SRS) |
| **Glosář** | Termíny EN + CS, vyhledávání, kategorie |
| **Částice** | Standardní model: fermiony, bosony, Higgs, hypotetické |
| **Časová osa** | Klíčové objevy a teorie podle dekád (1900-2026, 51 událostí) |

---

## Kvízy (SRS)

### Algoritmus

Používá se upravený **SM-2** algoritmus (Leitner-like s počítáním intervalů v dnech).

- **Stavy:** žádné — karta nese jen `ease`/`intervalDays`/`dueAt`/`reps`/`updatedAt` (viz Datové typy níže)
- **Hodnocení:** `again` / `hard` / `good` / `easy`
- **Intervaly:** again = 0 (ihned), reps 1 = 1d, reps 2 = 6d, dál `round(interval × ease)`, hard ×0.8
- **Mastered:** `reps > 0 && intervalDays >= 21`

### Datové typy

```typescript
// webapp/src/lib/learn/srs.ts
interface SrsState {
  ease: number;          // faktor lehkosti, start 2.5
  intervalDays: number;  // aktuální interval
  dueAt: number;         // timestamp ms, kdy je karta znovu splatná
  reps: number;          // počet úspěšných opakování v řadě
  updatedAt: number;     // timestamp poslední úpravy (merge napříč taby)
}

interface SrsStore {
  cards: Record<string, SrsState>;
  lastDay: string | null; // "YYYY-MM-DD" posledního hodnocení
  streakDays: number;
  reviewCount: number;
  updatedAt: number;
}
```

### Uložení

- Klíč: `astrophysics.srs.v1` v `localStorage`
- Automatické uložení po každém hodnocení
- V Nastavení → Data se exportuje a importuje jen JSON dashboardu; data SRS v něm nejsou - zůstávají pouze pod klíčem `astrophysics.srs.v1`

### Klávesové zkratky

| Klávesa | Akce |
|---|---|
| `1` až `4` | Again (`1`), Hard (`2`), Good (`3`), Easy (`4`) - funguje až po zobrazení odpovědi a mimo vstupní pole |
| `Enter` / `Space` na zaměřeném tlačítku | Aktivuje zaměřené tlačítko (běžné chování prohlížeče) - tlačítko „Ukázat odpověď" tak kartu otočí, jen když má fokus |

Reset SRS klávesou neexistuje - reset probíhá tlačítkem „Reset pokroku" a potvrzením „Opravdu resetovat".

---

## Glosář

### Zdroj dat

`webapp/src/lib/learn/glossary.ts` — pole `GLOSSARY_TERMS` s položkami:

```typescript
interface GlossaryTerm {
  id: string;
  termEN: string;
  termCS: string;
  definitionEN: string;
  definitionCS: string;
  source?: string;
}
```

### Funkce

Jediný export pro jednotlivý termín je `glossaryTerm(id)`; vyhledávání a filtrování řeší LearnPage nad `GLOSSARY_TERMS` (117 pojmů); volitelné pole `source` uvádí provenienci tam, kde je podložena.

---

## Částice (Particle Zoo)

### Zdroj dat

`webapp/src/lib/learn/particles.ts` — pevná data ze Standardního modelu:

| Skupina | Částice |
|---|---|
| **Kvarky** | up, down, charm, strange, top, bottom |
| **Leptony** | electron, muon, tau, e-neutrino, mu-neutrino, tau-neutrino |
| **Kalibrační bosony** | photon, W±, Z⁰, gluon |
| **Higgs** | Higgs boson |
| **Hypotetické** | graviton |

### Zobrazené vlastnosti

| Vlastnost | Jednotka | Zdroj |
|---|---|---|
| Hmotnost (`massMeV`, volitelně `massNote`) | MeV/c² / GeV/c² | PDG 2024 |
| Naboj | e (elementární) | |
| Spin | ℏ | |
| Symbol | — | |
| Rodina (`family`) | — | |
| Generace (`generation`) | — | |
| Barevný náboj (`colorCharge`) | — | |
| Antičástice (`antiparticle`) | — | |
| Objeveno (`discovered`) | rok objevu | |
| Popis (`blurb`) | — | |

### Interaktivita

- Klik na částici → detailní modal s všemi vlastnostmi
- Filtrování podle skupiny
- Vyhledávání podle názvu/symbolu

---

## Časová osa (Timeline)

### Zdroj dat

`webapp/src/lib/learn/timeline.ts` - 51 událostí v letech 1900-2026, seskupených do dekád podle roku.

### Traty (tracks)

| Trata | Popis |
|---|---|
| `quantum` | Kvantová fyzika |
| `relativity` | Relativita |
| `cosmology` | Kosmologie |
| `astro` | Astrofyzika a pozorování |
| `strings` | Teorie strun |
| `bh` | Černé díry |
| `gw` | Gravitační vlny |
| `warp` | Warp pohony |

### Zobrazení

- Horizontální scroll časové osy
- Barevné značky podle tratě
- Klik na událost → detail s popisem a rokem

---

## Integrace s dalšími stránkami

- **Lab** — kvízové karty mohou odkazovat na kalkulačky (např. Kepler period)
- **Viz lab** — časová osa ukazuje kdy byly data pro grafy k dispozici
- **Roadmap** — pokroky ve studiu odrážejí osvojené témata z kvízů

---

## API Reference (pro vývojáře)

### SRS Store

```typescript
// webapp/src/lib/learn/srs.ts
export function loadSrsStore(): SrsStore
export function saveSrsStore(store: SrsStore): boolean
export function gradeCard(store: SrsStore, cardId: string, grade: SrsGrade): SrsStore
export function countDue(store: SrsStore, ids: string[], now?: number): number
export function masteredCount(store: SrsStore, ids: string[]): number
export function resetSrs(): { store: SrsStore; ok: boolean }
export function emptySrsStore(): SrsStore
export function mergeSrsStores(a: SrsStore, b: SrsStore): SrsStore
export const MASTERED_INTERVAL_DAYS: number
```

### Glossary

```typescript
// webapp/src/lib/learn/glossary.ts
export const GLOSSARY_TERMS: GlossaryTerm[] (117 pojmů)
export function glossaryTerm(id: string): GlossaryTerm | undefined
```

### Particles

```typescript
// webapp/src/lib/learn/particles.ts
export function generationColumns(): GenerationColumn[]
export function gaugeBosons(): Particle[]
export function higgsParticle(): Particle | undefined
export function hypotheticalParticles(): Particle[]
export function massDisplay(p: Particle): string
export function chargeDisplay(p: Particle): string
export function spinDisplay(p: Particle): string
```

### Timeline

```typescript
// webapp/src/lib/learn/timeline.ts
export const TIMELINE: TimelineEvent[] (51 událostí)
export function timelineTracks(): string[]
export function timelineByDecade(track?: string): { decade: number; items: TimelineEvent[] }[]
export const TRACK_LABELS: Record<string, string>
```
