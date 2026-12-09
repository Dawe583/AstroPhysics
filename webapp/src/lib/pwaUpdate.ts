import { toast } from "sonner";
import { flushPendingPersist } from "../store/useDashboard";

const UPDATE_TOAST_ID = "pwa-update";
let reloadConsented = false;

function offerUpdate(worker: ServiceWorker): void {
  toast("Nová verze AstroLab je připravena", {
    id: UPDATE_TOAST_ID,
    duration: Infinity,
    action: {
      label: "Aktualizovat",
      onClick: () => {
        if (!flushPendingPersist()) return;
        reloadConsented = true;
        worker.postMessage({ type: "SKIP_WAITING" });
      },
    },
    cancel: {
      label: "Později",
      onClick: () => {},
    },
  });
}

const watchedWorkers = new WeakSet<ServiceWorker>();

function watchWorker(worker: ServiceWorker): void {
  if (watchedWorkers.has(worker)) return;
  watchedWorkers.add(worker);
  if (worker.state === "installed" && navigator.serviceWorker.controller) {
    offerUpdate(worker);
  }
  worker.addEventListener("statechange", () => {
    if (worker.state === "installed" && navigator.serviceWorker.controller) {
      offerUpdate(worker);
    } else if (worker.state === "redundant") {
      reloadConsented = false;
      toast.dismiss(UPDATE_TOAST_ID);
    }
  });
}

export function registerServiceWorker(): void {
  if (!("serviceWorker" in navigator)) return;
  let hadController = Boolean(navigator.serviceWorker.controller);
  let reloaded = false;
  navigator.serviceWorker.addEventListener("controllerchange", () => {
    const wasControlled = hadController;
    hadController = Boolean(navigator.serviceWorker.controller);
    if (!wasControlled || reloaded) return;
    if (!reloadConsented) return;
    if (!flushPendingPersist()) return;
    reloaded = true;
    window.location.reload();
  });
  const register = () => {
    navigator.serviceWorker
      .register("/sw.js")
      .then((registration) => {
        if (registration.waiting) watchWorker(registration.waiting);
        if (registration.installing) watchWorker(registration.installing);
        registration.addEventListener("updatefound", () => {
          if (registration.installing) watchWorker(registration.installing);
        });
        document.addEventListener("visibilitychange", () => {
          if (document.visibilityState === "visible") void registration.update().catch(() => {});
        });
      })
      .catch(() => {});
  };
  if (document.readyState === "complete") register();
  else window.addEventListener("load", register);
}
