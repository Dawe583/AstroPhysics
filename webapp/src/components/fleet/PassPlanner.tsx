import { useEffect, useState } from "react";
import { CalendarPlus, ScanLine } from "lucide-react";
import { SaveFinding } from "../SaveFinding";
import { saveEvent } from "@/lib/skyLink";
import type { Pass, Sample, Site } from "./passes";
import type { Satellite } from "./types";

function projection(point: Sample) {
  const r = 99 * (90 - point.alt) / 90;
  const az = point.az * Math.PI / 180;
  return [120 + r*Math.sin(az), 120 - r*Math.cos(az)];
}

function SkyTrack({pass, en}: {pass: Pass; en: boolean}) {
  const [x,y] = projection(pass.peak);
  const [a,b] = projection(pass.path[0]);
  const colour = pass.lit ? "#ffd28c" : "#c2aaff";
  return <svg viewBox="0 0 240 240" className="pass-sky" role="img"
    aria-label={en ? "Sky track · centre is zenith, dot marks start" : "Dráha na obloze · střed je zenit, bod značí začátek"}>
    <g fill="none" stroke="#a2c6ff40">
      {[99,66,33].map(r=><circle key={r} cx="120" cy="120" r={r}/>)}
      <path d="M21 120H219M120 21V219M50 50L190 190M50 190L190 50" strokeDasharray="2 4"/>
    </g>
    <g textAnchor="middle" fill="#bfcee9" fontSize="11">
      <text x="120" y="14">{en?"N":"S"}</text><text x="120" y="235">{en?"S":"J"}</text>
      <text x="10" y="124">{en?"W":"Z"}</text><text x="230" y="124">{en?"E":"V"}</text>
    </g>
    <polyline fill="none" stroke={colour} strokeWidth="2.5"
      points={pass.path.map(p=>projection(p).join(",")).join(" ")}/>
    <circle cx={a} cy={b} r="4" fill="#84ffdf"/>
    <circle cx={x} cy={y} r="6" fill="#08101e" stroke={colour} strokeWidth="2"/>
  </svg>;
}

export function PassPlanner({worker, target, time, site, archive, en, place}: {
  place: string; worker: Worker | null; target: Satellite; time: number; site: Site; archive: boolean; en: boolean;
}) {
  const [start, plan] = useState<number>();
  const [passes, show] = useState<Pass[] | null>();
  const [index, select] = useState(0);
  const { latitude, longitude, height } = site;
  useEffect(() => {
    if (!worker || start === undefined) return;
    const {port1, port2} = new MessageChannel();
    port1.onmessage = event => show(event.data);
    worker.postMessage({id:target.id, site:{latitude,longitude,height}, start}, [port2]);
    return () => port1.close();
  }, [worker, target.id, latitude, longitude, height, start]);
  const clock = (ms:number) => new Date(ms).toISOString().slice(5,19).replace("T"," ");
  const pass = passes?.[index];
  const favourable = passes?.findIndex((p,i) => i > index && p.lit && p.solarAltitude < -6) ?? -1;
  const localTime = new Intl.DateTimeFormat(en ? "en-GB" : "cs-CZ", {
    day:"numeric", month:"short", hour:"2-digit", minute:"2-digit", timeZoneName:"short",
  });
  const first = pass?.path[0].time;
  const last = pass?.path[pass.path.length-1].time;
  const route = "/mission-control?norad=" + encodeURIComponent(target.id);
  const info = pass && first && last ? [
    target.name + " · NORAD " + target.id + " · " + place,
    new Date(first).toISOString() + " → " + new Date(last).toISOString(),
    (en?"Peak":"Maximum") + " " + clock(pass.peak.time) + " UTC · Alt " + pass.peak.alt.toFixed(1) + "° · Az " + pass.peak.az.toFixed(1) + "°",
    (en?"Sun":"Slunce") + " " + pass.solarAltitude.toFixed(1) + "° · " +
      (pass.lit ? (en?"Sunlit":"Osvětlená") : (en?"In shadow":"Ve stínu")),
    (archive?(en?"Archive · ":"Archiv · "):"") + "CelesTrak GP · SGP4 · " + new Date(target.epoch).toISOString(),
    location.origin + route,
  ].join("\n") : "";
  return <section className="pass-planner">
    <button disabled={!worker || start === time} onClick={()=>{
      show(undefined); select(0); plan(time);
    }}><ScanLine size={16}/> {en?"Find passes · 24 h":"Najít přelety · 24 h"}</button>
    {start !== undefined && <>
      <small>{archive ? (en?"Archive":"Archiv") : "Model"} · {new Date(start).toISOString().slice(0,16).replace("T"," ")} UTC · ≥ 10°</small>
      <small role="status">{passes === undefined ? (en?"Calculating…":"Počítám…") :
        passes === null ? (en?"Orbit unavailable for this interval":"Pro tento interval chybí spolehlivá dráha") :
        (en?"Passes":"Přelety") + " · " + passes.length}</small>
    </>}
    {passes && pass && first && last && <>
      <label>{en?"Peak time · UTC":"Čas maxima · UTC"}
        <select value={index} onChange={e=>select(+e.target.value)}>
          {passes.map((p,i)=><option key={i} value={i}>
            {clock(p.peak.time)} · {p.peak.alt.toFixed(1)}° {p.lit && p.solarAltitude < -6 ? "★":""}
          </option>)}
        </select>
      </label>
      {favourable >= 0 && <button onClick={()=>select(favourable)}>
        ★ {en?"Next sunlit pass in twilight or darkness":"Další osvětlený přelet za šera či tmy"}
      </button>}
      <SkyTrack key={pass.peak.time} pass={pass} en={en}/>
      <small>{en?"Mint dot · start. Ring · peak. Centre · zenith.":"Zelený bod · začátek. Kroužek · maximum. Střed · zenit."}</small>
      <strong>{en?"Peak":"Maximum"} · {localTime.format(pass.peak.time)}</strong>
      <output>{clock(first)} → {clock(last)} UTC</output>
      <output>Az {pass.peak.az.toFixed(1)}° · Alt {pass.peak.alt.toFixed(1)}°</output>
      <small>{en?"At peak":"V maximu"} · {pass.lit ? (en?"Sunlit":"Osvětlená") : (en?"In shadow":"Ve stínu")} · {en?"Sun":"Slunce"} {pass.solarAltitude.toFixed(1)}°</small>
      <small>{en?"★ Sunlit at peak with Sun below −6°. Brightness and clouds are unknown.":"★ V maximu osvětlená, Slunce pod −6°. Jas a oblačnost nejsou známé."}</small>
      <SaveFinding title={target.name+" · "+clock(first)+" UTC"} tag="SGP4" body={info}/>
      {!archive && last > Date.now() && <button onClick={()=>saveEvent(target.id,target.name,new Date(first),en,(last-first)/1000,route)}>
        <CalendarPlus size={16}/> {en?"Calendar":"Kalendář"} · ICS
      </button>}
    </>}
  </section>;
}
