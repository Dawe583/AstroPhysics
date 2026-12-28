import {useState} from "react";
import {Link} from "react-router-dom";
import {useI18n} from "@/lib/i18n/store";
import {Scene} from "@/components/space/Scene";
import {models,type Model} from "@/components/space/models";

const collection: Model[]=["/compact-objects","/prehled","/dark-matter","/","/resources","/systems","/viz","/gw","/materials","/research","/ladder","/lab","/learn","/projects","/install","/settings","/studies","/roadmap","/tasks"];
export default function GalleryPage(){
  const en=useI18n(s=>s.language==="en"), lang=en?1:0;
  const [active,select]=useState<Model>("/compact-objects");
  return <div className="universe">
    <h1>{en?"Universe in 3D":"Vesmír ve 3D"}</h1>
    <div className="showroom">
      <section>
        <div><small>{en?"ILLUSTRATION":"ILUSTRACE"}　 /　 {collection.indexOf(active)+1} · {collection.length}</small>
        <h2>{models[active][lang]}</h2></div>
        <Scene model={active}/>
        <footer><span>{en?"Drag or use arrows to rotate":"Otáčej tažením nebo šipkami"}</span><Link to={active==="/"?"/#transit":active}>{en?"Open section":"Otevřít sekci"} ↗</Link></footer>
      </section>
      <div className="model-list">{collection.map((key,i)=><button key={key} aria-pressed={key===active} onClick={()=>select(key)}><small>{String(i+1).padStart(2,"0")}</small>{models[key][lang]}</button>)}</div>
    </div>
    <figure className="photo-note">
      <img src="/cosmos/wheel.png" loading="lazy" alt={en?"Cartwheel Galaxy":"Galaxie Kolo od vozu"}/>
      <figcaption><small>WEBB　 /　 NIRCam + MIRI</small>
        <h2>{en?"Cartwheel Galaxy":"Galaxie Kolo od vozu"}</h2>
        <p>{en?"Look for the bright inner ring and the larger outer ring. Both formed after another galaxy passed through the disk.":"Najdi jasný vnitřní prstenec a větší vnější prstenec. Oba vznikly po průletu jiné galaxie diskem."}</p>
        <a target="_blank" rel="noreferrer" href="https://science.nasa.gov/asset/webb/cartwheel-galaxy-nircam-and-miri-composite-image/">NASA, ESA, CSA, STScI, Webb ERO Production Team ↗</a>
      </figcaption>
    </figure>
    <figure className="photo-note">
      <img src="/cosmos/sombrero.jpg" loading="lazy" alt={en?"Sombrero galaxy and its dust lane":"Galaxie Sombrero s prachovým pásem"}/>
      <figcaption><small>HUBBLE　 /　 M104</small>
        <h2>{en?"Sombrero Galaxy":"Galaxie Sombrero"}</h2>
        <p>{en?"A dark lane of dust cuts across the bright central bulge of this nearly edge-on galaxy.":"Tmavý pás prachu protíná jasnou centrální výduť galaxie, kterou vidíme téměř z boku."}</p>
        <a target="_blank" rel="noreferrer" href="https://science.nasa.gov/asset/hubble/the-majestic-sombrero-galaxy-m104/">NASA · Hubble Heritage Team (STScI/AURA) ↗</a>
      </figcaption>
    </figure>
  </div>;
}
