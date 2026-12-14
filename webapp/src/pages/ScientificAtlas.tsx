import type { KeyboardEvent } from "react";
import { useSearchParams } from "react-router-dom";
import { MathFormula } from "@/components/ui/MathFormula";
import { MathText } from "@/components/ui/MathText";
import { useI18n } from "@/lib/i18n/store";
import { ArrowUpRight } from "@/lib/icons";
import { AtlasPlate } from "./AtlasPlate";
import "@/styles/scientific-atlas.css";

function lessons(en: boolean) {
  return [
    {
      id: "black-hole",
      name: en ? "Black hole" : "Černá díra",
      title: en ? "Black hole: the shadow is not the horizon" : "Černá díra: horizont není stín",
      question: en ? "Does the Event Horizon Telescope (EHT) image of M87* show the horizon itself?"
        : "Vidíme na snímku M87* přímo horizont událostí?",
      answer: en ? "No. The team reconstructed the glow of plasma from correlations between radio signals. Light bending and photon capture produce a shadow larger than the horizon."
        : "Ne. Tým Event Horizon Telescope (EHT) z korelací rádiových signálů rekonstruoval obraz zářícího plazmatu. Ohyb světla a zachycení fotonů vytvářejí stín větší než horizont.",
      caption: en ? "Model radii on the same scale, not a radio image. The left circle represents the horizon, the right one the shadow."
        : "Poloměry v modelu ve stejném měřítku. Vlevo je horizont, vpravo stín. Nejde o rádiový snímek.",
      tex: String.raw`r_{\mathrm{s}}=\frac{2GM}{c^2},\qquad b_{\mathrm{sh}}=\sqrt{27}\frac{GM}{c^2}`,
      formula: en ? "Schwarzschild radius and shadow radius on the image plane" : "Schwarzschildův poloměr a poloměr stínu v obrazové rovině",
      assumptions: en
        ? <MathText text={String.raw`For an uncharged, non-rotating black hole of mass \(M\), a distant observer and geometric optics, $b_{\mathrm{sh}}$ is a length in the image plane, not an angle. \(G\) is the gravitational constant and \(c\) the speed of light.`} />
        : <MathText text={String.raw`Pro nenabitou, nerotující černou díru o hmotnosti \(M\), vzdáleného pozorovatele a geometrickou optiku je $b_{\mathrm{sh}}$ délka v obrazové rovině, nikoli úhel. \(G\) je gravitační konstanta a \(c\) rychlost světla.`} />,
      example: en ? "Example: how much larger is the shadow?" : "Příklad: kolikrát je stín větší než horizont?",
      solution: en
        ? <MathText text={String.raw`Divide the two radii. The mass cancels, leaving $b_{\mathrm{sh}}/r_{\mathrm{s}}=\sqrt{27}/2\approx 2.6$. The actual bright ring also depends on the emitting plasma and the spin.`} />
        : <MathText text={String.raw`Vyděl oba poloměry. Hmotnost se vykrátí a zbude $b_{\mathrm{sh}}/r_{\mathrm{s}}=\sqrt{27}/2\approx 2{,}6$. Skutečný jasný prstenec závisí i na rozložení zářící látky a rotaci.`} />,
      evidence: en ? "The measured angular diameter of the bright emission ring around M87* was 42 ± 3 μas (microarcseconds)."
        : "Tým EHT naměřil u jasného prstence kolem M87* úhlový průměr 42 ± 3 μas (miliontiny úhlové vteřiny).",
      limit: en ? "That diameter belongs to the ring. It is not a direct measurement of the event horizon or a view inside it."
        : "Tento průměr patří prstenci. Nejde o přímé měření horizontu ani o pohled dovnitř černé díry.",
      sources: [
        { name: "EHT Collaboration (2019) · M87*", url: "https://arxiv.org/abs/1906.11238" },
        { name: en ? "Perlick & Tsupko (2022) · Shadow" : "Perlick a Tsupko (2022) · Stín", url: "https://arxiv.org/abs/2105.07101" },
      ],
    },
    {
      id: "wormhole",
      name: en ? "Wormhole" : "Červí díra",
      title: en ? "Wormhole: what keeps the throat open?" : "Červí díra: co udrží hrdlo otevřené?",
      question: en ? "Can a traversable throat satisfy the null energy condition (NEC)?"
        : "Může průchozí hrdlo splňovat nulovou energetickou podmínku (NEC)?",
      answer: en ? "Not in this model. In classical general relativity, a regular, static and spherically symmetric throat has to flare out on both sides. This requires a violation of the NEC at the throat."
        : "V tomto modelu ne. V klasické obecné relativitě se musí pravidelné hrdlo statické, sféricky symetrické červí díry na obě strany rozšiřovat. To v hrdle vyžaduje porušení NEC.",
      caption: en ? "Schematic spatial section. The narrowest circle marks the throat connecting two regions of spacetime."
        : "Schéma prostorového řezu. Nejužší kružnice vyznačuje hrdlo spojující dvě oblasti časoprostoru.",
      tex: String.raw`T_{\mu\nu}k^\mu k^\nu \geq 0,\qquad b(r_0)=r_0,\quad b'(r_0)<1`,
      formula: en ? "Null energy condition and throat geometry" : "Nulová energetická podmínka a geometrie hrdla",
      assumptions: en
        ? <MathText text={String.raw`The first inequality is the NEC for the stress-energy tensor $T_{\mu\nu}$ and every nonzero null vector $k^\mu$. The other two expressions describe the shape function \(b(r)\) at the throat radius $r_0$.`} />
        : <MathText text={String.raw`První nerovnost je NEC pro tenzor energie a hybnosti $T_{\mu\nu}$ a každý nenulový vektor $k^\mu$ s nulovou normou. Další dva vztahy popisují funkci tvaru \(b(r)\) v poloměru hrdla $r_0$.`} />,
      example: en ? "Example: does this fluid pass the NEC test?" : "Příklad: projde látka testem NEC?",
      solution: en
        ? <MathText text={String.raw`For a perfect fluid in its rest frame with $c=1$, the NEC requires $\rho+p\geq 0$. If $p=-2\rho$ and $\rho>0$, then $\rho+p=-\rho<0$. This hypothetical fluid fails the test.`} />
        : <MathText text={String.raw`Pro ideální tekutinu v klidové soustavě a jednotkách $c=1$ vyžaduje NEC $\rho+p\geq 0$. Při $p=-2\rho$ a $\rho>0$ vyjde $\rho+p=-\rho<0$. Tato hypotetická tekutina testem neprojde.`} />,
      evidence: en ? "This is a theoretical constraint. The example uses a hypothetical relation between pressure and energy density, not telescope data."
        : "Jde o teoretickou podmínku. Příklad pracuje s hypotetickým vztahem mezi tlakem a hustotou energie, nikoli s daty z dalekohledu.",
      limit: en ? "Violating the NEC alone neither constructs a traversable wormhole nor confirms one by observation."
        : "Samotné porušení NEC nezaručuje, že lze průchozí červí díru vytvořit, ani nedokládá její pozorování.",
      sources: [
        { name: "Lobo (2005) · Phantom energy traversable wormholes", url: "https://arxiv.org/abs/gr-qc/0502099" },
      ],
    },
    {
      id: "dark-matter",
      name: en ? "Dark matter" : "Temná hmota",
      title: en ? "Dark matter: rotation and lensing" : "Temná hmota: rotace a gravitační čočka",
      question: en ? "What if the orbital speed stays nearly constant far from the centre of a galaxy?"
        : "Co když rychlost oběhu daleko od středu galaxie téměř neklesá?",
      answer: en ? "In a spherical Newtonian model, the enclosed mass then grows roughly in proportion to the radius. Equating centripetal and gravitational acceleration gives the relation below."
        : "V newtonovském modelu se sférickou symetrií pak uzavřená hmotnost roste přibližně úměrně poloměru. Vztah získáme porovnáním dostředivého a gravitačního zrychlení.",
      caption: en ? "Model curves, not data. The solid line keeps the speed constant. The dashed curve shows how speed falls outside a fixed mass."
        : "Modelové křivky, nikoli měření. Plná čára značí stálou rychlost, čárkovaná ukazuje pokles za hranicí veškeré hmoty.",
      tex: String.raw`\frac{v^2(r)}{r}=\frac{GM(<r)}{r^2},\qquad M(<r)=\frac{rv^2(r)}{G}`,
      formula: en ? "Circular speed and enclosed mass in a spherical model" : "Kruhová rychlost a hmotnost uvnitř poloměru ve sférickém modelu",
      assumptions: en
        ? <MathText text={String.raw`Here \(v\) is the circular speed at radius \(r\), $M(<r)$ the enclosed mass and \(G\) the gravitational constant. Real galactic discs are not spherical.`} />
        : <MathText text={String.raw`Zde je \(v\) kruhová rychlost v poloměru \(r\), $M(<r)$ hmotnost uvnitř něj a \(G\) gravitační konstanta. Skutečné galaktické disky nejsou kulové.`} />,
      example: en ? "Example: what happens at twice the radius?" : "Příklad: co se stane při dvojnásobném poloměru?",
      solution: en
        ? <MathText text={String.raw`If the speeds are equal, $M(<2r)=2M(<r)$. If the enclosed mass stays constant instead, then $v\propto 1/\sqrt{r}$ and the speed at twice the radius falls to $v/\sqrt{2}$.`} />
        : <MathText text={String.raw`Při stejné rychlosti platí $M(<2r)=2M(<r)$. Kdyby se naopak uzavřená hmotnost neměnila, pak $v\propto 1/\sqrt{r}$ a při dvojnásobném poloměru by rychlost klesla na $v/\sqrt{2}$.`} />,
      evidence: en ? "Doppler shifts trace the motion of gas and stars in galaxies. A separate clue comes from the Bullet Cluster: gravitational lensing places the mass peaks away from the hot X-ray gas."
        : "Z Dopplerova posuvu určujeme pohyb plynu a hvězd v galaxiích. Další stopu nabízí kupa Bullet: podle gravitačního čočkování leží maxima hmotnosti mimo horký plyn zářící v rentgenovém oboru.",
      limit: en ? "Neither the rotation curve nor the lensing map identifies the particles that make up dark matter."
        : "Rotační křivka ani mapa gravitačního čočkování neurčí, z jakých částic se temná hmota skládá.",
      sources: [
        { name: en ? "Clowe et al. (2006) · Bullet Cluster" : "Clowe a kol. (2006) · Kupa Bullet", url: "https://arxiv.org/abs/astro-ph/0608407" },
        { name: en ? "Bovy §2.3 · Circular speed" : "Bovy §2.3 · Kruhová rychlost", url: "https://galaxiesbook.org/chapters/I-01.-Gravitation_3-Circular-velocity-and-dynamical-time.html" },
      ],
    },
  ] as const;
}

