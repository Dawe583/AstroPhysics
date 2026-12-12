import { test, expect } from "./fixtures";

test.use({ serviceWorkers: "block" });

test.beforeEach(async ({ page }) => {
  await page.route("**/api/**", (route) => route.abort());
});

type MockState = { version: number; payload: unknown; loggedIn: boolean };

const AUTH = {
  register: { email: "a@b.cz" },
  login: { email: "a@b.cz" },
};

async function mockApi(page: import("@playwright/test").Page): Promise<MockState> {
  const state: MockState = { version: 0, payload: null, loggedIn: false };
  await page.route("**/api/auth/me", (route) =>
    route.fulfill({ status: state.loggedIn ? 200 : 401, body: JSON.stringify({ email: "a@b.cz" }) }),
  );
  await page.route("**/api/auth/login", (route) => {
    state.loggedIn = true;
    route.fulfill({ status: 200, body: JSON.stringify(AUTH.login) });
  });
  await page.route("**/api/auth/register", (route) => {
    state.loggedIn = true;
    const body = route.request().postDataJSON() as { email: string };
    route.fulfill({ status: 201, body: JSON.stringify({ email: body.email }) });
  });
  await page.route("**/api/auth/logout", (route) => {
    state.loggedIn = false;
    route.fulfill({ status: 204 });
  });
  await page.route("**/api/workspace/main/latest", (route) => {
    if (state.payload === null) return route.fulfill({ status: 404, body: JSON.stringify({ detail: "No snapshot found" }) });
    return route.fulfill({ status: 200, body: JSON.stringify({ slot: "main", version: state.version, payload: state.payload, created_at: "2026-01-01T00:00:00" }) });
  });
  await page.route("**/api/workspace/main", (route) => {
    const body = route.request().postDataJSON() as { base_version: number | null; payload: unknown };
    if (state.payload !== null && body.base_version !== state.version) {
      return route.fulfill({ status: 409, body: JSON.stringify({ detail: "Version conflict", current_version: state.version }) });
    }
    state.version += 1;
    state.payload = body.payload;
    return route.fulfill({ status: 201, body: JSON.stringify({ slot: "main", version: state.version, created_at: "2026-01-01T00:00:00" }) });
  });
  return state;
}

async function openSettings(page: import("@playwright/test").Page) {
  await page.goto("/settings");
  await expect(page.getByText("Účet AstroLab")).toBeVisible();
}

async function login(page: import("@playwright/test").Page, email = "a@b.cz") {
  await page.getByLabel("E-mail").fill(email);
  await page.getByLabel("Heslo").fill("password123");
  await page.getByRole("button", { name: "Přihlásit se" }).click();
  await expect(page.getByText(email, { exact: true })).toBeVisible();
}

async function seedLocalNote(page: import("@playwright/test").Page) {
  await page.addInitScript(() => {
    localStorage.setItem("astrophysics-dashboard-v3", JSON.stringify({
      notes: [{
        id: "restore-local-note",
        title: "Lokální poznámka před obnovou",
        content: "Tato poznámka musí zůstat.",
        date: "2026-09-17",
        tags: [],
        pinned: false,
      }],
    }));
  });
}

test("account form accepts Enter and blocks empty submissions via native validation", async ({ page }) => {
  await mockApi(page);
  await openSettings(page);
  await page.getByRole("button", { name: "Připojit k serveru" }).click();
  const submit = page.getByRole("button", { name: "Přihlásit se" });
  await expect(submit).toBeEnabled();
  let loginRequests = 0;
  page.on("request", (req) => {
    if (req.url().includes("/api/auth/login")) loginRequests += 1;
  });
  await submit.click();
  await expect(page.getByLabel("E-mail")).toBeFocused();
  expect(loginRequests).toBe(0);
  await page.getByLabel("E-mail").fill("a@b.cz");
  await page.getByLabel("Heslo").fill("password123");
  const request = page.waitForRequest("**/api/auth/login");
  await page.getByLabel("E-mail").press("Enter");
  expect((await request).method()).toBe("POST");
  await expect(page.getByText("a@b.cz", { exact: true })).toBeVisible();
});

