# Laboratoř a Výzkum: od vstupu k ověřitelnému záznamu

**Cíl:** Člověk, který otevře záznam za měsíc, pozná původ hodnot, zopakuje výpočet ze stejných vstupů a odliší vlastní měření od vzoru či modelu.

**Výchozí stav:** `main` na `546868b`, 12. 12. 2026. Toto je plán vývoje webové aplikace, ne stav nasazení ani [studijní plán](../roadmap.md). Zaškrtnutí znamená ověřený výsledek, ne rozpracovanou větev. Při dokončení kroku připojit PR, test a omezení.

**Architektura:** Jedna čistá funkce připraví data pro graf, tabulku i stažení. Komponenta přidá lokalizaci a řízení stavu; nový formát nevyžaduje server. Poznámky dál používají existující úložiště. Rozšířit jednotlivé přístroje, nezavádět druhý editor, grafickou knihovnu ani paralelní kopii dat.

**Prostředí:** React, TypeScript, Zustand, KaTeX, Vitest a Playwright. [Vizuální a přístupnostní specifikace](../design/OBSERVATORY-ATLAS.md). Cesty v dalších sekcích jsou vůči `webapp/`.

## Kde začít

| Co už funguje | Konkrétní riziko v dnešním kódu | Pořadí |
| --- | --- | --- |
| `/lab?tab=analyza`: časová osa, tabulka, klávesový kurzor, Markdown se zpracovanými daty | `1,25;12,50` se načte jako čas 1 a magnituda 25. Prázdná buňka může vytvořit nulu. Nad 20 000 bodů se čtení tiše zastaví. | L1 |
| `/lab` a `?tab=workbench`: vzorec a uložení výsledku | `CalcCard` rozhoduje podle českého začátku textu „Chyba“, i když výpočet může selhat s jinou zprávou. | L2 |
| `/research`: editor TeXu, tagy, filtry, import a export Markdownu | `NotesTools` přidává každý načtený záznam rovnou. Přerušení nebo opakování importu není přehledné. | R1 |
| `/lab?tab=pozorovani` a `/research?tab=pozorovani`: plán noci a záznam | Výchozí den používá UTC i v místním deníku. Plán není pozorování a chybějící údaje nejsou měření. | R2 |
| Knihovna, zdroje, radar, `/research?tab=export` | Dva formátovače BibTeXu se liší. Ruční formulář vkládá ukázku, nahrazuje neplatný rok letošním a nerozlišuje kolize klíčů. | R3 |
| Vzorce, spektrum, model hvězdy, uložené studijní materiály | Zápis jednotek, původ a čitelnost je nutné ověřit i po změně hodnoty, jazyka či šířky. | L3, Q |

**Závislosti:** L1 jako první samostatná oprava. L2 a R1 lze ověřit samostatně, potom společně na trase výpočet → poznámka → export → import. R2 a R3 na sobě nezávisí. L3 navazuje na L2. Q uzavírá všechny větve. Rozdělit podle ověřitelných výsledků, nikoli podle počtu commitů.

## Společná pravidla

- Zachovat záložky a jejich URL v `src/pages/LabPage.tsx` a `src/pages/ResearchPage.tsx`. Úprava přístroje nesmí přepsat cizí parametry URL, studijní postup ani jiné záznamy.
- Vzorce a vědecké značky přes `MathFormula`, text se vzorci přes stávající Markdown/KaTeX. Krátká osa SVG má čitelný ekvivalent s jednotkou mimo obrázek. Výstup nesmí záviset pouze na barvě nebo ukázání myší.
- Česká i anglická verze. Strojové hodnoty při exportu bez lokalizovaného zaokrouhlení; zobrazované zaokrouhlení přiznat. Neodhadovat chybějící časovou jednotku, chybu měření, rok ani souřadnice.
- Data z editoru se automaticky neodesílají, nevkládají do URL ani do diagnostiky. Ukládání pouze na výslovnou akci v aplikaci. Ukázky, měření, výpočty a citace viditelně odlišit.
- Bez změn hlavní navigace, katalogu, Observatoře nebo studijního atlasu. Stávající čtečka NICER je pouze regresní kontrola. Stávající porovnání H4 vyžaduje samostatné věcné ověření, není to ověřený závěr tohoto plánu. Žádné nové analýzy, výsledky, odhady či změny souborů s daty NICER. Studio zůstává mimo rozsah.

