# Atlas experimentů

Otevři [atlas](https://astrophysics-beta.vercel.app/experiments) nebo v mobilním menu vyber **Věda → Atlas experimentů**. Přes **Upravit lištu** ho můžeš připnout. Vyhledávání v atlasu prochází české i anglické názvy bez ohledu na diakritiku.

## Tři krátké pokusy

1. V [roce na jiné planetě](https://astrophysics-beta.vercel.app/experiments?id=year) porovnej 1 a 4 AU. Perioda vzroste z jednoho na osm let. Centrální těleso má hmotnost Slunce.
2. V [dilataci času](https://astrophysics-beta.vercel.app/experiments?id=lorentz) začni na 0,8 c. Lorentzův faktor je přibližně 1,667. Sleduj změnu při přibližování k rychlosti světla.
3. Ve [skládání snímků](https://astrophysics-beta.vercel.app/experiments?id=stack) porovnej 25 a 100 expozic. Čtyřikrát víc nezávislých snímků zdvojnásobí poměr signálu k šumu. Systematické chyby se takto neodstraní.

## Interpretace

Vodorovná osa patří vstupní veličině pod grafem. Svislá odpovídá výsledku nad grafem. Posuvník nastavíš tažením v grafu nebo šipkami na klávesnici. Kruhová šipka obnoví výchozí hodnotu. Odkaz ukládá typ pokusu, poloha posuvníku se při otevření vrátí na výchozí hodnotu.

CSV obsahuje vzorky výpočtu přes celý rozsah. Má desetinnou tečku a čárku jako oddělovač. Pro spojité veličiny je v souboru 201 vzorků včetně krajních bodů, pro skládání snímků 100 celých počtů expozic. Graf spojuje body přímkami. Číslo nad grafem se počítá přímo z rovnice.

Modely používají zaokrouhlené konstanty a zjednodušené předpoklady. Kontrolní hodnoty slouží k zachycení regresí, přesnost jednotlivých fyzikálních aproximací se liší. Pro další studium viz [NASA JPL – astronomické parametry](https://ssd.jpl.nasa.gov/astro_par.html), [NIST – fyzikální konstanty](https://physics.nist.gov/cuu/Constants/) a [OpenStax Astronomy 2e](https://openstax.org/details/books/astronomy-2e).
