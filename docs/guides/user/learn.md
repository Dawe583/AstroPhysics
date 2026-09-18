# Učení (Learn)

Stránka `/learn` slouží k aktivnímu opakování a procvičování pojmů z astrofyziky a souvisejících oborů.

## Obsah záložek

| Záložka | Popis |
|---|---|
| **Kvízy** | Karteikarty s rozloženým opakováním (SRS) |
| **Glosář** | Termíny EN + CS, vyhledávání, kategorie |
| **Částice** | Standardní model: fermiony, bosony, Higgs, hypotetické |
| **Časová osa** | Klíčové objevy a teorie podle dekád (1910–2020) |

---

## Kvízy (SRS)

### Algoritmus

Používá se upravený **SM-2** algoritmus (Leitner-like s počítáním intervalů v dnech).

- **Stavy:** `new` → `learning` → `review` → `mastered`
- **Hodnocení:** `again` (0) / `hard` (1) / `good` (2) / `easy` (3)
- **Intervaly:** nová karta 1d → 3d → 7d → 14d → 30d → 90d → 180d → 365d
- **Mastered:** po dosažení intervalu ≥ 365 dní

### Datové typy

```typescript
// webapp/src/lib/learn/srs.ts
interface SrsCard {
  id: string;
  front: string;
  back: string;
  kind: QuizCardKind;     // "concept" | "formula" | "definition" | "number"
  topic: string;          // "cosmology" | "orbital" | "quantum" | "relativity" | "particles"
  due: string;            // ISO date
  interval: number;       // days
  ease: number;           // 2.5 default
  reps: number;           // successful reviews
  state: "new" | "learning" | "review" | "mastered";
}

interface SrsStore {
  cards: Record<string, SrsCard>;
  version: 1;
}
```

### Uložení

- Klíč: `astrophysics.srs.v1` v `localStorage`
- Automatické uložení po každém hodnocení
- Export/import JSON v Nastavení → Data

### Klávesové zkratky

| Klávesa | Akce |
|---|---|
| `Space` / `Enter` | Otočit kartu (ukázat odpověď) |
| `1` | Again |
| `2` | Hard |
| `3` | Good |
| `4` | Easy |
| `R` | Reset SRS (potvrzení) |

---

## Glosář

### Zdroj dat

`webapp/src/lib/learn/glossary.ts` — pole `GLOSSARY_TERMS` s položkami:

```typescript
interface GlossaryTerm {
  id: string;
  en: string;
  cs: string;
  category: "cosmology" | "orbital" | "quantum" | "relativity" | "particles" | "general";
  latex?: string;        // volitelný LaTeX vzorec
  related?: string[];    // ID souvisejících termínů
}
```

### Funkce

- Fulltextové vyhledávání (EN + CS)
- Filtrování podle kategorie
- Klik na termín → zobrazí detail s LaTeX vzorcem (pokud existuje)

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
| **Hypotetické** | graviton, axion, dark photon, sterile neutrino |

### Zobrazené vlastnosti

| Vlastnost | Jednotka | Zdroj |
|---|---|---|
| Hmotnost | MeV/c² / GeV/c² | PDG 2024 |
| Naboj | e (elementární) | |
| Spin | ℏ | |
| Symbol | — | |

### Interaktivita

- Klik na částici → detailní modal s všemi vlastnostmi
- Filtrování podle skupiny
- Vyhledávání podle názvu/symbolu

---

## Časová osa (Timeline)

### Zdroj dat

`webapp/src/lib/learn/timeline.ts` — události seskupené do deseti dekád (1910–2020).

### Traty (tracks)

| Trata | Popis |
|---|---|
| `theory` | Teoretické průlomy (GR, QM, QFT, Stringy) |
| `observation` | Pozorovatelské průlomy (CMB, GW, exoplanety, BH imaging) |
| `technology` | Technologické milníky (satelity, detektory, superpočítače) |
| `particles` | Objevy částic (W/Z, top, Higgs, neutrino oscillations) |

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
export function saveSrsStore(store: SrsStore): void
export function gradeCard(store: SrsStore, cardId: string, grade: SrsGrade): SrsStore
export function countDue(store: SrsStore): number
export function masteredCount(store: SrsStore): number
export function resetSrs(): SrsStore
```

### Glossary

```typescript
// webapp/src/lib/learn/glossary.ts
export const GLOSSARY_TERMS: GlossaryTerm[]
export function searchGlossary(query: string): GlossaryTerm[]
export function getGlossaryByCategory(cat: string): GlossaryTerm[]
```

### Particles

```typescript
// webapp/src/lib/learn/particles.ts
export const generationColumns: Particle[][]
export const gaugeBosons: Particle[]
export const higgsParticle: Particle
export const hypotheticalParticles: Particle[]
export function massDisplay(p: Particle): string
export function chargeDisplay(p: Particle): string
export function spinDisplay(p: Particle): string
```

### Timeline

```typescript
// webapp/src/lib/learn/timeline.ts
export const timelineByDecade: Record<number, TimelineEvent[]>
export const timelineTracks: Record<string, TimelineEvent[]>
export const TRACK_LABELS: Record<string, string>
```
