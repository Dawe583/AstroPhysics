import { describe, it, expect, vi, afterEach } from "vitest";

async function importPush(vapidPublicKey: string) {
  vi.stubEnv("VITE_VAPID_PUBLIC_KEY", vapidPublicKey);
  vi.resetModules();
  return import("../../push");
}

function stubPushSupport(): EventTarget & { ready: Promise<unknown> } {
  const sw = new EventTarget() as EventTarget & { ready: Promise<unknown> };
  sw.ready = Promise.resolve({});
  Object.defineProperty(navigator, "serviceWorker", { value: sw, configurable: true });
  if (!("PushManager" in window)) {
    Object.defineProperty(window, "PushManager", { value: class PushManager {}, configurable: true });
  }
  if (!("Notification" in window)) {
    Object.defineProperty(window, "Notification", { value: class Notification {}, configurable: true });
  }
  return sw;
}

afterEach(() => {
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
  vi.resetModules();
});

describe("isPushConfigured", () => {
  it("is false when VITE_VAPID_PUBLIC_KEY is unset", async () => {
    const { isPushConfigured } = await importPush("");
    expect(isPushConfigured()).toBe(false);
  });

  it("is true when VITE_VAPID_PUBLIC_KEY is set (control)", async () => {
    const { isPushConfigured } = await importPush("test-vapid-public-key");
    expect(isPushConfigured()).toBe(true);
  });
});

describe("onPushSubscriptionChanged", () => {
  it("delivers push-subscription-changed messages and stops after unsubscribe", async () => {
    const { onPushSubscriptionChanged } = await importPush("");
    const sw = stubPushSupport();
    const fakeSubscription = { endpoint: "https://push.example.test/subscriptions/1" } as unknown as PushSubscription;
    const calls: Array<PushSubscription | null> = [];
    const off = onPushSubscriptionChanged((sub) => { calls.push(sub); });

    sw.dispatchEvent(new MessageEvent("message", { data: { type: "push-subscription-changed", subscription: fakeSubscription } }));
    expect(calls).toEqual([fakeSubscription]);

    sw.dispatchEvent(new MessageEvent("message", { data: { type: "unrelated", subscription: fakeSubscription } }));
    expect(calls).toHaveLength(1);

    sw.dispatchEvent(new MessageEvent("message", { data: { type: "push-subscription-changed" } }));
    expect(calls).toEqual([fakeSubscription, null]);

    off();
    sw.dispatchEvent(new MessageEvent("message", { data: { type: "push-subscription-changed", subscription: fakeSubscription } }));
    expect(calls).toHaveLength(2);
  });
});

describe("subscribeToPush", () => {
  it("returns null without hanging when push is supported but unconfigured", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    const { subscribeToPush, isPushSupported } = await importPush("");
    stubPushSupport();
    expect(isPushSupported()).toBe(true);
    await expect(subscribeToPush()).resolves.toBeNull();
    expect(warn).toHaveBeenCalledWith("VITE_VAPID_PUBLIC_KEY not configured — push disabled");
  });
});
