/** Push notification subscription + SW messaging bridge. */

const VAPID_PUBLIC_KEY = import.meta.env.VITE_VAPID_PUBLIC_KEY ?? "";
const SUBSCRIPTION_KEY = "astrolab-push-subscription";

export interface PushPayload {
  title: string;
  body: string;
  tag?: string;
  data?: Record<string, unknown>;
}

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

export async function getExistingSubscription(): Promise<PushSubscription | null> {
  if (!isPushSupported()) return null;
  const reg = await navigator.serviceWorker.ready;
  return reg.pushManager.getSubscription();
}

export async function subscribeToPush(): Promise<PushSubscription | null> {
  if (!isPushSupported()) return null;
  if (!VAPID_PUBLIC_KEY) {
    console.warn("VITE_VAPID_PUBLIC_KEY not configured — push disabled");
    return null;
  }
  const reg = await navigator.serviceWorker.ready;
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
    if (err instanceof Error && err.name === "PermissionDeniedError") return null;
    throw err;
  }
}

export async function unsubscribeFromPush(): Promise<boolean> {
  if (!isPushSupported()) return false;
  const reg = await navigator.serviceWorker.ready;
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

/** Send a message to the service worker (e.g. queue a sync). */
export function postToSW(message: unknown): void {
  if ("serviceWorker" in navigator && navigator.serviceWorker.controller) {
    navigator.serviceWorker.controller.postMessage(message);
  }
}

/** Show a local notification (best-effort, when SW is unavailable). */
export function showLocalNotification(payload: PushPayload): void {
  if (typeof Notification === "undefined" || Notification.permission !== "granted") return;
  new Notification(payload.title, { body: payload.body, tag: payload.tag });
}
