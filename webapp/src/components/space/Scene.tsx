import { useEffect, useRef, useState } from "react";
import { useInRouterContext, useLocation } from "react-router-dom";
import {
  Maximize2,
  Minus,
  Pause,
  Play,
  Plus,
  RotateCcw,
  X,
} from "lucide-react";
import { useI18n } from "@/lib/i18n/store";
import { models, poster, type Model } from "./models";
import type { mount } from "./render";

export function Stage({
  route,
  large = false,
  inline = false,
  variant = 0,
  gallery = false,
  clockSpeed = 60,
}: {
  gallery?: boolean;
  clockSpeed?: number;
  variant?: number;
  route: Model;
  large?: boolean;
  inline?: boolean;
}) {
  const en = useI18n((s) => s.language === "en");
  const ref = useRef<HTMLCanvasElement>(null);
  const api = useRef<ReturnType<typeof mount> | null>(null);
  const ratio = useRef(clockSpeed);
  useEffect(() => {
    ratio.current = clockSpeed;
    if (route === "/clock") api.current?.clock(clockSpeed);
  }, [route, clockSpeed]);
  const [available, setAvailable] = useState(false);
  const [unavailable, fail] = useState(false);
  const [flight,fly]=useState(false);
  const [playing, play] = useState(false);
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    let cancelled = false;
    const reduce =
      large || inline || matchMedia("(prefers-reduced-motion: reduce)").matches;
    import("./render")
      .then(({ mount }) => {
        if (cancelled) return;
        api.current = mount(
          canvas,
          route,
          reduce,
          route === "/clock" ? ratio.current : variant,
        );
        setAvailable(true);
        canvas.dataset.ready = "true";
      })
      .catch(() => {
        if (!cancelled) fail(true);
      });
    return () => {
      cancelled = true;
      api.current?.dispose();
      api.current = null;
    };
  }, [route, large, inline, variant]);
  const name = models[route][en ? 1 : 0];
  if (unavailable)
    return (
      <div className="atlas-still">
        <img alt={name} src={poster(route)} />
        <span>
          {en
            ? "Static view · WebGL 2 unavailable"
            : "Statický pohled · WebGL 2 není k dispozici"}
        </span>
      </div>
    );
  return (
    <>
      <canvas
        key={route + variant}
        className="space-canvas"
        ref={ref}
        tabIndex={0}
        aria-label={
          name + (en ? " · rotate with arrow keys" : " · otoč šipkami")
        }
        onKeyDown={(e) => {
          const x =
            Number(e.key === "ArrowRight") - Number(e.key === "ArrowLeft");
          const y = Number(e.key === "ArrowUp") - Number(e.key === "ArrowDown");
          if (!x && !y) return;
          e.preventDefault();
          api.current?.rotate(x * 0.18, y * 0.18);
        }}
      />
      {(large || inline) && (
        <fieldset
          className="space-tools"
          disabled={!available}
          aria-label={en ? "Model controls" : "Ovládání modelu"}
        >
          <button
            onClick={() => {
              api.current?.play(!playing);
              play(!playing);
            }}
            aria-label={
              playing ? (en ? "Pause" : "Pozastavit") : en ? "Play" : "Přehrát"
            }
          >
            {playing ? <Pause /> : <Play />}
          </button>
          {gallery && (route==="/nebula"||route==="/prehled"||route==="/collision") && <button aria-pressed={flight} onClick={()=>{
            api.current?.flight(!flight);fly(!flight);
            if(!flight){api.current?.play(true);play(true)}
          }}>{flight?(en?"Manual":"Ručně"):(en?"Fly":"Průlet")}</button>}
          {gallery && (
            <select
              aria-label={en ? "Playback speed" : "Rychlost přehrávání"}
              defaultValue="1"
              onChange={(e) => api.current?.speed(+e.target.value)}
            >
              {[0.25, 0.5, 1, 2, 4].map((f) => (
                <option key={f} value={f}>
                  {f.toLocaleString(en ? "en" : "cs")}×
                </option>
              ))}
            </select>
          )}
          <button
            aria-label={en ? "Zoom out" : "Oddálit"}
            onClick={() => api.current?.zoom(0.8)}
          >
            <Minus />
          </button>
          <button
            aria-label={en ? "Zoom in" : "Přiblížit"}
            onClick={() => api.current?.zoom(1.25)}
          >
            <Plus />
          </button>
          <button
            aria-label={en ? "Reset" : "Obnovit"}
            onClick={() => {fly(false);api.current?.reset()}}
          >
            <RotateCcw />
          </button>
        </fieldset>
      )}
    </>
  );
}

function Viewer({ route, close }: { route: Model; close: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const en = useI18n((s) => s.language === "en");
  useEffect(() => {
    const dialog = ref.current!;
    dialog.showModal();
    return () => dialog.close();
  }, []);
  return (
    <dialog
      ref={ref}
      className="space-viewer"
      aria-label={models[route][en ? 1 : 0]}
      onCancel={close}
    >
      <div className="space-top">
        <div>
          <strong>{models[route][en ? 1 : 0]}</strong>
          <p>
            {en
              ? "Illustration · drag or use arrow keys to rotate"
              : "Ilustrace · otáčej tažením nebo šipkami"}
          </p>
        </div>
        <button onClick={close} aria-label={en ? "Close" : "Zavřít"}>
          <X />
        </button>
      </div>
      <Stage route={route} large />
    </dialog>
  );
}

function RouteScene({ launcher, model }: { launcher: boolean; model?: Model }) {
  const { pathname } = useLocation();
  const route =
    model ?? (Object.hasOwn(models, pathname) ? (pathname as Model) : "/lost");
  const en = useI18n((s) => s.language === "en");
  const [open, setOpen] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  function close() {
    setOpen(false);
    requestAnimationFrame(() =>
      trigger.current?.focus({ preventScroll: true }),
    );
  }
  return (
    <div className={launcher ? "space-launcher" : "space-preview"}>
      {!launcher && <Stage route={route} />}
      <button
        ref={trigger}
        className="space-open"
        onClick={() => setOpen(true)}
        aria-label={
          (en ? "Open 3D model · " : "Otevřít 3D model · ") +
          models[route][en ? 1 : 0]
        }
      >
        <Maximize2 size={16} /> 3D
      </button>
      {open && <Viewer route={route} close={close} />}
    </div>
  );
}

export function Scene({
  launcher = false,
  model,
}: {
  launcher?: boolean;
  model?: Model;
}) {
  const inside = useInRouterContext();
  return inside && typeof window !== "undefined" ? (
    <RouteScene key={model} launcher={launcher} model={model} />
  ) : null;
}
