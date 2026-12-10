# Předání pro OpenCode: AstroPhysics PWA

**Stav:** Navázat na rozpracované změny v existujícím `pwa-ipad` worktree; metadata Shell jsou opravená a ověřená, ale celý vývoj ani nasazení nejsou dokončené.

## Aktuální kontext

- Projekt: `/Users/dawe/Developer/AstroPhysics`.
- Pracovní strom: `/Users/dawe/Developer/AstroPhysics/.worktrees/pwa-ipad`, větev `pwa-ipad`, lokální HEAD `00f9c7d` (`fix(gw): expose sort state on the active column only`). `wt list` ukázal, že tento worktree je změněný; zachovej jeho necommitnutý stav a nic nečisti ani neresetuj.
- Lokální hlavní checkout je také změněný (`62ce4b6`). Nepracuj v něm místo přiděleného worktree.
- Jediný plán oprav je `/Users/dawe/Developer/AstroPhysics/.ua/pwa-fix-plan.md` (revize 2). Graf úloh je `/Users/dawe/Developer/AstroPhysics/.ua/pwa-swarm-graph.json`; uzel `W3-S19` je po posledním ověření `done`. Graf je v hlavním checkoutu a zůstává necommitnutý.
- Aktuální pokyn je **předat práci OpenCode**. Předchozí žádost o merge/push byla přerušena; teď nic necommituj, neposílej, neslučuj ani nenasazuj na Vercel. Plán revize 2 také zakazuje publikování. K tomu se vrať pouze po novém výslovném pokynu a po kontrole aktuálního stavu.

## Dokončeno v posledním kroku

V `webapp/src/components/layout/Shell.tsx` se nyní při změně stavu aplikace synchronizují oba `<meta name="theme-color">` s vybraným motivem; při načtení jazyka se nastaví `document.documentElement.lang` a `dir="ltr"`. Použité barvy `#e5e7eb` a `#05080f` jsou už zavedené hodnoty, nepřidávaly se nové barvy ani závislosti.

Přidán `webapp/src/components/layout/__tests__/Shell.test.tsx`. Původní běh testu selhal v obou případech: při světlém motivu zůstalo druhé meta tmavé a uložený jazyk `en` se do `<html lang>` nepropsal (zůstalo `cs`). Po opravě cílený test prošel. Uzel `W3-S19` v grafu obsahuje důkaz RED → GREEN.

## Dosavadní práce v tomto pokračování

- Rekonstruováno, že původních dvanáct pokusů OpenCode skončilo `provider.free-limit` HTTP 429; nešlo o dokončené úlohy.
- Opraveno `aria-sort` pro GW tabulku a přidán cílený Playwright test. Commit je součástí aktuálního HEAD.
- Přidán atlas na `/learn?tab=atlas` se zdroji pro EHT, červí díry a kupy galaxií; vybrané vzorce v glosáři, kvízech a časové ose byly převedeny na vykreslitelný LaTeX.
- Opraveny LaTeX řetězce a sazba v učebních a laboratorních panelech; doplněny vysvětlivky a metadata zdrojů pro vizualizace. Numerické modely v těchto úpravách zůstaly beze změny.
- Vylepšeny Observatory a GW stránky: vysvětlení tranzitu a epochy, intervaly věrohodnosti, provenance a chirpová hmotnost; opravena mobilní šířka TESS metadat.
- Doplněny kontroly pro časovač, účet, obnovu poškozeného úložiště, opakovaný restore, KaTeX, katalog GW a responzivitu. Některá očekávání E2E byla opravena podle aktuálního chování.
- Změněna responzivita stránek Studies, Research, Projects a Resources. Úprava Overview byla vrácena, protože test pozice během staggered animace byl nestabilní.
- Aktualizován lokální generovaný seed; vzdálená Supabase nebyla upravena.
- Read-only audity W1-S01, W1-S03, W1-S11, W1-S13 a W2-S14 až W2-S17 byly uzavřeny podle grafu. Nebyla odůvodněna nová knihovna. Specifikace prvního systému cílí na TRAPPIST-1; implementace čeká na dostupné zdrojové moduly a povolení k živému MAST dotazu.
- Read-only vědecký review nenašel konkrétní chybu v přiděleném rozsahu; reviewer ale sám nespouštěl testy ani nezávisle nereprodukoval data. GWTC-4.0 je doloženo zdrojem `arXiv:2508.18082`; údaj SNR 76,9 pro GW250114 byl opraven podle `arXiv:2605.27225`.

