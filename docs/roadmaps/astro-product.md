# AstroPhysics: produkt a rozhraní webu

**Cíl:** Čtenář na telefonu i počítači dokáže dohledat konkrétní údaj od grafu ke zdroji, vrátit se k rozdělanému studiu a rozpoznat, co je pozorování, model a co ukázkový obsah.

**Výchozí stav:** 12. 12. 2026, `main` [546868b](https://github.com/Dawe583/AstroPhysics/commit/546868b46c47e973b1d8830f6dbb3b1362f0a484). Plán popisuje další práci, ne již vydané funkce. [Observatory Atlas](../design/OBSERVATORY-ATLAS.md) zůstává vizuálním zadáním. [Studijní kurikulum](../roadmap.md) ani uživatelská stránka `/roadmap` nejsou vývojový backlog.

**Architektura:** React, TypeScript, React Router a Zustand ve `webapp/`; lokální datové soubory, KaTeX, SVG a CSS. Jeden stav pro jeden výběr, odvozené pohledy bez duplikace hodnot. Všechny cesty níže kromě odkazů na dokumentaci jsou vůči `webapp/`. Testy: Vitest a Playwright.

## Co už funguje a co zbývá

| Oblast | Dnešní chování | Cílový stav |
| --- | --- | --- |
| Pozorování `/` | Kurzor sleduje 1 088 vzorků, tabulka ukazuje každý 64. a minimum, tedy 18 řádků. | Každý vzorek lze přesně vybrat a přečíst i bez tažení. |
| Navigace | 13 sekcí v panelu a nabídce, čtyři denní zkratky, další tři cíle v příkazové paletě. | Stejné názvy, ikony a cíle ve všech vstupech, včetně obnovy po poškození uložených zkratek. |
| Dnes a studium | Fronta úkolů, časovač, náhled týdne a opakování fungují odděleně. | Uživatel z přehledu otevře konkrétní týden a pokračuje bez náhodné změny stavu. |
| Katalogy | Planety a události mají vlastní čtečky a zdroje, výběr je lokální stav stránky. | Odkaz po obnovení otevře tentýž záznam, čtenář rozliší chybějící údaje a odhady. |
| Prezentace a přístupnost | Existují světlý a tmavý atlas, vyšší kontrast, lokální písma a snímkové testy. | Stejná čitelnost a ovladatelnost i při zvětšení, bez animací nebo úložiště a v obou jazycích. |

**Hranice:** Tato větev práce řeší prezentaci a obsluhu, ne nové vědecké výpočty, autentizaci nebo migraci dat. Laboratoř, vizualizace a Výzkum mají vlastní plán. Zde se testují jen jejich vstupy a návrat do navigace; změny sdílených komponent se domluví předem. Studio je mimo rozsah. Výzkum NICER nepokračuje v rámci produktových úprav.

## Pořadí a závislosti

Začít P1: přináší přesnost i ovládání dotykem bez zásahu do sdíleného rámce. P2 a P3 lze připravit nezávisle. P4 navazuje na P2, P5 na P3, P6 využije pravidla P1 a P2. P7 uzavírá výslednou sestavu, nikoli součet výsledků izolovaných větví. Každý bod má samostatnou kontrolu a vratnou změnu. Před úpravou reprodukovat mezeru testem, po ní ověřit pozitivní i chybový průchod. Odškrtnout až s odkazem na změnu a důkazem.

### P1 · Přesná čtečka skenu TRAPPIST-1 b

**Soubory:** `src/pages/ObservatoryPage.tsx`, `src/components/observatory/EpochInspector.tsx`, nová `src/components/observatory/EpochTable.tsx`, `src/styles/transit.css`. Použít stávající `src/components/ui/CatalogueTable.tsx`; zdroj `src/data/trappist1-b-fold.json` pouze číst.

- [ ] V novém `e2e/epoch-table.spec.ts` doložit, že nelze vybrat libovolnou zkoušku z textové tabulky. Zkontrolovat proti zdrojovým polím, ne proti textu z grafu.
- [ ] Přesunout jediný index vzorku do `EpochScanChart`. Graf i tabulka dostanou `sample: number` a `onSelect: (index: number) => void`. Interní index od nuly, číslování pro člověka od jedné. Změna řádku, posun kurzoru i návrat k minimu musí souhlasit v obou směrech.
- [ ] Ponechat stávající rozbalovací sekci. Zobrazit po 16 řádcích, nabídnout přímý skok na číslo zkoušky a pohyb mezi bloky. Aktivní řádek označit slovně nebo značkou i bez barev. Při prázdném, desetinném či neplatném vstupu neměnit volbu. Posun a změnu toku uvést se znaménkem, chybu zvlášť, přesnost 5/6/6 desetinných míst.
- [ ] Pokrýt zdrojem všech 1 088 indexů bez duplicit. Prověřit přechod 16/17, první a poslední řádek, návrat na č. 622 (+154,20528 min; −0,961041 %; chyba 0,098803 %), změnu jazyka a zavření/otevření. Nula minut není vzorek; katalogový výsledek zůstane samostatně. Zachovat nejistoty a výhradu k fázi vybrané ze stejných dat.
- [ ] Ověřit `e2e/observatory-atlas.spec.ts`, `e2e/28-observatory-recent-source-link.spec.ts` a snímky domovské stránky. Žádné automatické rolování mimo čtečku při změně kurzoru.

### P2 · Jeden rámec, stejné názvy a bezpečný pohyb

**Soubory:** `src/components/layout/{Shell,DockBar,MenuSheet,CommandPalette,Topbar,AtlasIcon}.tsx`, `src/lib/icons.ts`, `src/lib/motion.ts`, `src/styles/{tokens,atlas,high-contrast}.css`.

- [ ] Přidat testy pro čtyři uložené zkratky obsahující duplicitu, neplatnou cestu nebo `/settings`. Přijmout jen čtyři různé platné cíle, jinak bezpečně obnovit výběr. Neměnit denní pořadí platné sady. Při zakázaném úložišti zůstanou dostupné čtyři odkazy a tlačítko Menu.
- [ ] Sjednotit popisky a piktogramy tras do společného seznamu. Krátký viditelný název na telefonu je přístupný název; dlouhý je popis. Paleta navíc najde `/prehled`, `/systems` a `/gw` s diakritikou i bez ní. Nepřidávat další knihovnu ikon.
- [ ] Používat jeden mosazný akcent pro výběr, jinou čáru pro data, viditelné obrysy a reliéf jen na akcích. Text Source Serif 4, ovládání IBM Plex Sans, měření JetBrains Mono. Změnu vysvětlit krátkým přechodem 150–300 ms, ne pohybem pozadí. Při omezení pohybu vypnout i posun, pružinu a postupné náběhy v paletě; zachovat okamžité zvýraznění.
- [ ] V `e2e/02-mobile-dock.spec.ts`, `03-desktop-dock.spec.ts` a `16-command-palette-a11y.spec.ts` ověřit Escape, návrat fokusu, průchod Tab/Shift+Tab, přechod přes breakpoint s otevřenou nabídkou a výběr cíle s přenosem fokusu do hlavního obsahu.

### P3 · Dnes vede ke konkrétnímu týdnu

**Soubory:** `src/pages/{OverviewPage,StudiesPage,TasksPage}.tsx`, `src/components/planner/{TodayPanel,TaskDue,FocusTimer}.tsx`, `src/components/studies/StudyWeekIndex.tsx`, `src/styles/daily-ledger.css`.

- [ ] Odvodit z týdnů v pořadí plánu první rozpracovaný, jinak první nezačatý. Ukázat jeho název a cíl. Odkaz `/studies?week=<id>` otevře správný náhled i po přeskládání týdnů. Při chybném ID použít výchozí náhled. Při dokončeném nebo prázdném plánu nabídnout přehled, ne smyšlený další týden.
- [ ] Rozlišit náhled a potvrzení dokončení. Návrat z týdne nesmí přepsat plnění, známky, úkoly ani časovač. Označit ukázkový obsah. Sjednotit význam filtrů Teď, Později a Po termínu s `/tasks`; zachovat pět položek a cestu ke zbytku.
- [ ] V novém `e2e/today-continuation.spec.ts` testovat prázdný, ukázkový i vlastní plán, více běžících týdnů, místní půlnoc a úkol bez data. Přidat průchod od klávesnice přes náhled a zpět. Znovu spustit `e2e/13-focus-timer.spec.ts` a `e2e/18-weekly-reflection.spec.ts`.

### P4 · Katalog, na který lze odkázat

**Soubory:** `src/pages/{SystemsPage,GwEventsPage}.tsx`, `src/components/catalogue/{RecordPicker,GwRecord,CatalogueDesk}.tsx`, `src/components/catalogue/records.ts`, `src/styles/{catalogue-desk,source-ledgers}.css`.

- [ ] Do `e2e/10-systems.spec.ts` a `e2e/11-gw.spec.ts` přidat obnovu odkazu s ID obsahujícím mezeru, znaménko plus nebo podtržítko. Použít `URLSearchParams` s klíči `planet` a `event`, ponechat ostatní parametry. Platný výběr podle ID přežije třídění; neznámé ID zobrazí srozumitelnou informaci a výchozí záznam.
- [ ] Propojit adresu, tabulku, předchozí/další záznam a graf. Při každém kroku nepřidávat historii; zachovat klasické Zpět a odkaz na zdrojový řádek. Při posunu do posledního sloupce ponechat identifikátor objektu viditelný.
- [ ] Zkontrolovat známou a neuvedenou chybu, tranzitní poloměr proti odhadu z hmotnosti, horní a dolní mez i chybějící zbytek po splynutí. Nedopočítávat nuly. Ponechat odložené načtení grafu a ověřit tabulku i před jeho načtením.

### P5 · Učení, plán a podpůrné stránky

**Soubory:** `src/pages/{LearnPage,ScientificAtlas,LadderPage,ScaleIndex,RoadmapPage,ProjectsPage,ResourcesPage,SettingsPage,InstallPage,NotFoundPage}.tsx`, `src/components/SupportDesk.tsx`, `src/styles/{study-atlas,study-scales,fieldbook,support-desk}.css`.

- [ ] Umožnit obnovení konkrétního tématu kvízu přes `/learn?tab=quiz&topic=<id>`. Chybná hodnota nesmí vynulovat uložený plán opakování. Náhled, odkrytí odpovědi a známkování zůstanou samostatné kroky. Ověřit v `e2e/12-learn.spec.ts`, včetně návratu fokusu a tématu bez karet k opakování.
- [ ] U žebříčku vzdáleností, atlasu a milníků testovat navigaci Home/End a šipkami, výsledek se správnou jednotkou a nezměněný postup po náhledu. Zachovat cíle do Laboratoře a Výzkumu bez zásahu do jejich vnitřních obrazovek.
- [ ] Pro projekty, úkoly a knihovnu rozlišit prázdnou sbírku od prázdného výsledku filtru. Umožnit zrušení filtru jednou akcí. Prověřit dlouhý název, návrat po zrušení editace a odebrání položky pouze v testovacím profilu.
- [ ] Ověřit návrat z neznámé adresy, odlišení zálohy od resetu a skutečnou dostupnost instalace. Bez výzvy prohlížeče zobrazit ruční postup. Registrovaný service worker neznamená uložené stránky. Rozšířit `e2e/06-math-layout-install.spec.ts` a `e2e/15-route-a11y.spec.ts`.

### P6 · Vědecká sazba, zdroje a jazyky

**Soubory:** `src/pages/ObservatoryPage.tsx`, `src/components/observatory/TransitPlate.tsx`, `src/components/ui/{MathFormula,MathText}.tsx`, `src/lib/i18n/translations.ts`, `src/styles/observatory.css`.

- [ ] Oddělit přeložitelné popisky posledních výsledků od původního znění. Ponechat původní citace, URL, status a nejistotu; nepřeložený český úryvek označit jazykem. V EN nesmí zůstat české ovládací prvky. Obrázek hvězdy je ilustrace, nikoli snímek TESS.
- [ ] Jednotky, indexy, intervaly a rovnice vykreslit přes KaTeX a nabídnout mluvený popis. Krátké značky v SVG doplnit plným zápisem mimo graf. Neparsovat identifikátory a URL jako matematiku. Nevyměňovat pozorovaná data za zaokrouhlené popisky.
- [ ] Prověřit `e2e/20-i18n-en.spec.ts`, `e2e/06-math-layout-install.spec.ts` a `e2e/28-observatory-recent-source-link.spec.ts`: obě desetinné konvence, funkční zdrojové odkazy, žádný neočekávaný náhradní text KaTeX a žádné splývání mezí s centrální hodnotou.

### P7 · Kdy je rozhraní hotové

- [ ] Projít všech 16 tras z `src/App.tsx` a neznámou cestu na 320, 360, 390, 768, 1024, 1280 a 1440 px. Ověřit češtinu i angličtinu, světlý a tmavý motiv, zvýšený kontrast, omezení pohybu a zvětšení na 200 %. Uvést, co je jen simulace a co prošlo na fyzickém zařízení.
- [ ] Bez vodorovného posunu celé stránky, bez skrytého fokusu pod lištou, bez akce dostupné pouze na hover. Primární dotykové cíle nejméně 44 × 44 CSS px. Běžný text minimálně 4,5 : 1, významné ovládací prvky a obrysy 3 : 1. Široké tabulky a matematika jen v lokálně posuvné, pojmenované oblasti.
- [ ] Zkontrolovat čerstvý profil i uložená data, nedostupné úložiště, návrat z offline režimu a oba vstupy `/lab?tab=star`, `/research?tab=nicer`. U všech změněných obrazovek porovnat výchozí i změněný stav. Před úpravou referenčního snímku posoudit rozdíl, neaktualizovat hromadně.
- [ ] Z kořene repozitáře spustit `git diff --check`. Ve `webapp/` provést níže uvedenou sadu v čistém prostředí. Neúspěchy opakovat na nezměněném základu, uvést konkrétní testy a nepovažovat přeskočené za úspěšné.

```sh
npm ci
npm run lint
npm test
npm run build
node scripts/check-science.mjs
node scripts/check-contrast.mjs
npm run e2e -- --project=chromium
# Samostatný terminál pro sestavenou aplikaci:
npm run preview -- --port 4173 --strictPort
# Při běžícím preview:
PWA_PREVIEW_URL=http://localhost:4173 npm run e2e -- e2e/09-offline-pwa.spec.ts
```

**Výstup kontroly:** odkaz na PR, SHA základu a kandidáta, výsledky testů, ukázka na mobilu a desktopu, otevřená omezení a postup vrácení změny. Schválený PR, sloučený commit a nasazená beta jsou tři různé stavy. Vydání ověřit zvlášť podle SHA a skutečného průchodu na betě; limit hostingu neobcházet sérií pokusů.
