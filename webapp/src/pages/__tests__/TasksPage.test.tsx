import { MemoryRouter } from "react-router-dom";
import { act, fireEvent, render } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import TasksPage from "../TasksPage";

class FailingFileReader {
  onload: ((event: ProgressEvent<FileReader>) => void) | null = null;
  onerror: ((event: ProgressEvent<FileReader>) => void) | null = null;
  result: string | ArrayBuffer | null = null;

  readAsText() {
    setTimeout(() => {
      this.onerror?.({} as ProgressEvent<FileReader>);
    }, 0);
  }
}

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("TasksPage import failure", () => {
  it("alerts a failure message when FileReader fails to read the import file", async () => {
    const alertSpy = vi.fn();
    vi.stubGlobal("alert", alertSpy);
    vi.stubGlobal("FileReader", FailingFileReader);

    const { container } = render(<MemoryRouter initialEntries={["/tasks"]}><TasksPage /></MemoryRouter>);
    const input = container.querySelector<HTMLInputElement>('input[type="file"]');
    expect(input).not.toBeNull();

    fireEvent.change(input!, {
      target: { files: [new File(["{}"], "tasks.json", { type: "application/json" })] },
    });
    await act(async () => {
      await new Promise((r) => setTimeout(r, 10));
    });

    expect(alertSpy).toHaveBeenCalledWith(expect.stringMatching(/Import se nezdařil/));
  });
});
