import { toast } from "sonner";

const UPDATE_TOAST_ID = "pwa-update";

function offerUpdate(worker: ServiceWorker): void {
  toast("Nová verze AstroLab je připravena", {
    id: UPDATE_TOAST_ID,
    duration: Infinity,
    action: {
      label: "Aktualizovat",
      onClick: () => worker.postMessage({ type: "SKIP_WAITING" }),
    },
  });
}

export function registerServiceWorker(): void {
  if (!("serviceWorker" in navigator)) return;
  const hadController = Boolean(navigator.serviceWorker.controller);
  let reloaded = false;
  navigator.serviceWorker.addEventListener("controllerchange", () => {
    if (!hadController || reloaded) return;
    reloaded = true;
    window.location.reload();
  });
  window.addEventListener("load", () => {
    navigator.serviceWorker
      .register("/sw.js")
      .then((registration) => {
        if (registration.waiting && navigator.serviceWorker.controller) offerUpdate(registration.waiting);
        registration.addEventListener("updatefound", () => {
          const installing = registration.installing;
          if (!installing) return;
          installing.addEventListener("statechange", () => {
            if (installing.state === "installed" && navigator.serviceWorker.controller) offerUpdate(installing);
          });
        });
        document.addEventListener("visibilitychange", () => {
          if (document.visibilityState === "visible") void registration.update().catch(() => {});
        });
      })
      .catch(() => {});
  });
}
