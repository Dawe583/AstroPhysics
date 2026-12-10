import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { SettingsBody } from "../SettingsModal";
import { useI18n } from "@/lib/i18n/store";

const { mockGetExistingSubscription, mockSubscribeToPush } = vi.hoisted(() => ({
  mockGetExistingSubscription: vi.fn(() => Promise.resolve(null)),
  mockSubscribeToPush: vi.fn(),
}));

vi.mock("@/lib/push", () => ({
  isPushSupported: () => true,
  getNotificationPermission: () => "granted",
  requestNotificationPermission: vi.fn().mockResolvedValue("granted"),
  subscribeToPush: mockSubscribeToPush,
  unsubscribeFromPush: vi.fn().mockResolvedValue(true),
  getExistingSubscription: mockGetExistingSubscription,
  isPushConfigured: () => true,
  onPushSubscriptionChanged: () => () => {},
}));

describe("SettingsModal import reader error", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("shows the import failure status when FileReader errors", async () => {
    class FailingFileReader {
      onload: (() => void) | null = null;
      onerror: (() => void) | null = null;
      result: string | null = null;
      readAsText() {
        this.onerror?.();
      }
    }
    vi.stubGlobal("FileReader", FailingFileReader as unknown as typeof FileReader);

    const { container } = render(<SettingsBody />);
    const input = container.querySelector<HTMLInputElement>('input[type="file"][accept=".json"]');
    expect(input).not.toBeNull();

    fireEvent.change(input!, {
      target: { files: [new File(["{}"], "backup.json", { type: "application/json" })] },
    });

    expect(screen.getByRole("status")).toHaveTextContent("Import se nezdařil.");
  });

  it("pins the verified Czech export description copy", () => {
    render(<SettingsBody />);
    expect(screen.getByText("Stáhne soubor JSON se všemi daty dashboardu")).toBeInTheDocument();
  });

  it("shows the honest reset description (sample default plan)", () => {
    render(<SettingsBody />);
    expect(screen.getByText("Reset obnoví ukázkový výchozí plán (včetně předvyplněných úkolů a pokroku).")).toBeInTheDocument();
  });
});

describe("SettingsModal 3D depth toggle", () => {
  afterEach(() => {
    localStorage.removeItem("nm-show-depth");
    delete document.documentElement.dataset.showDepth;
    vi.unstubAllGlobals();
  });

  it("sets and removes nm-show-depth and updates the dataset live", () => {
    localStorage.removeItem("nm-show-depth");
    render(<SettingsBody />);
    const toggle = screen.getByRole("switch", { name: "Zobrazit 3D hloubku" });
    expect(toggle).not.toBeChecked();

    fireEvent.click(toggle);
    expect(localStorage.getItem("nm-show-depth")).toBe("1");
    expect(document.documentElement.dataset.showDepth).toBe("true");
    expect(toggle).toBeChecked();

    fireEvent.click(toggle);
    expect(localStorage.getItem("nm-show-depth")).toBeNull();
    expect(document.documentElement.dataset.showDepth).toBe("false");
    expect(toggle).not.toBeChecked();
  });

  it("initializes checked when nm-show-depth=1 is stored", () => {
    localStorage.setItem("nm-show-depth", "1");
    render(<SettingsBody />);
    expect(screen.getByRole("switch", { name: "Zobrazit 3D hloubku" })).toBeChecked();
  });
});

describe("SettingsModal D2 language switch after status set", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.clearAllMocks();
    useI18n.setState({ language: "cs" });
  });

  it("import invalid-JSON status switches CS->EN without re-import", async () => {
    useI18n.setState({ language: "cs" });
    class InvalidJsonFileReader {
      onload: (() => void) | null = null;
      onerror: (() => void) | null = null;
      result: string | null = null;
      readAsText() {
        this.result = "not-json{";
        this.onload?.();
      }
    }
    vi.stubGlobal("FileReader", InvalidJsonFileReader as unknown as typeof FileReader);

    const { container } = render(<SettingsBody />);
    const input = container.querySelector<HTMLInputElement>('input[type="file"][accept=".json"]');
    expect(input).not.toBeNull();
    fireEvent.change(input!, {
      target: { files: [new File(["not-json{"], "backup.json", { type: "application/json" })] },
    });

    expect(screen.getByRole("status").textContent).toBe("Import se nezdařil: soubor není platný JSON.");
    act(() => { useI18n.setState({ language: "en" }); });
    expect(screen.getByRole("status").textContent).toBe("Import failed: the file is not valid JSON.");
  });

  it("notifications enable-failure status switches CS->EN without re-trigger", async () => {
    useI18n.setState({ language: "cs" });
    mockGetExistingSubscription.mockResolvedValue(null);
    mockSubscribeToPush.mockResolvedValue({ endpoint: "https://push.example/sub" });
    render(<SettingsBody />);
    const toggle = await screen.findByRole("switch", { name: "Notifikace" });
    await waitFor(() => expect(toggle).not.toBeDisabled());
    fireEvent.click(toggle);
    await waitFor(() =>
      expect(screen.getByRole("status").textContent).toBe("Notifikace se nepodařilo zapnout. Zkus to prosím znovu."),
    );
    act(() => { useI18n.setState({ language: "en" }); });
    await waitFor(() =>
      expect(screen.getByRole("status").textContent).toBe("Could not turn on notifications. Please try again."),
    );
    expect(mockSubscribeToPush).toHaveBeenCalledTimes(1);
  });

  it("notifications change-failure status switches CS->EN without re-trigger", async () => {
    useI18n.setState({ language: "cs" });
    mockGetExistingSubscription.mockResolvedValue(null);
    mockSubscribeToPush.mockRejectedValue(new Error("SECRET_PUSH_FAILURE"));
    render(<SettingsBody />);
    const toggle = await screen.findByRole("switch", { name: "Notifikace" });
    await waitFor(() => expect(toggle).not.toBeDisabled());
    fireEvent.click(toggle);
    await waitFor(() =>
      expect(screen.getByRole("status").textContent).toBe("Notifikace se nepodařilo změnit. Zkus to prosím znovu."),
    );
    expect(document.body.textContent).not.toContain("SECRET_PUSH_FAILURE");
    act(() => { useI18n.setState({ language: "en" }); });
    await waitFor(() =>
      expect(screen.getByRole("status").textContent).toBe("Could not change notifications. Please try again."),
    );
    expect(mockSubscribeToPush).toHaveBeenCalledTimes(1);
  });
});