## Ověření a původ čísel

- **Nový Shell test:** skutečný lokální výstup Vitestu: `1` soubor, `2/2` testy prošly po opravě. Před opravou oba testy selhaly. `HTMLCanvasElement.getContext()` a konfigurace `test.poolOptions` vydaly varování; nebyly příčinou selhání.
- **Lint Shell změny:** `npx oxlint src/components/layout/Shell.tsx src/components/layout/__tests__/Shell.test.tsx` skončil s kódem `0`, bez chyb a s jedním nesouvisejícím varováním `react(set-state-in-effect)` v existujícím efektu zavření nabídky.
- **Build:** `npm run build` skončil s kódem `0`; TypeScript, Vite a generování precache proběhly. Build uvedl `111` precache souborů. Stav `webapp/public` se po buildu nezměnil.
- **Historický unit běh, ne po přidání Shell testu:** Vitest uváděl `19` souborů a `254` úspěšných testů. Kompletní unit sada se po přidání nového testu znovu nespustila.
- **Historický úplný Playwright běh:** `188` testů prošlo a `3` selhaly. Některé příčiny byly následně opraveny cílenými testy, ale celý Playwright běh se znovu nepotvrdil. Nepiš, že je celá E2E sada zelená. Samostatně prošly cílené matematické, GW, Research/palette a account-remount scénáře; přesné počty jsou v původním pracovním grafu a předešlých záznamech.
- **Historické brány:** poslední zaznamenaný plný lint měl `0` chyb a `22` varování; build prošel. `check-science` ověřil `21` tvrzení; prošly i contrast, service-worker precache check a `git diff --check`.
- **TESS pipeline:** read-only kontrola L 98-59, sektor 2, doložila `3 579` desetiminutových binů a `3` foldy. Použila existující soubory z hlavního checkoutu s `/Users/dawe/Developer/AstroPhysics/.venv/bin/python`; nebyla stažena nová data. Přesné argumenty původního příkazu znovu neodhaduj.
- **Veřejný GitHub:** veřejné API stažené Scraplingem uvedlo `main` na `ac0d9ade` a vzdálenou větev `pwa-ipad` na `9c96596`; porovnání hlásilo `220` commitů napřed na `main`, `0` pozadu. Jde o výsledek veřejného API, ne o lokální `git fetch`.
- **PR tvrzení, ne nezávislé ověření:** popis sloučeného PR #3 uvádí serverové testy `59/59` a cílené E2E; popis otevřeného PR #4 uvádí `263/263` testů a prohlížečové kontroly na šířkách `390` a `1440` px. Tato tvrzení zde nebyla znovu spuštěna.

Použitá metoda pro poslední opravu: nejprve zachytit selhání regresního testu, pak synchronizovat DOM metadata se stavem store a zopakovat cílený test, lint a build. V této opravě nebyla počítána žádná nová fyzikální veličina ani měněna vědecká data.

Existující vysvětlující vztah pro tranzitní hloubku v `webapp/src/pages/ObservatoryPage.tsx` je:

\[
\delta = 1-\frac{F_{\rm in}}{F_{\rm out}} \simeq \left(\frac{R_p}{R_\star}\right)^2.
\]

Jde o převzatou geometrickou aproximaci z UI, ne o nový výsledek této práce. Stránka upozorňuje, že okrajový tranzit, ztemnění okraje hvězdy a příměs světla další hvězdy vyžadují víc než samotný poměr ploch.

## Stav GitHubu, bez integrace