## L1 · Správný import světelné křivky a dohledatelné vynechání řádků

**Vlastník dat:** `src/lib/surge/lightcurve.ts`. **Rozhraní:** `src/components/surge/LightcurveLab.tsx`. **Testy:** nový `src/lib/surge/__tests__/lightcurve.test.ts`, stávající `src/components/surge/__tests__/LightcurveLab.test.tsx`, `e2e/19-lightcurve-reproduction.spec.ts`, `e2e/24-lightcurve-chart-a11y.spec.ts`.

- [ ] Nejprve zachytit chyby testem. Z `time;mag`, `1,25;12,50`, `1,50;12,40` musejí vyjít dva body, průměr 12,45 a populační odchylka 0,05 mag. Řádky `,12.5` a `2,` odmítnout, `0,0` přijmout.
- [ ] Přidat `analyzeLightcurveCsv(text: string)` vracející zpracované body, počet chybných řádků, první chybné číslo řádku, je-li známé, a počet platných bodů nad limitem. `parseLightcurveCsv` zůstane kompatibilní pro čtenáře pole bodů. Prázdné řádky a známou hlavičku nepočítat za chyby. Přijmout desetinnou čárku u středníku a tabulátoru; nejednoznačné sloupce nehádat.
- [ ] Ponechat prvních 20 000 platných měření ve vstupním pořadí a teprve je stabilně seřadit podle času. Otestovat 19 999, 20 000 a 20 001 bodů, vadný řádek za limitem, shodné časy, záporná čísla, exponent, BOM, CRLF a soubor bez hlavičky.
- [ ] V případě ztrát zobrazit u dat stručný souhrn, postup opravy a stejný počet vynechaných řádků v souboru `svetelna-krivka-README.md`. Do souboru nepatří obsah odmítnutých řádků. Při změně vstupu přepočítat i upozornění; prázdný výsledek nemá graf ani aktivní stažení.
- [ ] Přes skutečný výběr souboru a klávesnici stáhnout Markdown. Znovu vložit jen jeho CSV: pořadí, počet a statistiky musí souhlasit, stará varování zmizí. Vzorová křivka beze změny. Síť ani uživatelský účet nejsou potřeba.

**Hotovo:** každý neprázdný datový řádek je buď v použité sadě, chybný, nebo nad limitem. Žádný řádek beze stopy nezmění výsledek. Kontrola: `npm test -- lightcurve LightcurveLab labAxes` a oba uvedené scénáře Playwright.

## L2 · Do zápisníku se smí uložit jen platný výpočet

**Soubory:** `src/components/lab/{CalcCard,Calculators,WorkbenchCalcs}.tsx`, `src/components/lab/__tests__/CalcCard.test.tsx`, `src/lib/astro/__tests__/science-battery.test.ts`, `e2e/21-note-card-math.spec.ts`.

- [ ] Napsat test pro zápornou či prázdnou poloosu, nečíselný vstup, neplatný definiční obor a platný nulový výsledek. V obou jazycích ověřit počet poznámek před pokusem o uložení a po něm.
- [ ] Předávat výsledek jako typ `{ ok: true; text: string; note: string } | { ok: false; message: string }` místo rozpoznávání chyb podle přeloženého textu. Opravit současně obě rodiny volajících, bez druhé implementace fyziky. Přestože lze zobrazit chybu, neplatný stav nesmí volat `addNote`.
- [ ] V platném záznamu uchovat název přístroje, rovnici v TeXu, vstupy s jednotkami, výsledek a hranici použité aproximace. Po změně hodnoty zrušit potvrzení předchozího uložení.
- [ ] Ověřit Keplerův přímý i zpětný výpočet na stejných konstantách. Uložit, přejít do Výzkumu, nalézt podle tagu, prohlédnout vzorec a po obnovení ověřit stejný záznam. Nevyžadovat shodu zkráceného výstupu s plnou přesností výpočtu.