export function ScientificAtlas() {
  const language = useI18n(s => s.language);
  const en = language === "en";
  const entries = lessons(en);
  const [params, setParams] = useSearchParams();
  const requested = params.getAll("lesson");
  const match = requested.length === 1 ? entries.find(item => item.id === requested[0]) : undefined;
  const active = match ?? entries[0];

  function select(index: number) {
    const next = new URLSearchParams(params);
    next.set("lesson", entries[index].id);
    setParams(next, { replace: true });
  }

  function navigate(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    const count = entries.length;
    let next: number;
    switch (event.key) {
      case "Home": next = 0; break;
      case "End": next = count - 1; break;
      case "ArrowLeft": case "ArrowUp": next = (index + count - 1) % count; break;
      case "ArrowRight": case "ArrowDown": next = (index + 1) % count; break;
      default: return;
    }
    event.preventDefault();
    select(next);
    event.currentTarget.parentElement?.querySelectorAll("button")[next]?.focus();
  }

  return (
    <div className="science-atlas" lang={language}>
      <div className="lesson-index" role="group" aria-label={en ? "Atlas lessons" : "Lekce atlasu"}>
        {entries.map(({ id, name }, index) => (
          <button type="button" key={id} aria-controls={"lesson-" + id} aria-pressed={id === active.id}
            tabIndex={id === active.id ? 0 : -1} onClick={() => select(index)} onKeyDown={event => navigate(event, index)}>
            <span aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>{name}
          </button>
        ))}
      </div>
      {requested.length > 0 && !match && <p role="status">
        {en ? "The linked lesson is unavailable. Showing the first lesson." : "Lekce z odkazu není dostupná. Zobrazuje se první lekce."}
      </p>}
      {entries.map(item => (
        <article className="lesson-sheet" key={item.id} id={"lesson-" + item.id}
          aria-labelledby={"title-" + item.id} hidden={item.id !== active.id}>
          <header>
            <h3 id={"title-" + item.id}>{item.title}</h3>
            <p>{item.question}</p>
          </header>
          <figure>
            <AtlasPlate kind={item.id} en={en} />
            <figcaption>{item.caption}</figcaption>
          </figure>
          <div className="lesson-model">
            <p>{item.answer}</p>
            <MathFormula tex={item.tex} display label={item.formula} />
            <p>{item.assumptions}</p>
            <details>
              <summary>{item.example}</summary>
              <p>{item.solution}</p>
            </details>
          </div>
          <footer>
            <div>
              <h4>{item.id === "wormhole" ? (en ? "Theory" : "Teorie") : (en ? "Observation" : "Pozorování")}</h4>
              <p>{item.evidence}</p>
            </div>
            <div>
              <h4>{en ? "What this cannot tell us" : "Co z toho neplyne"}</h4>
              <p>{item.limit}</p>
            </div>
            <div className="lesson-sources">
              {item.sources.map(({ name, url }) => (
                <a key={url} href={url}>{name}<ArrowUpRight size={16} aria-hidden="true" /></a>
              ))}
            </div>
          </footer>
        </article>
      ))}
    </div>
  );
}