- [PR #3](https://github.com/Dawe583/AstroPhysics/pull/3) je sloučený; popis uvádí observatořský redesign a vědecké panely. Aktuální seznam změněných souborů API ale neukazuje žádné `webapp/src/*` UI komponenty, takže samotný diff PR nedokládá, že celý vizuál vznikl právě tam.
- [PR #4](https://github.com/Dawe583/AstroPhysics/pull/4) je otevřený na větvi `jane/2026-12-10-study-catalog-latex`; týká se vybrané LaTeX sazby a výslovně nepopisuje celkovou změnu navigace ani globálních stylů.
- [PR #2](https://github.com/Dawe583/AstroPhysics/pull/2) je otevřený; přidává Astro Studio přes `/studio`, iframe most a změny gitlinků.
- V seznamu veřejných větví není větev `muse` ani `dots`; Janeina větev je pojmenovaná, ale veřejné commity jsou připisované účtu `Dawe583`. Přiřazení práce Muse k určitému PR z veřejných dat nelze potvrdit.
- Veřejné informace byly pouze přečteny. Nebyl proveden `git fetch`, merge, push ani nasazení; aktuální stav Vercelu nebyl ověřen.

## Další vývoj pro OpenCode

Nezakládej nový plán. Pokračuj podle `.ua/pwa-fix-plan.md` a `.ua/pwa-swarm-graph.json`; před každou úpravou ověř aktuální zdroj a stav worktree.

1. **W3-S20 / Batch B — konflikt synchronizace po načtení stránky.** `remoteVersion` začíná jako `null`; první push může narazit na konflikt. Neoslabuj kontrolu verze a nikdy potichu nepřepisuj vzdálená data. Nejdřív přidej test prvního push po reloadu, existujících vzdálených dat a zrušení uživatelem. U přepisu vyžaduj výslovnou volbu a zachovej místní zálohu.
2. **W3-S21 / Batch C — odmítnuté promise a ověřený český text.** Ošetři odmítnutí `Notification.requestPermission()` ve `FocusTimer.tsx` a `File.text()` v `LightcurveLab.tsx`; přidej cílené testy. Oprav jen ověřené texty uvedené v plánu. `Research Radar` nepřekládej, dokud není jasné, zda je to název funkce.
3. **W3-S22 — design tokeny.** Před změnou znovu ověř starý audit v aktuálním zdroji; neaplikuj inventář plošně.
4. **W3-S24 — vědecký panel TRAPPIST-1.** Zablokováno před editací: gitlinky `astro-studio/` a `exoplanets/` jsou v přiděleném worktree prázdné a specifikace vyžaduje živý MAST dotaz. Bez výslovného svolení neprováděj inicializaci submodulů ani síťový dotaz; nevymýšlej náhradní data.
5. **W3-S25–W3-S26 — testy a závěrečné brány.** Po změnách spusť cílené testy, plný Vitest, lint a build; pak zopakuj celý Playwright běh a responsivní kontrolu. Zaznamenej skutečné výstupy a neoznačuj celou sadu za zelenou, dokud neprojde.
6. **D7 — souběžný PUT.** Dosavadní test pokrývá sekvenční zastaralou verzi a odpověď `409`, ne deterministický skutečný souběh se stejnou `base_version`. Bez stabilního testovacího bodu to zůstává blokované; nevymýšlej, že souběh byl ověřen.
7. **Vědecký audit.** Dokonči kontrolu zbývajících raw matematických řetězců a tvrzení, zejména GW250114 a Hawkingova teorému plochy, s aktuálními zdroji. Odděl měřené, odvozené a nejisté údaje.
8. **Publikování.** V tomto předání se nic neposílá. Vzdálený `main` je podle GitHubu výrazně napřed vůči vzdálené větvi `pwa-ipad`; před případnou integrací nejdřív načti aktuální stav, zkontroluj dirty worktree a bezpečně vyhodnoť rozdíly. Push, merge a Vercel deployment proveď až po novém výslovném pokynu.

## Předpoklady a neznámé

- Předpoklad současné aplikace: podporované jazyky jsou čeština a angličtina, obě zleva doprava; `dir="ltr"` odpovídá dosavadnímu chování přepínače jazyka.
- Nezjišťoval jsem, zda poslední GitHub `main` už byl nasazen na Vercel. PR #3 při sloučení uváděl čekání na denní limit nasazení; současný stav neznám.
- Aktuální úspěšnost celé E2E sady po pozdějších cílených opravách není známa.
- Vzdálená Supabase nebyla otevřena ani změněna.
- `W3-S19` je dokončený; ostatní otevřené a blokované uzly jsou popsány v pracovním grafu. Změny zůstávají necommitnuté.

## Reprodukce poslední opravy

Pracovní adresář:

```text
/Users/dawe/Developer/AstroPhysics/.worktrees/pwa-ipad/webapp
```

Nástroje naměřené v tomto prostředí: Node `/Users/dawe/.local/bin/node` `v24.20.0`, npm `/usr/local/bin/npm` `11.14.1`, Vitest `5.1.2`, Vite `8.2.2`, oxlint `1.82.0`.

```bash
cd /Users/dawe/Developer/AstroPhysics/.worktrees/pwa-ipad/webapp
npx vitest run --maxWorkers=1 src/components/layout/__tests__/Shell.test.tsx
npx oxlint src/components/layout/Shell.tsx src/components/layout/__tests__/Shell.test.tsx
npm run build
cd /Users/dawe/Developer/AstroPhysics/.worktrees/pwa-ipad
git diff --check
```

Nepoužil jsem Python k fyzikálním výpočtům ani k reprodukci těchto webových bran.

## Pokyn pro navazujícího agenta

Jsi pokračovací OpenCode agent pro AstroPhysics. Nejdřív si přečti globální a projektové pokyny, tento handoff, `/Users/dawe/Developer/AstroPhysics/.ua/pwa-fix-plan.md` a `/Users/dawe/Developer/AstroPhysics/.ua/pwa-swarm-graph.json`. Znovu ověř `wt list` a `git status`; pracuj jen v existujícím `pwa-ipad` worktree a zachovej všechny jeho změny. Pokračuj jedním ověřitelným uzlem podle grafu, počínaje bezpečnostně citlivým Batch B. U změny chování nejdřív přidej regresní test a dolož jeho selhání. Neobcházej konflikt synchronizace ani souhlas uživatele. Neinicializuj prázdné gitlinky a nevolej MAST bez nového svolení. Po každé změně spusť nejužší smysluplné ověření, aktualizuj existující graf a reportuj přesné výsledky. V této chvíli neprováděj commit, push, merge, práci se Supabase ani nasazení na Vercel.

## Dodatek 2026-12-10 - integrace (pwa-ipad)

Tento dodatek nahrazuje pokyny z řádků 11, 73 a 106 pouze pro integrační krok; ostatní obsah předání zůstává v platnosti.

- Předchozí žádost o merge/push byla v prime-agent session přerušena. Uživatel nyní v OpenCode session výslovně povolil: dokončit hardening v existujícím worktree `pwa-ipad`, spustit plné brány, commitnout výsledek na větvi `pwa-ipad`, mergnout do `main` a pushnout pouze na GitHub `origin` (Dawe583/AstroPhysics), větev `main`.
- GitLab je vyloučen: nepoužívat skript `push-both.sh` (main z principu odmítá) ani žádný gitlab remote.
- Pořadí a pojistky: brány před commitem; před mergem čerstvý `git fetch origin`, zastavení a nové změření stavu a dry-run merge v dočasném klonu; force-push se nikdy neprovádí. Bez explicitního `origin` se fetch/push/pull neprovádí, protože `branch.main.remote` směřuje na gitlab.
- Beze změny: `W3-S24` zůstává blokovaný (bez inicializace submodulů a bez MAST dotazu bez samostatného povolení); vědecká data se nemění kromě dokumentované poctivé opravy poznámky ke GW250114; vzdálená Supabase zůstává nedotčená; nasazení na Vercel tento dodatek nepovoluje.
- Důkazy pro `W3-S26`/`W3-S27` (SHA a počty) budou v grafu `.ua/pwa-swarm-graph.json`.
- Poznámka k reprodukci bran: výchozí spuštění prohlížeče (Mach 141) v agent shellu selhává, ověřeným workaroundem je single-process spuštění.
