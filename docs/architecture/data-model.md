# Data Model

## Webapp (Zustand + localStorage)

### Core State (`DashboardState`)

```typescript
interface DashboardState {
  // Studium (12 týdnů)
  weeks: Week[]
  // Week: { id: number, number: "01", title: string, topic: string, goal: string, status: "todo" | "in-progress" | "done" }
  
  // Projekty
  projects: Project[]
  // Project: { id: string, number: string, name: string, description: string, status: "planned" | "active" | "completed" | "paused", priority: "low" | "medium" | "high", progress: number, tags: string[], links: {label, href}[] }
  
  // Poznámky
  notes: Note[]
  // Note: { id: string, title: string, content: string, date: string, tags: string[], pinned: boolean }
  
  // Úkoly (Kanban)
  tasks: Task[]
  // Task: { id: string, title: string, done: boolean, priority: "low" | "medium" | "high", weekId?: number, due?: string, status?: "todo" | "doing" | "done", projectId?: string }
  
  // Zdroje
  resources: Resource[]
  // Resource: { id: string, title: string, kind: "paper" | "book" | "course" | "dataset" | "tool" | "link", url?: string, note?: string }
  
  // Roadmapa
  roadmap: RoadmapStage[]
  // RoadmapStage: { id: string, title: string, period: string, topics: string[], done: boolean }
  
  // UI
  dark: boolean
}
```

### Planner Extension (aditivní)

```typescript
monthlyGoals: MonthlyGoal[]  // { id, title, month: "YYYY-MM", target: number, progress: number, done: boolean }
habits: Habit[]              // { id, title, days: Record<string, boolean>, createdAt: string }
```

### Knowledge Hub Extension (aditivní)

```typescript
diary: DiaryEntry[]          // { id, date: "YYYY-MM-DD", mood: 1-5, focus: 1-5, text: string, taskIds: string[], weekIds: number[] }
library: LibraryItem[]       // { id, title, authors, year, kind: "paper" | "book", doi?, arxiv?, url?, status: "to-read" | "reading" | "done", rating: 0-5, note? }
observations: Observation[]  // { id, date, object, telescope, conditions, result: "úspěch" | "částečně" | "neúspěch", note? }
```

### Persistence

- Klíč: `astrophysics-dashboard-v3` (JSON string).
- Migrace: `v2` → `v3` automaticky při načtení.
- SRS: `astrophysics.srs.v1` (oddělený klíč).

### Export / Import

- `exportState(): string` — JSON string.
- `importState(json: string): ImportResult` — validuje schéma, vrací `{ ok, error?, data? }`.

---

## Server (SQLAlchemy)

### User

| Column | Type | Constraints |
|---|---|---|
| id | UUID | PK, default uuid4 |
| email | VARCHAR(255) | UNIQUE, INDEX |
| password_hash | VARCHAR(512) |  |
| created_at | TIMESTAMPTZ | server_default now() |

### SessionToken

| Column | Type | Constraints |
|---|---|---|
| token_hash | VARCHAR(64) | PK |
| user_id | UUID | FK users.id CASCADE, INDEX |
| created_at | TIMESTAMPTZ | server_default now() |
| expires_at | TIMESTAMPTZ |  |

### WorkspaceSnapshot

| Column | Type | Constraints |
|---|---|---|
| id | INTEGER | PK, autoincrement |
| user_id | UUID | FK users.id CASCADE, INDEX |
| slot | VARCHAR(64) | INDEX |
| version | BIGINT |  |
| payload | BYTEA |  |
| created_at | TIMESTAMPTZ | server_default now() |
| **Unique** | (user_id, slot, version) |  |

### Indexy

- `ix_users_email` — email lookup.
- `ix_session_tokens_user_id` — user sessions.
- `ix_session_tokens_expires_at` — cleanup (neexistuje, doporučeno).
- `ix_workspace_snapshots_user_id` a `ix_workspace_snapshots_slot` — samostatné indexy (ne kombinovaný).
- Unique `uq_user_slot_version` — (user_id, slot, version), optimistický zámček.

---

## SwiftData

Parita 1:1 s TypeScript typy (viz [Swift Models](swift/models.md)).

---

## Migrace a verze

| Store | Klíč | Verze | Migrace |
|---|---|---|---|
| Dashboard | `astrophysics-dashboard-v3` | v3 | auto z v2 |
| SRS | `astrophysics.srs.v1` | v1 | — |
| Server DB | SQLAlchemy metadata | — | `init_db()` vytvoří tabulky |

> **Poznámka:** žádná automatická migrace server DB (alembic není použit). Pro produkci doporučeno přidat.
