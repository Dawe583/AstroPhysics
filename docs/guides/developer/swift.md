# Swift — Developer Guide

> **Stav:** TODO stubs v `swift/Features/`. Vyžaduje Mac + Xcode 16 + Apple Developer účet pro build a TestFlight.

---

## Struktura projektu

```
swift/
├── README.md
├── README_BEZ_XCODU.md
├── DesignSystem/
│   ├── DockTabBar.swift
│   └── Tokens.swift
├── Core/
│   └── Models/
│       ├── ObsLog.swift
│       ├── Project.swift
│       ├── Study.swift
│       └── Task.swift
├── Astro/
│   ├── Constants.swift
│   ├── Cosmology.swift
│   ├── Orbital.swift
│   ├── Photometry.swift
│   └── Units.swift
├── App/
│   └── AstroPhysicsApp.swift
├── Features/
│   ├── Research/ResearchView.swift
│   ├── Settings/SettingsView.swift
│   ├── Tasks/TasksView.swift
│   ├── Learn/LearnView.swift
│   ├── Studies/StudiesView.swift
│   ├── Roadmap/RoadmapView.swift
│   ├── Projects/ProjectsView.swift
│   ├── Resources/ResourcesView.swift
│   ├── Lab/LabView.swift
│   ├── Viz/VizLabView.swift
│   ├── Ladder/LadderView.swift
│   └── Overview/OverviewView.swift
└── AstroLab/TODO/        # původní prototyp (ContentView, StudyStore, ...)
```

---

## Parita s webem

| Swift View | Web route | Web komponenty | Poznámky |
|---|---|---|---|
| `OverviewView` | `/prehled` | `OverviewPage`, `OverviewCharts`, `OrbitSystem`, `TodayPanel` | Dashboard widgety |
| `StudiesView` | `/studies` | `StudiesPage` | 12 týdnů, Study model |
| `ProjectsView` | `/projects` | `ProjectsPage` | Project CRUD, progress |
| `ResearchView` | `/research` | `ResearchPage`, `DiaryPanel`, `LibraryPanel`, `ObsLogPanel` | |
| `TasksView` | `/tasks` | `TasksPage`, `TaskKanban` | Kanban todo/doing/done |
| `ResourcesView` | `/resources` | `ResourcesPage` | Papery, knihy, datasety |
| `RoadmapView` | `/roadmap` | `RoadmapPage` | Stages + monthly goals |
| `LabView` | `/lab` | `LabPage`, `Calculators`, `WorkbenchCalcs` | Port TS→Swift kalkulaček |
| `VizLabView` | `/viz` | `VizPage`, grafy | Recharts alternative (Swift Charts) |
| `LadderView` | `/ladder` | `LadderPage` | 5 příček + 11 kontrol |
| `LearnView` | `/learn` | `LearnPage`, SRS, glossary, particles, timeline | |
| `SettingsView` | `/settings` | `SettingsPage`, `SettingsModal` | Theme, export, account |

---

## Design System

### Tokens (`DesignSystem/Tokens.swift`)

```swift
enum Tokens {
    // Colors (light/dark)
    static let bgPrimary = Color("bgPrimary")
    static let bgSecondary = Color("bgSecondary")
    static let fgPrimary = Color("fgPrimary")
    static let accent = Color("accent")
    static let accentMuted = Color("accentMuted")
    static let border = Color("border")
    static let cardBg = Color("cardBg")
    static let danger = Color("danger")
    
    // Spacing
    static let space1: CGFloat = 4
    static let space2: CGFloat = 8
    static let space3: CGFloat = 12
    static let space4: CGFloat = 16
    static let space5: CGFloat = 24
    static let space6: CGFloat = 32
    
    // Typography
    static let fontMono = Font.system(.body, design: .monospaced)
    static let fontSans = Font.system(.body, design: .default)
    static let fontSerif = Font.system(.body, design: .serif)
    
    // Radius
    static let radiusSm: CGFloat = 6
    static let radiusMd: CGFloat = 10
    static let radiusLg: CGFloat = 16
    
    // Shadow / Neumorphism
    static let shadowLight = Color.white.opacity(0.7)
    static let shadowDark = Color.black.opacity(0.15)
}
```

### DockTabBar (`DesignSystem/DockTabBar.swift`)

- iOS: `TabView` s 5 taby + modal sheet pro zbývající 7
- macOS: Sidebar (12 položek) nebo `TabView`
- Ikony: SF Symbols (`sparkles`, `book`, `folder`, `list.bullet`, `gear`, atd.)

---

## SwiftData Modely

### Study (`Core/Models/Study.swift`)