test("no /api call on settings mount; connect is explicit", async ({ page }) => {
  let apiCalls = 0;
  await mockApi(page);
  page.on("request", (req) => {
    if (req.url().includes("/api/")) apiCalls += 1;
  });
  await openSettings(page);
  await expect(page.getByRole("button", { name: "Připojit k serveru" })).toBeVisible();
  expect(apiCalls).toBe(0);
});

test("account form posts credentials and saves the local dashboard snapshot", async ({ page }) => {
  const payload = {
    weeks: [],
    projects: [],
    notes: [{
      id: "account-flow-note",
      title: "Lokální poznámka",
      content: "Tato data musí být součástí uloženého snapshotu.",
      date: "2026-09-17",
      tags: ["e2e"],
      pinned: true,
    }],
    tasks: [],
    resources: [],
    roadmap: [],
    monthlyGoals: [],
    habits: [],
    diary: [],
    library: [],
    observations: [],
    dark: false,
  };
  await page.addInitScript((snapshot) => {
    localStorage.setItem("astrophysics-dashboard-v3", JSON.stringify(snapshot));
  }, payload);
  await mockApi(page);
  await openSettings(page);
  await page.getByRole("button", { name: "Připojit k serveru" }).click();
  await page.getByLabel("E-mail").fill("a@b.cz");
  await page.getByLabel("Heslo").fill("password123");

  const loginRequest = page.waitForRequest("**/api/auth/login");
  await page.getByRole("button", { name: "Přihlásit se" }).click();
  const login = await loginRequest;
  expect(login.method()).toBe("POST");
  expect(login.postDataJSON()).toEqual({ email: "a@b.cz", password: "password123" });
  await expect(page.getByText("a@b.cz", { exact: true })).toBeVisible();
  await expect(page.getByText("Připojeno k serveru", { exact: true })).toBeVisible();

  const saveRequest = page.waitForRequest("**/api/workspace/main");
  await page.getByRole("button", { name: "Uložit na server" }).click();
  const save = await saveRequest;
  expect(save.method()).toBe("PUT");
  expect(save.postDataJSON()).toEqual({ base_version: null, payload: { ...payload, schemaVersion: 3 } });
  const status = page.getByRole("status").filter({ hasText: "Data uložena na server" });
  await expect(status).toHaveText("Data uložena na server (verze 1).");
  await expect(status).toBeVisible();
});

test("connect → login → save → conflict → restore flow", async ({ page }) => {
  const state = await mockApi(page);
  await openSettings(page);
  await page.getByRole("button", { name: "Připojit k serveru" }).click();
  await expect(page.getByLabel("E-mail")).toBeVisible();
  await page.getByLabel("E-mail").fill("a@b.cz");
  await page.getByLabel("Heslo").fill("password123");
  await page.getByRole("button", { name: "Přihlásit se" }).click();
  await expect(page.getByText("a@b.cz")).toBeVisible();

  await page.getByRole("button", { name: "Uložit na server" }).click();
  await expect(page.getByRole("status").last()).toContainText("Data uložena na server (verze 1).");

  state.version += 5;
  state.payload = { weeks: [], marker: "other-device" };

  await page.getByRole("button", { name: "Uložit na server" }).click();
  await expect(page.getByRole("status").last()).toContainText("Konflikt verzí — server má novější data (verze 6).");
  await expect(page.getByRole("button", { name: "Přepsat server verzi 6 lokálními daty" })).toBeVisible();

  let dialogMessage = "";
  page.once("dialog", (dialog) => { dialogMessage = dialog.message(); void dialog.accept(); });
  await page.getByRole("button", { name: "Přepsat server verzi 6 lokálními daty" }).click();
  await expect(page.getByRole("status").last()).toContainText("Data uložena na server (verze 7).");
  expect(dialogMessage).toBe("Přepsat verzi 6 na serveru lokálními daty?");
});

