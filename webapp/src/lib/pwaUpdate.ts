import { toast } from "sonner";
import { flushPendingPersist } from "../store/useDashboard";

const UPDATE_TOAST_ID = "pwa-update";
const UPDATE_SNOOZE_KEY = "astrophysics-pwa-update-snoozed";
const UPDATE_SNOOZE_MS = 60 * 60 * 1000;

export type ServiceWorkerStatus = "pending" | "registered" | "failed" | "unsupported";

let serviceWorkerStatus: ServiceWorkerStatus = "pending";
const serviceWorkerStatusListeners = new Set<() => void>();

function setServiceWorkerStatus(status: ServiceWorkerStatus): void {
  if (serviceWorkerStatus === status) return;
  serviceWorkerStatus = status;
  serviceWorkerStatusListeners.forEach((listener) => listener());
}

export function getServiceWorkerStatus(): ServiceWorkerStatus {
  return serviceWorkerStatus;
}

export function subscribeServiceWorkerStatus(listener: () => void): () => void {
  serviceWorkerStatusListeners.add(listener);
  return () => {
    serviceWorkerStatusListeners.delete(listener);
  };
}

let reloadConsented = false;
let offeredWorker: ServiceWorker | null = null;

function isUpdateSnoozed(): boolean {
  try {
    const snoozedAt = Number(localStorage.getItem(UPDATE_SNOOZE_KEY));
    return snoozedAt > 0 && Date.now() - snoozedAt < UPDATE_SNOOZE_MS;
  } catch {
    return false;
  }
}

function snoozeUpdate(): void {
  try {
    localStorage.setItem(UPDATE_SNOOZE_KEY, String(Date.now()));
  } catch {
    /* ignore */
  }
}

function clearUpdateSnooze(): void {
  try {
    localStorage.removeItem(UPDATE_SNOOZE_KEY);
  } catch {
    /* ignore */
  }
}

function offerUpdate(worker: ServiceWorker): void {
  if (isUpdateSnoozed()) return;
  offeredWorker = worker;
  toast("Nová verze AstroLab je připravena", {
    id: UPDATE_TOAST_ID,
    duration: Infinity,
    action: {
      label: "Aktualizovat",
      onClick: () => {
        if (!flushPendingPersist()) return;
        clearUpdateSnooze();
        reloadConsented = true;
        worker.postMessage({ type: "SKIP_WAITING" });
      },
    },
    cancel: {
      label: "Později",
      onClick: snoozeUpdate,
    },
    onDismiss: () => {
      if (offeredWorker === worker && worker.state !== "redundant") snoozeUpdate();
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
    } else if (worker.state === "redundant" && offeredWorker === worker) {
      offeredWorker = null;
      reloadConsented = false;
      toast.dismiss(UPDATE_TOAST_ID);
    }
  });
}

export function registerServiceWorker(): void {
  if (!("serviceWorker" in navigator)) {
    setServiceWorkerStatus("unsupported");
    return;
  }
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
        setServiceWorkerStatus("registered");
        if (registration.waiting) watchWorker(registration.waiting);
        if (registration.installing) watchWorker(registration.installing);
        registration.addEventListener("updatefound", () => {
          if (registration.installing) watchWorker(registration.installing);
        });
        document.addEventListener("visibilitychange", () => {
          if (document.visibilityState === "visible") void registration.update().catch(() => {});
        });
      })
      .catch(() => {
        setServiceWorkerStatus("failed");
      });
  };
  if (document.readyState === "complete") register();
  else window.addEventListener("load", register);
}
