# Rychlý start

AstroPhysics Study Lab je offline-first studijní dashboard pro astrofyziku. Aplikace funguje bez serveru a bez registrace — všechna data se ukládají lokálně do prohlížeče (localStorage).

## Obsah

- [Instalace](#instalace)
- [První kroky](#první-kroky)
- [Data a zálohy](#data-a-zálohy)
- [Nastavení](#nastavení)
- [Funkce](#funkce)

## Instalace

### Web (prohlížeč)

1. Otevři `webapp/` v prohlížeči nebo nasad na Vercel.
2. Pro vývoj:
   ```bash
   cd webapp
   npm install
   npm run dev
   ```
3. Otevři `http://localhost:5173`.

### Mobilní PWA (iPhone / iPad)

Aplikace se dá nainstalovat jako permanentní standalone PWA:

1. Otevři AstroLab v **Safari**.
2. Tap **Share** (sdílet).
3. Vyber **Add to Home Screen** (Přidat na plochu).
4. Potvrď **Add**.

> **Poznámka:** Na iPhone nelze nainstalovat neuznatý native Swift wrapper. PWA je jediná podporovaná cesta. PWA je standalone režim, ne nativní podepsaná aplikace.

### macOS (DMG)

1. Otevři `AstroLab-macOS.dmg`.
2. Přetáhni **AstroLab** do **Applications**.
3. Control-click → **Open** (první spuštění).
4. Potvrď **Open** v Gatekeeper dialogu.
5. Pokud macOS stále blokuje, otevři **System Settings → Privacy & Security** a zvol **Open Anyway**.

> Aplikace je ad-hoc podepsaná, ale **není Apple-notarizovaná**. Gatekeeper ani jiné systémové zabezpečení nevypínej.

## První kroky

Po otevření dashboardu:

1. **Téma** — tmavé / světle přes ikonku Slunce v pravém horním rohu nebo v Nastavení.
2. **Studijní plán** — 12 týdnů; každý týden můžeš označit jako `todo`, `in-progress` nebo `done`.
3. **Projekty** — sleduj aktivní, plánované, dokončené a pozastavené projekty s procentem pokroku.
4. **Úkoly** — kanban (todo / doing / done), priority, termíny.
5. **Výzkum** — deník, knihovna papírů/knih, pozorování.

## Data a zálohy

Všechna data jsou uložena v localStorage pod klíčem `astrophysics-dashboard-v3`.

### Export

1. Otevři **Nastavení** (ozubené kolo).
2. Klikni **Exportovat** → stáhne se `astrophysics-backup.json`.

### Import

1. Otevři **Nastavení**.
2. Klikni **Importovat** → vyber soubor `astrophysics-backup.json`.
3. Potvrď.

### Reset

V Nastavení je i možnost **Vymazat všechna data** (nevratné).

## Nastavení

- **Téma** — světlé / tmavé.
- **Zobrazit 3D hloubka** — zapne vizuální vrstvy (povoleno jen na desktopu).
- **Účet AstroLab** — volitelné, viz [Workspace Sync](guides/user/sync.md).
- **Export / Import / Reset** — zálohy a obnova.

## Funkce

Podrobnosti k jednotlivým stránkám viz [Přehled dashboardu](guides/user/dashboard.md).

- **Laboratoř (Lab)** — kalkulačky, jednotky, konstanty, workbench.
- **Viz lab** — orbitální simulátor, HR diagram, světelné křivky, spektra, kosmologie.
- **Žebříček vzdálenosti** — 5 příček paralaxa → Hubbleův tok, 11 kontrol.
- **Učení (Learn)** — kvízy s SRS, glosář EN+CS, částice, časová osa.
- **Workspace Sync** — ruční ukládání a obnova dat mezi zařízeními (vyžaduje server).
