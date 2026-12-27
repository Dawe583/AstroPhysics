import type { Entry } from "@/lib/archiveCloud";
import { useEffect, useRef, useState } from "react";
import {
  BufferGeometry, Line, LineBasicMaterial, Mesh, MeshBasicMaterial,
  OrthographicCamera, Scene, SphereGeometry, WebGLRenderer,
} from "three";
import { useI18n } from "@/lib/i18n/store";

export default function ArchiveScene({ files, selected, choose }: {
  files: Entry[];
  selected: Entry;
  choose: (file: Entry) => void;
}) {
  const en = useI18n(s => s.language === "en");
  const canvas = useRef<HTMLCanvasElement>(null);
  const [unavailable, setUnavailable] = useState(false);
  const [hover, setHover] = useState<Entry>();
  const hits = useRef<{ file: Entry; x: number; y: number }[]>([]);

  useEffect(() => {
    const surface = canvas.current;
    if (!surface) return;
    const context = surface.getContext("webgl2", { alpha: true, antialias: true });
    if (!context) {
      setUnavailable(true);
      return;
    }
    const renderer = new WebGLRenderer({ canvas: surface, context, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    const scene = new Scene();
    const camera = new OrthographicCamera(-1, 1, 1, -1, 0.1, 10);
    camera.position.z = 4;
    const sphere = new SphereGeometry(1, 20, 12);
    const colors = getComputedStyle(surface);
    const normal = new MeshBasicMaterial({ color: colors.color });
    const active = new MeshBasicMaterial({ color: colors.borderTopColor });
    const thread = new LineBasicMaterial({ color: colors.color, transparent: true, opacity: .35 });
    const nodes = files.map(file => {
      const star = new Mesh(sphere, file === selected ? active : normal);
      scene.add(star);
      return star;
    });
    const line = new Line(new BufferGeometry(), thread);
    scene.add(line);

    function render() {
      const width = surface!.clientWidth;
      const height = surface!.clientHeight;
      if (!width || !height) return;
      renderer.setSize(width, height, false);
      camera.left = -width / 2;
      camera.right = width / 2;
      camera.top = height / 2;
      camera.bottom = -height / 2;
      camera.updateProjectionMatrix();
      hits.current = files.map((file, i) => {
        const radius = Math.sqrt((i + .5) / files.length);
        const angle = i * 2.4 + (file.lastModified % 86400000) / 86400000;
        const x = Math.cos(angle) * radius * (width / 2 - 20);
        const y = Math.sin(angle) * radius * (height / 2 - 20);
        nodes[i].position.set(x, y, 0);
        nodes[i].scale.setScalar(3 + Math.log2(1 + file.size / 1024) * .45 + (file === selected ? 4 : 0));
        return { file, x: x + width / 2, y: height / 2 - y };
      });
      line.geometry.dispose();
      line.geometry = new BufferGeometry().setFromPoints(nodes.map(node => node.position));
      renderer.render(scene, camera);
      surface!.dataset.ready = "true";
    }

    const observer = new ResizeObserver(render);
    observer.observe(surface);
    return () => {
      observer.disconnect();
      sphere.dispose();
      normal.dispose();
      active.dispose();
      thread.dispose();
      line.geometry.dispose();
      renderer.dispose();
    };
  }, [files, selected]);

  function pick(x: number, y: number) {
    let best = 20;
    let nearest: Entry | undefined;
    for (const point of hits.current) {
      const distance = Math.hypot(point.x - x, point.y - y);
      if (distance < best) {
        best = distance;
        nearest = point.file;
      }
    }
    return nearest;
  }
  if (unavailable) return null;
  return <figure className="papers-map">
    <canvas ref={canvas} aria-label={en ? "File constellation" : "Souhvězdí souborů"}
      onPointerMove={({ nativeEvent: e }) => setHover(pick(e.offsetX, e.offsetY))}
      onPointerLeave={() => setHover(undefined)}
      onClick={({ nativeEvent: e }) => {
        const file = pick(e.offsetX, e.offsetY);
        if (file) choose(file);
      }}/>
    <figcaption>{hover && files.includes(hover) ? hover.name : en
      ? "Select a star to preview a file. Larger stars represent larger files."
      : "Vyber hvězdu pro náhled souboru. Větší hvězdy označují větší soubory."}</figcaption>
  </figure>;
}
