# Prompt pro další session — výzkum nejbližších hvězdných systémů

> Kopíruj celý obsah tohoto souboru jako první zprávu nové session.
> Repo: `Dawe583/Project_String`, větev `feature/astro-studio`.

---

## Kdo jsem a co chci

Fyzik student. Pracuji v IntelliJ IDEA s `~/Developer/AstroPhysics` jako
kořenem. Chci začít výzkum **hvězdných systémů co nejblíž naší
Sluneční soustavě** — to znamená především **hvězdy s exoplanetami**,
protože tam je nejvíc dat. Postupně chci přidat galaxie, černé díry a
pulsary.

Chci dvě věci současně: **sbírat informace** a **vidět je.**

---

## Co už mám nainstalované — použij to, nestahuj znovu

**Python:** `~/Developer/AstroPhysics/.venv` — 13 knihoven (astropy 8.0.1,
photutils 3.0.0, specutils 2.4.0, lightkurve 2.6.0, batman 2.5.2, emcee 3.1.6,
corner 2.3.0, rebound 5.2.1, astroquery 0.4.11, astroplan 0.10.1, numpy,
scipy, matplotlib). **Vždy absolutní cesta k interpretru**, nikdy relativní
a nikdy `PYTHONHOME`:

```bash
~/Developer/AstroPhysics/.venv/bin/python
```

**Aplikace:** `Stellarium` (obloha), `AstroImageJ` (fotometrie),
`SAOImage DS9` (FITS) — vše v `/Applications`.

**Moje aplikace:** `~/Developer/AstroPhysics/astro-studio` běží na
`http://127.0.0.1:8765`, 41 panelů, 675 kontrol. Start:

```bash
cd ~/Developer/AstroPhysics/astro-studio && scripts/launch-studio.sh
```

**Výzkumná data:** `~/Developer/AstroPhysics/exoplanets/data/` —
6 375 planet, 20 000 host stars, 9 564 Kepler KOI, staženo a ověřeno.

---

## Pět věc, které už vím a ty MUSÍŠ vědět

Toto nejsou nápady k doplnění. Tohle jsou zjištěné skutečnosti, které
by mě opakovat.

**1. Agent ti nesmí lhát, a už jednou lhal.** Dřív jsem tvrdil, že
asistentův diff „schvaluje hunk po hunku". Ve skutečnosti běží v režimu
`yolo` a schvaluje si vlastní změny sám. Panel to teď píše nahlas.
**Jediné pojistky jsou:** `git commit` před spuštění agenta, nebo worktree.

**2. „Souhlas dvou enginem" není důkaz.** Křížová kontrola v panelu
porovnává SymPy s nezávislou cestou (konečnou diferencí původní
funkce, dosazením kořene zpět, derivací antiderivativy). Chytí chybnou
derivaci. **Nechytí chybnou fyziku** — když napíšeš `F = m·a²`, oba se
shodnou. Na to je jediný lék: `reference` hodnota z externího zdroje.

**3. Tři knihovny mají odstraněné API a neoznámily se.** astroplan
`Observer.altaz()` **vyhazuje na Pythonu 3.14** (počítáme výšku přes
astropy, refrakce se nepoužije); astropy 8 nemá `LombScillardi` (je
`LombScargle`); batman 2.5 změnil `model=` na `max_err=` a `u` na `[]`.
Nedůvěřuj kódu z internetu, ověř v instalované verzi.

**4. ESA Gaia je pomalá, ne mrtvá.** Totéž dotaz odpověděl za 41 s
jednou a timeoutoval po 75 s o 20 minut později. Server má 3 pokusy po 45 s
s pauzami; browser 180 s. **Když to selže, zkus to znovu, než to
označíš za chybu kódu.** Gaia navíc vrací pole `sources`, ne `rows`.

**5. `astropy` je ověřený testem chování, ne importem.**
`astro-studio/tests/astropy-behaviour.py` — 17/17. Spouští to, když chceš
vědět, jestli knihovna fakt funguje.

---

