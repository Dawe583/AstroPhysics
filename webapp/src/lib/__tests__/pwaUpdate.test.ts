import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";

const { toastMock, dismissMock } = vi.hoisted(() => ({ toastMock: vi.fn(), dismissMock: vi.fn() }));
vi.mock("sonner", () => ({
  toast: Object.assign((...args: unknown[]) => toastMock(...args), { dismiss: dismissMock }),
}));
vi.mock("../../store/useDashboard", () => ({ flushPendingPersist: vi.fn(() => true) }));

type RegisterFn = () => void;
type StatusFn = () => string;
type SubscribeFn = (listener: () => void) => () => void;
let registerServiceWorker: RegisterFn;
let getServiceWorkerStatus: StatusFn;
let subscribeServiceWorkerStatus: SubscribeFn;

const SNOOZE_KEY = "astrophysics-pwa-update-snoozed";

// Module-reset heavy hook: budget raised for loaded full-suite runs (isolated passes at default).
beforeEach(async () => {
  vi.resetModules();
  localStorage.clear();
  ({
    registerServiceWorker,
    getServiceWorkerStatus,
    subscribeServiceWorkerStatus,
  } = (await import("../pwaUpdate")) as {
    registerServiceWorker: RegisterFn;
    getServiceWorkerStatus: StatusFn;
    subscribeServiceWorkerStatus: SubscribeFn;
  });
}, 30_000);

const loadListeners: Array<[EventListenerOrEventListenerObject, AddEventListenerOptions | boolean | undefined]> = [];
const nativeAddEventListener = window.addEventListener.bind(window);
const nativeRemoveEventListener = window.removeEventListener.bind(window);
window.addEventListener = ((type: string, listener: EventListenerOrEventListenerObject, options?: AddEventListenerOptions | boolean) => {
  if (type === "load") loadListeners.push([listener, options]);
  nativeAddEventListener(type, listener, options);
}) as typeof window.addEventListener;

afterEach(() => {
  for (const [listener, options] of loadListeners) nativeRemoveEventListener("load", listener, options);
  loadListeners.length = 0;
});

class FakeWorker extends EventTarget {
  state = "installed";
  postMessage = vi.fn();
}

function makeServiceWorkerMock(controller: unknown, registration: unknown) {
  const target = new EventTarget() as EventTarget & {
    controller: unknown;
    register: ReturnType<typeof vi.fn>;
  };
  target.controller = controller;
  target.register = vi.fn().mockResolvedValue(registration);
  return target;
}

type RegistrationMock = {
  waiting: unknown;
  installing: unknown;
  addEventListener: ReturnType<typeof vi.fn>;
  update: ReturnType<typeof vi.fn>;
};

function makeRegistration(overrides: Partial<RegistrationMock> = {}): RegistrationMock {
  return { waiting: null, installing: null, addEventListener: vi.fn(), update: vi.fn(), ...overrides };
}

function stubReload() {
  const reload = vi.fn();
  Object.defineProperty(window, "location", {
    value: { ...window.location, reload },
    configurable: true,
  });
  return reload;
}

async function flushLoad() {
  window.dispatchEvent(new Event("load"));
  await vi.waitFor(() => expect(toastMock).toHaveBeenCalled());
}

async function tick() {
  await new Promise((r) => setTimeout(r, 0));
  await new Promise((r) => setTimeout(r, 0));
}

type ToastOptions = {
  action: { onClick: () => void };
  cancel: { onClick: () => void };
  onDismiss?: () => void;
};

function lastToastOptions(): ToastOptions {
  const call = toastMock.mock.calls.at(-1);
  if (!call) throw new Error("no toast was offered");
  return call[1] as ToastOptions;
}

async function watchWaitingWorker(worker: FakeWorker): Promise<RegistrationMock> {
  const registration = makeRegistration({ waiting: worker });
  const sw = makeServiceWorkerMock({}, registration);
  Object.defineProperty(navigator, "serviceWorker", { value: sw, configurable: true });
  stubReload();
  registerServiceWorker();
  await flushLoad();
  return registration;
}

