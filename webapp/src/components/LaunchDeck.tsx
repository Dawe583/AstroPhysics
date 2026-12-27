import {ArrowUpRight, Files, BookOpen, Orbit, Telescope} from "lucide-react";
import {Link} from "react-router-dom";
import {useI18n} from "@/lib/i18n/store";
import {Scene} from "./space/Scene";

export function LaunchDeck(){
  const en=useI18n(s=>s.language==="en");
  return <section className="edition" aria-labelledby="edition-title">
    <div className="edition-title">
      <h1 id="edition-title">{en?"Observatory":"Observatoř"}</h1>
      <Link to="/prehled">{en?"My overview":"Můj přehled"} <ArrowUpRight size={17}/></Link>
    </div>
    <div className="bento">
      <figure className="cover">
        <img src="/cosmos/sombrero.jpg" alt={en?"Sombrero galaxy and its dust lane":"Galaxie Sombrero s prachovým pásem"} fetchPriority="high"/>
        <figcaption>
          <div><small>HUBBLE　 /　 M104</small><h2>{en?"Sombrero Galaxy":"Galaxie Sombrero"}</h2></div>
          <a target="_blank" rel="noreferrer" href="https://science.nasa.gov/asset/hubble/the-majestic-sombrero-galaxy-m104/">NASA · Hubble Heritage Team (STScI/AURA) ↗</a>
        </figcaption>
      </figure>
      <Link className="skycard" to="/sky">
        <span><Telescope/> {en?"Star map":"Hvězdná mapa"} <ArrowUpRight/></span>
        <svg viewBox="0 0 310 104" aria-hidden="true">
          <path d="M25 29 82 44 131 42 167 60 193 30 277 42 251 85 167 60" fill="none" stroke="#859195"/>
          {[[25,29],[82,44],[131,42],[167,60],[193,30],[277,42],[251,85]].map(([x,y])=><g key={x}>
            <circle cx={x} cy={y} r={8} stroke="#7d898a" fill="none"/><circle cx={x} cy={y} r={3} fill="currentColor"/>
          </g>)}
        </svg>
        <small>XHIP　 /　5 044</small>
      </Link>
      <div className="modelcard">
        <Link to="/gallery"><Orbit/> {en?"Universe in 3D":"Vesmír ve 3D"} <ArrowUpRight/></Link>
        <Scene model="/compact-objects"/>
      </div>
      <Link className="archivecard" to="/archive"><span><Files/>{en?"File archive":"Archiv souborů"}<ArrowUpRight/></span>
        <div aria-hidden="true" className="sheets"><i/><i/><i/></div>
        <small>PDF　 /　 MD　 /　 TXT　 /　 CSV</small>
      </Link>
      <Link className="studycard" to="/materials"><span><BookOpen/>{en?"Materials":"Materiály"}<ArrowUpRight/></span>
        <div aria-hidden="true">T² ∝ a³</div><small>{en?"EQUATIONS　 /　 EXAMPLES":"VZORCE　 /　 PŘÍKLADY"}</small>
      </Link>
      <Link className="orbitcard" to="/viz"><span><Orbit/>{en?"Simulations":"Simulace"}<ArrowUpRight/></span>
        <svg viewBox="0 0 280 90" aria-hidden="true">{Array.from({length:9},(_,i)=><ellipse key={i} cx="140" cy="45" rx={45+i*9} ry={12+i*3} stroke="currentColor" fill="none" transform={`rotate(${i*3-12} 140 45)`}/>)}<circle cx="98" cy="41" r="6" fill="currentColor"/></svg>
        <small>{en?"ORBITS　 /　 SPECTRA":"DRÁHY　 /　 SPEKTRA"}</small>
      </Link>
    </div>
  </section>;
}
