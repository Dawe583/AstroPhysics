import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { AccountSection } from "../AccountSection";
import { useI18n } from "@/lib/i18n/store";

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
    constructor(status: number, message?: string) {
      super(message ?? `API error ${status}`);
      this.name = "ApiError";
      this.status = status;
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

  const renderAuthed = () =>
    render(
      <AccountSection
        user={{ email: "astro@example.com" }}
        sessionChecked
        onUserChange={vi.fn()}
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
});
