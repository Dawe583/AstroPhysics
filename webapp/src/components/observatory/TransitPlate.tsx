import { useId } from "react";
import { Link } from "react-router-dom";
import fold from "@/data/trappist1-b-fold.json";
import { useI18n } from "@/lib/i18n/store";
import { AtlasIcon } from "@/components/layout/AtlasIcon";

const starRadius = 142;
// Uniform-disc silhouette only. It illustrates the published depth, not the best-fitting phase.
const planetRadius = starRadius * Math.sqrt(fold.conclusion.published_depth_pct / 100);

/** An original optical plate, separate from the photometry. No remote images or live requests. */
function RedDwarf() {
  const id = useId();
  const paint = (key: string) => `url(#${id}-${key})`;
  return (
    <svg viewBox="0 0 530 350" className="transit-star" aria-hidden="true" fill="none">
      <defs>
        <radialGradient id={id + "-aura"}>
          <stop offset=".37" stopColor="#f65928" stopOpacity=".95" />
          <stop offset=".5" stopColor="#fd6b2b" stopOpacity=".58" />
          <stop offset=".56" stopColor="#de5516" stopOpacity=".24" />
          <stop offset=".59" stopColor="#b34f1d" stopOpacity=".085" />
          <stop offset=".625" stopColor="#a64721" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={id + "-photosphere"} fx=".35" fy=".31">
          <stop stopColor="#ffd28f" />
          <stop offset=".46" stopColor="#faac60" />
          <stop offset=".77" stopColor="#f87b3c" />
          <stop offset=".93" stopColor="#de491e" />
          <stop offset=".985" stopColor="#b9340c" />
          <stop offset="1" stopColor="#fc9957" />
        </radialGradient>
        <radialGradient id={id + "-limb"}>
          <stop offset=".7" stopColor="#fc9656" stopOpacity="0" />
          <stop offset=".965" stopColor="#72150c" stopOpacity=".25" />
          <stop offset=".99" stopColor="#f96c27" stopOpacity=".33" />
          <stop offset="1" stopColor="#fff5c3" stopOpacity=".78" />
        </radialGradient>
        <filter id={id + "-grain"} x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB">
          <feTurbulence type="fractalNoise" baseFrequency=".054" numOctaves="5" seed="23" result="clouds" />
          <feTurbulence type="fractalNoise" baseFrequency=".66" numOctaves="3" seed="6" result="cells" />
          <feBlend in="cells" in2="clouds" mode="multiply" />
          <feColorMatrix values="1.5 .5 .5 0 .11  .7 1.3 .5 0 -.16  .7 .8 1.4 0 -.45  0 0 0 0 1" />
        </filter>
        <clipPath id={id + "-disk"}><circle cx="278" cy="175" r={starRadius} /></clipPath>
        <radialGradient id={id + "-planet"} cx=".37" cy=".35">
          <stop stopColor="#130f13" /><stop offset=".94" stopColor="#0d1117" /><stop offset="1" stopColor="#361e19" />
        </radialGradient>
      </defs>
      <circle cx="278" cy="175" r="278" fill={paint("aura")} />
      <g stroke="#c6bcad" opacity=".55" strokeWidth=".8">
        <circle cx="278" cy="175" r="161" strokeDasharray="1 4" />
        <path d="M278 4v26m0 290v26M108 175h22m296 0h22" />
        <path d="M139 92a162 162 0 0 1 57-57m167 277a162 162 0 0 0 53-55" />
      </g>
      <g clipPath={paint("disk")}>
        <circle cx="278" cy="175" r={starRadius} fill={paint("photosphere")} />
        <rect x="134" y="31" width="288" height="288" filter={paint("grain")} style={{ mixBlendMode: "overlay" }} opacity=".68" />
        <circle cx="278" cy="175" r={starRadius} fill={paint("limb")} />
      </g>
      <path d="M35 220 171 199m246-38 91-14" stroke="#ffe0b6" strokeWidth=".8" opacity=".72" strokeDasharray="3 5" />
      <path d="M137 204 419 161" stroke="#1b1520" opacity=".42" strokeDasharray="3 5" strokeWidth=".8" />
      <circle cx="219" cy="191.5" r={planetRadius + 1.2} fill="#ffd79b" opacity=".72" />
      <circle cx="219" cy="191.5" r={planetRadius} fill={paint("planet")} />
      <g strokeWidth=".9">
        <path d="M219 213v16l-45 44" stroke="#381919" />
        <path d="m174 273-15 14H83v58" stroke="#f3c58f" vectorEffect="non-scaling-stroke" />
        <circle cx="83" cy="345" r="3" fill="#f3c58f" />
      </g>
      <g stroke="#cbd3d9" strokeWidth=".8" opacity=".55">
        <path d="M66 83h12m-6-6v12m368 169h12m-6-6v12M467 65h6m-3-3v6" />
      </g>
    </svg>
  );
}

export function TransitPlate() {
  const { t, language } = useI18n();
  const en = language === "en";
  const offset = Math.round(fold.epoch_scan.best.offset_min);
  return (
    <section className="transit-plate" aria-labelledby="transit-title">
      <div className="transit-copy">
        <div className="atlas-kicker"><span className="atlas-index">01</span> TESS&nbsp; / &nbsp;{en ? "Sector" : "Sektor"} 70</div>
        <h1 id="transit-title">TRAPPIST-1 b</h1>
        <h2>{en ? "No transit at the catalog time." : "V katalogovém čase tranzit nevidíme."}</h2>
        <p>{en ? <>In these TESS data the strongest dip occurs <strong>{offset} minutes later</strong>. We selected the phase from these same data, so this is not an independent confirmation.</> :
          <>Nejhlubší pokles v těchto datech TESS přichází <strong>o {offset} minut později</strong>. Fázi jsme vybrali z týchž dat, takže nejde o nezávislé potvrzení předpovědi.</>}</p>
        <div className="transit-links">
          <Link to="/learn?tab=atlas">{t("Otevřít vědecký atlas →")}</Link>
          <Link to="/research?tab=nicer">NICER <AtlasIcon.external size={16} /></Link>
        </div>
      </div>
      <figure className="transit-art">
        <RedDwarf />
        <figcaption>
          <strong>TRAPPIST-1 b</strong>
          <span>{en ? "Illustration · not a TESS image" : "Ilustrace · nikoli snímek TESS"}</span>
        </figcaption>
      </figure>
    </section>
  );
}
