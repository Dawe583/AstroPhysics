# Měsíční observatoř

[Otevřít aktuální oblohu](https://astrophysics-beta.vercel.app/moon) · [Přehrát zatmění](https://astrophysics-beta.vercel.app/moon?at=2025-03-14T06%3A58%3A42.343Z&eclipse=1) · [Oběh kolem Země](https://astrophysics-beta.vercel.app/moon?view=orbit)

Na domovské obrazovce klepni na malý Měsíc vedle Země. Jeho fáze odpovídá aktuálnímu času. Na telefonu najdeš Měsíční observatoř také v nabídce **Průzkum** a můžeš si ji připnout přes **Upravit lištu**.

## Co vyzkoušet

- **Jak se mění reliéf za úsvitu.** Vyber první čtvrť, zapni **Místa** a klepni na kráter Tycho na jihu přivrácené strany. Přeskoč na úplněk a porovnej stíny. Šipkami v detailu se dostaneš i ke kráteru Daidalos na odvrácené straně.
- **Stejný okamžik z druhého tělesa.** Přepni mezi Měsícem a Zemí. Když je Měsíc téměř v novu, Země z něj vypadá skoro plná. Přepni na **Oběh** a zvol skutečné měřítko. Kroužky kolem velmi malých těles slouží jen k jejich nalezení.
- **Kde bylo vidět zatmění.** Vyber zatmění ze 14. března 2025. Porovnej výšku Měsíce při maximu v Praze a v New Yorku. V Praze už byl pod obzorem. V New Yorku ještě svítil na noční obloze.
- **Kdy vyjít ven.** V grafu vyber město nebo zadej zeměpisnou šířku a délku ve stupních. Severní šířka a východní délka jsou kladné. Stiskni čas východu nebo západu, případně táhni po grafu. Zvolený čas se promítne i do modelu nahoře.

## Ovládání

Táhni jedním prstem nebo myší. Přibližuj dvěma prsty, dvojím klepnutím nebo tlačítky. Klávesnice podporuje šipky, plus, minus a Home. Přes celé okno se vrátíš stejnou ikonou nebo klávesou Escape. Aplikace respektuje omezení pohybu systému. Přehrávání spouštíš ručně.

Na časové ose lunace znamená jeden krok tlačítka den a jeden krok šipky na posuvníku hodinu. Při zatmění tlačítka posouvají čas po deseti minutách. **P1** a **P4** jsou vstup do polostínu a výstup z něj, **U1** a **U4** vymezují částečnou fázi včetně totality. Mezi **U2** a **U3** je celý měsíční kotouč v plném stínu. V okamžiku maxima spustí přehrávání celý úkaz od P1.

Časy jsou v UTC a datum lze měnit v letech 1900 až 2100. Sdílený odkaz uchovává čas, zvolený pohled, natočení a přiblížení kamery, vybrané místo na povrchu, měřítko oběhu i režim zatmění. Souřadnice pozorovatele z grafu zůstávají v prohlížeči.

## Jak číst model

Polohy, libraci, fáze, kontakty zatmění a výšky nad obzorem počítá [Astronomy Engine](https://github.com/cosinekitty/astronomy). Osvětlená část kotouče platí pro pozorovatele ve středu druhého tělesa bez ohledu na volnou kameru. V režimu zatmění ukazuje údaj u Měsíce podíl kotouče v plném stínu. Vzdálenost se měří mezi středy těles. V režimu oběhu je vykresleno přibližně 27,32 dne geocentrické dráhy kolem vybraného dne. Žluté šipky ukazují směr slunečního záření.

Graf ukazuje den od 00 do 24 UTC v půlhodinových vzorcích. Čísla pro vybraný okamžik i přechody obzoru se počítají samostatně. Křivka Měsíce zahrnuje standardní lom světla. Východ a západ vycházejí z dotyku horního okraje s rovným obzorem u hladiny moře. Pomlčka znamená, že v daný den takový přechod nenastal. Přerušovaná křivka ukazuje geometrickou výšku středu Slunce. Hranice občanského, nautického a astronomického soumraku odpovídají výškám −6°, −12° a −18°. Skutečná viditelnost závisí i na terénu a oblačnosti.

[Mapy LROC a LOLA od NASA](https://svs.gsfc.nasa.gov/4720/) poskytují barvu a výšky pro nasvícení Měsíce. Reliéf má zvýrazněný kontrast. Hvězdné pozadí, popředí, intenzita městských světel a odstín při zatmění jsou výtvarnou interpretací. Oblačnost je statická. V režimu bez WebGL 2 zůstávají časová osa, vypočtené hodnoty, schéma a graf. [Podrobné zdroje a licence](../webapp/public/planets/credits.txt)