test("restore-after-conflict keeps local state intact on cancel", async ({ page }) => {
  const state = await mockApi(page);
  await openSettings(page);
  await page.getByRole("button", { name: "Připojit k serveru" }).click();
  await login(page);
  await page.getByRole("button", { name: "Uložit na server" }).click();
  await expect(page.getByRole("status").last()).toContainText("Data uložena na server (verze 1).");

  state.version += 3;

  await page.getByRole("button", { name: "Uložit na server" }).click();
  await expect(page.getByRole("button", { name: "Přepsat server verzi 4 lokálními daty" })).toBeVisible();

  page.once("dialog", (dialog) => void dialog.dismiss());
  await page.getByRole("button", { name: "Přepsat server verzi 4 lokálními daty" }).click();
  await expect(page.getByRole("status").last()).toContainText("Přepsání zrušeno — lokální i serverová data zůstávají.");
  await expect(page.getByRole("button", { name: "Přepsat server verzi 4 lokálními daty" })).not.toBeVisible();

  let pushCalls = 0;
  await page.unroute("**/api/workspace/main");
  await page.route("**/api/workspace/main", (route) => {
    if (route.request().method() === "PUT") {
      pushCalls += 1;
      return route.fulfill({ status: 201, body: JSON.stringify({ slot: "main", version: state.version + 1, created_at: "2026-01-01T00:00:00" }) });
    }
    return route.fallback();
  });
  await page.getByRole("button", { name: "Uložit na server" }).click();
  await expect(page.getByRole("status").last()).toContainText("Data uložena na server (verze 5).");
  expect(pushCalls).toBe(1);
});

test("canceled restore keeps the local snapshot untouched", async ({ page }) => {
  await seedLocalNote(page);
  const state = await mockApi(page);
  await openSettings(page);
  await page.getByRole("button", { name: "Připojit k serveru" }).click();
  await login(page);
  await page.getByRole("button", { name: "Uložit na server" }).click();
  await expect(page.getByRole("status").last()).toContainText("Data uložena na server (verze 1).");
  state.version += 2;
  state.payload = { weeks: [], marker: "other-device" };
  await page.getByRole("button", { name: "Uložit na server" }).click();
  await expect(page.getByRole("button", { name: "Přepsat server verzi 3 lokálními daty" })).toBeVisible();

  page.once("dialog", (dialog) => void dialog.dismiss());
  await page.getByRole("button", { name: "Přepsat server verzi 3 lokálními daty" }).click();
  await expect(page.getByRole("status").last()).toContainText("Přepsání zrušeno — lokální i serverová data zůstávají.");

  const persisted = await page.evaluate(() => JSON.parse(localStorage.getItem("astrophysics-dashboard-v3") ?? "{}"));
  expect(persisted.notes?.map((n: { id: string }) => n.id)).toEqual(["restore-local-note"]);
  expect(state.payload).toEqual({ weeks: [], marker: "other-device" });
});

test("invalid remote payload reported, not 'no data'", async ({ page }) => {
  await mockApi(page);
  await openSettings(page);
  await page.getByRole("button", { name: "Připojit k serveru" }).click();
  await page.getByLabel("E-mail").fill("a@b.cz");
  await page.getByLabel("Heslo").fill("password123");
  await page.getByRole("button", { name: "Přihlásit se" }).click();
  await expect(page.getByText("a@b.cz")).toBeVisible();
  await page.unroute("**/api/workspace/main/latest");
  await page.route("**/api/workspace/main/latest", (route) =>
    route.fulfill({ status: 200, body: JSON.stringify({ slot: "main", version: 3, payload: { garbage: true }, created_at: "2026-01-01" }) }),
  );
  page.once("dialog", (dialog) => void dialog.accept());
  await page.getByRole("button", { name: "Obnovit ze serveru" }).click();
  await expect(page.getByRole("status").last()).toContainText("Neplatný formát");
});

test("offline shows network message", async ({ page }) => {
  await page.route("**/api/**", (route) => route.abort());
  await openSettings(page);
  await page.getByRole("button", { name: "Připojit k serveru" }).click();
  await expect(page.getByLabel("E-mail")).toBeVisible();
  await page.getByLabel("E-mail").fill("a@b.cz");
  await page.getByLabel("Heslo").fill("password123");
  await page.getByRole("button", { name: "Přihlásit se" }).click();
  await expect(page.getByRole("alert")).toContainText("Server je nedostupný");
});

