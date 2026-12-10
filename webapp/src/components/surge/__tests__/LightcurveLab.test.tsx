import { act, fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { LightcurveLab } from "../LightcurveLab";
import { SAMPLE_CSV } from "@/lib/surge";

// jsdom rendering fails in recharts ResponsiveContainer (ResizeObserver mock is
// not a constructor), so stub recharts minimally; this test only covers file IO.
vi.mock("recharts", () => ({
  ResponsiveContainer: () => null,
  LineChart: () => null,
  Line: () => null,
  XAxis: () => null,
  YAxis: () => null,
  Tooltip: () => null,
}));

const ERROR_TEXT = "Soubor se nepodařilo načíst. Zkus jiný soubor.";

function failingFile() {
  const file = new File(["ignored"], "bad.csv", { type: "text/csv" });
  vi.spyOn(file, "text").mockRejectedValue(new Error("read failed"));
  return file;
}

async function flush() {
  await act(async () => {
    await Promise.resolve();
    await new Promise((r) => setTimeout(r, 0));
  });
}

describe("LightcurveLab file load failure", () => {
  it("shows a status message, keeps the CSV unchanged and reports no unhandled rejection", async () => {
    const rejections: unknown[] = [];
    const onUnhandled = (e: PromiseRejectionEvent) => rejections.push(e.reason);
    // See FocusTimer.test.tsx: jsdom does not bridge to window events here.
    const onProcessUnhandled = (reason: unknown) => rejections.push(reason);
    window.addEventListener("unhandledrejection", onUnhandled);
    process.on("unhandledRejection", onProcessUnhandled);
    try {
      const { container } = render(<LightcurveLab />);
      const input = container.querySelector<HTMLInputElement>('input[type="file"]');
      expect(input).not.toBeNull();
      fireEvent.change(input!, { target: { files: [failingFile()] } });
      await flush();

      expect(screen.getByRole("status")).toHaveTextContent(ERROR_TEXT);
      expect(screen.getByLabelText("CSV data světelné křivky")).toHaveValue(SAMPLE_CSV);
      expect(rejections).toEqual([]);
    } finally {
      window.removeEventListener("unhandledrejection", onUnhandled);
      process.removeListener("unhandledRejection", onProcessUnhandled);
    }
  });

  it("clears the error after a subsequent successful load", async () => {
    const { container } = render(<LightcurveLab />);
    const input = container.querySelector<HTMLInputElement>('input[type="file"]');
    expect(input).not.toBeNull();

    fireEvent.change(input!, { target: { files: [failingFile()] } });
    await flush();
    expect(screen.getByRole("status")).toHaveTextContent(ERROR_TEXT);

    const goodCsv = "1,20\n2,21";
    const goodFile = new File([goodCsv], "good.csv", { type: "text/csv" });
    fireEvent.change(input!, { target: { files: [goodFile] } });
    await flush();

    expect(screen.queryByRole("status")).toBeNull();
    expect(screen.getByLabelText("CSV data světelné křivky")).toHaveValue(goodCsv);
    expect(screen.queryByText("Zobrazena jsou vzorová data — nahraj vlastní CSV nebo data uprav.")).toBeNull();
  });

  it("labels the initial sample data and hides the label after a manual edit", async () => {
    render(<LightcurveLab />);
    expect(screen.getByText("Zobrazena jsou vzorová data — nahraj vlastní CSV nebo data uprav.")).toBeInTheDocument();
    fireEvent.change(screen.getByLabelText("CSV data světelné křivky"), {
      target: { value: "1,20\n2,21" },
    });
    await flush();
    expect(screen.queryByText("Zobrazena jsou vzorová data — nahraj vlastní CSV nebo data uprav.")).toBeNull();
  });

  it("clears the error after a manual textarea edit", async () => {
    const { container } = render(<LightcurveLab />);
    const input = container.querySelector<HTMLInputElement>('input[type="file"]');
    expect(input).not.toBeNull();

    fireEvent.change(input!, { target: { files: [failingFile()] } });
    await flush();
    expect(screen.getByRole("status")).toHaveTextContent(ERROR_TEXT);

    fireEvent.change(screen.getByLabelText("CSV data světelné křivky"), {
      target: { value: "1,20\n2,21" },
    });
    await flush();

    expect(screen.queryByRole("status")).toBeNull();
    expect(screen.getByLabelText("CSV data světelné křivky")).toHaveValue("1,20\n2,21");
  });

  it("clears the error when the sample-data button is clicked", async () => {
    const { container } = render(<LightcurveLab />);
    const input = container.querySelector<HTMLInputElement>('input[type="file"]');
    expect(input).not.toBeNull();

    fireEvent.change(input!, { target: { files: [failingFile()] } });
    await flush();
    expect(screen.getByRole("status")).toHaveTextContent(ERROR_TEXT);

    fireEvent.click(screen.getByRole("button", { name: "Vzorová data" }));
    await flush();

    expect(screen.queryByRole("status")).toBeNull();
    expect(screen.getByLabelText("CSV data světelné křivky")).toHaveValue(SAMPLE_CSV);
  });
});