beforeEach(() => {
  toastMock.mockClear();
  dismissMock.mockClear();
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe("registerServiceWorker consent (F18-1/F18-2)", () => {
  it("SW5: page that started uncontrolled reloads after consent + controller transition", async () => {
    const worker = new FakeWorker();
    const registration: { waiting: unknown; installing: unknown; addEventListener: ReturnType<typeof vi.fn>; update: ReturnType<typeof vi.fn> } = {
      waiting: null, installing: null, addEventListener: vi.fn(), update: vi.fn(),
    };
    const sw = makeServiceWorkerMock(null, registration);
    Object.defineProperty(navigator, "serviceWorker", { value: sw, configurable: true });
    const reload = stubReload();

    registerServiceWorker();
    window.dispatchEvent(new Event("load"));
    await tick();

    // First-ever claim: uncontrolled -> controlled, no reload, no offer yet.
    sw.controller = {};
    sw.dispatchEvent(new Event("controllerchange"));
    expect(reload).not.toHaveBeenCalled();
    expect(toastMock).not.toHaveBeenCalled();

    // A later updatefound worker (already installed) is offered now that a controller exists.
    const onUpdateFound = registration.addEventListener.mock.calls.find((c) => c[0] === "updatefound")?.[1] as () => void;
    registration.installing = worker;
    onUpdateFound();
    await vi.waitFor(() => expect(toastMock).toHaveBeenCalled());

    const opts = toastMock.mock.calls[0][1] as { action: { onClick: () => void } };
    opts.action.onClick();
    expect(worker.postMessage).toHaveBeenCalledWith({ type: "SKIP_WAITING" });

    sw.controller = {};
    sw.dispatchEvent(new Event("controllerchange")); // consented update activation
    expect(reload).toHaveBeenCalledTimes(1);
  });

  it("SW4: controllerchange without consent does not reload", async () => {
    const worker = new FakeWorker();
    const registration = { waiting: worker, installing: null, addEventListener: vi.fn(), update: vi.fn() };
    const sw = makeServiceWorkerMock({}, registration);
    Object.defineProperty(navigator, "serviceWorker", { value: sw, configurable: true });
    const reload = stubReload();

    registerServiceWorker();
    await flushLoad();

    sw.controller = {};
    sw.dispatchEvent(new Event("controllerchange"));
    expect(reload).not.toHaveBeenCalled();
  });

  it("SW8: redundant worker dismisses the update toast", async () => {
    const worker = new FakeWorker();
    worker.state = "installing";
    const registration = { waiting: null, installing: worker, addEventListener: vi.fn(), update: vi.fn() };
    const sw = makeServiceWorkerMock({}, registration);
    Object.defineProperty(navigator, "serviceWorker", { value: sw, configurable: true });
    stubReload();

    registerServiceWorker();
    window.dispatchEvent(new Event("load"));
    await tick();
    expect(toastMock).not.toHaveBeenCalled();

    worker.state = "installed";
    worker.dispatchEvent(new Event("statechange"));
    expect(toastMock).toHaveBeenCalled();

    worker.state = "redundant";
    worker.dispatchEvent(new Event("statechange"));
    expect(dismissMock).toHaveBeenCalledWith("pwa-update");
  });
});

describe("update toast lifecycle (H4)", () => {
  it("SW8b: already-installed worker going redundant dismisses its toast without snoozing", async () => {
    const worker = new FakeWorker();
    await watchWaitingWorker(worker);

    worker.state = "redundant";
    worker.dispatchEvent(new Event("statechange"));

    expect(dismissMock).toHaveBeenCalledWith("pwa-update");
    expect(localStorage.getItem(SNOOZE_KEY)).toBeNull();
  });

  it("SW8c: superseded worker going redundant keeps the newer worker's toast", async () => {
    const older = new FakeWorker();
    const registration = await watchWaitingWorker(older);
    const newer = new FakeWorker();
    registration.installing = newer;
    const onUpdateFound = registration.addEventListener.mock.calls.find((call) => call[0] === "updatefound")?.[1] as () => void;
    onUpdateFound();
    expect(toastMock).toHaveBeenCalledTimes(2);

    older.state = "redundant";
    older.dispatchEvent(new Event("statechange"));

    expect(dismissMock).not.toHaveBeenCalled();
  });

  it("SW9: Později persists a snooze marker", async () => {
    await watchWaitingWorker(new FakeWorker());

    lastToastOptions().cancel.onClick();

    expect(localStorage.getItem(SNOOZE_KEY)).toBeTruthy();
  });

  it("SW9b: a recent snooze suppresses the offer on a fresh page load", async () => {
    localStorage.setItem(SNOOZE_KEY, String(Date.now()));
    const registration = makeRegistration({ waiting: new FakeWorker() });
    const sw = makeServiceWorkerMock({}, registration);
    Object.defineProperty(navigator, "serviceWorker", { value: sw, configurable: true });
    stubReload();

    registerServiceWorker();
    window.dispatchEvent(new Event("load"));
    await tick();

    expect(toastMock).not.toHaveBeenCalled();
  });

  it("SW9c: an expired snooze offers the update again", async () => {
    localStorage.setItem(SNOOZE_KEY, String(Date.now() - 2 * 60 * 60 * 1000));

    await watchWaitingWorker(new FakeWorker());

    expect(toastMock).toHaveBeenCalledTimes(1);
  });

  it("SW9d: closing the toast persists the snooze", async () => {
    await watchWaitingWorker(new FakeWorker());

    lastToastOptions().onDismiss?.();

    expect(localStorage.getItem(SNOOZE_KEY)).toBeTruthy();
  });

  it("SW9e: confirming the update clears any snooze", async () => {
    await watchWaitingWorker(new FakeWorker());
    localStorage.setItem(SNOOZE_KEY, String(Date.now()));

    lastToastOptions().action.onClick();

    expect(localStorage.getItem(SNOOZE_KEY)).toBeNull();
  });
});

describe("service worker registration status (H5)", () => {
  it("SW10: successful registration reports registered", async () => {
    const registration = makeRegistration();
    const sw = makeServiceWorkerMock(null, registration);
    Object.defineProperty(navigator, "serviceWorker", { value: sw, configurable: true });

    registerServiceWorker();
    window.dispatchEvent(new Event("load"));
    await tick();

    expect(getServiceWorkerStatus()).toBe("registered");
  });

  it("SW11: failed registration reports failed and notifies subscribers", async () => {
    const sw = makeServiceWorkerMock(null, makeRegistration());
    sw.register = vi.fn().mockRejectedValue(new Error("blocked"));
    Object.defineProperty(navigator, "serviceWorker", { value: sw, configurable: true });
    const listener = vi.fn();
    subscribeServiceWorkerStatus(listener);

    registerServiceWorker();
    window.dispatchEvent(new Event("load"));
    await tick();

    expect(getServiceWorkerStatus()).toBe("failed");
    expect(listener).toHaveBeenCalled();
  });

  it("SW12: missing service worker support reports unsupported", () => {
    delete (navigator as unknown as Record<string, unknown>).serviceWorker;

    registerServiceWorker();

    expect(getServiceWorkerStatus()).toBe("unsupported");
  });
});
