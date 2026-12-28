import { useEffect, useRef, useState } from "react";
import {
  AdditiveBlending,
  AmbientLight,
  BufferGeometry,
  CanvasTexture,
  Color,
  DoubleSide,
  Group,
  LineBasicMaterial,
  LineLoop,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  OrthographicCamera,
  PointLight,
  Points,
  PointsMaterial,
  RingGeometry,
  Scene,
  SphereGeometry,
  Sprite,
  SpriteMaterial,
  SRGBColorSpace,
  TextureLoader,
  Vector3,
  WebGLRenderer,
} from "three";
import { position } from "@/lib/astro/keplerScene";

type CameraView = { tilt: number; yaw: number; zoom: number };
type Props = CameraView & {
  e: number;
  phase: number;
  planet: string;
  en: boolean;
  move: (yaw: number, tilt: number) => void;
};
function mount(canvas: HTMLCanvasElement, id: string, failed: () => void) {
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  const scene = new Scene();
  const camera = new OrthographicCamera(-1, 1, 1, -1, 0.1, 18);
  let disposed = false;
  const draw = () => {
    if (!disposed) renderer.render(scene, camera);
  };
  const resize = new ResizeObserver(() => {
    const aspect = canvas.clientWidth / Math.max(1, canvas.clientHeight);
    camera.right = Math.max(1.17, aspect * 0.8);
    camera.left = -camera.right;
    camera.top = camera.right / aspect;
    camera.bottom = -camera.top;
    camera.updateProjectionMatrix();
    renderer.setSize(canvas.clientWidth, canvas.clientHeight, false);
    draw();
  });
  resize.observe(canvas);
  const loader = new TextureLoader();
  const texture = loader.load(
    "/planets/2k_" + id + ".jpg",
    draw,
    undefined,
    failed,
  );
  texture.colorSpace = SRGBColorSpace;
  const body = new Mesh(
    new SphereGeometry(1, 64, 48),
    new MeshStandardMaterial({ map: texture, roughness: 0.82 }),
  );
  const globe = new Group();
  globe.add(body);
  globe.rotation.z = 0.32;
  const cloudMap =
    id === "earth" ? loader.load("/planets/2k_earth_clouds.jpg", draw) : null;
  if (cloudMap) {
    globe.add(
      new Mesh(
        new SphereGeometry(1.01, 64, 48),
        new MeshStandardMaterial({
          alphaMap: cloudMap,
          transparent: true,
          opacity: 0.88,
        }),
      ),
    );
  }
  const rings =
    id === "saturn"
      ? loader.load("/planets/2k_saturn_ring_alpha.png", draw)
      : null;
  if (rings) {
    rings.colorSpace = SRGBColorSpace;
    const shape = new RingGeometry(1.12, 2.32, 160, 1);
    const p = shape.attributes.position;
    for (let i = 0; i < p.count; i++)
      shape.attributes.uv.setXY(
        i,
        (Math.hypot(p.getX(i), p.getY(i)) - 1.12) / 1.2,
        0.5,
      );
    const ring = new Mesh(
      shape,
      new MeshBasicMaterial({
        map: rings,
        side: DoubleSide,
        transparent: true,
      }),
    );
    ring.rotation.x = Math.PI / 2;
    globe.add(ring);
  }
  const source = new PointLight(0xfff6e8, 3.8, 0, 0);
  const photosphere = loader.load("/planets/sun.webp", draw);
  photosphere.colorSpace = SRGBColorSpace;
  const star = new Mesh(
    new SphereGeometry(1, 48, 32),
    new MeshBasicMaterial({
      color: new Color(1.7, 1.55, 1.15),
      map: photosphere,
    }),
  );
  const halo = document.createElement("canvas");
  halo.width = halo.height = 512;
  const ctx = halo.getContext("2d")!;
  const glow = ctx.createRadialGradient(256, 256, 1, 256, 256, 256);
  for (const [at, color] of [
    [0, "#ffb866ff"],
    [0.13, "#ff8b16fa"],
    [0.22, "#ff8018aa"],
    [0.48, "#ff6c0744"],
    [1, "#ff530000"],
  ] as const)
    glow.addColorStop(at, color);
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, 512, 512);
  const corona = new CanvasTexture(halo);
  const flare = new Sprite(
    new SpriteMaterial({
      map: corona,
      transparent: true,
      depthWrite: false,
      blending: AdditiveBlending,
    }),
  );
  star.add(flare);
  flare.scale.setScalar(14);
  const circle = Array.from(
    { length: 360 },
    (_, i) =>
      new Vector3(
        Math.cos((i * Math.PI) / 180),
        0,
        Math.sin((i * Math.PI) / 180),
      ),
  );
  const path = new LineLoop(
    new BufferGeometry().setFromPoints(circle),
    new LineBasicMaterial({ color: 0xbcb3ff }),
  );
  const dots = new Points(
    new BufferGeometry().setFromPoints(circle.slice(0, 60)),
    new PointsMaterial({ size: 3, sizeAttenuation: false, color: 0xffffff }),
  );
  const bead = new Mesh(
    new SphereGeometry(0.009, 12, 8),
    new MeshBasicMaterial({ color: 0xa0f5ff }),
  );
  const tail = Array.from({ length: 34 }, () => bead.clone());
  // A sparse, deterministic backdrop with depth cues as the camera orbits.
  const sky = new Points(
    new BufferGeometry().setFromPoints(
      Array.from({ length: 3200 }, (_, i) => {
        const h = i / 1600 - 1,
          r = Math.sqrt(1 - h * h);
        return new Vector3(
          r * Math.cos(i * 2.39996),
          h,
          r * Math.sin(i * 2.39996),
        ).multiplyScalar(5);
      }),
    ),
    new PointsMaterial({
      color: 0xd9e8ff,
      size: 1.6,
      transparent: true,
      opacity: 0.62,
      sizeAttenuation: false,
      depthWrite: false,
    }),
  );
  scene.add(
    sky,
    source,
    star,
    path,
    dots,
    globe,
    ...tail,
    new AmbientLight(0xb4c5ff, 0.54),
  );
  let oldE = -1;
  function update({ tilt, yaw, zoom, e, phase }: Props) {
    const u = (yaw * Math.PI) / 180,
      b = (tilt * Math.PI) / 180;
    camera.position.set(
      7 * Math.sin(b) * Math.sin(u),
      7 * Math.cos(b),
      7 * Math.sin(b) * Math.cos(u),
    );
    camera.up.set(
      -Math.cos(b) * Math.sin(u),
      Math.sin(b),
      -Math.cos(b) * Math.cos(u),
    );
    camera.lookAt(0, 0, 0);
    camera.zoom = zoom;
    camera.updateProjectionMatrix();
    const ratio = Math.sqrt(1 - e * e);
    if (e !== oldE) {
      path.scale.z = ratio;
      for (let i = 0; i < 60; i++) {
        const t = position(1, e, i / 60).angle;
        dots.geometry.attributes.position.setXYZ(
          i,
          Math.cos(t),
          0,
          ratio * Math.sin(t),
        );
      }
      dots.geometry.attributes.position.needsUpdate = true;
      dots.geometry.computeBoundingSphere();
      source.position.x = star.position.x = e;
      oldE = e;
    }
    const { angle, radius } = position(1, e, phase);
    star.scale.setScalar(Math.min(0.094, radius * 0.46));
    globe.scale.setScalar(Math.min(0.079, radius * (rings ? 0.19 : 0.36)));
    globe.position.set(Math.cos(angle), 0, ratio * Math.sin(angle));
    globe.rotation.y = phase * 4 * Math.PI;
    tail.forEach((v, i) => {
      const t = angle - (i + 1) * 0.025;
      v.position.set(Math.cos(t), 0, Math.sin(t) * ratio);
      v.scale.setScalar(1 - i / tail.length);
    });
    draw();
  }
  canvas.addEventListener("webglcontextlost", failed);
  function dispose() {
    disposed = true;
    canvas.removeEventListener("webglcontextlost", failed);
    resize.disconnect();
    for (const item of [
      body,
      path,
      star,
      dots,
      bead,
      sky,
      ...(globe.children.slice(1) as Mesh<BufferGeometry, MeshBasicMaterial>[]),
    ]) {
      item.geometry.dispose();
      item.material.dispose();
    }
    flare.material.dispose();
    for (const map of [cloudMap, rings, corona, texture, photosphere])
      map?.dispose();
    renderer.resetState();
    renderer.dispose();
  }
  return { dispose, update };
}
export default function Kepler3D(props: Props) {
  const node = useRef<HTMLCanvasElement>(null);
  const api = useRef<ReturnType<typeof mount> | null>(null);
  const drag = useRef<{
    x: number;
    y: number;
    yaw: number;
    tilt: number;
  } | null>(null);
  const [lost, fail] = useState(false);
  const { planet, yaw, tilt, move, en } = props;
  useEffect(() => {
    if (!node.current || lost) return;
    try {
      api.current = mount(node.current, planet, () => fail(true));
    } catch {
      queueMicrotask(() => fail(true));
    }
    return () => {
      api.current?.dispose();
      api.current = null;
    };
  }, [planet, lost]);
  useEffect(() => {
    api.current?.update(props);
  }, [props]);
  if (lost)
    return (
      <span className="orbit-note">
        {en ? "2D · WebGL 2 unavailable" : "2D · WebGL 2 není k dispozici"}
      </span>
    );
  return (
    <canvas
      tabIndex={0}
      aria-label={
        en
          ? "3D orbit · drag or use arrows"
          : "Dráha ve 3D · táhni nebo použij šipky"
      }
      ref={node}
      onPointerDown={(ev) => {
        ev.currentTarget.setPointerCapture(ev.pointerId);
        drag.current = { x: ev.clientX, y: ev.clientY, yaw, tilt };
      }}
      onLostPointerCapture={() => (drag.current = null)}
      onPointerMove={(ev) => {
        const start = drag.current;
        if (start)
          move(
            start.yaw - (ev.clientX - start.x) * 0.45,
            start.tilt - (ev.clientY - start.y) * 0.45,
          );
      }}
      onKeyDown={(ev) => {
        if (
          !["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(ev.key)
        )
          return;
        ev.preventDefault();
        move(
          yaw + (ev.key === "ArrowLeft" ? 6 : ev.key === "ArrowRight" ? -6 : 0),
          tilt + (ev.key === "ArrowUp" ? -4 : ev.key === "ArrowDown" ? 4 : 0),
        );
      }}
    />
  );
}
