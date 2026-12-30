import {pixelRatio} from "./pixelBudget";
import { useEffect, useRef } from "react";
import {
  WebGLRenderer,
  Scene,
  OrthographicCamera,
  Mesh,
  PlaneGeometry,
  ShaderMaterial,
  TextureLoader,
  Vector2,
} from "three";

// Orthographic rays through a unit sphere and a tilted annulus. Texture
// samples are display RGB; this is illustrative shading, not photometry.
const fragmentShader = `
uniform sampler2D surface, bands, cities, clouds;
uniform bool earth;
uniform vec3 atmosphere;
uniform vec2 size;
uniform float angle, pitch, roll, zoom, light, saturn;
vec4 ring(vec3 point){
 float r = length(point);
 if (r<1.12 || r>2.32 || saturn<.5) return vec4(0.);
 return texture2D(bands,vec2((r-1.12)/1.20,.5));
}
void main(){
 vec2 screen=(gl_FragCoord.xy-.5*size)/min(size.y,size.x*.69)*2.42/zoom;
 float c=cos(roll),s=sin(roll);
 vec2 p=mat2(c,-s,s,c)*screen;
 vec3 axis=vec3(0.,cos(pitch),sin(pitch));
 vec3 sun=normalize(vec3(-.84,.84,light));
 float r=length(p);
 vec3 rgb=atmosphere;
 float limb=dot(p/max(r,.001),sun.xy);
 float alpha=length(atmosphere)*.28*exp(-32.*abs(r-1.))*smoothstep(-.32,.68,limb);
 float z=sqrt(max(0.,1.-r*r));
 if (r<=1.){
   vec3 n=vec3(p,z);
   float latitude=asin(clamp(dot(n,axis),-1.,1.));
   float longitude=atan(n.x,dot(n,cross(vec3(1.,0.,0.),axis)));
   vec2 st=vec2(fract(.5+longitude/6.283185+angle),.5+latitude/3.141593);
   vec3 base=texture2D(surface,st).rgb;
   float t=-dot(n,axis)/max(.001,dot(sun,axis));
   float shade=t>0.?ring(n+sun*t).a:0.;
   float diffuse=pow(max(0.,dot(n,sun)),.58);
   float rim=pow(1.-z,3.);
   rgb=base*(vec3(.038,.05,.083)+vec3(1.12,1.06,1.0)*diffuse*(1.-.84*shade));
   float sunward=smoothstep(-.14,.28,dot(n,sun));
   rgb+=atmosphere*(rim*(.06+.48*sunward)+.14*exp(-abs(dot(n,sun))*14.)*(1.-z));
   if(earth){
     float mu=dot(n,sun);
     float daylight=smoothstep(-.095,.20,mu);
     float haze=pow(1.-z,2.4);
     vec3 air=vec3(.11,.47,1.);
     vec3 night=texture2D(cities,st).rgb;
     float cloud=texture2D(clouds,vec2(fract(st.x+angle*.05),st.y)).r;
     float ocean=smoothstep(.03,.24,base.b-base.r);
     float glare=pow(max(0.,dot(n,normalize(sun+vec3(0.,0.,1.)))),45.);
     vec3 land=base*vec3(1.05,1.18,1.33)+ocean*(glare*vec3(1.,.88,.65)+vec3(0.,.025,.11));
     vec3 diffuseDay=mix(land,vec3(1.),smoothstep(.06,.9,cloud))*pow(max(mu,0.),.43);
     vec3 lights=night*vec3(1.3,1.03,.82)*(1.-.6*cloud);
     rgb=mix(lights+vec3(.001,.008,.024),diffuseDay*1.14,daylight);
     rgb+=vec3(.3,.11,.015)*exp(-abs(mu)*18.)*(1.-z);
     rgb+=air*(.08+daylight*.68)*haze+vec3(.25,.55,1.)*pow(1.-z,8.)*.68;
   }
   alpha=1.;
 }
 if(earth && r>1.){
    float facing=clamp(dot(normalize(p),normalize(sun.xy))*.5+.5,0.,1.);
    rgb=vec3(.19,.52,1.);
    alpha=(.22+.78*facing)*(.78*exp(-72.*(r-1.))+.3*exp(-8.*(r-1.)));
 }
 if (saturn>.5){
   vec3 q=vec3(p,-p.y/tan(pitch));
   vec4 b=ring(q);
   if ((r>1. || q.z>z) && b.a>.0){
     float d=length(q+max(0.,-dot(q,sun))*sun);
     float sunlit=smoothstep(.98,1.02,d);
     vec3 dust=(b.rgb*1.23+vec3(.19,.168,.146))*(.12+sunlit*(.89-.11*q.x));
     float opacity=1.-pow(1.-b.a,2.);
     float a=opacity+alpha*(1.-opacity);
     rgb=mix(rgb,dust,opacity/a);
     alpha=a;
   }
 }
 gl_FragColor=vec4(rgb*alpha,alpha);
}`;
export interface View {
  pitch: number;
  roll: number;
  zoom: number;
  light: number;
  angle: number;
  playing: boolean;
  reset: number;
  cinema?: boolean;
}
export default function Planet({
  id,
  view,
  onReady,
}: {
  id: string;
  view: View;
  onReady: (ready: boolean) => void;
}) {
  const ref = useRef<HTMLCanvasElement>(null);
  const state = useRef(view);
  const draw = useRef(() => {});
  useEffect(() => {
    state.current = view;
    draw.current();
  }, [view]);
  useEffect(() => {
    const canvas = ref.current!;
    const context = canvas.getContext("webgl2", {
      alpha: true,
      antialias: false,
    });
    if (!context) return;
    const renderer = new WebGLRenderer({ canvas, context, alpha: true });
    const scene = new Scene(),
      camera = new OrthographicCamera(-1, 1, 1, -1, 0, 2);
    const loader = new TextureLoader();
    let alive = true,
      visible = false,
      raf = 0,
      previous = 0,
      flight = 0,
      dirty = true,
      rotation = 0,
      ready = 0;
    function loaded() {
      ready++;
      schedule();
    }
    let reset = state.current.reset;
    const surface = loader.load("/planets/2k_" + id + ".jpg", loaded);
    const bands =
      id === "saturn"
        ? loader.load("/planets/2k_saturn_ring_alpha.png", loaded)
        : surface;
    const earth = id === "earth";
    const cities = earth
      ? loader.load("/planets/2k_earth_nightmap.jpg", loaded)
      : surface;
    const clouds = earth
      ? loader.load("/planets/2k_earth_clouds.jpg", loaded)
      : surface;
    const size = new Vector2();
    const material = new ShaderMaterial({
      uniforms: {
        surface: { value: surface },
        bands: { value: bands },
        atmosphere: {value: ({
          mercury:[0,0,0],venus:[1,.73,.36],earth:[.2,.5,1],
          mars:[.88,.43,.22],jupiter:[.95,.75,.54],saturn:[.97,.85,.58],
          uranus:[.41,.84,.96],neptune:[.24,.44,1]
        } as Record<string,number[]>)[id]??[0,0,0]},
        earth: { value: earth },
        cities: { value: cities },
        clouds: { value: clouds },
        size: { value: size },
        saturn: { value: +(id === "saturn") },
        angle: { value: 0 },
        pitch: { value: 0 },
        roll: { value: 0 },
        zoom: { value: 1 },
        light: { value: 0 },
      },
      vertexShader: "void main(){gl_Position=vec4(position.xy,0.,1.);}",
      fragmentShader,
    });
    const plane = new PlaneGeometry(2, 2);
    scene.add(new Mesh(plane, material));
    function schedule() {
      if (
        alive &&
        visible && !document.hidden && !context?.isContextLost() &&
        !raf &&
        ready === (earth ? 3 : id === "saturn" ? 2 : 1)
      )
        raf = requestAnimationFrame(render);
    }
    function render(now: number) {
      raf = 0;
      if (!visible || document.hidden) return;
      if (!dirty && now - previous < 1000 / 30 - 1) {
        schedule();
        return;
      }
      dirty = false;
      const v = state.current;
      if (v.reset !== reset) {
        rotation = flight = 0;
        reset = v.reset;
      }
      const dt = previous ? Math.min(80, now - previous) / 1000 : 0;
      if (v.playing) {
        rotation += dt * (v.cinema ? .043 : .016);
        if (v.cinema) flight += dt;
      }
      previous = now;
      for (const key of ["pitch", "roll", "zoom", "light"] as const)
        material.uniforms[key].value = v[key];
      material.uniforms.angle.value = v.angle + rotation;
      // A slow fly-around reveals the rings even on a nearly featureless gas giant.
      material.uniforms.roll.value += 0.22 * Math.sin(rotation * 7);
      material.uniforms.pitch.value +=
        0.12 * Math.sin(rotation * 10) * Math.min(1, v.pitch / 0.24);
      if (v.cinema) {
        const phase = flight * Math.PI / 12;
        const arc = .5 - .5 * Math.cos(phase);
        material.uniforms.zoom.value = v.zoom * (1 + arc * .62);
        material.uniforms.pitch.value = Math.min(1.55, v.pitch + .34 * arc);
        material.uniforms.roll.value = v.roll + .24 * Math.sin(phase);
        material.uniforms.light.value = v.light + .65 * Math.sin(phase);
      }
      renderer.render(scene, camera);
      if (canvas.style.opacity !== "1") {
        canvas.style.opacity = "1";
        onReady(true);
      }
      if (v.playing) schedule();
    }
    function refresh() {
      dirty = true;
      schedule();
    }
    function visibility() {
      previous = 0;
      if (document.hidden) {
        cancelAnimationFrame(raf);
        raf = 0;
      } else refresh();
    }
    document.addEventListener("visibilitychange", visibility);
    draw.current = refresh;
    function lost(event: Event) {
      event.preventDefault();
      canvas.style.opacity = "0";
      onReady(false);
      cancelAnimationFrame(raf);
      raf = 0;
    }
    canvas.addEventListener("webglcontextlost", lost);
    canvas.addEventListener("webglcontextrestored", refresh);
    const resize = new ResizeObserver(() => {
      const {clientWidth:w,clientHeight:h} = canvas;
      if (!w || !h) return;
      const ratio = pixelRatio(w,h,2);
      renderer.setSize(Math.round(w*ratio), Math.round(h*ratio), false);
      renderer.getDrawingBufferSize(size);
      refresh();
    });
    resize.observe(canvas);
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      previous = 0;
      refresh();
    });
    io.observe(canvas);
    return () => {
      canvas.removeEventListener("webglcontextlost", lost);
      canvas.removeEventListener("webglcontextrestored", refresh);
      document.removeEventListener("visibilitychange",visibility);
      alive = false;
      cancelAnimationFrame(raf);
      io.disconnect();
      resize.disconnect();
      if (earth) {
        cities.dispose();
        clouds.dispose();
      }
      surface.dispose();
      if (surface !== bands) bands.dispose();
      material.dispose();
      plane.dispose();
      renderer.resetState();
      renderer.dispose();
    };
  }, [id, onReady]);
  return <canvas ref={ref} aria-hidden="true" style={{ opacity: 0 }} />;
}