**Hotovo:** žádná chybová hláška se neuloží jako vědecký výsledek; z uložených vstupů lze získat hodnotu v mezích poslední zobrazené číslice.

## R1 · Vratný import a přenositelná poznámka

**Soubory:** `src/lib/research/noteFile.ts`, `src/components/research/{NotesTools,NoteRecord,WritingField,MarkdownPreview,DiaryPanel}.tsx`, `src/pages/ResearchPage.tsx`, nový `src/lib/research/__tests__/noteFile.test.ts`, `src/components/research/__tests__/NotesTools.test.tsx`, nový `e2e/research-import.spec.ts`.

- [ ] Zachytit zpětné načtení poznámky obsahující české znaky, TeX, vlastní nadpis, oddělovač, zpětné lomítko, tagy a datum. Rozlišit prázdný soubor od prostého textu bez nadpisu. Staré exporty musí zůstat čitelné.
- [ ] Před prvním zápisem ukázat počet položek, ukázku titulů, přesné shody a volbu zrušit. Stejný název s jiným obsahem není duplicita. Nepřepisovat existující ID; import nesmí vymazat rozpracovanou poznámku ani deník.
- [ ] Vyzkoušet načtení stejného souboru podruhé, chybu čtení, zrušení a návrat fokusu. Export všech položek při zapnutém filtru musí předem uvést skutečný rozsah. Markdown není úplná záloha aplikace.
- [ ] Společný test s L2: jeden výpočet vyexportovat, v čistém kontextu importovat a znovu ověřit vzorec, jednotky i hodnoty. U neplatného TeXu zachovat čitelný původní text, nikoli prázdné místo.

**Hotovo:** náhled a zrušení nic nezapisují. Po potvrzení přibude právě oznámený počet poznámek. Filtrace ani změna záložky nepřeruší otevřenou editaci.

## R2 · Pozorovací noc není záznam pozorování

**Soubory:** `src/components/surge/{NightPlannerPanel,EphemerisPanel,SatellitePanel,SnrCalculator}.tsx`, `src/components/research/ObsLogPanel.tsx`, `src/lib/surge/{moon,ephemeris,observing,snr}.ts`, nový `e2e/observing-night.spec.ts`.

- [ ] Ověřit místní datum po půlnoci v pásmu Europe/Prague v létě i zimě, přes přechod letního času a při změně pásma. Oddělit uložené kalendářní datum od časů zobrazených v UTC. Staré záznamy neposouvat.
- [ ] Validovat datum a fyzikální rozsahy souřadnic před výpočtem či uložením. Testovat bílou noc, celodenní tmu, chybějící vstup a nulový signál; nepředstírat přesnou efemeridu ani dostupnost cíle.
- [ ] Při případném přenosu do deníku přenést jen návrh, nikdy předvyplněný úspěch. Ověřit, že uložený částečný i neúspěšný výsledek přežije obnovení a zrušené smazání.

**Hotovo:** časový rámec je u každého času zřejmý; výběr data nebo výpočet sám nevytvoří pozorování. Prázdný objekt nebo datum neprojdou.

## R3 · Čitelný původ zdroje a použitelný BibTeX

**Soubory:** `src/components/research/{LibraryPanel,ExternalsPanel,ResearchRadarPanel}.tsx`, `src/components/surge/JournalExportPanel.tsx`, `src/lib/research/citations.ts`, `src/lib/surge/journal.ts`, `src/lib/surge/__tests__/journal.test.ts`, nový `e2e/research-citations.spec.ts`.

