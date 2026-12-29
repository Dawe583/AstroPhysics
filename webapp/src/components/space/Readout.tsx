import { Link, useInRouterContext, useLocation } from "react-router-dom";
import { useI18n } from "@/lib/i18n/store";
import { useDashboard } from "@/store";
import { ArrowUpRight } from "lucide-react";

const tools:Record<string,[string,string,string][]> = {
  "/lab":[["/experiments","Atlas experimentů","Experiment atlas"],["/materials","Vzorce","Equations"],["/viz","Simulace","Simulations"]],
  "/viz":[["/kepler","Keplerovy dráhy","Kepler orbits"],["/sky","Hvězdná mapa","Star map"],["/lab","Výpočty","Calculators"]],
  "/learn":[["/materials","Materiály","Materials"],["/studies","Studijní plán","Study plan"]],
  "/gw":[["/compact-objects","Kompaktní objekty","Compact objects"],["/lab","Laboratoř","Laboratory"]],
  "/systems":[["/sky","Hvězdná mapa","Star map"],["/viz?tab=lc","Světelné křivky","Light curves"]],
  "/compact-objects":[["/gw","Gravitační vlny","Gravitational waves"],["/lab?tab=star","Neutronová hvězda","Neutron star"]],
  "/dark-matter":[["/viz?tab=cosmo","Kosmologie","Cosmology"],["/materials","Materiály","Materials"]],
  "/ladder":[["/sky","Hvězdná mapa","Star map"],["/viz?tab=hr","HR diagram","HR diagram"]],
};

function LiveReadout(){
  const {pathname}=useLocation();
  const en=useI18n(s=>s.language==="en");
  const weeks=useDashboard(s=>s.weeks);
  const projects=useDashboard(s=>s.projects);
  const tasks=useDashboard(s=>s.tasks);
  const resources=useDashboard(s=>s.resources);
  const notes=useDashboard(s=>s.notes);
  const library=useDashboard(s=>s.library);
  const steps=useDashboard(s=>s.roadmap);
  const metrics:Record<string,[string,number,number][]> = {
    "/tasks":[[en?"Completed":"Splněno",tasks.filter(t=>t.done).length,tasks.length],[en?"High priority":"Vysoká priorita",tasks.filter(t=>!t.done&&t.priority==="high").length,tasks.filter(t=>!t.done).length]],
    "/projects":[[en?"Active":"Aktivní",projects.filter(p=>p.status==="active").length,projects.length],[en?"Completed":"Dokončeno",projects.filter(p=>p.status==="completed").length,projects.length]],
    "/studies":[[en?"Weeks finished":"Hotové týdny",weeks.filter(w=>w.status==="done").length,weeks.length],[en?"In progress":"Rozpracováno",weeks.filter(w=>w.status==="in-progress").length,weeks.length]],
    "/roadmap":[[en?"Phases":"Splněné fáze",steps.filter(s=>s.done).length,steps.length],[en?"Weeks":"Hotové týdny",weeks.filter(w=>w.status==="done").length,weeks.length]],
    "/resources":[[en?"Books":"Knihy",resources.filter(r=>r.kind==="book").length,resources.length],[en?"With link":"S odkazem",resources.filter(r=>r.url).length,resources.length]],
    "/research":[[en?"Pinned notes":"Připnuté poznámky",notes.filter(n=>n.pinned).length,notes.length],[en?"Rated sources":"Hodnocené zdroje",library.filter(n=>n.rating>0).length,library.length]],
  };
  if(tools[pathname])return <div className="space-related">{tools[pathname].map(([to,cs,eng])=>
    <Link key={to} to={to}>{en?eng:cs}<ArrowUpRight size={14} aria-hidden="true"/></Link>)}</div>;
  if(!metrics[pathname])return null;
  return <div className="space-metrics">{metrics[pathname].map(([label,n,total])=>
    <div key={label}>
      <svg viewBox="0 0 42 42" width="38" height="38" aria-hidden="true">
        <circle cx="21" cy="21" r="17" pathLength="100" stroke="var(--hairline)"/>
        <circle cx="21" cy="21" r="17" pathLength="100" strokeDasharray={100*n/(total||1)+" 100"} transform="rotate(-90 21 21)"/>
      </svg>
      <span>{label}<strong>{n} / {total}</strong></span>
    </div>)}</div>;
}
export function Readout(){
  const inside=useInRouterContext();
  return inside?<LiveReadout/>:null;
}
