import { useEffect, useRef, useState } from "react";
import * as T from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { pixelRatio } from "../space/pixelBudget";
import type { Frame, Satellite } from "./types";
const colors: Record<string, string> = {
  stations: "#ffcc73",
  science: "#68ffdb",
  navigation: "#d7afff",
  starlink: "#6499ed",
  weather: "#ff9cba",
  other: "#90dfff",
};
function mount(canvas: HTMLCanvasElement, pick: (id: string) => void) {
  const renderer = new T.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
  });
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(42, 1, 0.005, 500);
  camera.position.set(1, 1, 3.8);
  const controls = new OrbitControls(camera, canvas);
  controls.enablePan = false;
  controls.minDistance = 1.09;
  controls.maxDistance = 160;
  const draw = () => renderer.render(scene, camera);
  controls.addEventListener("change", draw);
  const loader = new T.TextureLoader();
  let alive = true;
  const textures = ["earth", "earth_nightmap", "earth_clouds"].map((name) =>
    loader.load("/planets/2k_" + name + ".jpg", () => {
      if (alive) draw();
    }),
  );
  const sun = new T.Vector3(1, 0.2, 0);
  const globe = new T.Mesh(
    new T.SphereGeometry(1, 128, 80),
    new T.ShaderMaterial({
      uniforms: {
        day: { value: textures[0] },
        night: { value: textures[1] },
        cloud: { value: textures[2] },
        sun: { value: sun },
      },
      vertexShader: `varying vec2 st;varying vec3 n;
 void main(){st=uv;n=normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader: `uniform sampler2D day,night,cloud;uniform vec3 sun;varying vec2 st;varying vec3 n;
 void main(){vec3 v=normalize(n);float d=dot(v,sun);
 float haze=pow(1.-max(0.,dot(v,normalize(cameraPosition-v))),3.);
 float c=texture2D(cloud,st).r;
 vec3 land=mix(texture2D(day,st).rgb,vec3(1.),c*.77);
 vec3 dark=texture2D(night,st).rgb*vec3(1.2,1.03,.86)+land*.13;
 vec3 col=mix(dark,land*(.38+.77*sqrt(max(d,0.))),smoothstep(-.14,.15,d));
 col+=vec3(.17,.56,1.)*haze*(.41+.56*smoothstep(-.3,.3,d));
 gl_FragColor=vec4(col,1.);}`,
    }),
  );
  const geometry = new T.BufferGeometry();
  const dots = new T.Points(
    geometry,
    new T.PointsMaterial({
      vertexColors: true,
      size: 2.5,
      sizeAttenuation: false,
      transparent: true,
      opacity: 0.8,
      depthWrite: false,
    }),
  );
  const line = new T.Line(
    new T.BufferGeometry(),
    new T.LineBasicMaterial({ vertexColors: true }),
  );
  const marker = new T.Points(
    new T.BufferGeometry(),
    new T.PointsMaterial({ size: 10, sizeAttenuation: false, color: 0xffdb83 }),
  );
  scene.add(globe, dots, line, marker);
  const resize = new ResizeObserver(() => {
    const w = canvas.clientWidth,
      h = canvas.clientHeight;
    if (!w || !h) return;
    renderer.setPixelRatio(pixelRatio(w, h, 1.7));
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    draw();
  });
  resize.observe(canvas);
  let ids: string[] = [],
    last = "";
  function focus() {
    if (!marker.visible) return;
    const pos = new T.Vector3().fromBufferAttribute(
      marker.geometry.getAttribute("position"),
      0,
    );
    camera.position.copy(pos).setLength(Math.max(3.65, pos.length() * 1.55));
    controls.update();
    draw();
  }
  let startX = 0,
    startY = 0;
  function down(e: PointerEvent) {
    startX = e.clientX;
    startY = e.clientY;
  }
  function click(e: MouseEvent) {
    if (Math.hypot(startX - e.clientX, startY - e.clientY) > 6) return;
    const bounds = canvas.getBoundingClientRect();
    const ray = new T.Raycaster();
    ray.params.Points.threshold =
      (camera.position.length() * 9) / bounds.height;
    ray.setFromCamera(
      new T.Vector2(
        ((e.clientX - bounds.left) / bounds.width) * 2 - 1,
        1 - (2 * (e.clientY - bounds.top)) / bounds.height,
      ),
      camera,
    );
    const limit = ray.intersectObject(globe)[0]?.distance ?? Infinity;
    const hit = ray
      .intersectObject(dots)
      .filter((h) => h.distance < limit)
      .sort((a, b) => (a.distanceToRay ?? 0) - (b.distanceToRay ?? 0))[0];
    if (hit?.index != null) pick(ids[hit.index]);
  }
  canvas.addEventListener("pointerdown", down);
  canvas.addEventListener("click", click);
  return {
    focus,
    update(frame: Frame, rows: Satellite[], indices: number[]) {
      sun.fromArray(frame.sun).normalize();
      const coords: number[] = [],
        tints: number[] = [];
      ids = [];
      for (const i of indices) {
        const j = 3 * i;
        if (!frame.xyz[j] && !frame.xyz[j + 1] && !frame.xyz[j + 2]) continue;
        coords.push(frame.xyz[j], frame.xyz[j + 1], frame.xyz[j + 2]);
        const color = new T.Color(colors[rows[i].group]);
        tints.push(color.r, color.g, color.b);
        ids.push(rows[i].id);
      }
      geometry.dispose();
      geometry.setAttribute(
        "position",
        new T.Float32BufferAttribute(coords, 3),
      );
      geometry.setAttribute("color", new T.Float32BufferAttribute(tints, 3));
      geometry.computeBoundingSphere();
      line.visible = marker.visible =
        frame.speed > 0 && frame.track.some(Boolean);
      if (marker.visible) {
        line.geometry.dispose();
        line.geometry.setAttribute(
          "position",
          new T.BufferAttribute(frame.track, 3),
        );
        const sunlight = new T.Color(0xffbd66);
        const eclipse = new T.Color(0xac93ff);
        const colors = new Float32Array(frame.track.length);
        frame.shadow.forEach((dark, i) => {
          (dark ? eclipse : sunlight).toArray(colors, i * 3);
        });
        line.geometry.setAttribute("color", new T.BufferAttribute(colors, 3));
        line.geometry.computeBoundingSphere();
        marker.geometry.dispose();
        marker.geometry.setAttribute(
          "position",
          new T.BufferAttribute(frame.track.slice(0, 3), 3),
        );
        marker.geometry.computeBoundingSphere();
        if (last !== frame.id) {
          last = frame.id;
          focus();
        }
      }
      draw();
    },
    dispose() {
      alive = false;
      resize.disconnect();
      controls.dispose();
      canvas.removeEventListener("click", click);
      canvas.removeEventListener("pointerdown", down);
      for (const obj of [globe, line, dots, marker]) {
        obj.geometry.dispose();
        obj.material.dispose();
      }
      textures.forEach((t) => t.dispose());
      renderer.dispose();
    },
  };
}
export function Globe({
  frame,
  rows,
  indices,
  pick,
  en,
}: {
  frame: Frame;
  rows: Satellite[];
  indices: number[];
  pick: (id: string) => void;
  en: boolean;
}) {
  const ref = useRef<HTMLCanvasElement>(null),
    api = useRef<ReturnType<typeof mount> | null>(null);
  const [failed, fail] = useState(false);
  useEffect(() => {
    try {
      api.current = mount(ref.current!, pick);
    } catch {
      fail(true);
    }
    return () => api.current?.dispose();
  }, [pick]);
  useEffect(
    () => api.current?.update(frame, rows, indices),
    [frame, rows, indices],
  );
  return (
    <>
      {failed ? (
        <p>WebGL 2 · {en ? "Unavailable" : "Nedostupné"}</p>
      ) : (
        <canvas
          ref={ref}
          aria-label={
            en ? "Earth and active satellites" : "Země a aktivní družice"
          }
        />
      )}
      {!failed && (
        <button className="fleet-focus" onClick={() => api.current?.focus()}>
          {en ? "Center target" : "Zaměřit objekt"}
        </button>
      )}
    </>
  );
}
