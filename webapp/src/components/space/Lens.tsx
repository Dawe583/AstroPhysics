import { softwareLens } from "./softwareLens";
import { useI18n } from "@/lib/i18n";
import { useEffect, useRef, useState } from "react";
import {
  WebGLRenderer,
  Scene,
  OrthographicCamera,
  Mesh,
  PlaneGeometry,
  ShaderMaterial,
  Vector2,
} from "three";

// Screen-space approximation of primary and secondary disk images, not a GR integrator.
const fragmentShader = `
uniform vec2 size;
uniform float time, tilt, spin, zoom;
float hash(vec2 p){
 vec3 a=fract(p.xyx*.1031);a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);
}
float noise(vec2 p){
 vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);
}
float disk(float r,float angle){
 float a=angle-time*(.38+spin)/pow(max(1.,r),1.5);
 vec2 p=vec2(r*18.,sin(a+r*4.)*1.6+cos(a*3.)*.45);
 float f=.48*noise(p)+.27*noise(p*2.7)+.16*noise(p*6.)+.09*noise(p*13.);
 return (.15+f*f*3.)*smoothstep(1.02,1.22,r)*exp(-.85*max(0.,r-1.3));
}
void main(){
 vec2 uv=(gl_FragCoord.xy-.5*size)/size.y*4.85/zoom;
 uv=mat2(.985,.172,-.172,.985)*uv;
 float r=length(uv), x=uv.x, y=uv.y;
 float stars=step(.994,hash(floor(gl_FragCoord.xy/3.)))*exp(-14.*dot(fract(gl_FragCoord.xy/3.)-.5,fract(gl_FragCoord.xy/3.)-.5));
 float bend=exp(-x*x*.58);
 float h=y-(y>0.?1.:-.86)*bend;
 float farR=length(vec2(x,h/(tilt+.09*bend)));
 float nearR=length(vec2(x,(y+.15*bend)/tilt));
 float red=pow(1.+(.16+.27*spin)*x/max(.5,r),2.);
 float back=disk(farR,atan(abs(h),x))*(y>0.?1.:.44)*smoothstep(.97,1.,r);
 float front=disk(nearR,atan(y,x))*smoothstep(-.03,.04,-y-.1*bend);
 float ring=.84*exp(-155.*abs(r-.994))+.19*exp(-15.*abs(r-1.));
 float light=(front+back+ring)*red;
 vec3 col=vec3(.014,.021,.036)+stars*.49;
 col*=smoothstep(.96,1.,r);
 col+=vec3(1.,.51,.22)*light+vec3(.49,.65,.72)*light*light*.45;
 col+=vec3(.13,.072,.034)*exp(-abs(y)*2.-abs(x)*.52)*step(1.,r);
 gl_FragColor=vec4(1.-exp(-col*1.55),1.);
}`;
export default function Lens({
  tilt = 0.2,
  spin = 0.65,
  zoom = 1,
  playing = true,
  manual = false,
}) {
  const ref = useRef<HTMLCanvasElement>(null);
  const [mode, setMode] = useState<"auto" | "software" | "still">("auto");
  const language = useI18n((s) => s.language);
  const label =
    language === "en"
      ? "Black hole and accretion disk"
      : "Černá díra a akreční disk";
  const uniforms = useRef({
    size: { value: new Vector2() },
    time: { value: 0 },
    tilt: { value: tilt },
    spin: { value: spin },
    zoom: { value: zoom },
  });
  const draw = useRef(() => {});
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const gl =
      mode === "auto" &&
      canvas.getContext("webgl2", { preserveDrawingBuffer: true });
    let size: (w: number, h: number) => void;
    let dispose: (() => void) | undefined;
    if (gl) {
      canvas.dataset.render = "webgl2";
      const renderer = new WebGLRenderer({ canvas, context: gl });
      const scene = new Scene(),
        camera = new OrthographicCamera(-1, 1, 1, -1, 0, 2);
      const material = new ShaderMaterial({
        uniforms: uniforms.current,
        fragmentShader,
        vertexShader: "void main(){gl_Position=vec4(position.xy,0.,1.);}",
      });
      const quad = new Mesh(new PlaneGeometry(2, 2), material);
      scene.add(quad);
      draw.current = () => renderer.render(scene, camera);
      size = (w, h) => {
        renderer.setSize(w, h, false);
        uniforms.current.size.value.set(canvas.width, canvas.height);
      };
      const lost = () => setMode("software");
      canvas.addEventListener("webglcontextlost", lost);
      dispose = () => {
        canvas.removeEventListener("webglcontextlost", lost);
        quad.geometry.dispose();
        material.dispose();
        renderer.dispose();
      };
    } else {
      const ctx = canvas.getContext("2d", { alpha: false });
      if (!ctx) {
        setMode("still");
        return;
      }
      canvas.dataset.render = "2d";
      const paint = softwareLens(ctx);
      size = (w, h) => {
        canvas.width = w;
        canvas.height = h;
      };
      draw.current = () => {
        const u = uniforms.current;
        paint(u.time.value, u.tilt.value, u.spin.value, u.zoom.value);
      };
    }
    let frame = 0,
      last = 0,
      visible = false;
    function tick(t: number) {
      if (!visible) return;
      if (t - last > (gl ? 33 : 60)) {
        uniforms.current.time.value += Math.min(0.08, (t - last) / 1000);
        last = t;
        draw.current();
      }
      if (
        playing &&
        (manual || !matchMedia("(prefers-reduced-motion: reduce)").matches)
      )
        frame = requestAnimationFrame(tick);
    }
    const view = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      cancelAnimationFrame(frame);
      if (visible) frame = requestAnimationFrame(tick);
    });
    const resize = new ResizeObserver(() => {
      const k = Math.min(
        devicePixelRatio,
        1.65,
        (gl ? 1800 : 560) / Math.max(1, canvas.clientWidth),
        gl ? Infinity : 560 / Math.max(1, canvas.clientHeight),
      );
      size(
        Math.max(1, Math.round(canvas.clientWidth * k)),
        Math.max(1, Math.round(canvas.clientHeight * k)),
      );
      draw.current();
    });
    view.observe(canvas);
    resize.observe(canvas);
    return () => {
      view.disconnect();
      resize.disconnect();
      cancelAnimationFrame(frame);
      dispose?.();
      draw.current = () => {};
    };
  }, [playing, manual, mode]);
  useEffect(() => {
    const u = uniforms.current;
    u.spin.value = spin;
    u.tilt.value = tilt;
    u.zoom.value = zoom;
    draw.current();
  }, [spin, tilt, zoom]);
  return mode === "still" ? (
    <img
      className="lens"
      style={{ objectFit: "contain" }}
      src="/planets/hole.webp"
      alt={label}
    />
  ) : (
    <canvas key={mode} className="lens" ref={ref} aria-label={label} />
  );
}
