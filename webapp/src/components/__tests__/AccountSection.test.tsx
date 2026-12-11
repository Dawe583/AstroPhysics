import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { AccountSection } from "../AccountSection";
import { useI18n } from "@/lib/i18n/store";
import { ApiError, NetworkError } from "@/lib/sync/client";

// Hoisted mocks — syncStore generation is modelled explicitly so the
// component's isCurrent() checks behave exactly like the real module.
const {
  mockBackupBeforeRestore,
  mockPushSnapshot,
  mockPullLatest,
  mockRestoreRemoteAfterConflict,
  mockSignIn,
  mockCreateAccount,
  mockSignOut,
  generation,
} = vi.hoisted(() => ({
  mockBackupBeforeRestore: vi.fn(),
  mockPushSnapshot: vi.fn(),
  mockPullLatest: vi.fn(),
  mockRestoreRemoteAfterConflict: vi.fn(),
  mockSignIn: vi.fn(),
  mockCreateAccount: vi.fn(),
  mockSignOut: vi.fn(),
  generation: { value: 0 },
}));

vi.mock("@/store", () => ({
  backupBeforeRestore: () => mockBackupBeforeRestore(),
}));

vi.mock("@/lib/sync/syncStore", () => ({
  cancelPendingSync: () => {
    generation.value += 1;
  },
  getSyncGeneration: () => generation.value,
  isGenerationCurrent: (myGeneration: number) => myGeneration === generation.value,
  pullLatest: mockPullLatest,
  pushSnapshot: mockPushSnapshot,
  resetSyncState: () => {
    generation.value += 1;
  },
  restoreRemoteAfterConflict: mockRestoreRemoteAfterConflict,
}));

vi.mock("@/lib/sync/auth", () => ({
  signIn: mockSignIn,
  createAccount: mockCreateAccount,
  signOut: mockSignOut,
}));

vi.mock("@/lib/sync/client", () => ({
  ApiError: class ApiError extends Error {
    readonly status: number;
    readonly body: unknown;
    constructor(status: number, body?: unknown, message?: string) {
      super(message ?? `API error ${status}`);
      this.name = "ApiError";
      this.status = status;
      this.body = body ?? null;
    }
  },
  NetworkError: class NetworkError extends Error {
    constructor() {
      super("Network error");
      this.name = "NetworkError";
    }
  },
}));

const BACKUP_FAIL_STATUS =
  "Zálohu místních dat před přepsáním serveru se nepodařilo uložit; přepsání serveru bylo zrušeno.";
const CANCEL_STATUS = "Přepsání zrušeno — lokální i serverová data zůstávají.";
const OVERWRITE_BUTTON = "Přepsat server verzi 3 lokálními daty";
const OVERWRITE_BUTTON_EN = "Overwrite server version 3 with local data";
const QUOTA_CS =
  "Účet už má na serveru maximální počet slotů. Nové úložiště „main“ nelze vytvořit — smažte nepoužívaný slot na serveru mimo tuto aplikaci (přes API) a zkuste uložení znovu. Lokální data zůstávají beze změny.";
const QUOTA_EN =
  'Your account already has the maximum number of slots on the server. The new "main" storage cannot be created — delete an unused slot on the server outside this app (via API) and try saving again. Local data remains unchanged.';

async function renderWithConflict() {
  // First push conflicts at version 3 -> pendingOverwrite {kind:"restore",version:3}.
  // Any later push (the overwrite retry) succeeds at version 4.
  mockPushSnapshot.mockResolvedValueOnce({ ok: false, reason: "conflict", currentVersion: 3 });
  mockPushSnapshot.mockResolvedValue({ ok: true, version: 4 });
  render(
    <AccountSection
      user={{ email: "astro@example.com" }}
      sessionChecked
      onUserChange={vi.fn()}
      onConnect={vi.fn()}
    />,
  );
  fireEvent.click(screen.getByRole("button", { name: "Uložit na server" }));
  await screen.findByRole("button", { name: OVERWRITE_BUTTON });
}