```swift
@Model
final class Study {
    @Attribute(.unique) var id: Int
    var number: String        // "01"–"12"
    var title: String
    var topic: String
    var goal: String
    var statusRaw: String     // "todo" | "in-progress" | "done"
    
    var status: StudyStatus {
        get { StudyStatus(rawValue: statusRaw) ?? .todo }
        set { statusRaw = newValue.rawValue }
    }
}

enum StudyStatus: String {
    case todo = "todo"
    case inProgress = "in-progress"
    case done = "done"
}
```

### Project (`Core/Models/Project.swift`)

```swift
@Model
final class Project {
    @Attribute(.unique) var id: UUID
    var number: String        // "P01", "P02"...
    var name: String
    var description: String
    var statusRaw: String     // "planned" | "active" | "completed" | "paused"
    var priorityRaw: String   // "low" | "medium" | "high"
    var progress: Double      // 0.0–1.0
    var tags: [String]
    var linksData: Data       // JSON encoded [Link]
    var createdAt: Date
    var updatedAt: Date
}
```

### Task (`Core/Models/Task.swift`)

```swift
@Model
final class Task {
    @Attribute(.unique) var id: UUID
    var title: String
    var done: Bool
    var priorityRaw: String   // "low" | "medium" | "high"
    var weekId: Int?
    var dueDate: Date?
    var statusRaw: String     // "todo" | "doing" | "done"
    var projectId: UUID?
    var createdAt: Date
}
```

### ObsLog (`Core/Models/ObsLog.swift`)

```swift
@Model
final class ObsLog {
    @Attribute(.unique) var id: UUID
    var date: Date
    var target: String
    var ra: String
    var dec: String
    var magnitude: Double?
    var filter: String?
    var exposure: Double?
    var notes: String
    var location: String?
}
```

---

## Astro fyzikální vrstva (`Astro/`)

Port TypeScript `webapp/src/lib/astro/` do Swift:

| Soubor | TS ekvivalent | Funkce |
|---|---|---|
| `Constants.swift` | `constants.ts` | CODATA konstanty (SI float + Unit wrappers) |
| `Units.swift` | `units.ts` | Normalizace, validace, formátování |
| `Orbital.swift` | `orbital.ts` | Kepler, escape, circular velocity |
| `Cosmology.swift` | `cosmology.ts` | Hubble, kritická hustota, LCDM comoving |
| `Photometry.swift` | `photometry.ts` | Distance modulus, Planck, Eddington |

### Příklad: Orbital.swift

```swift
import Foundation

enum Orbital {
    static let G = 6.67430e-11  // m³ kg⁻¹ s⁻²
    
    static func keplerPeriod(semimajorAxis: Double, centralMass: Double) -> Double {
        // T = 2π√(a³/GM)
        return 2 * .pi * sqrt(pow(semimajorAxis, 3) / (G * centralMass))
    }
    
    static func keplerSemimajorAxis(period: Double, centralMass: Double) -> Double {
        // a = (GM(T/2π)²)^(1/3)
        return cbrt(G * centralMass * pow(period / (2 * .pi), 2))
    }
    
    static func escapeVelocity(mass: Double, radius: Double) -> Double {
        return sqrt(2 * G * mass / radius)
    }
    
    static func circularVelocity(mass: Double, radius: Double) -> Double {
        return sqrt(G * mass / radius)
    }
}
```

---

## Build & Run

### Požadavky

- macOS 14+ (Sonoma)
- Xcode 16+
- Apple Developer Program (pro device build / TestFlight)

### Lokální build

```bash
cd swift
xcodebuild -scheme AstroPhysics -destination 'platform=macOS' build
```

### iOS Simulator

```bash
xcodebuild -scheme AstroPhysics -destination 'platform=iOS Simulator,name=iPhone 16' build
```

### TestFlight

1. `Product → Archive`
2. `Distribute App → TestFlight & App Store`
3. Upload → TestFlight processing → invituj testery

---

## Synchronizace dat

Swift app používá **SwiftData** lokálně. Volitelně se může připojit k backend serveru (`server/`) přes REST API:

- `POST /api/auth/login` → session cookie
- `PUT /api/workspace/main` → push snapshot
- `GET /api/workspace/main/latest` → pull snapshot

Implementace sync v `swift/Features/Settings/SettingsView.swift` (TODO).

---

## Testy

```bash
# Unit testy (Swift Testing / XCTest)
xcodebuild test -scheme AstroPhysics -destination 'platform=macOS'

# UI testy
xcodebuild test -scheme AstroPhysicsUITests -destination 'platform=iOS Simulator,name=iPhone 16'
```

---

## Rozšíření (AstroLab/TODO/)

Původní prototyp v `swift/AstroLab/TODO/`:

- `AstroLabApp.swift` — `@main` entry point
- `ContentView.swift` — root view s navigací
- `StudyStore.swift` — `@Observable` store (před SwiftData)
- `StudyWidget.swift` — WidgetKit extension
- `WatchApp.swift` — watchOS target (stub)

Tyto soubory slouží jako referenční implementace pro migraci na SwiftData.
