# Projekty

Každý nový projekt založ jako `projects/YYYY-MM-short-name/` a drž tuto kostru:

```text
README.md        otázka, hypotéza, metoda, výsledek a limity
notebooks/       experimentální notebooky
src/             produkční nebo testovatelný kód
tests/           automatické kontroly
figures/         grafy a vizualizace
data/            pouze malé nebo licenčně bezpečné ukázky
report.md        závěrečný report
```

## Povinná metadata

- datum a verze kódu,
- zdroj dat a licence,
- fyzikální jednotky,
- předpoklady a aproximace,
- analytický baseline,
- numerická metoda a test konvergence,
- náhodné seed hodnoty, pokud jsou relevantní,
- co výsledek prokazuje a co neprokazuje.

## Doporučené štítky výsledků

`derived` — odvozeno z definic; `numeric` — numerický výpočet; `cross-check` — kontrola proti nezávislému zdroji; `quoted` — převzato/citováno; `speculative` — hypotetické nebo frontier tvrzení.