describe("AccountSection handleOverwrite guard", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    generation.value = 0;
    mockBackupBeforeRestore.mockReturnValue(true);
    mockRestoreRemoteAfterConflict.mockResolvedValue(undefined);
  });

  afterEach(() => {
    vi.restoreAllMocks();
    useI18n.setState({ language: "cs" });
  });

  it("A1 backup-fail: status shown, no seeding, no second push, overwrite button gone", async () => {
    mockBackupBeforeRestore.mockReturnValue(false);
    vi.spyOn(window, "confirm").mockReturnValue(true);
    await renderWithConflict();
    expect(mockPushSnapshot).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByRole("button", { name: OVERWRITE_BUTTON }));

    await waitFor(() =>
      expect(screen.getByRole("status")).toHaveTextContent(BACKUP_FAIL_STATUS),
    );
    expect(mockBackupBeforeRestore).toHaveBeenCalledTimes(1);
    expect(window.confirm).toHaveBeenCalledWith("Přepsat verzi 3 na serveru lokálními daty?");
    // No second PUT through pushSnapshot and no seeding of the remote base.
    expect(mockPushSnapshot).toHaveBeenCalledTimes(1);
    expect(mockRestoreRemoteAfterConflict).not.toHaveBeenCalled();
    expect(screen.queryByRole("button", { name: OVERWRITE_BUTTON })).not.toBeInTheDocument();

    // Retry via Save still works without seeded base: push runs again,
    // restoreRemoteAfterConflict stays uncalled.
    fireEvent.click(screen.getByRole("button", { name: "Uložit na server" }));
    await waitFor(() =>
      expect(screen.getByRole("status")).toHaveTextContent("Data uložena na server (verze 4)."),
    );
    expect(mockPushSnapshot).toHaveBeenCalledTimes(2);
    expect(mockRestoreRemoteAfterConflict).not.toHaveBeenCalled();
  });

  it("A2 cancel: confirm=false, backup never runs, no push, cancel status", async () => {
    vi.spyOn(window, "confirm").mockReturnValue(false);
    await renderWithConflict();

    fireEvent.click(screen.getByRole("button", { name: OVERWRITE_BUTTON }));

    await waitFor(() => expect(screen.getByRole("status")).toHaveTextContent(CANCEL_STATUS));
    expect(mockBackupBeforeRestore).not.toHaveBeenCalled();
    expect(mockPushSnapshot).toHaveBeenCalledTimes(1);
    expect(mockRestoreRemoteAfterConflict).not.toHaveBeenCalled();
    expect(screen.queryByRole("button", { name: OVERWRITE_BUTTON })).not.toBeInTheDocument();
  });

  it("A3 happy path: backup ok -> seeding with version 3 -> push retried", async () => {
    vi.spyOn(window, "confirm").mockReturnValue(true);
    await renderWithConflict();

    fireEvent.click(screen.getByRole("button", { name: OVERWRITE_BUTTON }));

    await waitFor(() =>
      expect(screen.getByRole("status")).toHaveTextContent("Data uložena na server (verze 4)."),
    );
    expect(mockBackupBeforeRestore).toHaveBeenCalledTimes(1);
    expect(mockRestoreRemoteAfterConflict).toHaveBeenCalledTimes(1);
    expect(mockRestoreRemoteAfterConflict).toHaveBeenCalledWith(3);
    expect(mockPushSnapshot).toHaveBeenCalledTimes(2);
    expect(screen.queryByRole("button", { name: OVERWRITE_BUTTON })).not.toBeInTheDocument();
  });
});