## Kde začít — tři priority v tomto pořadí

### 1. Výběr cíle (30 min, se mnou)

Z 6 375 planet vyber **3–5 systémů**, které chci skutečně prozkoumat.
Navrhni kritéria, já vybru. Příklady dobrých startů: TRAPPIST-1 (sedm
planet, nejlepší datové pokrytí), Kepler-90, TOI-270, K2-18 (obyvatelnost).

Pro každý zapiš do `exoplanets/notes/`:

- souřadnice (RA/Dec), vzdálenost, typ hosta, spektrální typ
- objev, metoda, rok, **odkaz na primární zdroj** (článek, NASA ExoFOP)
- co už o systému víme a **co nevíme** — to je důležitější

### 2. Reálná data, ne katalog (60 min)

**Toto udělej dřív než cokoliv vizuálního.** Ověř, že máme skutečná
data, ne jen tabulku parametrů:

```bash
# hvězdná křivka z TESS — poprvé, nikdy staženo
python3 -c "
from lightkurve import search_lightcurve
s = search_lightcurve('TIC 256604928', sector=1).download()
print(s.time[:3], s.flux[:3], s.meta.get('target_name'))
"
```

Pokud to nefunguje, zjisti proč a napiš. **Toto je jediný test,
 který řekne, jestli lightkurve vůbec funguje** — endpoint vrací 200,
ale data nikdy nikdo nestáhl.

Pak stáhni **spektrum hosta** (TESS/`astroquery`) a ulož ho jako FITS.

### 3. Vizualizace v Astro Studiu (60 min)

Máme už 41 panelů a **12 interaktivních 3D scén** (černá díra, galaxie,
kvazar, pulsar, tranzit, dráhy…). Chybí ale vizualizace **konkrétních
dat**.

Navrhni a postav panel, který ukáže vybraný systém:

- 3D dráhy planet (použít `rebound`, kreslit přes existující `orbital` scénu)
- světelná křivka s **foldingem na fázi tranzitu**
- **model vs data** — `batman` fit na reálnou křivku
- hvězda a planety v měřítku, jako u `transit` scény

Využij `CHARTS.create` z `astro-studio/ui/src/core/chart-engine.js` —
má crosshair, „show as table" a hlasové čtení. **Nepoužívej matplotlib PNG**,
zahodil bys přístupnost.

---

## Pravidla, která chci dodržovat

1. **Každé číslo má původ.** Použij existující vzor z panelů:
   `derived` (spočteno z definice) / `cross-check` (porovnáno s
   nezávislou publikovanou hodnotou) / `numeric` / `quoted` (doslova z
   literatury). Kopiej to.
2. **Nikdy nevymýšlej hodnotu ani řádek z katalogu.** Bez sítě dostaneš
   typovanou chybu — tak to nech.
3. **Commituj před každým pokusem, když něco měníš.** Včetně práce agenta.
4. **Ověřuj v prohlížeči, ne jen buildem.** `node build_web.mjs` projde
   i když je panel prázdný. Použij `tests/lab-panels-live.mjs`, ale pozor:
   testuje kontrakt, ne to, že panel něco vykreslí.
5. **Když něco nejde, napiš proč a jak to ověřil.** „Nefunguje" bez
   důkazu je jen odhad — dnes jsem takhle označil Gaia za mrtvou, a byla
   jen pomalá.
6. **Nebuduj znovu to, co už existuje.** Před kódem si přečti
   `astro-studio/ui/src/theories/observatory/panels/lab-*.js` — osm panelů
   má hotové vzory.

---

## Hotovo znamená

- výběr 3–5 systémů s primárními zdroji
- **jedna reálná stažená světelná křivka** (ne katalogová tabulka)
- **jeden panel**, který vykreslí konkrétní systém z reálných dat
- `675/675` kontrol pořád zelených
- vše commitnuté na `feature/astro-studio`

---

První krok: **navrhni kritéria výběru 3–5 systémů** a ukaž mi, co
z mých 6 375 planet do nich pasuje. Začínáme tam.
