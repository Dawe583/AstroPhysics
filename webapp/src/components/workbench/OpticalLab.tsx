import { Galaxy } from "./Galaxy";
import { useEffect, useRef, useState } from "react";

// Ray trace a Gaussian source through a point lens in Einstein-radius units.
function lens(ctx: CanvasRenderingContext2D, offset: number) {
  const size = ctx.canvas.width;
  const image = ctx.createImageData(size, size);
  for (let i = 0; i < size * size; i++) {
    const x = ((i % size) + 0.5) * 5 / size - 2.5;
    const y = (Math.floor(i / size) + 0.5) * 5 / size - 2.5;
    const r2 = x*x + y*y;
    const k = 1 - 1/r2;
    const distance = (x*k - offset)**2 + (y*k)**2;
    const light = Math.exp(-distance / 0.018);
    const halo = Math.exp(-distance / 0.14);
    const glow = Math.exp(-r2 * 4);
    image.data[4*i] = 4 + 230*light + 53*halo + 72*glow;
    image.data[4*i+1] = 9 + 195*light + 96*halo + 36*glow;
    image.data[4*i+2] = 25 + 115*light + 165*halo + 14*glow;
    image.data[4*i+3] = 255;
  }
  ctx.putImageData(image, 0, 0);
}

export default function OpticalLab({en, append}: {en: boolean; append: (value: string) => void}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [offset, set] = useState(0.18);
  const title = en ? "Gravitational lens" : "Gravitační čočka";
  const result = "β/θE = " + offset + " · θ±/θE = " +
    [1,-1].map(s => ((offset+s*Math.sqrt(offset**2+4))/2).toFixed(3)).join(" / ");
  useEffect(() => {
    const ctx = canvas.current?.getContext("2d");
    if (ctx) lens(ctx, offset);
  }, [offset]);
  return <section className="work-tool">
    <h2>{title}</h2>
    <canvas ref={canvas} width={480} height={480} role="img" aria-label={title + " · " + result}
      style={{width:"100%",maxWidth:480,borderRadius:20,justifySelf:"center"}} />
    <label>{en ? "Source offset" : "Posun zdroje"} · {offset} θE
      <input style={{width:"100%",minHeight:44}} type="range" min={-1.6} max={1.6} step={0.01}
        value={offset} onChange={e => set(+e.target.value)} />
    </label>
    <output>{result}</output>
    <small>{en ? "Point lens. At zero offset the images form an Einstein ring." : "Bodová čočka. Při nulovém posunu vzniká Einsteinův prstenec."}</small>
    <div className="work-actions">
      <button onClick={()=>set(0)}>{en ? "Align" : "Zarovnat"}</button>
      <button onClick={()=>append(title + "\n" + result)}>{en ? "Insert" : "Vložit do zápisu"} ↘</button>
    </div>
    <Galaxy en={en} />
  </section>;
}
