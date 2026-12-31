import { useEffect, useRef, useState } from "react";

// Illustrative spiral arms, coordinates in kpc. Seeded for a stable view during rotation.
function disk() {
  let seed = 41;
  const random = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const noise = () => random() + random() + random() - 1.5;
  return Array.from({length: 18000}, (_, i) => {
    const core = i < 4200;
    const r = core ? 3 * random()**2 : 2 + 13 * random();
    const a = i * Math.PI/2 + Math.log(r)*4.3 + noise()*(core ? 4 : 0.32);
    return { x:r*Math.cos(a), y:r*Math.sin(a), z:noise()*(core ? 2 : 0.55),
      color:core ? "#ffc88f4a" : i%5 ? "#7ebaff59" : "#f2e7ffad" };
  });
}
const stars = disk();

export function Galaxy({en}: {en: boolean}) {
  const ref = useRef<HTMLCanvasElement>(null);
  const [tilt, incline] = useState(52);
  const [angle, turn] = useState(20);
  const title = en ? "Milky Way · schematic 3D model" : "Mléčná dráha · schematický 3D model";
  useEffect(() => {
    const ctx = ref.current?.getContext("2d");
    if (!ctx) return;
    const a = angle*Math.PI/180, b = tilt*Math.PI/180;
    function project(x:number,y:number,z:number) {
      const u = x*Math.cos(a)-y*Math.sin(a), v = x*Math.sin(a)+y*Math.cos(a);
      const scale = 17*55/(55-v*Math.sin(b)-z*Math.cos(b));
      return [320+scale*u, 320+scale*(v*Math.cos(b)-z*Math.sin(b))] as const;
    }
    ctx.fillStyle="#040917";
    ctx.fillRect(0,0,640,640);
    ctx.globalCompositeOperation="lighter";
    for (const star of stars) {
      ctx.fillStyle=star.color;
      ctx.fillRect(...project(star.x,star.y,star.z),1.6,1.6);
    }
    ctx.globalCompositeOperation="source-over";
    ctx.strokeStyle="#ffda91";
    ctx.font="bold 19px sans-serif";
    ctx.fillStyle="#ffda91";
    const [x,y]=project(8.2,0,0);
    ctx.beginPath();
    ctx.arc(x,y,8,0,2*Math.PI);
    ctx.stroke();
    ctx.fillText(en?"Sun":"Slunce",x+12,y-8);
  }, [angle, tilt, en]);
  return <section className="work-tool">
    <h2>{title}</h2>
    <canvas ref={ref} width={640} height={640} role="img" aria-label={title}
      style={{width:"100%",maxWidth:540,borderRadius:20,justifySelf:"center"}} />
    <small>{en ? "Sun · 8.2 kpc from the centre. Synthetic stars, not catalogue positions." : "Slunce · 8,2 kpc od středu. Polohy hvězd jsou simulované."}</small>
    <label>{en?"Inclination":"Náklon"} · {tilt}°
      <input type="range" min={0} max={90} value={tilt} onChange={e=>incline(+e.target.value)} />
    </label>
    <label>{en?"Rotation":"Otočení"} · {angle}°
      <input type="range" min={0} max={360} value={angle} onChange={e=>turn(+e.target.value)} />
    </label>
  </section>;
}
