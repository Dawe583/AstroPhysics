# Rozhodovací list Q-* (swarm N01–N50)

Datum: 2026-12-11 · Zdroj: `.ua/swarm-2026-12-07/agents/N01..N50/report.md` (94 reportů) · Stav: **všechna Q jeví jako otevřená** — žádný commit v rozsahu `origin/main..HEAD` nezaznamenává uživatelské rozhodnutí zavírající Q-*.

Metoda: `grep -oh 'Q-[A-Z0-9-]*' agents/*/report.md` dnes vrací **332 raw tokenů**; po odstranění trailing-hyphen artefaktů, holého `Q`/`Q-BLOCKED` a wildcard/rozsahových prefixů (`Q-N19`, `Q-TBL`, `Q-COPY1-Q-COPY6`, …) zůstává **305 reálných unikátních ID**: 24 trvalých rodin, 180 uzlově číslovaných, 101 ostatních topických. N50 ve svém reportu počítal 300 — pozdější reporty (fix-wave A*/B*/C*, N19-FIX, C7) citují nové ID, proto se číslo liší; rozdíl je zdokumentován v appendixu, nic se nedomýšlí.

Legenda: **[ROZHODNUTÍ]** = rozhoduje výhradně uživatel/owner, sheet jej nikdy nezavírá. **„doporučení"** = návrh podložený evidencí z reportů; není rozhodnutí. Doporučení smí být jen tam, kde evidence jasně podporuje jednu variantu.

---

## Souhrn: 10 rozhodnutí s největším dopadem (řazeno)

| # | Téma | ID (verbatim) | Co odblokuje | Doporučení (není rozhodnutí) |
|---|---|---|---|---|
| 1 | Copy/licenční/wording politika | `Q-COPY`, `Q-COPY1`…`Q-COPY6`, `Q-COPY-*` | Fixy a sketche ve všech copy uzlech (N09, N10, N14, N17, N18, N19, N25, N35) + A4/A5 | Zapsat politiku jako pojmenovaná pravidla (rule (c) už je v Decision logu, C7:287), schválit N10 sketche a doplnit chybějící mapování `Q-COPY1`–`Q-COPY6` |
| 2 | Smazání dat a účtu | `Q-DEL`, `Q-DEL-1..3`, `Q-DEL-N41-1..3` | N37 reset, N40 auth plocha, N41 delete testy | `Q-DEL-1(a)` záloha s ověřenou bránou; `Q-DEL-N41-2` držet 204 (anti-enumerace); účet: endpoint s re-potvrzením hesla a revokací sessions |
| 3 | Doména ISCO/η (retrográdní spin) | `Q-ISCO-DOMAIN` | N09 (graf, fake retrograde segment), N23 ISCO patche | Omezit funkce na prográdní [0,1] s explicitní výjimkou a popisem, dokud neexistuje model pro retrográdní spin |
| 4 | Push endpoint a sync retry | `Q-PUSH`, `Q-SYNC-RETRY` | N34, N35 (upozornění/aktualizace), N38 (retry patche) | Push odložit; zavést ohraničený retry jen pro bezpečné GETy (pull/me/latest), ruční push ponechat |
| 5 | Provenance/schema fáze | `Q-MIGRATION-PHASE`, `Q-SNAPSHOT-SCOPE`, `Q-PROV-*`, `Q-GW-*`, `Q-OPEN-N02` | N02, N03, N08, N16, N25, N49 | Fázi 1 nejdřív: Fáze 2 čeká na N16 snapshoty, `Q-GW-FAR-CAP` a N04; kanonický klíč ponechat, uložené `id` zatím ne |
| 6 | URL scheme, sanitizace, CSP | `Q-URL-SCHEME`, `Q-MD-SANITIZER`, `Q-CSP` | N47 (F1/F2 bezpečnostní patche) | https-only allowlist; renderer pinovat, dokud se nerozhodne o DOMPurify; CSP nejdřív report-only |
| 7 | Produkční URL a deploy config | `Q-VERCEL` (+`Q-G2`) | N34 `/sw.js` headers, N35 update toast, N40 SameSite | Sjednotit na jeden živý `vercel.json` (webapp varianta s `no-cache` pro `/sw.js` + API funkce) a fixovat produkční URL |
| 8 | Rozsah systémů | `Q-PENTAD` | N25 tabulky, Systems snapshot; dotýká se N01/N04/N05/N07/N11/N16/N26/N47 | Ponechat šest kurátorovaných systémů; Rp/Mp chyby a `dur` z T1 držet mimo, dokud nebude vědecké review |
| 9 | Formulářový a API kontrakt | `Q-FORM-1..10`, `Q-API-*` | N24, N42 (wire shape, validace, 422) | Nejdřív `Q-FORM-1/2/4` (reálný `<form>`, jeden kontrakt povinných polí, mapování 422); `Q-API-*` nejdřív zdokumentovat beze změny chování |
| 10 | Supabase go-live | `Q-SUPABASE-PROJECT` | N49 (live fáze) | Nejdřív scratch Postgres apply (migrace nikdy neběžela na žádném Postgresu, N49), projekt a credentials pak od ownera; live až na konci |

Těsně pod čarou: `Q-MOTION-1..10` (N28, tokeny pohybu a reduced-motion) a `Q-CONTESTED-SET`/`Q-N04-CRIT` (kritérium contested flagů, 14 zbývajících záznamů).

---

## A. Trvalé rodiny rozhodnutí (standing)

### Q-DEL — politika mazání účtu a dat
**Kontext.** Neexistuje žádný endpoint pro smazání účtu; `resetAll` maže i zálohy a zálohy jsou jen pro zápis (N37). ORM `cascade="all, delete-orphan"` a FK `ON DELETE CASCADE` jsou připravené, ale bez endpointu a testu (N41). Delegace: `Q-DEL-N41-3` je totéž co standing `Q-DEL` (N41:298).
**Volby v reportech.** `Q-DEL-1`: (a) ověřená záloha před resetem se bránou (gate), nebo (b) zálohy taky smazat. `Q-DEL-2`: ponechat/smazat `astrophysics.srs.v1.corrupt`. `Q-DEL-3`: počítají se nastavení (jazyk, kontrast, tour) do „dat"? `Q-DEL-N41-1`: unconditional DELETE vs version-conditional vs tombstone/generation. `Q-DEL-N41-2`: 204 vs 404 pro prázdný/cizí slot. `Q-DEL-N41-3`: existence endpointu, re-potvrzení hesla, rozsah revokace sessions, okamžité znovupoužití e-mailu, tvar odpovědi.
**Blokováno.** Reset patche v N37, část N40 (revokace, register-409), delete semantics testy v N41/C3.
**Doporučení.** (a) pro `Q-DEL-1` (dnes se zálohy mažou bez ověřené brány), 204 pro `Q-DEL-N41-2` (už je testem pinnuté, anti-enumerace), `Q-DEL-2/3` dokumentovat jako součást téhož policy textu. Účet: endpoint s re-potvrzením hesla, revokací všech sessions a explicitní odpovědí; e-mail reuse řešit stejnou politikou.

