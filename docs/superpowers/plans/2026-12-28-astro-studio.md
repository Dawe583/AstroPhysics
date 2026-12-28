# AstroPhysics • Od pozorování k vlastnímu experimentu

**Doporučený další krok** je převést jednu existující simulaci z nabídky samostatných nástrojů na propojené pracoviště. Začal bych Keplerovou dráhou. Uživatel klikne na nejnižší bod grafu rychlosti, planeta se zastaví v apocentru a výpočet vysvětlí, proč tam letí nejpomaleji. Stejná interakce se pak hodí pro tranzit, spektrum i gravitační vlnu.

[Interaktivní návrh Keplerova studia](../../design/kepler-studio.html) je samostatný soubor pro prohlížeč. Na GitHubu ho stáhni přes Download raw file. Funguje lokálně bez serveru a knihoven. Návrh ukazuje projekci dráhy, skutečný výpočet rychlosti a tři různé režimy. Není součástí produkčního menu.

## Co už funguje

| Místo | Co vyzkoušet | Hranice interpretace |
| --- | --- | --- |
| `/` | Atlas čtyř planet, ovládání kamery, grafy NOAA a články z Crossref a Spaceflight News API | Planety nejsou ve vzájemném měřítku. Čas přístupu není čas měření. |
| `/gallery` | 29 dohledatelných scén, náhledy, pět kategorií, rychlost 0,25–4×, režim soustředění a odkazy na konkrétní scénu | Katalog dříve ukazoval 19 z 28 scén. Nyní rozlišuje výpočet, ilustraci, schéma a hypotézu. |
| `/gallery?model=prehled` | Otočit spirální galaxii na hranu a sledovat výduť. Disk, jádro a plyn tvoří dohromady 90 000 částic. | Generovaná struktura, bez výpočtu gravitační evoluce. |
| `/gallery?model=interior` | Porovnat pět vrstev v otevřeném řezu | Úhlová výseč dříve mířila od kamery. Tloušťky nejsou profilem Země. |
| `/studio/sandbox?model=clock` | Měnit rychlost zrcadel a sledovat dráhu fotonu. Při 0,6 c trvá cyklus 2,5 s v laboratoři a 2 s na hodinách. | Model speciální relativity v inerciální soustavě. Svislá vzdálenost zrcadel je jedna světelná sekunda. |
| `/studio/math` | Vybrat Lorentzův faktor a sledovat stejnou geometrii jako v simulátoru | Skutečná snímková frekvence neurčuje fyzikální výsledek. |

## Tři návrhy rozhraní nad stejným experimentem

1. **Scéna** pro objevování a prezentaci. Vodorovný pás času, ovladač rychlosti a maximálně tři sledované hodnoty. Dvojklik na těleso z něj udělá střed kamery, klávesa F provede totéž po výběru. Návrat obnoví i původní orientaci. Připnuté popisky zmizí za povrchem tělesa.
2. **Analýza** jako základní pracovní režim. Vlevo prostorový model, vpravo vstupy s jednotkami, pod nimi graf přes celou šířku. Jediný kurzor řídí graf, čísla i projekci. Složka „Jak počítáme“ ukáže rovnici, předpoklady, původ dat a chování v krajním případě. Na telefonu jsou po sobě scéna, čísla, čas, graf a skládací parametry.
3. **Výuka** pro ověřování předpovědí. Nejdřív jedna otázka, pak pokus a vysvětlení. Chybná odpověď nastaví scénu na zvolený stav a dovolí porovnat druhý extrém. Do opakování se ukládá jen výslovně dokončená úloha.

