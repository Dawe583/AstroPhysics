/** Push notification subscription + SW messaging bridge. */

const VAPID_PUBLIC_KEY = import.meta.env.VITE_VAPID_PUBLIC_KEY ?? "";
const SUBSCRIPTION_KEY = "astrolab-push-subscription";

function urlBase64ToUint8Array(base64: string): Uint8Array {
  const padding = "=".repeat((4 - (base64.length % 4)) % 4);
  const b64 = base64 + padding;
  const raw = atob(b64);
  return Uint8Array.from(raw, (c) => c.charCodeAt(0));
}

export function isPushSupported(): boolean {
  return (
    typeof window !== "undefined" &&
    "serviceWorker" in navigator &&
    "PushManager" in window &&
    "Notification" in window
  );
}

export function isPushConfigured(): boolean {
  return VAPID_PUBLIC_KEY.length > 0;
}

async function swReady(): Promise<ServiceWorkerRegistration> {
  let timer: number | undefined;
  const timeout = new Promise<never>((_, reject) => {
    timer = window.setTimeout(() => reject(new Error("service-worker-timeout")), 5000);
  });
  try {
    return await Promise.race([navigator.serviceWorker.ready, timeout]);
  } finally {
    if (timer !== undefined) window.clearTimeout(timer);
  }
}

export function onPushSubscriptionChanged(handler: (subscription: PushSubscription | null) => void): () => void {
  const listener = (event: MessageEvent) => {
    const data = event.data as { type?: unknown; subscription?: PushSubscription | null } | null;
    if (data && data.type === "push-subscription-changed") handler(data.subscription ?? null);
  };
  navigator.serviceWorker.addEventListener("message", listener);
  return () => navigator.serviceWorker.removeEventListener("message", listener);
}

export async function getExistingSubscription(): Promise<PushSubscription | null> {
  if (!isPushSupported()) return null;
  const reg = await swReady();
  return reg.pushManager.getSubscription();
}

export async function subscribeToPush(): Promise<PushSubscription | null> {
  if (!isPushSupported()) return null;
  if (!VAPID_PUBLIC_KEY) {
    console.warn("VITE_VAPID_PUBLIC_KEY not configured — push disabled");
    return null;
  }
  const reg = await swReady();
  try {
    const sub = await reg.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey: urlBase64ToUint8Array(VAPID_PUBLIC_KEY) as BufferSource,
    });
    try {
      localStorage.setItem(SUBSCRIPTION_KEY, JSON.stringify(sub));
    } catch { /* ignore */ }
    return sub;
  } catch (err) {
    if (err instanceof Error && (err.name === "PermissionDeniedError" || err.name === "NotAllowedError")) return null;
    throw err;
  }
}

export async function unsubscribeFromPush(): Promise<boolean> {
  if (!isPushSupported()) return false;
  const reg = await swReady();
  const sub = await reg.pushManager.getSubscription();
  if (!sub) return false;
  const ok = await sub.unsubscribe();
  try { localStorage.removeItem(SUBSCRIPTION_KEY); } catch { /* ignore */ }
  return ok;
}

export function getNotificationPermission(): NotificationPermission {
  if (typeof Notification === "undefined") return "denied";
  return Notification.permission;
}

/** Request notification permission (user gesture only). */
export async function requestNotificationPermission(): Promise<NotificationPermission> {
  if (typeof Notification === "undefined") return "denied";
  const permission = await Notification.requestPermission();
  return permission;
}