### Q-COPY / Q-COPY1–Q-COPY6 — copy, licence, znění
**Kontext.** Zastřešující politika pro všechna česká UI a vědecká znění; rule (c) je zaznamenané v Decision logu, ale rodina zůstává otevřená (C7:287). Konkrétní tokeny se vyskytují jen `Q-COPY1` a `Q-COPY6`; šestisměrné mapování není nikde uvedeno a `Q-COPY2`–`Q-COPY5` se samostatně nevyskytují (N50:131-133, C7:288) — nedomýšlet je. Uzlová pod-ID: `Q-COPY-HEADING` (N14), `Q-COPY-METHOD` (N14), `Q-COPY-ANNOTATION`, `Q-COPY-CONTESTED-COUNT`, `Q-COPY-NEWWINDOW`, `Q-COPY-TOPIC-THRESHOLD`, `Q-COPY-GATED`. A5 lokálně zavřel `Q-COPY-1..3` + `Q-COPY-HEADING`, standing rodina tím zavřená není (C7:294).
**Volby v reportech.** Mimo vlastní šestici jde vždy o konkrétní navržený text: N10 W1–W19/A1–A8 (sketche s rizikem a bezpečnější variantou), N14 heading/method, N17 annotation labels, N18 CatalogPanel hunk, N19 focus/grade, N25 captiony, N35 H1/H2/H3/H6/H7 warnings. N10:99-114 nabízí i volby délky (`Q-N10-1`), tónu (`Q-N10-5`) a klasifikace (`Q-N10-2`).
**Blokováno.** Všechny sketche v N09/N10/N14/N17/N18/N19/N25/N35; bez politiky se nesmí měnit uživatelské texty.
**Doporučení.** Politiku sepsat jako pravidla a–x (co dnes dělá rule (c), plus čeština jako UI jazyk, hypotetické/no-observation markery u nepozorovaných jevů, „nedomýšlet čísla"). Schválit N10 sketche pro wormhole texty (jsou konzervativní a mají zdroj status), doplnit chybějící mapování 1–6 nebo explicitně zrušit číslování.

### Q-VERCEL — produkční URL a konfigurace nasazení
**Kontext.** Existují dva konkurující `vercel.json`: `webapp/vercel.json` (rewrite vylučuje `api/|assets/`, `no-cache` na `/sw.js`, `/index.html`, manifest, definuje funkci `/api/research-radar`) a kořenový `vercel.json` (generator v buildu, ale rewrite `/(.*) → /index.html` bez SW hlaviček a funkcí). Který je živý, určuje projekt root/produkční host (N34 H3). Na hostu dál závisí SameSite výběr cookie (N40:167) a cesta k DMG `releases/latest` (N35:138).
**Volby v reportech.** Která konfigurace je živá, jaký je produkční host a zda `SameSite=None` (HTTPS cross-site) nebo `Lax`.
**Blokováno.** N34 (SW update discovery, radar funkce), N35 (update toast), N40 (cookie flags), N47 (CSP delivery), build `npm install` vs `npm ci` drift (N47:253).
**Doporučení.** Sjednotit na jednu živou konfiguraci (webapp varianta obsahuje potřebné SW hlavičky i API funkci) a produkční URL zapsat do repa; pak dořešit SameSite. Bez fixované URL nelze poctivě uzavřít ani `Q-G2`.

### Q-PUSH — server-push endpoint
**Kontext.** SW přijímač existuje (`sw.js:83-123`, sanitizace URL/title/body, N34 P6), ale žádný server endpoint, VAPID ani subscription storage model není rozhodnutý (N34:108-110). `pushsubscriptionchange` se dnes jen posílá window klientům a chyba se polyká (N34:56). N38 ukazuje, že offline sync je dnes ruční, s 1 pokusem a 10 s timeoutem; retry/queue je `Q-SYNC-RETRY`.
**Volby v reportech.** Zda vůbec push endpoint zavést (a kde držet subscriptions), nebo ponechat receiver bez serveru; zvlášť zda měnit ruční-only sync.
**Blokováno.** N34, N35 (stop rule), N38 retry/reconcile patche.
**Doporučení.** Push endpoint nyní nezavádět (chybí i subscription storage model); pro `Q-SYNC-RETRY` zavést ohraničený retry jen u bezpečných GETů s `Retry-After` a jitterem — CAS+confirm už dnes brání ztrátě dat (N38:235-236).

### Q-PENTAD — rozsah systémů
**Kontext.** Roadmapa (`:47`) nechává rozsah systémů na uživateli. N25: Systems snapshot nese Rp/Mp chyby a `dur`, ale není doložené, jak se mají zobrazit; hodnoty se nesmí vymýšlet (N25:154, 257). B10-DECISIONS2 mluví o šesti kurátorovaných systémech. Rodinu zmiňují i N01, N04, N05, N07, N08, N11, N16, N19, N26, N47, N49.
**Volby v reportech.** Které systémy a které sloupce (Rp/Mp + chyby, `dur`) patří do T1 tabulky; zda rozšířit scope nad šest systémů.
**Blokováno.** N25 tabulkové sloupce a popisky; částečně N05/N11 science obsah.
**Doporučení.** Ponechat šest kurátorovaných systémů a Rp/Mp chyby/dur zatím nezobrazovat v T1 (snapshot je nese, ale formát není rozhodnutý); rozhodnutí zapsat do rodiny, ať se na něj uzly mohou odkázat.

### Q-SUPABASE-PROJECT — go-live projekt
**Kontext.** `supabase/` obsahuje jen migrace, README a seed; žádný `config.toml`, žádné credentials, žádný klient v `webapp/src` (N49 B1). Repo-side je připraveno (RLS public-read na 8 tabulkách, 720 řádků, seed deterministický), ale migrace+seed nebyly nikdy aplikované na žádný Postgres a provenienční domény jsou užší než kontrakt (N49:10, G1). Live fáze je záměrně poslední.
**Volby v reportech.** Výběr projektu, regionu/plánu a credentialů; zda vůbec zapojit klienta (dnes offline-first JSON).
**Blokováno.** N49 live fáze; `Q-OPEN-N02` (prov schema) a `Q-PROV-DOMAIN` ovlivňují, co by se do DB uložilo.
**Doporučení.** Nejdřív lokální scratch-Postgres apply migrace+seed (nikdy neběželo), potom od ownera vyžádat projekt a credentials; live nasazení až po `Q-OPEN-N02`.

---

## B. Mechanické clustery

### B1. API / sync / workspace / retence
**Kontext.** N42 dokumentuje dvojí tvary odpovědí a validace: `Q-API-422` (dva tvary 422), `Q-API-409` (register string vs workspace sibling), `Q-API-PUT` (custom-conflict refaktor v sync hot path), `Q-API-PAGE` (clamp 1..100 s testem vs `ge=1,le=100` 422), `Q-API-SLOT` (ruční string-422 vs `Path(pattern=…)`), `Q-API-OPENAPI` (spec runtime-disabled), `Q-API-EXTRA` (ignore vs forbid unknown fields), `Q-API-413MSG` (dvě zprávy/limity), `Q-API` obecně. N38 přidává `Q-IDEMPOTENCY-KEY`, `Q-REMOTE-VERSION-PERSIST`, `Q-SYNC-SETTINGS`; N02 `Q-MIGRATION-PHASE`; N36 `Q-N36-1..9` (fail-closed vs seed fallback); N41/C3 retence `Q-RET`, `Q-RET-1..3` a `Q-DEL-N41-*`; N47 `Q-IMPORT-SIZE`.
**Volby v reportech.** U `Q-API-*` jde vždy o „zdokumentovat současné chování" vs „změnit kontrakt" (N42:346-362). U retence jde o politiku historie/snapshotů (N41, C3). U syncu ruční vs automatický režim (N38).
**Blokováno.** N42 patche, N38 reconcile patch, N36 hydration politika, N41 testy.
**Doporučení.** Nejdřív non-breaking dokumentační vrstva pro `Q-API-*` (N42 to sám navrhuje) a až pak jednotlivá rozhodnutí o validaci; `Q-API-PAGE` držet clamp s testem, dokud nebude rozhodnuto jinak; `Q-API-EXTRA` spíš ignore (probe ukázal 201) kvůli kompatibilitě. U retence nejdřív policy, potom testy.

### B2. Auth / bezpečnost / guardy
**Kontext.** N40 formuluje `Q-A1..A6` (lockout reset, single-session vs multi-device, parametry hashování, mailer, …) a `Q-KEY-HASH`; N39 `Q-G1..G6` (no-Origin+no-Referer carve-out, deployment topology, rate limity, hardcoded limity, single-process předpoklad, strict 400 na duplicitní hlavičky); N47 `Q-URL-SCHEME`, `Q-MD-SANITIZER`, `Q-CSP`, `Q-RADAR-AUTH` (veřejný Radar endpoint úmyslně?), `Q-IMPORT-SIZE`; N48 `Q-CONFTEST-IMPORT`; N40 `Q-N40-ENUMERATION` (register-409 vs „no enumeration"). Nic z XSS/SQLi/úniku secretů nebylo nalezeno; jde o hardening.
**Volby v reportech.** Každé `Q-G*` má v N39 konkrétní alternativu (např. G1: povolit carve-out vs striktně 400; G2: TLS terminátor/proxy ano/ne). `Q-URL-SCHEME`: https-only vs http+https (N17 `Q-N17-HTTPS-ONLY` znovu otevřeno s měřenou evidencí).
**Blokováno.** N47 F1/F2 patche; N39 hardening sketch; N40 limiter/enumeration.
**Doporučení.** https-only (produkce běží na HTTPS; http jen pro localhost vývoj), CSP nejdřív report-only, limiter dodržet jako proces-level s dokumentovaným single-process předpokladem. `Q-G1` rozhodnout před tvrzením „no bypass".

### B3. Provenance / science
**Kontext.** N02 navrhuje jednotné provenance schéma a otevírá `Q-GW-SRCURL`, `Q-GW-FAR-CAP` (6 řádků far=1e-05, 5 pastro=0.99), `Q-GW-SNR250114` (76,9 vs držené 78,6), `Q-GW-CONTESTED`, `Q-GW-SPIN`, `Q-SNAPSHOT-SCOPE`, `Q-PROV-DOMAIN`, `Q-PROV-COLUMNS`, `Q-PROV-EXCLUDED`, `Q-RETRIEVED-AT`, `Q-MIGRATION-PHASE`, `Q-OPEN-N02` (z N03), `Q-MF-HZ-NAME`, `Q-LABBE-ENCODE`. Dále `Q-CONTESTED-SET` (N04, 14 záznamů), `Q-N04-CRIT/RV` (kritérium contested), `Q-ISCO-DOMAIN`, `Q-AGN-ETA`, `Q-GW-NSCUT`, `Q-GW-UNC`, `Q-GW-FAR-CAP`, `Q-TIMELINE-PROV`, `Q-SHA` (N12 upstream snapshot), `Q-GLOSSARY-FORMULA`, `Q-PASTRO-KIND`, `Q-UNC`, `Q-SYS-ERR` a `Q-OPEN-N02`.
**Volby v reportech.** U prov schématu: rozšířit doménu `prov_kind` na 6 tříd vs zůstat u 3; per-block prov sloupce vs jsonb; explicitní `false` u Labbé vs `null`. U GW: je 1e-05 cap? je 76,9 nebo 78,6? které řádky contested? U contested: pairs-only kritérium vs širší.
**Blokováno.** N02 migrace, N03 katalog, N08 GW, N16 retrievally, N25 systémy, N49 seed.
**Doporučení.** Fázi 1 nejdřív (Fáze 2 nutně potřebuje N16 snapshoty a rozuzlení `Q-GW-FAR-CAP`), Labbé zakódovat `null` (nevymýšlet `false`), contested nechat na kritériu z N04 a neplnit hromadně. `Q-SHA` řešit uložením zdrojového snapshotu do repa, jinak guard zůstává offline-only.

### B4. UI / a11y / motion / tabulky / studio
**Kontext.** N24 `Q-FORM-1..10` (reálné `<form>`, kontrakt povinných polí, 422 mapování, numerický parser, import merge/replace, modální unsaved guard), N25 `Q-TBL-*` + `Q-GW-UNC`, N26 `Q-LEGEND`, N28 `Q-MOTION-1..10` (off-scale 600/320/280/240 ms, reduced-motion, Recharts animace), N23 `Q-STUDIO-TRANSIT-SCALE` a `Q-STUDIO-DEADPARAMS`, N29/N27/N31/N32/N33/N30/N20/N21/N22/N19/N17/N14/N18 per-node položky.
**Volby v reportech.** U motion: retokenizovat na tokeny vs nechat off-scale; u form: jeden kontrakt (enabled submit + error vs disabled-when-empty); u tabulek: sticky thead vs capped-height scroll, karty pod 640 px; u studia: je `rpRs` skutečné Rp/R*?
**Blokováno.** 17 Q-blokovaných uzlů včetně N24, N25, N27, N28, N29, N31; rendered/SR ověření stejně chybí (sdílený Playwright v této session nefunguje).
**Doporučení.** U motion nejdřív tokeny sjednotit (off-scale hodnoty jsou 2× token max), pak řešit reduced-motion; u forms `Q-FORM-1/2/4`; u tabulek `Q-TBL-SCROLL` (keyboard region) před kosmetikou. Vše vizuální stejně potřebuje rendered check, který dnes není k dispozici.

### B5. Pipeline / e2e / perf / izolace testů
**Kontext.** N43 `Q-N43-CI/DMGVER/GEN/O/ORPHAN/README/SEEDCHECK/SWCHECK` (tři verify skripty vždy exit 0, chybějící generátory pro `particles.json`/`trappist1-b-fold.json`, docs počty), N45 `Q-N45-1..3` + `Q-E2E-STALE`/`Q-E2E-WORKERS`, N46 `Q-N46-BUDGET/DATA/FONTS/KATEX-STATIC/PRECACHE` (48 JS chunků, 720 787 B gzip; precache 100 položek ≈ 3,0 MB), N48 `Q-CONFTEST-IMPORT`, N49 `Q-SCOPE-SEED`/`Q-STAT-SCOPE`, N15 `Q-CONT`, N20 `Q-VITEST-ISO`.
**Volby v reportech.** Rozpočty pro bundle/precache, zda konsolidovat conftest, zda rozšířit e2e pokrytí, co s vždy-zelenými skripty.
**Blokováno.** Release gate čísla; e2e expanze.
**Doporučení.** Nejdřív opravit verify skripty, které vždy vrací 0, a obnovit e2e počty z čerstvého renderu (`Q-E2E-STALE`), potom řešit rozpočty `Q-N46-*` měřením na HEAD.

---

## C. Per-node one-offs

Uzlová Q-ID nese 29 uzlů; nejvíc N15 (12), N07 (10), N11 (9), N22 (9), N29 (9), N36 (9), N13 (8), N27 (8), N31 (8), N32 (8), N33 (8), N43 (8), N17 (7), N19 (7), N21 (7). Počty: N04:2 N05:6 N06:5 N07:10 N10:6 N11:9 N12:3 N13:8 N15:12 N16:4 N17:7 N18:3 N19:7 N20:8 N21:7 N22:9 N24:1 N27:8 N29:9 N30:3 N31:8 N32:8 N33:8 N36:9 N40:1 N41:3 N43:8 N45:3 N46:5.

Uzly bez vlastních `Q-Nxx` tokenů (N01, N03, N08, N09, N14, N23, N25, N26, N34, N35, N37, N38, N39, N42, N44, N47, N48, N49) jezdí na rodinách v §A/§B nebo na `Q-*` topických ID; najdou se v appendixu přes node sloupec.

---

## Appendix: plná tabulka ID → node → téma

Téma = první výskyt ID v reportu vlastnícího uzlu, zkráceno (u trvalých rodin ručně sjednoceno). Node = vlastník (prefix `Q-Nxx` má přednost, jinak nejčastější uzel mimo N50); u multi-node ID je úplný seznam zmínek v reportu N50 §3. `†` = ID zavedené fix-wave reportem (A*/B*/C*).

| ID | Node | Téma |
|---|---|---|
| `Q-A1` | N40 | limiter na 10 000 klíčích: fail-open FIFO evictions vs fail-closed nové klíče vs evict oldest-event + atomicita check/record |
| `Q-A2` | N40 | session model: multi-device souběžné sessions (dnes neomezené) vs revokace ostatních při loginu změně hesla (endpoint neexistuje) |
| `Q-A3` | N40 | Argon2 parametry: pinovat explicitní PasswordHasher + needs_rehash vs nechat defaulty (timing drift) |
| `Q-A4` | N40 | register enumerace: explicitní 409 + timing asymetrie jako politika vs existence-blind registrace (chybí mailer) |
| `Q-A5` | N40 | COOKIE_SECURE=false v produkci: hard-reject/warn když host implikuje HTTPS (závisí na Q-VERCEL + Q-G2) |
| `Q-A6` | N40 | sjednotit tři 401 stringy sessions (deps.py:29,40,43) vs zachovat diagnostické rozlišení |
| `Q-AGN-ETA` | N09 | F9 \| AgnCalc hardcodes η = 0.1 in Salpeter time while copy says spin sets efficiency; η not disclosed in result \| Low \| Disclosure text; slider = Q-... |
| `Q-API` | N42 | rodina API kontraktu: tvary odpovědí, validace, OpenAPI (viz Q-API-*) |
| `Q-API-409` | N42 | Q-API-409: document register-string vs workspace-sibling variants, or |
| `Q-API-413MSG` | N42 | Q-API-413MSG: keep both messages/limits documented, or unify text? |
| `Q-API-422` | †N42-FIX | The 422 triple shape (list / guard string / manual string) is documented as-is; unification is a gated wire decision (N42 Q-API-422), not part of this... |
| `Q-API-EXTRA` | N42 | Q-API-EXTRA: keep ignore-unknown-fields (probed 201) or forbid (422)? |
| `Q-API-OPENAPI` | N42 | Q-API-OPENAPI: keep spec runtime-disabled (contract test via |
| `Q-API-PAGE` | N42 | behavior → roadmap stop rule → Q-API-PAGE, do not just patch. |
| `Q-API-PUT` | N42 | needs Q-API-PUT approval because it touches the sync hot path (N38). |
| `Q-API-SLOT` | N42 | shape (list-422) → Q-API-SLOT. |
| `Q-APP-DB` | N48 | no test *needs* the file. → Q-APP-DB below. |
| `Q-CLOCK` | N48 | patching it patches every consumer process-wide. → Q-CLOCK. |
| `Q-CONFTEST-IMPORT` | †B10-DECISIONS2 | N48/report.md (Q-CONFTEST-IMPORT), plus A7-DECISIONS/ (format of the first block) |
| `Q-CONT` | N14 | change, which BU5 variant A forbids. → Q-UNC, Q-CONT (§7). A UI-only disclosure sentence |
| `Q-CONTESTED-SET` | N17 | (N02 report.md:122). Which set is correct is N04's (Q-CONTESTED-SET §8); |
| `Q-COPY` | user (standing) | copy/licenční/wording politika; rule (c) je v Decision logu, rodina zůstává otevřená |
| `Q-COPY-1` | †A5-COPY-LEARN | Q-COPY-1 \| Žádný pojem neodpovídá hledání. \| LearnPage.tsx:284 (visible) \| Keep; the new Vymazat button adds the action without changing the sen... |
| `Q-COPY-2` | †A5-COPY-LEARN | Q-COPY-2 \| Téma {topic ?? "Vše"}: {n} karta/karty/karet ke zopakování. \| LearnPage.tsx:92 (sr-only status) \| Keep; correct Czech plural via czech... |
| `Q-COPY-3` | †A5-COPY-LEARN | Q-COPY-3 \| {track}: {n} událost/události/událostí \| LearnPage.tsx:410 (sr-only status) \| Keep; correct Czech plural via czechCount \| |
| `Q-COPY-ANNOTATION` | N17 | placeholder wording = Q-COPY-ANNOTATION. Do NOT add prov-class text until |
| `Q-COPY-CONTESTED-COUNT` | N17 | (placeholder = Q-COPY-CONTESTED-COUNT; filter logic itself stays N18's) |
| `Q-COPY-GATED` | †C7-VERIFY | Standing N50 concrete tokens: Q-COPY, Q-COPY-ANNOTATION, Q-COPY-CONTESTED-COUNT, Q-COPY-GATED, Q-COPY-HEADING, Q-COPY-METHOD, Q-COPY-NEWW... |
| `Q-COPY-HEADING` | N14 | land together (included in patch.diff). Exact Czech wording is not decided here → Q-COPY-HEADING. |
| `Q-COPY-METHOD` | N14 | is a copy decision → Q-COPY-METHOD. |
| `Q-COPY-NEWWINDOW` | N17 | e.g. aria-label={Zdroj: ${entry.title} (nové okno)} [Q-COPY-NEWWINDOW] |
| `Q-COPY-TOPIC-THRESHOLD` | N17 | threshold note is Q-COPY-TOPIC-THRESHOLD / Q-N17-TOPIC-COUNTS. |
| `Q-COPY1` | user (standing) | standing sub-token; šestisměrné mapování Q-COPY1–6 není uvedeno (N50:131-133) |
| `Q-COPY6` | user (standing) | standing sub-token; šestisměrné mapování Q-COPY1–6 není uvedeno (N50:131-133) |
| `Q-CSP` | †B2-HEADERS | CSP: no page policy added → stays Q-CSP |
| `Q-DEL` | user (standing) | politika mazání účtu (endpoint, revokace sessions, znovupoužití e-mailu) — standing rodina §3a |
| `Q-DEL-1` | N37 | pre-reset backup or erase backups too is a privacy/product choice → Q-DEL-1, but |
| `Q-DEL-2` | N37 | (useDashboard.ts:1209) → Q-DEL-2. |
| `Q-DEL-3` | N37 | preference keys count as "data" for reset is Q-DEL-3 (copy vs scope). |
| `Q-DEL-N41-1` | N41 | delete vs tombstone) is a deletion-semantics decision — Q-DEL-N41-1, flagged only. |
| `Q-DEL-N41-2` | N41 | semantics choice — Q-DEL-N41-2, flagged only. Test gap: only the *second* delete |
| `Q-DEL-N41-3` | N41 | :194 stop rule) — Q-DEL-N41-3, flagged only; nothing here decides endpoint |
| `Q-DEP-TANSTACK` | †A6-DEP | A6-DEP — Remove unused @tanstack/react-query (Q-DEP-TANSTACK approved) |
| `Q-E2E-STALE` | N14 | rule); flagged for the coordinator's render pass → Q-E2E-STALE. The heading-selector hunk *is* |
| `Q-E2E-WORKERS` | N48 | resource-contention knob. → Q-E2E-WORKERS. |
| `Q-FORM-1` | N24 | Q-FORM-1 Adopt real <form onSubmit> + type="submit" for auth/planner (gains Enter, |
| `Q-FORM-10` | N24 | Q-FORM-10 Tasks import: replace alert() with status region + dropped/duplicate count |
| `Q-FORM-2` | N24 | Task form semantics \| no <form>; handleAdd (TasksPage.tsx:115-129) + Enter on title (:180); button always enabled (:242-244) \| opposite patt... |
| `Q-FORM-3` | N24 | rules conflict with server contract (flagged below as Q-FORM-3/4, not decided here). |
| `Q-FORM-4` | N24 | Q-FORM-4 422 field mapping: parse FastAPI detail array (loc → field) client-side, or |
| `Q-FORM-5` | N24 | Q-FORM-5 Lab invalid UX: per-field errors + disable save-note while any input invalid |
| `Q-FORM-6` | N24 | Parsing \| parseFloat prefix-parse (Calculators.tsx:19, WorkbenchCalcs.tsx:34, UnitConverter.tsx:26-28): full-string consumption never verified... |
| `Q-FORM-7` | N24 | File import \| handleImportFile (SettingsModal.tsx:168-181): no reader.onerror, no pending, no size check beyond accept; applied via importSta... |
| `Q-FORM-8` | N24 | Modal contract (latent) \| settings is currently a page, not a NeuModal. If mounted in one: Escape closes unconditionally (NeuModal.tsx:40-45), bac... |
| `Q-FORM-9` | N24 | Q-FORM-9 Client normalization of email (trim/lowercase like routes.py:36) before send, |
| `Q-G1` | N39 | F4 — Missing Origin *and* Referer is allowed (low; policy decision, see Q-G1) |
| `Q-G2` | N40 | deployment Q-VERCEL/Q-G2 (N39), flagged not decided. |
| `Q-G3` | N39 | workspace PUT beyond any future limit (only after Q-G3 decides a limit); AttemptLimiter |
| `Q-G4` | N39 | + max_body_bytes: int = _MAX_BODY_BYTES, # from Settings (Q-G4) |
| `Q-G5` | †N40-FIX | app.py:176-181); N workers/replicas still multiply the cap (Q-G5 |
| `Q-G6` | N39 | Q-G6: strict 400 on duplicate/malformed headers (sketch above) vs current |
| `Q-GLOSSARY-FORMULA` | N25 | Q-GLOSSARY-FORMULA — defer to N05 (roadmap.tex:86); listed so it isn't lost. |
| `Q-GW` | N02 | rodina GW dat: FAR cap, SRCURL, SNR250114, spin, contested, NS cut, UNC (viz Q-GW-*) |
| `Q-GW-CONTESTED` | N04 | ruling to N04 under Q-GW-CONTESTED (N08/report.md:93). |
| `Q-GW-FAR-CAP` | N02 | far_kind \| "value"\\|"upper-limit"\\|"not-published"\\|null \| deterministically "not-published" on the 7 far-null rows; "value" on the 4 non-cap ... |
| `Q-GW-NSCUT` | N09 | F5 \| TOV: skill gotcha is stale — app is now consistent (2.0–2.3, EOS); remaining gaps: glossary has no EOS caveat, overTOV verdict string lacks... |
| `Q-GW-SNR250114` | N02 | change the held value (resolution stays Q-GW-SNR250114; disclosure |
| `Q-GW-SPIN` | N02 | adding chi fields is Q-GW-SPIN, owned elsewhere. |
| `Q-GW-SRCURL` | N02 | src_url \| string\\|null \| null on all 17 until a GWOSC/paper snapshot resolves it (Q-GW-SRCURL). 15/17 src_ref are generic table strings — a URL mu... |
| `Q-GW-UNC` | N25 | Systems (T1) has one. Format decision is Q-GW-UNC (§4): in-cell subtext vs detail-only. |
| `Q-HSTS` | †B2-HEADERS | deployment/proxy layer with a known HTTPS hostname → Q-HSTS (host-gated, |
| `Q-IDEMPOTENCY-KEY` | N38 | Q-IDEMPOTENCY-KEY — server-side mutation id / Idempotency-Key unique |
| `Q-IMPORT-SIZE` | N47 | threshold is Q-IMPORT-SIZE (legit backups may exceed sync's 512 KiB). |
| `Q-ISCO-DOMAIN` | N23 | ISCO-related patch depends on the undecided Q-ISCO-DOMAIN (see §3 options paper), and a |
| `Q-KEY-HASH` | N02 | } // md5 in TS: use existing import if any, else SubtleCrypto is async — Q-KEY-HASH |
| `Q-LABBE-ENCODE` | N02 | contested \| boolean\\|null (key becomes required-present) \| true: keep the 15 measured. absent→null (=not assessed) on 266 — never bulk-false (th... |
| `Q-LEGEND` | N14 | since. Fixing it (show all / note "+N dalších metod") is beyond the minimal N14 patch → Q-LEGEND. |
| `Q-MD-SANITIZER` | N47 | Patch sketch (F2). Q-MD-SANITIZER decides dep-vs-keep. Either way, |
| `Q-MF-HZ-NAME` | N02 | do not alias silently. (Q-MF-HZ-NAME, cosmetic.) |
| `Q-MIGRATION-PHASE` | N02 | Q-MIGRATION-PHASE; the schema itself supports both. |
| `Q-MOTION-1` | N28 | fadeUp.show (lib/motion.ts:26) \| 0.6 s, delay 0.06*i \| off-scale (600 ms = 2× token max) → Q-MOTION-1 \| |
| `Q-MOTION-10` | N28 | src/index.css:194 \| .page-transition { animation-duration: 280ms !important } (≤640 px) \| off-scale (280 ms); target element is a framer moti... |
| `Q-MOTION-2` | N28 | modalEnter (lib/motion.ts:19) \| 0.24 s \| off-scale (240 ms) → Q-MOTION-2 \| |
| `Q-MOTION-3` | N28 | Only one component additionally zeroes duration under reduce (§3.3). → Q-MOTION-3, and the |
| `Q-MOTION-4` | N28 | src/styles/neumorphism.css:290 \| reduced-motion transition-duration: 100ms !important \| off-scale reduced override → §3.2, Q-MOTION-4 \| |
| `Q-MOTION-5` | N28 | (Q-MOTION-5), not decided here. Framer repeat:: 0 hits (no framer loops at all). |
| `Q-MOTION-6` | N28 | 3 implicit-auto) is inconsistent either way. → Q-MOTION-6. (CSS block 4 does not stop JS-driven |
| `Q-MOTION-7` | N28 | disabled layout system can behave as plain mount/unmount; rendered behaviour UNVERIFIED → part of Q-MOTION-7. |
| `Q-MOTION-8` | N28 | springTap (lib/motion.ts:42) \| spring 420/30/0.9 \| no duration/ease token equivalent → Q-MOTION-8 \| |
| `Q-MOTION-9` | N28 | src/components/viz/OrbitSimulator.tsx:13-17,76 \| prefersReduced via useMemo([]); initial playing=false; loop early-returns after one draw when... |
| `Q-N` | N50 | N26, N34, N35, N37, N38, N39, N42, N44, N47, N48, N49 introduce no Q-Nxx tokens; |
| `Q-N04-CRIT` | N04 | Criterion applied (not a policy decision — see Q-N04-CRIT) |
| `Q-N04-RV` | N04 | [259] \| 2205.14020 \| UNDECIDABLE-Q \| :4970 "Core-powered mass-loss předpovídá sklon valley ≈ −0,11 (na hmotnosti nezávislý) … odlišitelné od fotoe... |
| `Q-N05-1` | N05 | (Q-N05-1). git apply --check passes at HEAD 5da507a; no compile/test |
| `Q-N05-2` | N05 | Q-N05-2: Ωc display location: definition text (N11 hunk 3), source |
| `Q-N05-3` | N05 | resolve" is vacuous today. Q-N05-3. |
| `Q-N05-4` | N05 | Q-N05-4: pair-instability-mass-gap: versioned/range wording given |
| `Q-N05-5` | N05 | Q-N05-5: tov-limit: add the ~2.0–2.3 M☉ EOS-dependent range wording |
| `Q-N05-6` | N05 | conjecture — wording note only, Q-N05-6 territory). |
| `Q-N06-01` | N06 | (seed.sql:488). Q-N06-01 (coordinator): rename id→planck-2020 (+seed regen) |
| `Q-N06-02` | N06 | routes, or presets — coincidence, not a resolved target (mapping = Q-N06-02b). |
| `Q-N06-03` | N06 | primary-source check. Q-N06-03 (coordinator): verify DR4 against ESA/Gaia primary |
| `Q-N06-04` | N06 | Q-N06-04), kklt-2003 (modal “can produce” but no swampland/debate note), |
| `Q-N06-05` | N06 | Q-N06-05 (N09/coordinator): fix typesetting/shorthand notes or leave? Not decided. |
| `Q-N07-1` | N07 | Q-N07-1: kb.pair-gap + def.pair-instability-mass-gap: which range |
| `Q-N07-10` | N07 | Q-N07-10: Glossary CS defects en route (N05-owned): cosmic-ray-knee |
| `Q-N07-2` | N07 | Q-N07-2: kb.cr-knee: reword to two-pole contested form (per |
| `Q-N07-3` | N07 | Q-N07-3: DM condition completion in quiz (halo for LZ clause, 90% CL |
| `Q-N07-4` | N07 | Q-N07-4: PBH sourcing (inherits Q-N11-4): fetch a primary f_PBH source |
| `Q-N07-5` | N07 | Q-N07-5: kb.lcdm citation form (year, Ω values, uncertainty) — |
| `Q-N07-6` | N07 | Q-N07-6: def.jwst-early-massive-galaxies refresh to the RUBIES state |
| `Q-N07-7` | N07 | eq.VIR (quizbank.ts:44), kb.drake (quizbank.ts:105), eq.ZETA/kb.zeta (quizbank.ts:45,93), kb.bekenstein-bound (quizbank.ts:103) \| L ... |
| `Q-N07-8` | N07 | Limits (by design vs defect — flagged, not decided, Q-N07-8): |
| `Q-N07-9` | N07 | Q-N07-9: Add source/contested/asOf fields to QuizCard / |
| `Q-N10-1` | N10 | Q-N10-1: Accept the length cost of "hypotetický model / nebyla |
| `Q-N10-2` | N10 | (Q-N10-2). Source status is locally established from catalog provenance only |
| `Q-N10-3` | N10 | Invalidated lambda excluded \| Vacuous / gap \| No Simpson–Visser λ-parameter copy exists (0 hits for Simpson-Visser, Damour, Solodukhin in w... |
| `Q-N10-4` | N10 | W17 \| webapp/src/data/paper-catalog.json:4282 (entry starts :4267, Maldacena–Susskind 2013) \| "Hypotéza ER=EPR: provázané dvojice černých děr jsou s... |
| `Q-N10-5` | N10 | W12 \| webapp/src/lib/studio/presets.ts:324-326 \| Detail rows: "hrdlo se rozevírá: průchozí krk, ne horizont" · "= (b′(r₀)−1)/(8πr₀²) — narušení nulo... |
| `Q-N10-6` | N10 | A5 \| webapp/src/lib/learn/timeline.ts:336-337 \| "Alexey Bobrick and Gianni Martire: A general classification of warp-drive spacetimes that separates... |
| `Q-N11-1` | N11 | arXiv abstracts as the primary-source check for limit numbers. See Q-N11-1. |
| `Q-N11-2` | N11 | therefore abstract-unstated (body-check needed, Q-N11-2). |
| `Q-N11-3` | N11 | on N02 (Q-N11-3). |
| `Q-N11-4` | N11 | PBH candidate "status is contested, observations cap the fraction at each mass"; quiz f_PBH < 1 explanation \| glossary primordial-black-hole, quiz... |
| `Q-N11-5` | N11 | Zwicky-Coma missing mass; Bullet mass separated from plasma \| timeline zwicky-1937, bullet-cluster-2006; catalog rows \| B \| Existence evidence... |
| `Q-N11-6` | N11 | Q-N11-6: Ωc clause in lambda-cdm (patch hunk 3): accept, or keep |
| `Q-N11-7` | N11 | (Q-N11-7) |
| `Q-N11-8` | N11 | Three detection channels: direct / indirect (annihilation-decay products) / collider production \| glossary dark-matter-detection \| B \| X01-6 sup... |
| `Q-N11-9` | N11 | Schumann review = X01-6 identity source \| catalog 1903.03026 annotation \| S for identity; STALE last sentence \| "appka dosud žádnou mez přímé ... |
| `Q-N12-INPUT` | N12 | Q-N12-INPUT — Where is the raw Dec-8 TAP response? Commit it (to the |
| `Q-N12-QUERY` | N12 | 10 \| TAP query documentation in HEAD tree \| grep -rn pscomppars\|tap\|exoplanetarchive over *.md/*.tex/*.py/*.ts/*.tsx/*.mjs: only roadmap/provenanc... |
| `Q-N12-ROUND` | N12 | 7 \| Rounding change \| Current raw tokens: mass >3 dp in 1553 rows, radius >3 dp in 1296 rows (e.g. radius max token 87.20586985); old artifact was e... |
| `Q-N13-1` | N13 | Q-N13-1 Hard allowlist in exporter (L 98-59 only, fail closed) vs generic exporter + per-target config? |
| `Q-N13-2` | N13 | Q-N13-2 Fix the documented command (provenance.tex:154 full args) or make exporter defaults complete |
| `Q-N13-3` | N13 | (Sidecar/ECSVs are deliberately uncommitted; whether to commit minimal extracts is Q-N13-3.) |
| `Q-N13-4` | N13 | Q-N13-4 Dilution: record CROWDSAP/FLFRCSAP quoted only, or also assess/apply a correction when |
| `Q-N13-5` | N13 | Q-N13-5 Unify series filter to finite+QUALITY==0 in v3 (byte-identical science for current data, |
| `Q-N13-6` | N13 | 11. [should] gzip measure contract — pick one method (see Q-N13-6), record in artifact output and tex. |
| `Q-N13-7` | N13 | (fix exporter *or* panel — see Q-N13-7), product computed fields split or sub-marked. |
| `Q-N13-8` | N13 | Q-N13-8 Always-emit n_finite_q0 (schema-stability break, absorbed by schema 3)? Recommended yes. |
| `Q-N15-1` | †N15-FIX | B3 \| Blocked by Q-N15-1. The me-derived cluster (+1.36e-9) is a provenance question; pinning it would either fail today or require an unjustified tole... |
| `Q-N15-10` | †N15-FIX | scale only), Q-N15-8/Q-N15-9 (surge, deferred), Q-N15-10 (B19 pins the rule as-is, not the |
| `Q-N15-11` | N15 | absent (constant return, quantum.ts:27-30). Flagged as Q-N15-11 (copy/provenance decision); |
| `Q-N15-12` | N15 | Q-N15-12 \| Scope beyond this node: Python/exporter numeric gates (export-tess-slice.py --check, seed determinism, pytest science-adjacent tests) wer... |
| `Q-N15-2` | †N15-FIX | Q flags encountered but not decided: Q-N15-1 (B3 skipped), Q-N15-2 (B7 passes all params |
| `Q-N15-3` | N15 | salpeter(NaN) throws \| — \| Contract \| — (negative η unpinned: impl assertFinite only → returns negative time; Q-N15-3) \| |
| `Q-N15-4` | N15 | threshold discrepancy flagged in §2.2 / Q-N15-4. |
| `Q-N15-5` | N15 | — rel. diff 1.54e-8, neither file states a source (Q-N15-5). ISS circular speed agrees to |
| `Q-N15-6` | †N15-FIX | explicitly), Q-N15-6 (σT cross-check at rel1e-7 absorbs the 4.1e-9 split), Q-N15-7 (B15 unit |
| `Q-N15-7` | †N15-FIX | B15 (unit scale only, per Q-N15-7): circular r = v = μ = 1 → e = 0, a = p = rp = ra = 1, |
| `Q-N15-8` | †N15-FIX | B17, B18 \| Surge modules (moon, ephemeris, satellites, snr, lightcurve, lines, unitsQuick). The deliverable file lives in lib/astro/__t... |
| `Q-N15-9` | †N15-FIX | scale only), Q-N15-8/Q-N15-9 (surge, deferred), Q-N15-10 (B19 pins the rule as-is, not the |
| `Q-N16-BH3` | N16 | DR4-5 \| App BH3 mass stays 32.70 everywhere (timeline.ts:325, paper-catalog.json:5269) \| DR4 story: "Gaia Data Release 4 also slimmed down Gaia BH... |
| `Q-N16-DR4-MIN` | N16 | Q-N16-DR4-MIN: "over five solar masses" (DR4-4) — verify in the Mazeh |
| `Q-N16-GW-SNR` | N16 | GW-4 \| App carries both 78,6 (gw-events.json) and 76,9 (recent-results.json:59-60), no pipeline label on either \| GWOSC event page lists four sear... |
| `Q-N16-PLANCK` | N16 | PL-3 \| id-suffix (2018) ≠ year field (2020) in one entry, referent unstated \| PL-1 + PL-2 quotes: both years are primary, for different events \| DRI... |
| `Q-N17-DOI-URL` | N17 | card shows neither DOI nor a choice. → Q-N17-DOI-URL (N03 referral). |
| `Q-N17-HTTPS-ONLY` | N17 | GATE: Q-N17-HTTPS-ONLY -- may http: resources ever be legitimate? |
| `Q-N17-LIB-CONTESTED` | N17 | change persisted dashboard shape") → Q-N17-LIB-CONTESTED (§8). |
| `Q-N17-PRIMARYCAT` | N17 | GATE: Q-N17-PRIMARYCAT |
| `Q-N17-SIMBAD-HTTPS` | N17 | host upgrades (Q-N17-SIMBAD-HTTPS). |
| `Q-N17-TOPIC-COUNTS` | N17 | Whether counts/threshold note should be shown is Q-N17-TOPIC-COUNTS. |
| `Q-N17-TOPICS-DISPLAY` | N17 | alternative "+N" expander = Q-N17-TOPICS-DISPLAY |
| `Q-N18-SORT` | N18 | presentation decision: Q-N18-SORT below (roadmap stop rule: stop if requested |
| `Q-N18-TOPICS` | N18 | 21-of-313 threshold legible. Threshold change itself is Q-N18-TOPICS. |
| `Q-N18-URL` | N18 | history/logs; replace avoids per-keystroke history spam) is Q-N18-URL, flagged not |
| `Q-N19-01` | †N19-FIX | Landing choice: Q-N19-01 option (b) ("first interactive control of the new |
| `Q-N19-02` | †N19-FIX | (MED-3 stays with its owner, Q-N19-02). |
| `Q-N19-03` | N19 | aria-pressed states \| Present and correct on every single-select toggle: quiz topics (:152,156), glossary EN/CS (:244-245), timeline tracks (:363... |
| `Q-N19-04` | N19 | (N07 §8), inherited here as Q-N19-04 with N19 concurrence flag. No a11y |
| `Q-N19-05` | N19 | as Q-N19-05 (render-as-mapped-link vs retarget values vs delete field). |
| `Q-N19-06` | N19 | lightly as Q-N19-06; quiz is the existing empty-param default (:428). |
| `Q-N19-07` | †N19-FIX | Q-N19-01 landing target (§1a) and Q-N19-07 umbrella still apply. |
| `Q-N20-1` | †N20-FIX | Q-N20-1 (Home/End + wrap) — patch implements first/last (overriding caret) and keeps clamp; wrap-around is not introduced. |
| `Q-N20-2` | N20 | patch — Q-N20-2. Focus-start routing fix is not in the patch — Q-N20-6 (needs product choice: |
| `Q-N20-3` | †N20-FIX | Q-N20-3 (Ctrl+K while editable) — patch exempts only [data-command-palette]: Ctrl+K opens from non-editable targets, toggles closed from inside ... |
| `Q-N20-4` | N20 | grep above). Whether the barrel export is a deliberate public API is Q-N20-4 — not decided here. |
| `Q-N20-5` | N20 | bound to openness, add sr-only role=status with result count/empty text (wording = Q-N20-5). The e2e |
| `Q-N20-6` | N20 | patch — Q-N20-2. Focus-start routing fix is not in the patch — Q-N20-6 (needs product choice: |
| `Q-N20-7` | N20 | 16px input, 44px options) deliberately not sketched — overlaps N33 responsive scope (Q-N20-7). |
| `Q-N20-8` | N20 | behind. (Same gap exists in NeuModal — cross-node, see Q-N20-8.) |
| `Q-N21-1` | N21 | Q-N21-1 FocusTimer completion policy: auto-start the break? Credit a focus that expired |
| `Q-N21-2` | N21 | summary sentence + list/table of nonzero days — is sketched in A5; exact format is Q-N21-2 |
| `Q-N21-3` | N21 | wins is a cross-cutting Q-N21-3 (coordinate N29, roadmap :157-158); per-component |
| `Q-N21-4` | N21 | (sketch A4). The storage-shape part is gated, see Q-N21-4. |
| `Q-N21-5` | N21 | logging is intended at all is Q-N21-5; if kept, it needs an announced result. |
| `Q-N21-6` | N21 | Wire it or remove it — Q-N21-6. Its check script is also the only planner verification |
| `Q-N21-7` | N21 | accurate-status violation by omission. Parity is a Q (Q-N21-7), fix sketch A6. |
| `Q-N22-1` | N22 | cannot be trusted"): there is currently no sync state to trust or display. Flagged as Q-N22-1, not |
| `Q-N22-2` | N22 | M3 \| useDashboard.ts:390,1070-1075 \| Seed/empty/corrupt-distinguishing banner state (Q-N22-2) \| |
| `Q-N22-3` | N22 | Q-N22-3 Weather: strict all-fields-required (sketch §8) vs visible placeholder defaults that |
| `Q-N22-4` | N22 | H4 \| OverviewCharts.tsx:33-62 \| Add YAxis with unit label; sr-only data list mirroring area/pie values; EmptyState when pieData.length===0; token ... |
| `Q-N22-5` | N22 | H7 \| OverviewPage.tsx:250-273 \| Make tiles real: Link to /settings sections, or wire actual export/import; theme tile reuses ThemeToggle labelling... |
| `Q-N22-6` | N22 | M8 \| DashboardSurgeWidgets.tsx:37; observing.ts:84-88; UnitsQuickBar.tsx:22-25 \| APOD aria-label "(otevírá nové okno, NASA)"; decide UTC-vs-lo... |
| `Q-N22-7` | N22 | M5/M6 \| SystemsPage.tsx:29-35,55,76,126,153-156 \| Unify unknown token ("nevydáno" + caption line for errors); gloss asymmetric pair; snapshot date f... |
| `Q-N22-8` | N22 | the media query internally is [nedokázáno] statically (Q-N22-8); week-button CSS hover:scale/ |
| `Q-N22-9` | N22 | H6 \| lib/surge/onboarding.ts:11-15 \| Retarget steps to existing routes or drop the final Link (Q-N22-9) \| |
| `Q-N24` | N21 | Q-N24 (hand-off) Silent form failures: MonthlyGoals empty title / coerced target |
| `Q-N27-1` | †N27-FIX | Q-N27-1 (inert/aria-hidden background), Q-N27-2 (outside-close work-loss guard), |
| `Q-N27-2` | †N27-FIX | Q-N27-1 (inert/aria-hidden background), Q-N27-2 (outside-close work-loss guard), |
| `Q-N27-3` | †N27-FIX | Q-N27-3 (MenuSheet initial focus), Q-N27-4 (MenuSheet navigation landing), |
| `Q-N27-4` | †N27-FIX | Q-N27-3 (MenuSheet initial focus), Q-N27-4 (MenuSheet navigation landing), |
| `Q-N27-5` | †N27-FIX | Q-N27-5 (restore fallback target): the patch uses #main-content because |
| `Q-N27-6` | †N27-FIX | Q-N27-6 (stacking policy) still decides: Vaul MenuSheet is *not* registered in the stack |
| `Q-N27-7` | †N27-FIX | Q-N27-7 (shared landing policy for disable/unmount focus loss), Q-N27-8 (Sonner |
| `Q-N27-8` | †N27-FIX | Q-N27-7 (shared landing policy for disable/unmount focus loss), Q-N27-8 (Sonner |
| `Q-N29-1` | N29 | pattern decisions Q-N29-1..3 gate most hunks; per-severity sketches are in §9. |
| `Q-N29-2` | N29 | 0 in repo) is Q-N29-2, affecting: Learn topic/EN-CS/track (LearnPage.tsx:152,156,244-245,363-365), |
| `Q-N29-3` | N29 | pattern inconsistency for one setting. LOW → Q-N29-3. |
| `Q-N29-4` | N29 | not. (Checkbox-vs-toggle-button for done state itself is Q-N29-4.) |
| `Q-N29-5` | N29 | Automatic vs manual activation is a Q (Q-N29-5): arrows currently also mount lazy panels |
| `Q-N29-6` | N29 | Q-N29-6 StudioPanel single shared tabpanel vs per-tab panels (§1 MED-1): |
| `Q-N29-7` | N29 | @radix-ui/react-tooltip (webapp/package.json:22, 0 imports in webapp/src) → Q-N29-7. |
| `Q-N29-8` | N29 | MathFormula display region (components/ui/MathFormula.tsx:21-33) \| ArrowLeft/Right scroll \| n/a \| tabIndex={0} unconditional (:23) — 7 display s... |
| `Q-N29-9` | N29 | keyboard-contract defect. Implement-or-remove is a copy/behaviour decision → Q-N29-9. |
| `Q-N30-1` | N30 | coordinator visual acceptance, Q-N30-1). |
| `Q-N30-2` | N30 | (N19) classifies them → Q-N30-2. Not a dark verdict. |
| `Q-N30-3` | N30 | incidental/essential is a product decision → Q-N30-3. |
| `Q-N31-1` | N31 | Q-N31-1 (scale source of truth): tokenize Tailwind defaults via @theme --text-*, |
| `Q-N31-2` | N31 | no-browser instruction; see B-N31-1/Q-N31-2. |
| `Q-N31-3` | N31 | page/container width. Q-N31-3: is 65–72ch the intended prose measure, and does |
| `Q-N31-4` | N31 | 21 uses) are off-document-scale but on Tailwind-default scale — Q-N31-4 decides whether |
| `Q-N31-5` | N31 | in Q-N31-5). Long-title acceptance (*long titles*, roadmap) is otherwise untested — |
| `Q-N31-6` | N31 | tnum. Whether those must be mono/tnum is Q-N31-6 (design-system mandates tabular in |
| `Q-N31-7` | N31 | of Sora. Czech quotes in synthetic oblique: acceptable or not = Q-N31-7 (importing |
| `Q-N31-8` | N31 | Q-N31-8 (font-display utility): register --font-* in @theme so font-display/ |
| `Q-N32-1` | N32 | (see Q-N32-1). Tailwind numeric suffix = n×4px under the framework default |
| `Q-N32-2` | N32 | (Q-N32-2); statically, --page-max currently governs nothing. Wiring Shell.tsx:156 |
| `Q-N32-3` | N32 | bottom-sheet panel can sit within the home-indicator inset — Q-N32-3); |
| `Q-N32-4` | N32 | in portrait; landscape phones are the exposed case — Q-N32-4); sonner top-center |
| `Q-N32-5` | N32 | has no safe-area offset configured in app code (Q-N32-5). Everything else augments |
| `Q-N32-6` | N32 | proposed for tokenization (Q-N32-6 covers fractional steps). |
| `Q-N32-7` | N32 | layout → Q-N32-7, no patch proposed. |
| `Q-N32-8` | N32 | severity UNVERIFIED) — Q-N32-8. |
| `Q-N33-1` | N33 | Q-N33-1 (extends N25's Q-TBL-STICKY; needs rendered iPad evidence, browser blocked). |
| `Q-N33-2` | †N33-FIX | viewport and safe areas but does not place it above the keyboard. Q-N33-2 (MenuSheet width |
| `Q-N33-3` | N33 | orientation inconsistency, not information loss. S3 → Q-N33-3. |
| `Q-N33-4` | †N33-FIX | Hover-reveal pattern (Q-N33-4) and dock redesign (Q-N33-6) — untouched. |
| `Q-N33-5` | †N33-FIX | S2 sketch: "max-h-[calc(100dvh-14vh-…)] on panel … (Q-N33-5)". §7.7 width already passes. |
| `Q-N33-6` | †N33-FIX | Q-N33-5 stay open (and Q-N33-6 dock width is unrelated). |
| `Q-N33-7` | N33 | This overlaps N22 H3 / Q-N22-1 and N35 (install/offline UX) — flagged as Q-N33-7, not |
| `Q-N33-8` | N33 | cards and keep the scroll container like T1–T8 (Q-N33-8 = N25 Q-TBL-CARDS). |
| `Q-N36-1` | N36 | accepted identically everywhere (no normalization step, no report). → Q-N36-1. |
| `Q-N36-2` | N36 | state requires a user backup/restore choice → roadmap stop rule → Q-N36-2 (coordinate |
| `Q-N36-3` | N36 | product decision → Q-N36-3, Q-N36-5. |
| `Q-N36-4` | N36 | bump to 4 is a decision → Q-N36-4. |
| `Q-N36-5` | N36 | product decision → Q-N36-3, Q-N36-5. |
| `Q-N36-6` | N36 | Sync pull (pullLatest) \| No — checks result.ok only (webapp/src/lib/sync/syncStore.ts:71-79); dropped discarded, partial remote data appli... |
| `Q-N36-7` | N36 | astrophysics-focus-timer-v1 \| webapp/src/components/planner/FocusTimer.tsx:6 \| Q-N21-4 dependent. load() casts parsed JSON unchecked (:12-1... |
| `Q-N36-8` | N36 | usage/picks, tour-done, and push-subscription keys in place (§7) → Q-N36-8. |
| `Q-N36-9` | N36 | discarded by the spread and the legacy raw is deleted at :1022 with no copy. → Q-N36-9. |
| `Q-N40-ENUMERATION` | N47 | (routes.py:95-96, in tension with that acceptance — Q-N40-ENUMERATION); |
| `Q-N41-1` | N41 | 21 \| History limit=1000 on 103-version slot \| capped page, honesty about total \| silent clamp to 100, newest 100, no total field (F4) \| PARTIAL — Q-... |
| `Q-N41-2` | N41 | should map to 409/503/retry is a policy choice — Q-N41-2, not decided here. |
| `Q-N41-3` | N41 | clamp-vs-422 choice — contract owner N42 (Q-N41-3). |
| `Q-N43-CI` | N43 | this into CI (Q-N43-CI); fixing the three always-exit-0 browser probes (promote |
| `Q-N43-DMGVER` | N43 | Q-N43-DMGVER — test-macos-dmg.sh pins 0.2.0/0.2.1/beta.1 while |
| `Q-N43-GEN` | N43 | *(absent)* generators for particles.json, trappist1-b-fold.json \| UNVERIFIABLE — no exporter anywhere in webapp/scripts/ or scripts/ (grep: co... |
| `Q-N43-O` | N43 | vector) — that changes failure semantics and is flagged Q-N43-O instead. |
| `Q-N43-ORPHAN` | N43 | or archive — Q-N43-ORPHAN). |
| `Q-N43-README` | N43 | has the correct numbers. Fix belongs to docs node (N44 territory) — flagged Q-N43-README. |
| `Q-N43-SEEDCHECK` | N43 | Q-N43-SEEDCHECK — Adopt --check + atomic write for seed_content.py |
| `Q-N43-SWCHECK` | N43 | it does not rebuild dist) — a rebuild-into-tmp variant is Q-N43-SWCHECK. |
| `Q-N45-1` | N45 | coordinator call (Q-N45-1). Note: with per-test browser launch, even a |
| `Q-N45-2` | N45 | was permitted — flagged as Q-N45-2 for the coordinator's next rendered |
| `Q-N45-3` | N45 | 04/05/17. ⚠ Q-N45-3 (default-SW change touches every spec's environment). |
| `Q-N46-BUDGET` | N46 | 6. Proposed budgets per chunk class (PROPOSAL — coordinator/user decides, Q-N46-BUDGET) |
| `Q-N46-DATA` | N46 | Q-N46-DATA — Should the three embedded JSON payloads (exo-mass-radius 263809 B, |
| `Q-N46-FONTS` | N46 | Font files in precache (woff2) \| 490108 B \| ≤ 500000 B; KaTeX woff2 subset decision belongs to Q-N46-FONTS \| pass \| |
| `Q-N46-KATEX-STATIC` | N46 | Q-N46-KATEX-STATIC — May MathFormula be lazy()-gated in SystemsPage/LabPage |
| `Q-N46-PRECACHE` | N46 | trade-off is Q-N46-PRECACHE below (N34 owns SW lifecycle; flagged, not decided here). |
| `Q-OPEN-N02` | N02 | id/paper_key \| no new stored field in v1 \| canonical key defined normatively once: arxiv ?? doi ?? "noarxiv:"+md5(title)[:12] — the seed/DB ... |
| `Q-PASTRO-KIND` | N02 | pastro_kind \| same enum\\|null, optional in v1 \| same treatment recommended (0.99×5 cap pattern, N08 gap 4); optional because task names only far_ki... |
| `Q-PENTAD` | user (standing) | rozsah systémů (šest kurátorovaných systémů) — standing rodina §3a |
| `Q-PROV` | N14 | rodina provenance schématu: doména, sloupce, vyloučené třídy (viz Q-PROV-*) |
| `Q-PROV-COLUMNS` | N14 | worktree (directory absent, verified by ls). → Q-PROV-COLUMNS (§7). |
| `Q-PROV-DOMAIN` | N02 | instead is Q-PROV-DOMAIN. (TESS precedent: per-block prov columns |
| `Q-PROV-EXCLUDED` | N12 | checked — exactly N14's Q-PROV-EXCLUDED, owned by this node's exporter contract. |
| `Q-PUSH` | user (standing) | server-push endpoint / offline sync queue — standing rodina §3a |
| `Q-RADAR-AUTH` | N47 | quota bounded by cache TTL). Q-RADAR-AUTH if that is unintended. |
| `Q-REMOTE-VERSION-PERSIST` | N38 | Q-REMOTE-VERSION-PERSIST. |
| `Q-RET` | N37 | rodina retence historie/snapshotů (viz Q-RET-1..3) |
| `Q-RET-1` | N37 | caps are a product decision → Q-RET-1. |
| `Q-RET-2` | N37 | acceptance until a restore path exists and is tested → Q-RET-2 (expose restore |
| `Q-RET-3` | N37 | Q-RET-3 Corrupt-boot availability tradeoff: when rotation fails (S2), block with |
| `Q-RETRIEVED-AT` | N02 | Q-RETRIEVED-AT — not proposed here. |
| `Q-SCOPE-SEED` | N02 | follow-up Q-SCOPE-SEED. BU5 mass-radius variant A and L 98-59 |
| `Q-SHA` | N12 | 3 \| Canonical bytes \| 263809 B, compact json.dumps(separators=(",",":")) == file bytes, no trailing newline; file sha256 07b9cd33…e9 ≠ interna... |
| `Q-SNAPSHOT-SCOPE` | N02 | retrieval_date, snapshot_sha256 \| string\\|null \| null on all 281 until N16 retrieval log exists (Q-SNAPSHOT-SCOPE: per-row snapshot bytes format u... |
| `Q-STAT-SCOPE` | N14 | error → Q-STAT-SCOPE. Roadmap stop rule (*selection convention ambiguous*) is noted, not triggered |
| `Q-STUDIO-DEADPARAMS` | N23 | them scene-only — coordinator decision; flagged as Q-STUDIO-DEADPARAMS in §4. |
| `Q-STUDIO-TRANSIT-SCALE` | N23 | Q-STUDIO-TRANSIT-SCALE, not decided here. Fix direction depends on it: relabel/restep the |
| `Q-SUPABASE-PROJECT` | user (standing) | Supabase projekt/credentials pro go-live — standing rodina §3a |
| `Q-SYNC-RETRY` | N38 | must honour Retry-After — flagged in Q-SYNC-RETRY. |
| `Q-SYNC-SETTINGS` | †B5-CONFTEST | test_sync.py \| make_test_settings() direct Settings(...) + passthrough make_test_client \| host=127.0.0.1, port=8001, service_name="test-serve... |
| `Q-SYS-ERR` | N25 | the PSComp snapshot carries them is Q-SYS-ERR / Q-PENTAD (§4), do not invent values. |
| `Q-TBL-CARDS` | N25 | Q-TBL-CARDS (§4); rendered/SR behaviour UNVERIFIED without a browser. |
| `Q-TBL-DELTA` | N25 | is a science-display decision (Q-TBL-DELTA, §4). Otherwise T7/T8 pass. |
| `Q-TBL-SCROLL` | †N45-FIX | webapp/e2e/10-systems.spec.ts \| table scroll: parameter table is keyboard reachable and arrow-scrolls on 390px \| N25 F1 (N45 P3, Q-TBL-SCROLL) \| *... |
| `Q-TBL-STICKY` | N25 | container-max-height variant (nested scroll regions) is a UX decision: Q-TBL-STICKY |
| `Q-TIMELINE-PROV` | N09 | F4 \| Timeline EHT/Gaia-DR4 numbers untraceable to catalog; Gaia BH3 superlative stale in present tense \| Med \| Superlative scope only; rest = Q-TIMELI... |
| `Q-UNC` | N14 | change, which BU5 variant A forbids. → Q-UNC, Q-CONT (§7). A UI-only disclosure sentence |
| `Q-URL-SCHEME` | N47 | Patch sketch (F1). Scheme policy itself is Q-URL-SCHEME (https-only |
| `Q-VERCEL` | user (standing) | produkční URL a deploy config (dva konkurující vercel.json) — standing rodina §3a |
| `Q-VITEST-ISO` | N48 | rather than shared from setup — acceptable today, brittle under singleFork. → Q-VITEST-ISO. |
