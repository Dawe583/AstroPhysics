import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { SettingsBody } from "../SettingsModal";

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
});