**Vizuální zadání.** Cambridge u [crazy](https://dictionary.cambridge.org/dictionary/english/crazy) zahrnuje nezvyklost a silné zaujetí. [Extremely](https://dictionary.cambridge.org/dictionary/english/extremely) zesiluje míru, české [krajní](https://ssjc.ujc.cas.cz/search.php?heslo=krajn%C3%AD&hsubstr=no) má i význam nejvyšší. Praktickým důsledkem je jedna mimořádná interakce v každém přístroji. U pulsaru má při průchodu kužele zornou přímkou vzniknout pulz v grafu. U spektrometru se posunutá čára spojí se svou laboratorní vlnovou délkou. U srážky galaxií mají zůstat vidět slapové ohony i po zastavení času.

## Jednotný vizuální systém

| Prvek | Návrh a pravidlo |
| --- | --- |
| Plochy | Tmavá obloha #070A12, panel #101521, linka #273043. Ve světlém režimu bílé ovládání a tmavé pozorovací pole. Fotografie a vlastní světlo hvězd pouze ve scéně. |
| Barva dat | Levandule #BAB6FF označí aktivní volbu, azurová #81E5EE měření, jantarová #FFBD72 výpočet. Data navíc odlišit kruhy, čárou a šrafováním. Ověřit i ve stupních šedi. |
| Písmo | Manrope pro navigaci a názvy, IBM Plex Sans pro texty a větší sady čísel, JetBrains Mono pro čas, katalogová ID a jednotky. Source Serif ponechat pro delší čtení. KaTeX pro matematiku, bez převodu vzorců na obrázek. |
| Rozměry | Mřížka po 4 px. Vnitřní mezery 8, 12, 16, 24 px. Ovládací prvky alespoň 44 px. Boční panel 300–360 px. Při šířce scény pod 460 px přesunout přístroje pod ni. |
| Ikony | Phosphor duotone pro domény, Lucide pro akce, vlastní glyfy pro interferometr, čočku, spektrální čáry, barycentrum a zákryt. Jedno sloveso, stejná ikona i klávesa napříč moduly. Aktivní stav zachovat i při vypnutých barvách. |
| Pohyb | Změna volby 140 ms, změna panelu 220 ms, orientace kamery 550–900 ms podle úhlu. Parametry posouvat bez zpoždění. Při omezení pohybu vypnout automatický průlet, paralaxu i záblesky. Simulaci spustí uživatel. |
| Efekty | Záře jen u emisních zdrojů. Referenční značky a texty kreslit až po postprocessingu. Režim měření vypíná bloom, hloubku ostrosti a optické odlesky. Export vědeckého grafu nikdy nepřebírá efekty kamery. |
| Přístupnost | Vše ovladatelné myší, dotykem i klávesnicí. Viditelný fokus, zavření Escape a návrat na spouštěč. Graf má i tabulkový výpis, žádné hlášení každého snímku čtečce. |

### Komponenty podle pořadí využití

| Komponenta | Interakce a stavy | První nasazení |
| --- | --- | --- |
| Časová osa | Krok zpět/vpřed, pauza, posuvník, modelový čas vs. UTC, skok na událost, mezery měření | Dráhy, tranzity, GW |
| Pravítko a sonda | Připnout dva body, Δt, úhlová vzdálenost, tabulka souřadnic, kopírování s jednotkou | Mapa, spektra |
| Volba měřítka | Přepínač skutečného a zvýrazněného poloměru, lišta měřítka, viditelné upozornění na zvětšení | Planety a mise |
| Správce vrstev | Trajektorie, osy, názvy, pole, rezidua, krytí vrstvy a návrat do základu | Galerie, FITS |
| Porovnání A/B | Klonovat experiment, synchronizovat čas a kameru, změnit jediný vstup, zobrazit rozdíl | Halo, světelné křivky |
| Zdroj a nejistota | Původ, verze, pásmo, jednotka, čas, chyba, metoda, kalibrace nebo odkaz na surová data | NOAA, TESS, publikace |
| Záznam experimentu | Uložit vstupy, zvolený čas, verzi metody a náhled. Export JSON, CSV a statické SVG. Import s validací a náhledem změn. | Deník a projekty |
| Vyhledávání | Ctrl/⌘ K hledá planetu, objekt HIP, událost, rovnici, dokument i uložený pokus. Lokální a vzdálené výsledky oddělené. | Celá aplikace |

## Jak posunout realističnost jednotlivých modelů

| Simulace | Další vizuální krok | Jak výsledek ověřit |
| --- | --- | --- |
| Sluneční soustava | Orbitální elementy a efemeridy pro zvolenou epochu, oblačnost, terminátor, zákryty, stíny prstenců na planetě i opačně | Srovnat polohy v identické vztažné soustavě a čase s [JPL Horizons](https://ssd.jpl.nasa.gov/horizons/manual.html). Zapsat střed, epochu, jednotky i korekce světelného času. |
| TRAPPIST-1 | Pohled z dalekohledu a z boku, okrajové ztemnění, průchod disku a integrovaná expozice TESS | Oddělit katalogovou předpověď, skutečné body a model. Při průchodu mimo disk se tok nemění. Neinterpretovat nejlepší posun epochy jako nezávislou detekci. |
| Černá díra | Předpočítaná tabulka odklonu paprsků ve Schwarzschildově geometrii, sekundární obraz disku, řízená expozice | Nejprve nulový spin. Ve slabém poli ověřit 4GM/(bc²), ve vzdáleném pohledu kritický dopadový parametr 3√3 GM/c². Stávající Lens ponechat označený jako aproximaci. |
| Pulsar | Nakloněná magnetická osa, kužel, zorná přímka a fázově svázaný profil pulzu | Bez průniku nevznikne pulz. Ověřit čas průchodu proti nezávislému výpočtu úhlu. |
| Dvojhvězdy a GW | Inspirála a průběh deformace v jednom čase, přepínání H1/L1, nezávislé zobrazení dat a šablony | Převzít segment s příznaky kvality z [GWOSC](https://gwosc.org/). Popsat filtraci, čas GPS, vzorkování a jednotky. |
| Srážka galaxií | Dvě pohybující se jádra a testovací částice v potenciálech, vývoj slapových ohonů, stopa částice | Odlišit současný předepsaný průlet od omezeného gravitačního modelu. Po zmenšení kroku porovnat výslednou polohu jader. |
| Temná hmota | Sférické slupky, hustotní průřezy, synchronní srovnání profilů NFW, Burkert a Einasto s rotační křivkou | Vybraná vzdálenost v grafu musí zvýraznit tentýž poloměr v prostoru. Zveřejnit model disku i výdutě. |
| N těles | Leapfrog v samostatném vlákně, těžiště, stopy, živá relativní odchylka energie | Dvě tělesa porovnat s Keplerem, odstranit pohyb těžiště, popsat změkčovací délku. Sledovat chybu při půlení kroku. |
| Hvězdy a spektra | Vlevo granule a skvrny, vpravo přenos po H–R diagramu, Planckova křivka, Dopplerův posun | Teplota a svítivost musí dávat odpovídající poloměr. Laboratorní čáry dohledat v [NIST ASD](https://physics.nist.gov/asd). |
| Kosmologie | Přepínač vlastních a komovních vzdáleností, minulý světelný kužel a posuvník rudého posuvu | Změna času nemění komovní souřadnice ideálních unášených galaxií. Kontrola [Astropy Cosmology](https://docs.astropy.org/en/stable/cosmology/index.html). |
| Mapa oblohy | Překryvy snímků HiPS, souřadnice kurzoru, zorné pole přístroje, horizont a časová osa noci | Využít [Aladin Lite](https://aladin.cds.unistra.fr/AladinLite/), ohlídat licence přehlídek. Ověřit přechod 0/360°, póly a změnu místního času. |
| Sondy a observatoře | GlTF s pohyblivými panely, osou teleskopu a oblastí záběru. Detailnější geometrie až při přiblížení. | Před stažením zkontrolovat konkrétní licenci a souřadný systém. Chybějící telemetrii značit jako ilustraci. |

## Rozšíření do jedné pracovní aplikace

- **Pozorování.** Z objektu do plánovače noci. Zadání města ručně, poloha zařízení volitelně. Místní čas i UTC, pozorovací okno, výška, fáze Měsíce, vzdálenost od Měsíce, počasí a výstup iCalendar.
- **Zpracování dat.** Přetáhnout FITS nebo CSV, číst hlavičku, vybrat HDU, zobrazit histogram, řezy a lineární, logaritmický či asinh kontrast. Transformace WCS podle [Astropy](https://docs.astropy.org/en/stable/wcs/index.html). Pak aperturová fotometrie s prstencem pozadí, maskou vadných pixelů a odhadem nejistoty.
- **Výzkum.** Z článku otevřít DOI, uložit citaci do knihovny, připojit poznámku z PDF, propojit s experimentem a exportovat BibTeX. Zakázat implicitní nahrávání soukromých poznámek.
- **Živá věda.** Volitelné kanály o rentgenových erupcích, planetkách a nových exoplanetách. Sloučit duplicity přes DOI, zobrazit jazyk, zdroj, čas měření i čas poslední synchronizace. Preprinty označit odděleně od recenzovaných článků. Uložit poslední platnou odpověď každého kanálu spolu s věkem záznamu.
- **Učení.** Otevřít lekci z experimentu a vrátit se do totožného stavu. V mapě znalostí zvýraznit vztah mezi odvozením, modelem, článkem a vlastní poznámkou. V deníku a knihovně ukázat relevantní scénu až na vyžádání, aby při čtení neběželo několik WebGL kontextů.
- **Výstupy.** Režim pro přednášku, jeden odkaz na neosobní parametry pokusu, přenositelný balíček dat s citacemi, zvlášť snímek a zvlášť přesné hodnoty. Sdílený odkaz nesmí obsahovat token, jméno, polohu ani soukromé soubory.

## Realizační plán

Následující pořadí vychází ze závislostí. Každá etapa má vlastní ukázku a ověřitelný výsledek. Cesty níže jsou relativní k `webapp/`. Nové názvy souborů jsou návrhy.

### 1 · P0 · Jeden fyzikální stav pro scénu a graf

- [ ] V `src/components/viz` a `src/lib` najít používaný orbitální výpočet. Přidat testy pro kružnici, elipsu s e = 0,6 a krok přes konec periody. Pro 1 AU a 1 M☉ čekat přibližně 365,26 d a 29,78 km/s na kruhové dráze.
- [ ] Zapojit stávající výpočet do `src/pages/VizPage.tsx` přes společný stav obsahující fyzikální čas, jednotky, parametry a zvolený vzorek. Keplerův prototyp slouží jako kontrolní příklad. Nevytvářet druhý produkční integrátor.
- [ ] Vytvořit `src/components/viz/TimeCursor.tsx`. Klávesnice, graf i animace posílají jedinou změnu času. Kameru oddělit od fyzikálních vstupů. Změna sklonu nesmí měnit rychlost.
- [ ] Přidat kontrolu `e2e/orbit-linked.spec.ts`. Po volbě apocentra je rychlost nejnižší, změna režimu zachová vzorek a návrat ze skryté karty neposune čas skokem.

### 2 · P0 · Jednotné rozhraní a bezpečný výkon

- [ ] V `src/styles/tokens.css` sjednotit barvy, typografii, rádiusy a časy přechodů. Překryvy v `edition.css`, `glass.css`, `mission.css` a `gallery.css` odebírat po modulech se srovnávacími snímky. Začít galerií a Studiem.
- [ ] Přesunout příbuzné ovladače z `src/components/space/Scene.tsx`, `LaunchDeck.tsx` a `src/pages/Studio.tsx` do sdílené sady. Reset musí mít popsaný rozsah. Ovládání kamery nesmí měnit vstupní data.
- [ ] Při změně počtu viditelných scén kontrolovat `renderer.info`, zastavit kreslení neviditelných scén a po výměně objektu uvolnit geometrie, materiály a textury. Dlouhé výpočty počítat ve workeru. Při ztrátě kontextu zobrazit náhled s možností opakovat načtení.
- [ ] Změřit na pojmenovaném telefonu i desktopu. Navržený cíl pro 95. percentil délky snímku je do 33 ms na mobilu a 17 ms na desktopu. Při přetížení nejdřív snížit rozlišení efektů a počet ilustračních částic. Ponechat všechna měření a přesnost integrátoru. Jde o cíle, nikoli naměřený výkon.

### 3 · P1 · První vědecké srovnání

- [ ] V `src/pages/ObservatoryPage.tsx` propojit průchod disku, fázovou osu a stávající inspektor epoch. Umožnit přepínat katalogový a zvolený posun.
- [ ] V `src/components/observatory` přidat panel dvou hypotéz se stejnými osami, včetně počtu pokusů, korelovaného šumu a rozdílu proti publikované hodnotě. Ukázat příznak chybějících dat.
- [ ] Ve `src/components/ScienceFeed.tsx` a `src/lib/spaceFeed.ts` ukládat schválenou odpověď s verzí schématu, časem a původem. Rozlišit prázdný výsledek, omezení četnosti, chybu sítě a zastaralý zdroj. Testovat čerstvá i stará data při odpojení.
- [ ] Na závěr uložit experiment do výzkumného deníku. Export/import musí vrátit tentýž čas a parametry a nesmí změnit původní řadu.

### 4 · P1 · Realistické modely

- [ ] Oddělit konstrukci objektů v `src/components/space/render.ts` po rodinách. Začít oběhy, poté hvězdami, akrecí a galaktickou dynamikou. Zachovat identifikátory v `models.ts`, odkazy z `catalogue.ts` a náhradní pohledy v `public/models/`.
- [ ] Pro každou rodinu dodat jeden referenční pohled, reprodukovatelný vstup, test fyzikálního limitu, verzi pro slabší zařízení a popis zjednodušení. Teprve poté přidat další efekt.
- [ ] Pro galaxie používat stabilní semeno částic. Pro planety evidovat původ, datum a souřadný systém map. Pro srovnání s fotografií nabídnout přepnutí mezi pozorováním a modelem ve stejném výřezu.

### 5 · P2 · Propojená observatoř

- [ ] Nejprve propojit `SkyPage.tsx`, `SystemsPage.tsx` a `ResearchPage.tsx` identifikátorem cíle. Ukázka projde cestu od HIP přes pozorovací okno k zápisu. Ověřit shodná jména, chybějící souřadnice a práci bez sítě.
- [ ] Samostatně vyzkoušet malý FITS s referenčními hvězdami na známých pixelech. U větších souborů zastavit načítání před překročením paměťového limitu. Teprve pak přidat dávkové operace.
- [ ] V `LearnPage.tsx` a `StudiesPage.tsx` napojit jednu experimentální úlohu na opakování. Otestovat zálohu, import starého profilu a návrat k rozpracovanému experimentu bez zápisu výsledku.

### Společná kontrola vydání

Spustit `npm run build`, `npm run lint`, `npm test -- --maxWorkers=3` a příslušné scénáře přes `npx playwright test`. U změny vizuálu zkontrolovat 320, 390, 768, 1024 a 1440 px, češtinu i angličtinu, světlý a tmavý režim, klávesnici, omezený pohyb a chybějící WebGL. Nepřepisovat referenční snímky bez prohlédnutí změn. U nové knihovny zaznamenat důvod, licenci a dopad na velikost stránky.

## Kde hledat inspiraci a co skutečně převzít

- [NASA’s Eyes](https://science.nasa.gov/eyes/) pro práci s měřítkem, časem a pohledem na sledovaný objekt. [ESA Gaia](https://www.cosmos.esa.int/web/gaia/data-release-3) pro správné zacházení s nejistotou vzdáleností hvězd.
- [Three.js](https://threejs.org/manual/en/cleanup.html) pro životnost GPU zdrojů, [úlohy přes Web Workers](https://developer.mozilla.org/en-US/docs/Web/API/Web_Workers_API) pro oddělení simulace od kreslení. Nový renderer zavést pouze po měření stejné scény na cílovém zařízení.
- [Motion](https://motion.dev/docs/react-use-reduced-motion) pro přechod panelů a omezení pohybu, [Radix Dialog](https://www.radix-ui.com/primitives/docs/components/dialog) pro klávesnici a návrat fokusu, [WAI-ARIA Slider](https://www.w3.org/WAI/ARIA/apg/patterns/slider/) pro časovou osu.
- [Phosphor](https://phosphoricons.com/) a [Lucide](https://lucide.dev/) už jsou závislostmi. Vlastní astronomické piktogramy soustředit v `src/components/layout/AtlasIcon.tsx`. Vyhnout se dalšímu plnému balíku ikon.
- [Taste Skill](https://github.com/Leonxlnx/taste-skill), [Impeccable](https://github.com/pbakaus/impeccable), [Awesome Design Skills](https://github.com/bergside/awesome-design-skills), [Three.js Skills](https://github.com/CloudAI-X/threejs-skills) a [Vercel Agent Skills](https://github.com/vercel-labs/agent-skills) jsou pomůcky pro návrh a revizi. Nejsou runtime závislostmi aplikace.