describe("AccountSection sync error status rendering", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    generation.value = 0;
    mockBackupBeforeRestore.mockReturnValue(true);
    mockRestoreRemoteAfterConflict.mockResolvedValue(undefined);
  });

  afterEach(() => {
    vi.restoreAllMocks();
    useI18n.setState({ language: "cs" });
  });

  const renderAuthed = (onUserChange = vi.fn()) =>
    render(
      <AccountSection
        user={{ email: "astro@example.com" }}
        sessionChecked
        onUserChange={onUserChange}
        onConnect={vi.fn()}
      />,
    );

  it("push failure with status renders EN 'Error 500', not the CS message", async () => {
    useI18n.setState({ language: "en" });
    mockPushSnapshot.mockResolvedValue({ ok: false, reason: "error", message: "Chyba 500", status: 500 });
    renderAuthed();
    fireEvent.click(screen.getByRole("button", { name: "Save to server" }));
    await waitFor(() => expect(screen.getByRole("status")).toHaveTextContent("Error 500"));
    expect(screen.getByRole("status")).not.toHaveTextContent("Chyba 500");
  });

  it("pull failure with status renders EN 'Error 500', not the CS message", async () => {
    useI18n.setState({ language: "en" });
    vi.spyOn(window, "confirm").mockReturnValue(true);
    mockPullLatest.mockResolvedValue({ ok: false, reason: "error", message: "Chyba 500", status: 500 });
    renderAuthed();
    fireEvent.click(screen.getByRole("button", { name: "Restore from server" }));
    await waitFor(() => expect(screen.getByRole("status")).toHaveTextContent("Error 500"));
    expect(screen.getByRole("status")).not.toHaveTextContent("Chyba 500");
  });

  it("push failure with status renders CS 'Chyba 500' byte-identical", async () => {
    useI18n.setState({ language: "cs" });
    mockPushSnapshot.mockResolvedValue({ ok: false, reason: "error", message: "Chyba 500", status: 500 });
    renderAuthed();
    fireEvent.click(screen.getByRole("button", { name: "Uložit na server" }));
    await waitFor(() =>
      expect(screen.getByRole("status").textContent).toBe("Chyba 500"),
    );
  });

  it("D2 switch: status set in CS switches to EN after language change, no new operation", async () => {
    useI18n.setState({ language: "cs" });
    mockPushSnapshot.mockResolvedValue({ ok: true, version: 7 });
    renderAuthed();
    fireEvent.click(screen.getByRole("button", { name: "Uložit na server" }));
    await waitFor(() =>
      expect(screen.getByRole("status").textContent).toBe("Data uložena na server (verze 7)."),
    );
    act(() => { useI18n.setState({ language: "en" }); });
    await waitFor(() =>
      expect(screen.getByRole("status").textContent).toBe("Data saved to server (version 7)."),
    );
    expect(mockPushSnapshot).toHaveBeenCalledTimes(1);
  });

  it("D2 switch: push-error message-branch status switches CS->EN without new operation", async () => {
    useI18n.setState({ language: "cs" });
    mockPushSnapshot.mockResolvedValue({ ok: false, reason: "error", message: "Lokální data nelze serializovat." });
    renderAuthed();
    fireEvent.click(screen.getByRole("button", { name: "Uložit na server" }));
    await waitFor(() =>
      expect(screen.getByRole("status").textContent).toBe("Lokální data nelze serializovat."),
    );
    act(() => { useI18n.setState({ language: "en" }); });
    await waitFor(() =>
      expect(screen.getByRole("status").textContent).toBe("Local data cannot be serialized."),
    );
    expect(mockPushSnapshot).toHaveBeenCalledTimes(1);
  });

  it("push quota renders CS final text byte-identical, no overwrite button, onUserChange not called with null", async () => {
    useI18n.setState({ language: "cs" });
    const onUserChange = vi.fn();
    mockPushSnapshot.mockResolvedValue({ ok: false, reason: "quota" });
    renderAuthed(onUserChange);
    fireEvent.click(screen.getByRole("button", { name: "Uložit na server" }));
    await waitFor(() =>
      expect(screen.getByRole("status").textContent).toBe(QUOTA_CS),
    );
    expect(screen.queryByRole("button", { name: "Přepsat serverová data lokálními" })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: OVERWRITE_BUTTON })).not.toBeInTheDocument();
    expect(onUserChange).not.toHaveBeenCalledWith(null);
    expect(onUserChange).not.toHaveBeenCalled();
  });

  it("push quota renders EN final text exactly, no overwrite button, onUserChange not called with null", async () => {
    useI18n.setState({ language: "en" });
    const onUserChange = vi.fn();
    mockPushSnapshot.mockResolvedValue({ ok: false, reason: "quota" });
    renderAuthed(onUserChange);
    fireEvent.click(screen.getByRole("button", { name: "Save to server" }));
    await waitFor(() =>
      expect(screen.getByRole("status").textContent).toBe(QUOTA_EN),
    );
    expect(screen.queryByRole("button", { name: "Overwrite server data with local data" })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: OVERWRITE_BUTTON_EN })).not.toBeInTheDocument();
    expect(onUserChange).not.toHaveBeenCalledWith(null);
    expect(onUserChange).not.toHaveBeenCalled();
  });
});