test("canceled restore request goes nowhere", async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem("astrophysics-dashboard-v3", JSON.stringify({
      notes: [{
        id: "keep-local-note",
        title: "Poznámka před obnovou",
        content: "Lokální obsah",
        date: "2026-09-17",
        tags: [],
        pinned: false,
      }],
    }));
  });
  const state = await mockApi(page);
  await openSettings(page);
  await page.getByRole("button", { name: "Připojit k serveru" }).click();
  await login(page);

  await page.getByRole("button", { name: "Uložit na server" }).click();
  await expect(page.getByRole("status").last()).toContainText("Data uložena na server (verze 1).");
  state.version += 2;
  await page.getByRole("button", { name: "Uložit na server" }).click();
  await expect(page.getByRole("button", { name: "Přepsat server verzi 3 lokálními daty" })).toBeVisible();

  let pushCalls = 0;
  await page.unroute("**/api/workspace/main");
  await page.route("**/api/workspace/main", (route) => {
    if (route.request().method() === "PUT") {
      pushCalls += 1;
      return route.fulfill({ status: 201, body: JSON.stringify({ slot: "main", version: state.version + 1, created_at: "2026-01-01T00:00:00" }) });
    }
    return route.fallback();
  });

  page.once("dialog", (dialog) => void dialog.dismiss());
  await page.getByRole("button", { name: "Přepsat server verzi 3 lokálními daty" }).click();
  await expect(page.getByRole("status").last()).toContainText("Přepsání zrušeno — lokální i serverová data zůstávají.");
  await expect(page.getByRole("button", { name: "Přepsat server verzi 3 lokálními daty" })).not.toBeVisible();
  expect(pushCalls).toBe(0);
});

test("pull confirmation cancel makes no request and keeps local data", async ({ page }) => {
  await seedLocalNote(page);
  const state = await mockApi(page);
  await openSettings(page);
  await page.getByRole("button", { name: "Připojit k serveru" }).click();
  await login(page);

  state.payload = { weeks: [], marker: "server-side" };
  state.version = 4;
  await page.route("**/api/workspace/main/latest", (route) => route.abort());
  page.once("dialog", (dialog) => void dialog.dismiss());
  await page.getByRole("button", { name: "Obnovit ze serveru" }).click();
  await expect(page.getByRole("status").last()).toContainText("Obnova zrušena — lokální data zůstávají beze změny.");
  await expect(page.getByRole("status").last()).not.toContainText("Data obnovena");

  const persisted = await page.evaluate(() => JSON.parse(localStorage.getItem("astrophysics-dashboard-v3") ?? "{}"));
  expect(persisted.notes?.map((n: { id: string }) => n.id)).toContain("restore-local-note");
  expect(state.payload).toEqual({ weeks: [], marker: "server-side" });
});

test("logout clears pending conflict across re-login", async ({ page }) => {
  const state = await mockApi(page);
  await openSettings(page);
  await page.getByRole("button", { name: "Připojit k serveru" }).click();
  await login(page);
  await page.getByRole("button", { name: "Uložit na server" }).click();
  await expect(page.getByRole("status").last()).toContainText("Data uložena na server (verze 1).");

  state.version += 2;
  state.payload = { weeks: [], marker: "other-account" };
  await page.getByRole("button", { name: "Uložit na server" }).click();
  await expect(page.getByRole("button", { name: "Přepsat server verzi 3 lokálními daty" })).toBeVisible();

  await page.getByRole("button", { name: "Odhlásit" }).click();
  await expect(page.getByRole("button", { name: "Přihlásit se" })).toBeVisible();

  await page.getByLabel("E-mail").fill("a@b.cz");
  await page.getByLabel("Heslo").fill("password123");
  await page.getByRole("button", { name: "Přihlásit se" }).click();
  await expect(page.getByText("a@b.cz", { exact: true })).toBeVisible();
  await expect(page.getByRole("button", { name: "Přepsat server verzi 3 lokálními daty" })).not.toBeVisible();
  await expect(page.getByRole("button", { name: "Přepsat serverová data lokálními" })).not.toBeVisible();
});