- [ ] Ověřit knihu a článek stejného autora ve stejném roce, diakritiku, chybějící rok, DOI, arXiv ID, URL a nevyvážené složené závorky. Neplatný rok nenahrazovat dnešním; neúplný záznam vysvětlit.
- [ ] Sjednotit pravidla pro klíče a citlivé znaky obou exportérů. Rozlišit `@book` a `@article`, zachovat existující identifikátory a řešit kolize stabilními příponami. Ukázku nezahrnout do uživatelských citací bez výslovného výběru.
- [ ] U uložených titulů rozlišit ruční zápis, převzaté údaje a externí odkaz. Ověřit přístup bez sítě, prázdnou knihovnu a chybějící URL. Tisk, náhled i stažený soubor musejí odkazovat na stejnou sadu.

**Hotovo:** počty a obsah náhledu souhlasí se staženým `.bib`; žádná podvržená metadata ani duplicitní klíče. Kontrola v obou jazycích, bez požadavku na živé vyhledávací služby.

## L3 · Čitelné jednotky a přesnost napříč přístroji

**Soubory:** `src/components/lab/{ConstantsPanel,UnitConverter,BlackbodyChart,LabPlot,SurfaceLab}.tsx`, `src/components/surge/SpectralLinesPanel.tsx`, `src/components/lab/labAxes.ts`, `src/styles/{laboratory,notebook,surface-lab}.css`, `src/lib/i18n/dict-w6-{lab,research,surge}.ts`.

- [ ] Projít popisky, jednotky, hlavičky, vzorce i nápovědy. Při změně jazyka se nesmějí změnit body ani resetovat fyzikální vstupy. Nedoplňovat zdroj, verzi konstanty nebo přesnost, pokud nejsou doloženy.
- [ ] Na krajích rozsahu spektra (500 a 40 000 K) odlišit maximum mimo zobrazenou oblast od maxima vzorku. Ověřit 120 vzorků proti tabulce, přesné hodnoty při pohybu kurzoru a výběr Home/End. Převody zkontrolovat v obou směrech.
- [ ] Model hvězdy a existující čtečka zůstávají oddělené. Udržet upozornění na modelovou povahu, stávající zdroje, místní stažení a návrat na přístroj. Žádný výpočet nevydávat za nový výsledek z pozorování.

**Hotovo:** matematiku lze číst i bez obrázku, rozbalená tabulka neodřízne poslední řádek, kurzor a zvýraznění vždy ukazují stejný vzorek. Platí také při vysokém kontrastu, omezení pohybu a ovládání dotykem.

## Q · Uzavření a předání

Každý krok začíná reprodukcí chyby nebo chybějícího chování, pokračuje nejmenší opravou a končí opakovaným testem. Pro relevantní části spustit z `webapp/`:

```sh
npm run lint
npm test
npm run build
npm run e2e -- e2e/19-lightcurve-reproduction.spec.ts e2e/24-lightcurve-chart-a11y.spec.ts
npm run e2e -- e2e/21-note-card-math.spec.ts e2e/observatory-atlas.spec.ts
npm run e2e -- e2e/06-math-layout-install.spec.ts e2e/15-route-a11y.spec.ts
npm run e2e -- e2e/09-offline-pwa.spec.ts
npm run qa:screenshots
```

- [ ] Přidat nové scénáře R1, R2, R3 do závěrečného běhu. Výchozí i změněný stav projít na 320, 360, 390, 768, 1024, 1280 a 1440 px, světlé i tmavé schéma, česky i anglicky. Vzorce a tabulky smějí rolovat lokálně, dokument ne.
- [ ] Ověřit skutečnou produkční sestavu lokálně po prvním načtení a následném odpojení. Otestovat prázdný stav, chybu, obnovu, opakované stažení, návrat fokusu a návrat do rozpracované práce. Zkontrolovat obsah staženého souboru, nestačí existence tlačítka.
- [ ] Vizuální rozdíl porovnat s výchozí revizí ve stejném prohlížeči. Referenci nepřepisovat jen kvůli zelenému testu. Uvést případné předchozí chyby, neprovedené kontroly a rizika.
- [ ] Za dokončený vývoj označit jen ověřené kroky bez regrese a bez ztráty starých záznamů. Zvlášť uvést stav PR, revizi na `main` a skutečně dostupnou verzi na betě. Selhání nebo limit hostingu není důvod k opakovanému vynucení nasazení.
