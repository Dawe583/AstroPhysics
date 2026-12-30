import { SkyMotion } from "@/components/space/SkyMotion";
import { useEffect, useRef, useState } from "react";
import { Crosshair, Grid2X2, Minus, Plus, RotateCcw, ScanLine, Tags } from "lucide-react";
import { useI18n } from "@/lib/i18n/store";
import { clamp, home, paint, stars, type Star } from "@/components/space/sky";

export default function SkyPage() {
  const en=useI18n(s=>s.language==="en");
  const [camera,move]=useState(home);
  const [selected,select]=useState(stars.find(s=>s[0]===27989) ?? stars[0]);
  const [query,search]=useState("");
  const [lines,toggleLines]=useState(true);
  const [labels,toggleLabels]=useState(true);
  const [grid,toggleGrid]=useState(true);
  const surface=useRef<HTMLCanvasElement>(null);
  const hits=useRef<ReturnType<typeof paint>>([]);
  const drag=useRef<{id:number;x:number;y:number;start:typeof home}|null>(null);
  useEffect(()=>{
    const canvas=surface.current!;
    const draw=()=>{ hits.current=paint(canvas,camera,selected,lines,labels,grid) };
    draw();
    const observer=new ResizeObserver(draw);
    observer.observe(canvas);
    return ()=>observer.disconnect();
  },[camera,selected,lines,labels,grid]);
  function focus(s:Star){
    select(s);move(c=>({...c,ra:s[1],dec:s[2]}));
  }
  function zoom(factor:number){
    move(c=>({...c,zoom:clamp(c.zoom*factor,.65,9)}));
  }
  const key=query.trim().toLowerCase().replace(/^hip\s*/,"");
  const matches=stars.filter(s=>key ? s[5].toLowerCase().includes(key)||String(s[0])===key : s[5]).slice(0,8);
  const [hip,ra,dec,mag,,name,con]=selected;
  const title=en?"Star map":"Hvězdná mapa";
  return <div className="sky">
    <div className="sky-title">
      <h1>{title}</h1>
      <span>XHIP · {stars.length.toLocaleString(en?"en":"cs")} {en?"stars":"hvězd"}</span>
    </div>
    <SkyMotion en={en} move={move}/>
    <div className="sky-layout">
      <section className="sky-window" aria-label={title}>
        <canvas ref={surface} tabIndex={0} aria-label={title} aria-describedby="sky-help"
          onKeyDown={e=>{
            const step=5/camera.zoom;
            const dx=Number(e.key==="ArrowLeft")-Number(e.key==="ArrowRight");
            const dy=Number(e.key==="ArrowUp")-Number(e.key==="ArrowDown");
            if(dx||dy)move({...camera,ra:camera.ra+dx*step,dec:clamp(camera.dec+dy*step,-90,90)});
            else if(e.key==="+"||e.key==="=")zoom(1.35);
            else if(e.key==="-")zoom(1/1.35);
            else if(e.key==="Home")move(home);
            else return;
            e.preventDefault();
          }}
          onPointerDown={e=>{
            if(drag.current)return;
            e.currentTarget.setPointerCapture(e.pointerId);
            drag.current={id:e.pointerId,x:e.clientX,y:e.clientY,start:camera};
          }}
          onPointerMove={e=>{
            const d=drag.current;if(!d||d.id!==e.pointerId)return;
            const k=58/(Math.min(e.currentTarget.clientWidth,e.currentTarget.clientHeight)*d.start.zoom);
            move({...d.start,ra:d.start.ra+(e.clientX-d.x)*k/Math.max(.15,Math.cos(d.start.dec*Math.PI/180)),dec:clamp(d.start.dec+(e.clientY-d.y)*k,-90,90)});
          }}
          onLostPointerCapture={e=>{if(drag.current?.id===e.pointerId)drag.current=null}}
          onPointerUp={e=>{
            const d=drag.current;if(!d||d.id!==e.pointerId)return;
            drag.current=null;
            if(Math.hypot(e.clientX-d.x,e.clientY-d.y)>6)return;
            const box=e.currentTarget.getBoundingClientRect();
            let best=19;
            for(const p of hits.current){
              const dist=Math.hypot(e.clientX-box.left-p.x,e.clientY-box.top-p.y);
              if(dist<best){best=dist;select(p.star)}
            }
          }}/>
        <div className="sky-buttons">
          <button aria-label={en?"Zoom in":"Přiblížit"} onClick={()=>zoom(1.35)}><Plus/></button>
          <button aria-label={en?"Zoom out":"Oddálit"} onClick={()=>zoom(1/1.35)}><Minus/></button>
          <button aria-label={en?"Reset map":"Výchozí pohled"} onClick={()=>move(home)}><RotateCcw/></button>
        </div>
        <div className="sky-scale">{camera.zoom.toFixed(2)}×</div>
      </section>
      <aside>
        <small>HIP {hip} · {con}</small>
        <h2 aria-live="polite">{name||"HIP "+hip}</h2>
        <dl>{[[en?"Right ascension":"Rektascenze",(((ra+360)%360)/15).toFixed(3)+" h"],[en?"Declination":"Deklinace",dec.toFixed(3)+"°"],[en?"Magnitude":"Magnituda",mag]].map(([label,value])=>
          <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
        <button className="nm-btn nm-btn-primary" onClick={()=>focus(selected)}><Crosshair size={16}/>{en?"Center star":"Zaměřit hvězdu"}</button>
        <label>{en?"Name or HIP number":"Jméno nebo číslo HIP"}
          <input type="search" className="nm-input" placeholder="Sirius, Vega, HIP 11767" value={query} onChange={e=>search(e.target.value)}
            onKeyDown={e=>{if(e.key==="Enter"&&matches.length)focus(matches[0])}}/>
        </label>
        <div className="sky-matches">
          {matches.map(s=><button key={s[0]} aria-pressed={s===selected} onClick={()=>focus(s)}>{s[5]||"HIP "+s[0]}</button>)}
          {!matches.length&&(en?"No matches":"Žádná shoda")}
        </div>
      </aside>
    </div>
    <div className="sky-options">
      <button aria-pressed={lines} onClick={()=>toggleLines(!lines)}><ScanLine size={17}/>{en?"Constellations":"Souhvězdí"}</button>
      <button aria-pressed={labels} onClick={()=>toggleLabels(!labels)}><Tags size={17}/>{en?"Names":"Jména"}</button>
      <button aria-pressed={grid} onClick={()=>toggleGrid(!grid)}><Grid2X2 size={17}/>{en?"Grid":"Mřížka"}</button>
    </div>
    <p id="sky-help">{en?"Drag or use arrows to pan. Tap a star to inspect it. Zoom with + and −. Equatorial atlas, independent of observer location and time.":"Táhni mapou nebo použij šipky. Klepnutím vybereš hvězdu. Přibližuj pomocí + a −. Rovníkový atlas nezávisí na místě ani čase pozorování."}</p>
    <a href="/cosmos/catalog.txt">XHIP · D3-Celestial ↗</a>
  </div>;
}