test("delayed pull response after navigating away does not import", async ({ page }) => {
  await seedLocalNote(page);
  const state = await mockApi(page);
  await openSettings(page);
  await page.getByRole("button", { name: "Připojit k serveru" }).click();
  await login(page);

  state.payload = { notes: [{ id: "server-note", title: "Ze serveru", content: "ze serveru", date: "2026-09-17", tags: [], pinned: false }] };
  state.version = 9;

  let resolveLatest: ((value: { status: number; body: string }) => void) | null = null;
  await page.unroute("**/api/workspace/main/latest");
  await page.route("**/api/workspace/main/latest", (route) => {
    resolveLatest = () => route.fulfill({ status: 200, body: JSON.stringify({ slot: "main", version: 9, payload: state.payload, created_at: "2026-01-01T00:00:00" }) });
  });
  page.once("dialog", (dialog) => void dialog.accept());
  await page.getByRole("button", { name: "Obnovit ze serveru" }).click();
  await page.waitForTimeout(300);
  await page.getByRole("link", { name: "Pozorování", exact: true }).click();
  await page.waitForTimeout(300);
  resolveLatest?.();
  await page.waitForTimeout(500);

  const persisted = await page.evaluate(() => JSON.parse(localStorage.getItem("astrophysics-dashboard-v3") ?? "{}"));
  expect(persisted.notes?.map((n: { id: string }) => n.id)).toContain("restore-local-note");
  expect(persisted.notes?.map((n: { id: string }) => n.id)).not.toContain("server-note");
});

test("register flow creates an account and connects it", async ({ page }) => {
  await mockApi(page);
  await openSettings(page);
  await page.getByRole("button", { name: "Připojit k serveru" }).click();
  await page.getByRole("button", { name: "Nemám účet — zaregistrovat" }).click();
  await page.getByLabel("E-mail").fill("novy@example.cz");
  await page.getByLabel("Heslo").fill("password123");
  await page.getByRole("button", { name: "Vytvořit účet" }).click();
  await expect(page.getByText("novy@example.cz", { exact: true })).toBeVisible();
});

test("409 with null current_version offers push overwrite that succeeds", async ({ page }) => {
  const state = await mockApi(page);
  await openSettings(page);
  await page.getByRole("button", { name: "Připojit k serveru" }).click();
  await login(page);

  await page.getByRole("button", { name: "Uložit na server" }).click();
  await expect(page.getByText(/Data uložena na server/)).toBeVisible();

  await page.unroute("**/api/workspace/main");
  await page.route("**/api/workspace/main", (route) => {
    const body = route.request().postDataJSON() as { base_version: number | null };
    if (body.base_version !== null) {
      return route.fulfill({ status: 409, body: JSON.stringify({ detail: "Slot does not exist", current_version: null }) });
    }
    state.version += 1;
    return route.fulfill({ status: 201, body: JSON.stringify({ slot: "main", version: state.version, created_at: "2026-01-01T00:00:00" }) });
  });

  await page.getByRole("button", { name: "Uložit na server" }).click();
  const overwrite = page.getByRole("button", { name: "Přepsat serverová data lokálními" });
  await expect(overwrite).toBeVisible();
  await expect(page.getByRole("status").last()).toContainText("Na serveru zatím nejsou pro tento účet uložená žádná data.");
  await expect(page.getByRole("button", { name: /Přepsat server verzi/ })).toHaveCount(0);
  page.once("dialog", (dialog) => void dialog.accept());
  await overwrite.click();
  await expect(page.getByText(/Data uložena na server/)).toBeVisible();
});

test("401 on sync maps to unauthorized and keeps local data", async ({ page }) => {
  await mockApi(page);
  await seedLocalNote(page);
  await page.unroute("**/api/workspace/main");
  await page.route("**/api/workspace/main", (route) => route.fulfill({ status: 401, body: JSON.stringify({ detail: "Not authenticated" }) }));
  await openSettings(page);
  await page.getByRole("button", { name: "Připojit k serveru" }).click();
  await login(page);

  await page.getByRole("button", { name: "Uložit na server" }).click();
  // 401 -> unauthorized: user is reset to null and the expiry notice stays visible.
  await expect(page.getByRole("button", { name: "Přihlásit se" })).toBeVisible();
  await expect(page.getByRole("status").last()).toHaveText("Přihlášení vypršelo — přihlas se znovu. Lokální data zůstávají.");
  await expect(page.getByText("a@b.cz", { exact: true })).toHaveCount(0);
  // Local data untouched and persisted.
  const stored = await page.evaluate(() => localStorage.getItem("astrophysics-dashboard-v3"));
  expect(stored).toContain("restore-local-note");
});