describe("AccountSection auth error mapping (never renders server detail)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    generation.value = 0;
  });

  afterEach(() => {
    vi.restoreAllMocks();
    useI18n.setState({ language: "cs" });
  });

  const submitLogin = async () => {
    render(
      <AccountSection
        user={null}
        sessionChecked
        onUserChange={vi.fn()}
        onConnect={vi.fn()}
      />,
    );
    fireEvent.change(screen.getByLabelText("E-mail"), { target: { value: "astro@example.com" } });
    fireEvent.change(screen.getByLabelText("Heslo"), { target: { value: "password123" } });
    fireEvent.click(screen.getByRole("button", { name: /Přihlásit se|Sign in/ }));
  };

  it.each([
    ["network", () => new NetworkError(), "Server je nedostupný — aplikace funguje bez připojení.", "Network error"],
    ["401", () => new ApiError(401, { detail: "SECRET_401_DETAIL" }), "Přihlášení se nezdařilo — zkontrolujte e-mail a heslo.", "SECRET_401_DETAIL"],
    ["403-forbidden-origin", () => new ApiError(403, { detail: "Forbidden origin" }), "Chyba 403", "Forbidden origin"],
    ["409", () => new ApiError(409, { detail: "SECRET_409_DETAIL" }), "Účet s tímto e-mailem už existuje.", "SECRET_409_DETAIL"],
    ["429", () => new ApiError(429, { detail: "SECRET_429_DETAIL" }), "Příliš mnoho pokusů — počkejte chvíli a zkuste to znovu.", "SECRET_429_DETAIL"],
    ["422-password-too-short", () => new ApiError(422, { detail: [{ loc: ["body", "password"], msg: "SECRET_422_PW", type: "string_too_short" }] }), "Nejméně 8 znaků.", "SECRET_422_PW"],
    ["422-password-too-long", () => new ApiError(422, { detail: [{ loc: ["body", "password"], msg: "SECRET_422_TL", type: "string_too_long" }] }), "Heslo je příliš dlouhé.", "SECRET_422_TL"],
    ["422-string-detail", () => new ApiError(422, { detail: "SECRET_422_STRING" }), "Chyba 422", "SECRET_422_STRING"],
    ["422-email", () => new ApiError(422, { detail: [{ loc: ["body", "email"], msg: "SECRET_422_EMAIL", type: "value_error" }] }), "Zkontrolujte zadaný e-mail.", "SECRET_422_EMAIL"],
    ["422-password-missing-type", () => new ApiError(422, { detail: [{ loc: ["body", "password"], msg: "SECRET_422_PW_MISSING" }] }), "Chyba 422", "SECRET_422_PW_MISSING"],
    ["422-password-string-type", () => new ApiError(422, { detail: [{ loc: ["body", "password"], msg: "SECRET_422_PW_STRING", type: "string_type" }] }), "Chyba 422", "SECRET_422_PW_STRING"],
    ["422-username-loc", () => new ApiError(422, { detail: [{ loc: ["body", "username"], msg: "SECRET_422_USERNAME", type: "value_error" }] }), "Chyba 422", "SECRET_422_USERNAME"],
    ["422-json-invalid", () => new ApiError(422, { detail: [{ loc: [], msg: "SECRET_422_JSON", type: "json_invalid" }] }), "Chyba 422", "SECRET_422_JSON"],
    ["other-500", () => new ApiError(500, { detail: "SECRET_500_DETAIL" }), "Chyba 500", "SECRET_500_DETAIL"],
    ["non-error", () => "SECRET_NON_ERROR_STRING", "Operace se nezdařila.", "SECRET_NON_ERROR_STRING"],
    ["generic-error", () => new Error("SECRET_GENERIC_MESSAGE"), "Operace se nezdařila.", "SECRET_GENERIC_MESSAGE"],
    ["syntax-error", () => new SyntaxError("SECRET_SYNTAX_MESSAGE"), "Operace se nezdařila.", "SECRET_SYNTAX_MESSAGE"],
  ])("%s maps to a fixed localized message and never leaks the raw error", async (_case, makeError, expected, secret) => {
    mockSignIn.mockRejectedValue(makeError());
    await submitLogin();
    await waitFor(() => expect(screen.getByRole("alert")).toHaveTextContent(expected));
    expect(screen.getByRole("alert").textContent).toBe(expected);
    expect(document.body.textContent).not.toContain(secret);
  });

  it("401 in EN mode renders the English mapped message", async () => {
    useI18n.setState({ language: "en" });
    mockSignIn.mockRejectedValue(new ApiError(401, { detail: "SECRET_EN_DETAIL" }));
    render(
      <AccountSection
        user={null}
        sessionChecked
        onUserChange={vi.fn()}
        onConnect={vi.fn()}
      />,
    );
    fireEvent.change(screen.getByLabelText("Email"), { target: { value: "astro@example.com" } });
    fireEvent.change(screen.getByLabelText("Password"), { target: { value: "password123" } });
    fireEvent.click(screen.getByRole("button", { name: "Sign in" }));
    await waitFor(() =>
      expect(screen.getByRole("alert").textContent).toBe("Sign-in failed — check your email and password."),
    );
    expect(document.body.textContent).not.toContain("SECRET_EN_DETAIL");
  });

  it("422 password missing-type in EN mode renders generic 'Error 422'", async () => {
    useI18n.setState({ language: "en" });
    mockSignIn.mockRejectedValue(new ApiError(422, { detail: [{ loc: ["body", "password"], msg: "SECRET_422_PW_MISSING_EN" }] }));
    render(
      <AccountSection
        user={null}
        sessionChecked
        onUserChange={vi.fn()}
        onConnect={vi.fn()}
      />,
    );
    fireEvent.change(screen.getByLabelText("Email"), { target: { value: "astro@example.com" } });
    fireEvent.change(screen.getByLabelText("Password"), { target: { value: "password123" } });
    fireEvent.click(screen.getByRole("button", { name: "Sign in" }));
    await waitFor(() =>
      expect(screen.getByRole("alert").textContent).toBe("Error 422"),
    );
    expect(document.body.textContent).not.toContain("SECRET_422_PW_MISSING_EN");
  });

  it("403 registration-disabled detail in register mode maps to the registration message", async () => {
    mockCreateAccount.mockRejectedValue(new ApiError(403, { detail: "Registration is disabled" }));
    render(
      <AccountSection
        user={null}
        sessionChecked
        onUserChange={vi.fn()}
        onConnect={vi.fn()}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: "Nemám účet — zaregistrovat" }));
    fireEvent.change(screen.getByLabelText("E-mail"), { target: { value: "astro@example.com" } });
    fireEvent.change(screen.getByLabelText("Heslo"), { target: { value: "password123" } });
    fireEvent.click(screen.getByRole("button", { name: "Vytvořit účet" }));
    await waitFor(() =>
      expect(screen.getByRole("alert").textContent).toBe("Registrace je momentálně zakázaná."),
    );
    expect(document.body.textContent).not.toContain("Registration is disabled");
  });

  it("403 registration-disabled detail in login mode falls back to Chyba 403 (mode-aware)", async () => {
    mockSignIn.mockRejectedValue(new ApiError(403, { detail: "Registration is disabled" }));
    await submitLogin();
    await waitFor(() => expect(screen.getByRole("alert").textContent).toBe("Chyba 403"));
    expect(document.body.textContent).not.toContain("Registration is disabled");
  });

  it("422 multi-error maps each message to its own field", async () => {
    mockSignIn.mockRejectedValue(new ApiError(422, {
      detail: [
        { loc: ["body", "email"], msg: "SECRET_MULTI_EMAIL", type: "value_error" },
        { loc: ["body", "password"], msg: "SECRET_MULTI_PW", type: "string_too_short" },
      ],
    }));
    await submitLogin();
    await waitFor(() => expect(screen.getAllByRole("alert")).toHaveLength(2));
    expect(screen.getByLabelText("E-mail")).toHaveAttribute("aria-invalid", "true");
    expect(screen.getByLabelText("Heslo")).toHaveAttribute("aria-invalid", "true");
    expect(screen.getByText("Zkontrolujte zadaný e-mail.")).toBeInTheDocument();
    expect(screen.getByText("Nejméně 8 znaků.")).toBeInTheDocument();
    expect(document.body.textContent).not.toContain("SECRET_MULTI_EMAIL");
    expect(document.body.textContent).not.toContain("SECRET_MULTI_PW");
  });

  it("D2 switch: auth 401 alert set in CS switches to EN without a new operation", async () => {
    mockSignIn.mockRejectedValue(new ApiError(401, { detail: "SECRET_SWITCH_DETAIL" }));
    await submitLogin();
    await waitFor(() =>
      expect(screen.getByRole("alert").textContent).toBe("Přihlášení se nezdařilo — zkontrolujte e-mail a heslo."),
    );
    act(() => { useI18n.setState({ language: "en" }); });
    await waitFor(() =>
      expect(screen.getByRole("alert").textContent).toBe("Sign-in failed — check your email and password."),
    );
    expect(mockSignIn).toHaveBeenCalledTimes(1);
    expect(document.body.textContent).not.toContain("SECRET_SWITCH_DETAIL");
  });
});

