# Swift — AstroLab (iOS + macOS)

> **Stav:** TODO stubs. Vyžaduje Mac + Xcode 16 + Apple Developer pro build/TestFlight.

## Parita s webem

Každá stránka webapp má ekvivalent v `swift/Features/`:

| Swift View | Web route | Popis |
|---|---|---|
| `OverviewView` | `/` | Přehled — dashboard, widgety |
| `StudiesView` | `/studies` | 12 týdnů (Study model) |
| `ProjectsView` | `/projects` | Projekty (Project model) |
| `ResearchView` | `/research` | Deník, knihovna, ObsLog |
| `TasksView` | `/tasks` | TaskItem kanban |
| `ResourcesView` | `/resources` | Zdroje |
| `RoadmapView` | `/roadmap` | Roadmapa |
| `LabView` | `/lab` | Laboratoř |
| `VizLabView` | `/viz` | Viz lab |
| `LadderView` | `/ladder` | Žebříček |
| `LearnView` | `/learn` | Učení |
| `SettingsView` | `/settings` | Nastavení |

Každý View je `NavigationStack` s titulkem a ikonou. Parity je deklarativní (komentář na každém souboru).

## SwiftData modely (`swift/Core/Models/`)

### `Study`

```swift
@Model final class Study {
    @Attribute(.unique) var id: Int
    var number: String
    var title: String
    var topic: String
    var goal: String
    var statusRaw: String
    
    var status: StudyStatus { ... }  // todo / in-progress / done
}
```

### `Project`

```swift
@Model final class Project {
    @Attribute(.unique) var id: String
    var number: String
    var name: String
    var desc: String
    var statusRaw: String
    var priorityRaw: String
    var progress: Double
    var tags: [String]
    
    var status: ProjectStatus { ... }  // planned / active / completed / paused
    var priority: Priority { ... }  // low / medium / high
}
```

### `TaskItem`

```swift
@Model final class TaskItem {
    @Attribute(.unique) var id: String
    var title: String
    var done: Bool
    var priorityRaw: String
    var statusRaw: String?
    var weekId: Int?
    var projectId: String?
    var dueISO: String?
    
    var priority: Priority { ... }
    var kanban: TaskStatus { ... }  // todo / doing / done (odvozeno z done)
}
```

### `ObsLog`

```swift
@Model final class ObsLog {
    @Attribute(.unique) var id: String
    var date: String
    var object: String
    var telescope: String
    var conditions: String
    var resultRaw: String
    var note: String?
    
    var result: ObsResult { ... }  // úspěch / částečně / neúspěch
}
```

## Design System

`swift/DesignSystem/DockTabBar.swift` a `Tokens.swift` — barvy, spacing, fonty. Parita s `webapp/src/styles/tokens.css`.

## Wrapper (macOS)

`macos/App/main.swift` — AppKit + WKWebView shell pro web build. `BrowserServices.swift`, `ResourcePolicy.swift`, `WrapperSelfTests.swift` — testy na resource policy (odeslání na internet, ad-hoc signing).

## Build

```bash
# macOS DMG
scripts/build-macos-dmg.sh 0.2.0-beta.1

# Wrapper self-tests
scripts/test-macos-wrapper.sh
```

Vyžaduje: `npm`, `xcrun`, `lipo`, `codesign`, `hdiutil`, `plutil`, `sips`, `iconutil`.
