import { MathFormula } from "@/components/ui/MathFormula";
import { MathText } from "@/components/ui/MathText";

export function ScientificAtlas() {
  return (
    <div className="space-y-5 text-sm leading-relaxed text-[var(--nm-text)]" lang="cs">
      <p className="text-[var(--nm-muted)]">Tři lekce propojují modely s pozorováním. Otevři otázku a nejprve zkus odpovědět sám.</p>
      <article className="obs-panel space-y-3 rounded-xl p-4 sm:p-5">
        <h3 className="text-lg font-semibold">Černá díra: horizont není stín</h3>
        <p><strong>Otázka:</strong> Vidíme na snímku EHT přímo horizont událostí?</p>
        <p>Ne. Interferometr rekonstruuje záření plazmatu a tmavou centrální oblast. Ohyb světla a zachycení fotonů vytvářejí stín; jeho velikost není totožná s velikostí horizontu. Obraz M87* odpovídá modelům černé díry, není fotografií samotného horizontu.</p>
        <MathFormula tex={String.raw`r_{\mathrm{s}}=\frac{2GM}{c^2},\qquad b_{\mathrm{sh}}=\sqrt{27}\frac{GM}{c^2}`} display label="Schwarzschildův poloměr a poloměr stínu ve vzdálenosti pozorovatele" />
        <p><strong>Předpoklady:</strong> <MathText text={String.raw`nerotující nenabitá černá díra, vzdálený pozorovatel a geometrická optika. $M$ je hmotnost, $G$ gravitační konstanta, $c$ rychlost světla; $b_{\mathrm{sh}}$ je poloměr stínu na obrazové rovině, nikoli jeho úhlový průměr.`} /></p>
        <details><summary className="inline-flex min-h-[44px] items-center cursor-pointer font-semibold">Příklad: kolikrát je stín větší než horizont?</summary><p className="mt-2"><MathText text={String.raw`V tomto idealizovaném modelu je poměr poloměrů $\sqrt{27}/2 \approx 2{,}6$. Skutečný jasný prstenec závisí také na rozložení zářící látky a rotaci; nejde o přímé měření poloměru horizontu.`} /></p></details>
        <p><strong>Co měříme:</strong> korelace rádiového signálu a z nich rekonstruovaný obraz. <strong>Co neměříme přímo:</strong> povrch horizontu ani vnitřek černé díry.</p>
        <p><a className="obs-link" href="https://arxiv.org/abs/1906.11238">Event Horizon Telescope Collaboration (2019): M87*, stín superhmotné černé díry</a></p>
      </article>
      <article className="obs-panel space-y-3 rounded-xl p-4 sm:p-5">
        <h3 className="text-lg font-semibold">Červí díra: geometrie a energetická podmínka</h3>
        <p><strong>Otázka:</strong> Co by v obecném relativistickém modelu udrželo průchozí hrdlo otevřené?</p>
        <p>Hrdlo je minimální plocha propojující dvě oblasti časoprostoru. U statické sféricky symetrické průchozí červí díry s klasickou Einsteinovou gravitací a pravidelným hrdlem vede požadavek jeho rozevírání k porušení nulové energetické podmínky (NEC).</p>
        <MathFormula tex={String.raw`T_{\mu\nu}k^\mu k^\nu \geq 0,\qquad b(r_0)=r_0,\quad b'(r_0)<1`} display label="Nulová energetická podmínka a podmínky hrdla" />
        <p><strong>Význam:</strong> <MathText text={String.raw`$T_{\mu\nu}$ je tenzor energie a hybnosti, $k^\mu$ je nenulový nulový vektor, $r_0$ poloměr hrdla a $b(r)$ funkce tvaru metriky. První nerovnost je NEC; zbývající vztahy popisují hrdlo a jeho rozevírání v daném modelu.`} /></p>
        <details><summary className="inline-flex min-h-[44px] items-center cursor-pointer font-semibold">Příklad: projde látka testem NEC?</summary><p className="mt-2"><MathText text={String.raw`Pro ideální tekutinu v klidové soustavě a jednotkách $c = 1$ vyžaduje NEC $\rho + p \ge 0$. Model s $p = -2\rho$ a $\rho > 0$ tuto podmínku porušuje. Jde o matematický příklad, nikoli důkaz existence takové astrofyzikální látky.`} /></p></details>
        <p><strong>Co měříme:</strong> gravitační a elektromagnetické signály kompaktních objektů. <strong>Co ne:</strong> žádná průchozí červí díra ani její hrdlo nebyly potvrzeny pozorováním. Porušení klasické podmínky samo o sobě nedokazuje realizovatelnou červí díru.</p>
        <p><a className="obs-link" href="https://arxiv.org/abs/gr-qc/0502099">Lobo (2005): Phantom energy traversable wormholes</a></p>
      </article>
      <article className="obs-panel space-y-3 rounded-xl p-4 sm:p-5">
        <h3 className="text-lg font-semibold">Temná hmota: rotace a gravitační čočka</h3>
        <p><strong>Otázka:</strong> Co napoví téměř konstantní rychlost oběhu ve vnější části galaxie?</p>
        <p>V newtonovském modelu sféricky symetrického rozložení hmoty plyne z rovnováhy dostředivého a gravitačního zrychlení:</p>
        <MathFormula tex={String.raw`\frac{v^2(r)}{r}=\frac{GM(<r)}{r^2},\qquad M(<r)=\frac{rv^2(r)}{G}`} display label="Kruhová rychlost a hmotnost uvnitř poloměru ve sférickém modelu" />
        <p><strong>Význam a předpoklady:</strong> <MathText text={String.raw`$v$ je kruhová rychlost, $r$ poloměr a $M(<r)$ hmotnost uvnitř něj. Sférická symetrie a kruhové dráhy jsou zjednodušení; skutečný disk vyžaduje podrobnější model.`} /></p>
        <details><summary className="inline-flex min-h-[44px] items-center cursor-pointer font-semibold">Příklad: co se stane při dvojnásobném poloměru?</summary><p className="mt-2"><MathText text={String.raw`Pokud je v obou poloměrech stejná kruhová rychlost, sférický model dává dvojnásobnou uzavřenou hmotnost. Kdyby za okrajem veškeré hmoty byla $M$ konstantní, rychlost by naopak klesala jako $1/\sqrt{r}$.`} /></p></details>
        <p><strong>Co měříme:</strong> dopplerovské rychlosti plynu a hvězd a deformace obrazů vzdálených galaxií gravitační čočkou. U kupy Bullet mapa čočkování odděluje hlavní gravitační složku od horkého rentgenového plynu. <strong>Co ne:</strong> samotná rotace ani čočkování neurčí částicovou povahu temné hmoty.</p>
        <p><a className="obs-link" href="https://arxiv.org/abs/astro-ph/0608407">Clowe a kol. (2006): slabé čočkování kupy Bullet</a></p>
      </article>
    </div>
  );
}