describe("AccountSection auth form contract (Q-FORM-1/2/4)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    generation.value = 0;
  });

  afterEach(() => {
    vi.restoreAllMocks();
    useI18n.setState({ language: "cs" });
  });

  const renderAuth = () =>
    render(
      <AccountSection
        user={null}
        sessionChecked
        onUserChange={vi.fn()}
        onConnect={vi.fn()}
      />,
    );

  const submitLogin = async () => {
    renderAuth();
    fireEvent.change(screen.getByLabelText("E-mail"), { target: { value: "astro@example.com" } });
    fireEvent.change(screen.getByLabelText("Heslo"), { target: { value: "password123" } });
    fireEvent.click(screen.getByRole("button", { name: /Přihlásit se|Sign in/ }));
  };

  it("submits through the form submit event (the Enter path) with both fields filled", async () => {
    mockSignIn.mockResolvedValue({ email: "astro@example.com" });
    const { container } = renderAuth();
    fireEvent.change(screen.getByLabelText("E-mail"), { target: { value: "astro@example.com" } });
    fireEvent.change(screen.getByLabelText("Heslo"), { target: { value: "password123" } });
    fireEvent.submit(container.querySelector("form")!);
    await waitFor(() => expect(mockSignIn).toHaveBeenCalledWith("astro@example.com", "password123"));
  });

  it("exposes the required contract on both fields", () => {
    renderAuth();
    for (const label of ["E-mail", "Heslo"]) {
      const input = screen.getByLabelText(label);
      expect(input).toHaveAttribute("required");
      expect(input).toHaveAttribute("aria-required", "true");
    }
  });

  it("empty submit shows one message per field and focuses the first invalid field", async () => {
    renderAuth();
    fireEvent.click(screen.getByRole("button", { name: "Přihlásit se" }));
    await waitFor(() => expect(screen.getByLabelText("E-mail")).toHaveFocus());
    expect(screen.getByText("Zkontrolujte zadaný e-mail.")).toBeInTheDocument();
    expect(screen.getByText("Nejméně 8 znaků.")).toBeInTheDocument();
    expect(mockSignIn).not.toHaveBeenCalled();

    fireEvent.change(screen.getByLabelText("E-mail"), { target: { value: "astro@example.com" } });
    fireEvent.click(screen.getByRole("button", { name: "Přihlásit se" }));
    await waitFor(() => expect(screen.getByLabelText("Heslo")).toHaveFocus());
    expect(screen.queryByText("Zkontrolujte zadaný e-mail.")).not.toBeInTheDocument();
    expect(mockSignIn).not.toHaveBeenCalled();
  });

  it("maps a 422 email detail to the email field only", async () => {
    mockSignIn.mockRejectedValue(new ApiError(422, { detail: [{ loc: ["body", "email"], msg: "SECRET_E", type: "value_error" }] }));
    await submitLogin();
    await waitFor(() => expect(screen.getByLabelText("E-mail")).toHaveAttribute("aria-invalid", "true"));
    expect(screen.getByLabelText("Heslo")).not.toHaveAttribute("aria-invalid");
    expect(screen.getByRole("alert").textContent).toBe("Zkontrolujte zadaný e-mail.");
    expect(document.body.textContent).not.toContain("SECRET_E");
  });

  it("maps a 422 password detail to the password field only", async () => {
    mockSignIn.mockRejectedValue(new ApiError(422, { detail: [{ loc: ["body", "password"], msg: "SECRET_P", type: "string_too_long" }] }));
    await submitLogin();
    await waitFor(() => expect(screen.getByLabelText("Heslo")).toHaveAttribute("aria-invalid", "true"));
    expect(screen.getByLabelText("E-mail")).not.toHaveAttribute("aria-invalid");
    expect(screen.getByRole("alert").textContent).toBe("Heslo je příliš dlouhé.");
    expect(document.body.textContent).not.toContain("SECRET_P");
  });

  it("keeps the generic fallback for a 422 without a recognized field loc", async () => {
    mockSignIn.mockRejectedValue(new ApiError(422, { detail: [{ loc: [], msg: "SECRET_JSON", type: "json_invalid" }] }));
    await submitLogin();
    await waitFor(() => expect(screen.getByRole("alert").textContent).toBe("Chyba 422"));
    expect(screen.getByLabelText("E-mail")).not.toHaveAttribute("aria-invalid");
    expect(screen.getByLabelText("Heslo")).not.toHaveAttribute("aria-invalid");
    expect(document.body.textContent).not.toContain("SECRET_JSON");
  });

  it("moves focus to the first field named by a 422 response", async () => {
    mockSignIn.mockRejectedValue(new ApiError(422, {
      detail: [
        { loc: ["body", "password"], msg: "SECRET_P", type: "string_too_short" },
        { loc: ["body", "email"], msg: "SECRET_E", type: "value_error" },
      ],
    }));
    await submitLogin();
    await waitFor(() => expect(screen.getByLabelText("E-mail")).toHaveFocus());
  });
});
