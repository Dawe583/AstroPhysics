import { useState } from "react";
import { AtlasIcon } from "@/components/layout/AtlasIcon";
import type { Language } from "@/lib/i18n/types";

// A teaching example, not NICER data or a fitted pulse shape.
const bins = [1, 3, 7, 5, 3, 2, 1, 2];
const total = bins.reduce((sum, n) => sum + n, 0);

export default function PulseProfileGuide({ language }: { language: Language }) {
  const cs = language === "cs";
  const [repeat, setRepeat] = useState(false);

  return (
    <aside className="nicer-pulse" aria-labelledby="nicer-pulse-title">
      <div>
        <h4 id="nicer-pulse-title">{cs ? "Co NICER zaznamenal?" : "What did NICER record?"}</h4>
        <p>{cs
          ? "NICER zaznamenal časy rentgenových událostí a údaje o jejich energii. Z času a modelu rotace určíme fázi: jaká část otáčky už uběhla. Součtem událostí ve stejné fázi přes mnoho otáček vznikne profil pulzu."
          : "NICER recorded times and energy estimates for X-ray events. A timing model gives each event a phase: the fraction of a spin completed. Counting events at each phase across many spins gives the pulse profile."}</p>
        <p>{cs
          ? "Při stejné hmotnosti menší hvězda víc ohýbá světlo. Horká skvrna tak může zůstat viditelná déle. Choudhury a kol. odhadli poloměr porovnáním profilu s modely. Hmotnost pomohla upřesnit rádiová pozorování."
          : "At the same mass, a smaller star bends light more. A hot spot can stay visible longer. Choudhury and colleagues inferred the radius by comparing the profile with models, using radio timing to constrain the mass."}</p>
        <p><strong>N</strong>{cs
          ? " v tabulce značí počet vzorků z odhadnutého rozdělení hmotnosti a poloměru ve zvoleném hmotnostním okně před ořezem, ne počet fotonů."
          : " in the table counts samples from the inferred mass–radius distribution in the chosen mass window before the radius cut, not photons."}</p>
        <div className="nicer-sources">
          <a className="nicer-cite" href="https://heasarc.gsfc.nasa.gov/docs/nicer/mission_guide/" target="_blank" rel="noopener noreferrer">
            {cs ? "NASA · Přístroj NICER" : "NASA · NICER instrument"} <AtlasIcon.external size={16} />
          </a>
          <a className="nicer-cite" href="https://doi.org/10.3847/2041-8213/ad5a6f" target="_blank" rel="noopener noreferrer">
            Choudhury {cs ? "a kol." : "et al."} (2024) <AtlasIcon.external size={16} />
          </a>
        </div>
      </div>
      <figure>
        <figcaption>{cs ? "Profil pulzu · smyšlená data" : "Pulse profile · synthetic data"}</figcaption>
        <div role="img" aria-label={(cs ? "Počty v osminách otáčky: " : "Counts per eighth of a spin: ") + bins.join(", ")}>
          <div className="pulse-profile">
            {Array.from({ length: repeat ? 2 : 1 }, (_, cycle) => (
              <div className="pulse-cycle" key={cycle}>
                {bins.map((count, i) => (
                  <span className="pulse-bin" key={i}>
                    {Array.from({ length: count }, (_, j) => <i key={j} />)}
                  </span>
                ))}
              </div>
            ))}
          </div>
          <div className="pulse-ticks"><span>0</span>{repeat && <span>1</span>}<span>{repeat ? 2 : 1}</span></div>
          <p>{cs ? "Fáze (otáčky)" : "Phase (turns)"}</p>
        </div>
        <button type="button" aria-pressed={repeat} onClick={() => setRepeat(value => !value)}>
          {cs ? "Opakovat cyklus" : "Repeat cycle"}
        </button>
        <p role="status">{repeat
          ? (cs ? `Prázdné kroužky opakují stejných ${total} událostí.` : `Open circles repeat the same ${total} events.`)
          : (cs ? `${total} událostí v osmi sloupcích. Jedna tečka značí jednu událost.` : `${total} events in eight columns. One dot is one event.`)}</p>
        <p>{cs ? "Choudhury a kol. rozdělili otáčku na 32 dílů. NASA pro přehlednost ukazuje stejný profil dvakrát." : "Choudhury and colleagues used 32 bins per spin. NASA shows the same profile twice for clarity."}{" "}
          <a className="nicer-cite" href="https://heasarc.gsfc.nasa.gov/docs/nicer/science_nuggets/20240822.html" target="_blank" rel="noopener noreferrer">
            {cs ? "Profil J0437" : "J0437 profile"} <AtlasIcon.external size={16} />
          </a>
          <br />{cs ? "Článek NASA z " : "NASA article, "}<time dateTime="2024-08-22">{cs ? "22. 8. 2024" : "22 Aug 2024"}</time>
        </p>
      </figure>
    </aside>
  );
}
