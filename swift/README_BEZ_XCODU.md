# AstroPhysics Swift — příprava BEZ Xcodu (CZ)

> Stav: pouze kód + návod. **Žádný build, žádný TestFlight.** Uživatel nemá Xcode ani Apple Developer účet.

## 1) Proč nejde build bez Xcodu

- iOS/macOS aplikace se překládá **pouze Apple toolchainem**: Xcode 16 + Swift 5.10+ SDK + Simulator.
- `xcodebuild`, `simctl`, podepisování a notarizace na Linuxu / bez macOS neběží.
- Tento repozitář proto obsahuje jen **zdrojáky k pozdějšímu otevření na Macu**. Vše je označeno hlavičkou:
  `// TODO: vyzaduje Mac + Xcode 16 + Apple Developer pro build/TestFlight.`
- Do té doby se jako provozní řešení používá **PWA od pwa-bypass-architekta** (webapp + manifest + service worker). Swift je příprava, ne náhrada.

## 2) Co je připraveno

```
swift/
  App/AstroPhysicsApp.swift          — @main App + SwiftData ModelContainer
  Core/Models/Study.swift            — parita Week (types.ts + seedWeeks)
  Core/Models/Project.swift          — parita Project / ProjectStatus / Priority
  Core/Models/Task.swift             — TaskItem (TaskStatus + kanban, bez kolize s Concurrency.Task)
  Core/Models/ObsLog.swift           — parita Observation / ObsResult
  Core/Astro/Units.swift             — port units.ts (9 kategorií)
  Core/Astro/Constants.swift         — port constants.ts (vybrané CODATA)
  Core/Astro/Orbital.swift           — port orbital.ts
  Core/Astro/Photometry.swift        — port photometry.ts
  Core/Astro/Cosmology.swift         — port cosmology.ts (ploché ΛCDM)
  Features/*/                        — 12 obrazovek 1:1 k web routám:
    / → OverviewView, /studies, /projects, /research, /tasks, /resources,
    /roadmap, /lab, /viz, /ladder, /learn, /settings
  DesignSystem/Tokens.swift          — teal (#0ea5a4 / dark #2dd4bf) + violet (#8b5cf6)
  DesignSystem/DockTabBar.swift      — 5 tabů (Přehled, Studium, Projekty, Výzkum, Úkoly) + More sheet
```

Zdroje vzorů: SwiftUI 5 (`TabView`, `NavigationStack`, `.sheet(item:)`, `#Preview`),
SwiftData (`@Model`, `Schema`, `ModelContainer`, `ModelConfiguration`),
Apple docs (Human Interface Guidelines pro Tab Bar + More).
Pozn.: Context7/fetch MCP bridge nebyl v tomto linuxovém workeru dostupný,
použity jsou ověřené vzory SwiftUI 5 / SwiftData shodné s Apple dokumentací.

## 3) Jak později otevřít na Macu

Požadavky: Mac s macOS Sonoma+, **Xcode 16+**, Apple ID.

1. Zkopíruj složku `swift/` na Mac (nebo `git pull`).
2. Vytvoř nový projekt Xcode: *File → New → Project → iOS → App*,
   jméno `AstroPhysics`, jazyk Swift, UI SwiftUI, Storage SwiftData.
   Pak do něj přidej soubory ze `swift/` (nebo otevři jako Swift Package).
3. Ověř testy a build:
   ```bash
   xcodebuild test -scheme AstroPhysics -destination 'platform=iOS Simulator,name=iPhone 16'
   xcodebuild archive -scheme AstroPhysics -archivePath build/AstroPhysics.xcarchive
   ```
4. Otevři `.xcarchive` v Organizeru → *Distribute App* → TestFlight / App Store.

## 4) Jak získat Apple Developer účet

1. Jdi na https://developer.apple.com/programs/ — *Enroll* (placený program, cca 99 USD/rok).
2. Přihlas se Apple ID, vyplň identitu (fyzická osoba stačí), zaplať.
3. V Xcode: *Settings → Accounts → + → Apple ID* → přidej účet.
4. V projektu nastav *Signing & Capabilities → Team* na svůj tým, zapni *Automatically manage signing*.
5. Pro TestFlight: archiv → Organizer → *Distribute* → build se objeví v App Store Connect → přidej testery.

## 5) Dočasné řešení

Než bude Mac + Developer účet, používej **PWA řešení od pwa-bypass-architekta**:
webapp se nasadí (Vercel), přidá na plochu telefonu a funguje plně offline-capable
bez App Storu. Swift kód se do té doby jen udržuje v paritě s webem, nebuilduje se.

## 6) Pravidla pro další práci

- NIC nebuildit mimo Mac. Žádný `xcodebuild` zde.
- Každý nový `.swift` soubor musí mít hlavičku TODO (viz výše).
- Paritu drž: `webapp/src/lib/types.ts`, `webapp/src/store/useDashboard.ts`,
  `webapp/src/lib/astro/*.ts`, `webapp/src/App.tsx` (routy), `webapp/src/index.css` (tokeny).