test("unmounting settings does not clear sync state; still connected on return", async ({ page }) => {
  await mockApi(page);
  await openSettings(page);
  await page.getByRole("button", { name: "Připojit k serveru" }).click();
  await login(page);
  await page.getByRole("button", { name: "Uložit na server" }).click();
  await expect(page.getByRole("status").last()).toContainText("Data uložena na server (verze 1).");
  // SPA navigation (no document reload): page.goto would reset module state legitimately.
  await page.getByRole("link", { name: "Úkoly" }).first().click();
  await expect(page).toHaveURL(/\/tasks$/);
  await page.getByRole("link", { name: "Nastavení" }).first().click();
  await expect(page.getByText("a@b.cz", { exact: true })).toBeVisible();
  const saveRequest = page.waitForRequest("**/api/workspace/main");
  await page.getByRole("button", { name: "Uložit na server" }).click();
  expect((await saveRequest).postDataJSON()).toMatchObject({ base_version: 1 });
  await expect(page.getByRole("status").last()).toContainText("Data uložena na server (verze 2).");
});

test("logout with an expired session (401) signs out locally", async ({ page }) => {
  await mockApi(page);
  await openSettings(page);
  await page.getByRole("button", { name: "Připojit k serveru" }).click();
  await login(page);
  await page.unroute("**/api/auth/logout");
  await page.route("**/api/auth/logout", (route) =>
    route.fulfill({ status: 401, body: JSON.stringify({ detail: "Not authenticated" }) }));
  await page.getByRole("button", { name: "Odhlásit" }).click();
  await expect(page.getByRole("button", { name: "Přihlásit se" })).toBeVisible();
  await expect(page.getByText("a@b.cz", { exact: true })).toHaveCount(0);
});

const REMOTE_RELOAD_PAYLOAD = {
  notes: [{
    id: "remote-note",
    title: "Poznámka ze serveru",
    content: "Data ze serveru.",
    date: "2026-09-17",
    tags: [],
    pinned: false,
  }],
};

function isWorkspacePut(request: import("@playwright/test").Request) {
  return request.method() === "PUT" && request.url().includes("/api/workspace/main") && !request.url().includes("/latest");
}

function trackWorkspaceRequests(page: import("@playwright/test").Page) {
  const counters = { putCount: 0, latestGetCount: 0 };
  page.on("request", (request) => {
    if (isWorkspacePut(request)) counters.putCount += 1;
    if (request.method() === "GET" && request.url().includes("/api/workspace/main/latest")) counters.latestGetCount += 1;
  });
  return counters;
}

// Local note is seeded, the mock server already holds a v3 snapshot, the user
// logs in (server-side session), then a REAL reload happens. Reconnecting goes
// through the session-restore path (api.me) which must not fetch any version.
async function seedRemoteThenReloadRestoreSession(page: import("@playwright/test").Page): Promise<MockState> {
  await seedLocalNote(page);
  const state = await mockApi(page);
  state.version = 3;
  state.payload = REMOTE_RELOAD_PAYLOAD;
  await openSettings(page);
  await page.getByRole("button", { name: "Připojit k serveru" }).click();
  await login(page);
  await page.reload();
  await openSettings(page);
  await page.getByRole("button", { name: "Připojit k serveru" }).click();
  await expect(page.getByText("a@b.cz", { exact: true })).toBeVisible();
  await expect(page.getByRole("button", { name: "Uložit na server" })).toBeVisible();
  return state;
}

async function pushExpectingReloadConflict(page: import("@playwright/test").Page) {
  const firstPut = page.waitForRequest(isWorkspacePut);
  await page.getByRole("button", { name: "Uložit na server" }).click();
  expect((await firstPut).postDataJSON()).toMatchObject({ base_version: null });
  await expect(page.getByRole("status").last()).toContainText("Konflikt verzí — server má novější data (verze 3).");
  await expect(page.getByRole("button", { name: "Přepsat server verzi 3 lokálními daty" })).toBeVisible();
}

