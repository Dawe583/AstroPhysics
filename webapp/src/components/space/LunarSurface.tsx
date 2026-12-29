import { useEffect, useRef } from "react";
import {
  Mesh,
  OrthographicCamera,
  PlaneGeometry,
  RepeatWrapping,
  Scene,
  ShaderMaterial,
  TextureLoader,
  Vector2,
  WebGLRenderer,
} from "three";
import fragmentShader from "./lunar.frag.glsl?raw";
import type { Frame } from "./lunarView";

export type RenderState = "loading" | "ready" | "fallback";
const maps = {
  lroc: "/moon/lroc.webp",
  lola: "/moon/lola.jpg",
  dayMap: "/planets/2k_earth.jpg",
  nightMap: "/planets/2k_earth_nightmap.jpg",
  clouds: "/planets/2k_earth_clouds.jpg",
};
export default function LunarSurface({
  frame,
  onState,
}: {
  frame: Frame;
  onState: (status: RenderState) => void;
}) {
  const ref = useRef<HTMLCanvasElement>(null);
  const draw = useRef((_frame: Frame) => {});
  useEffect(() => {
    const canvas = ref.current!;
    const context = canvas.getContext("webgl2", {
      alpha: true,
      antialias: false,
    });
    if (!context) {
      onState("fallback");
      return;
    }
    const renderer = new WebGLRenderer({ canvas, context, alpha: true });
    const camera = new OrthographicCamera(-1, 1, 1, -1, 0, 2);
    const scene = new Scene();
    const geometry = new PlaneGeometry(2, 2);
    const size = new Vector2();
    const material = new ShaderMaterial({
      uniforms: { size: { value: size } },
      vertexShader:
        "varying vec2 screen; void main(){screen=vec2(uv.x,1.-uv.y);gl_Position=vec4(position.xy,0.,1.);}",
      fragmentShader,
    });
    scene.add(new Mesh(geometry, material));
    let alive = true,
      pending = Object.keys(maps).length,
      lost = false,
      ready = false;
    function render() {
      if (!alive || pending || lost || !size.x || !size.y) return;
      renderer.render(scene, camera);
      if (!lost && !ready) {
        ready = true;
        onState("ready");
      }
    }
    function failed() {
      ready = false;
      if (alive) onState("fallback");
    }
    renderer.debug.onShaderError = () => {
      lost = true;
      failed();
    };
    const loader = new TextureLoader();
    const textures = Object.entries(maps).map(([name, url]) => {
      const tex = loader.load(
        url,
        () => {
          pending--;
          render();
        },
        undefined,
        failed,
      );
      tex.wrapS = RepeatWrapping;
      material.uniforms[name] = { value: tex };
      return tex;
    });
    function lose(e: Event) {
      e.preventDefault();
      lost = true;
      failed();
    }
    function restore() {
      lost = false;
      render();
    }
    canvas.addEventListener("webglcontextlost", lose);
    canvas.addEventListener("webglcontextrestored", restore);
    draw.current = (f) => {
      if (size.x !== canvas.clientWidth || size.y !== canvas.clientHeight) {
        size.set(canvas.clientWidth, canvas.clientHeight);
        renderer.setPixelRatio(Math.min(2, devicePixelRatio));
        renderer.setSize(size.x, size.y, false);
      }
      for (const key of [
        "moonAxes",
        "earthAxes",
        "sun",
        "light",
        "shadow",
        "eclipse",
        "projectedEarth",
        "moonDisc",
        "earthDisc",
        "moonInFront",
      ] as const) {
        material.uniforms[key] = { value: f[key] };
      }
      render();
    };
    return () => {
      alive = false;
      canvas.removeEventListener("webglcontextlost", lose);
      canvas.removeEventListener("webglcontextrestored", restore);
      textures.forEach((t) => t.dispose());
      geometry.dispose();
      material.dispose();
      renderer.dispose();
    };
  }, [onState]);
  useEffect(() => draw.current(frame), [frame]);
  return <canvas aria-hidden="true" ref={ref} />;
}
