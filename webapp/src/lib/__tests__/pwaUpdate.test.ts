import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";

const { toastMock, dismissMock } = vi.hoisted(() => ({ toastMock: vi.fn(), dismissMock: vi.fn() }));
vi.mock("sonner", () => ({
  toast: Object.assign((...args: unknown[]) => toastMock(...args), { dismiss: dismissMock }),
}));

type RegisterFn = () => void;
let registerServiceWorker: RegisterFn;

beforeEach(async () => {
  vi.resetModules();
  ({ registerServiceWorker } = (await import("../pwaUpdate")) as { registerServiceWorker: RegisterFn });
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