test("first push after reload with existing remote data conflicts, changes nothing, then pull restores remote and keeps local backup", async ({ page }) => {
  const counters = trackWorkspaceRequests(page);
  const state = await seedRemoteThenReloadRestoreSession(page);
  await pushExpectingReloadConflict(page);

  // Before any choice: nothing changed on either side, and no pull happened.
  expect(counters.putCount).toBe(1);
  expect(counters.latestGetCount).toBe(0);
  expect(state.version).toBe(3);
  expect(state.payload).toEqual(REMOTE_RELOAD_PAYLOAD);
  const localBefore = await page.evaluate(() => localStorage.getItem("astrophysics-dashboard-v3") ?? "");
  expect(localBefore).toContain("restore-local-note");
  expect(localBefore).not.toContain("remote-note");

  page.once("dialog", (dialog) => void dialog.accept());
  await page.getByRole("button", { name: "Obnovit ze serveru" }).click();
  await expect(page.getByRole("status").last()).toContainText("Data obnovena ze serveru (verze 3).");
  expect(counters.latestGetCount).toBe(1);

  // Dashboard persist is debounced 150ms (useDashboard.ts schedulePersist),
  // so the pulled state may not reach localStorage yet when the status shows.
  await expect.poll(async () => {
    const p = await page.evaluate(() => JSON.parse(localStorage.getItem("astrophysics-dashboard-v3") ?? "{}"));
    return (p.notes ?? []).map((n: { id: string }) => n.id);
  }).toEqual(["remote-note"]);
  const backup = await page.evaluate(() => localStorage.getItem("astrophysics-dashboard-v3.pre-restore") ?? "");
  expect(backup).toContain("restore-local-note");

  const secondPut = page.waitForRequest(isWorkspacePut);
  await page.getByRole("button", { name: "Uložit na server" }).click();
  expect((await secondPut).postDataJSON()).toMatchObject({ base_version: 3 });
  await expect(page.getByRole("status").last()).toContainText("Data uložena na server (verze 4).");
  expect(state.version).toBe(4);
});

test("first push after reload: cancelling overwrite sends no further PUT and leaves local and remote unchanged", async ({ page }) => {
  const counters = trackWorkspaceRequests(page);
  const state = await seedRemoteThenReloadRestoreSession(page);
  await pushExpectingReloadConflict(page);

  const localBefore = await page.evaluate(() => localStorage.getItem("astrophysics-dashboard-v3") ?? "");
  expect(localBefore).toContain("restore-local-note");

  page.once("dialog", (dialog) => void dialog.dismiss());
  await page.getByRole("button", { name: "Přepsat server verzi 3 lokálními daty" }).click();
  await expect(page.getByRole("status").last()).toContainText("Přepsání zrušeno — lokální i serverová data zůstávají.");
  await expect(page.getByRole("button", { name: "Přepsat server verzi 3 lokálními daty" })).not.toBeVisible();

  expect(counters.putCount).toBe(1);
  expect(state.version).toBe(3);
  expect(state.payload).toEqual(REMOTE_RELOAD_PAYLOAD);
  const localAfter = await page.evaluate(() => localStorage.getItem("astrophysics-dashboard-v3") ?? "");
  expect(localAfter).toBe(localBefore);
});

test("first push after reload: confirmed overwrite pushes local with seeded base_version and creates local backup", async ({ page }) => {
  const counters = trackWorkspaceRequests(page);
  const state = await seedRemoteThenReloadRestoreSession(page);
  await pushExpectingReloadConflict(page);

  const secondPut = page.waitForRequest(isWorkspacePut);
  page.once("dialog", (dialog) => void dialog.accept());
  await page.getByRole("button", { name: "Přepsat server verzi 3 lokálními daty" }).click();
  expect((await secondPut).postDataJSON()).toMatchObject({ base_version: 3 });
  await expect(page.getByRole("status").last()).toContainText("Data uložena na server (verze 4).");

  expect(counters.putCount).toBe(2);
  expect(state.version).toBe(4);
  expect(JSON.stringify(state.payload)).toContain("restore-local-note");
  const backup = await page.evaluate(() => localStorage.getItem("astrophysics-dashboard-v3.pre-restore") ?? "");
  expect(backup).toContain("restore-local-note");
});
