import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { useI18n } from "@/lib/i18n/store";
import { exportState, STORAGE_KEY, useDashboard } from "@/store";
import SettingsPage from "../SettingsPage";

const backup = STORAGE_KEY + ".pre-restore";
const note = (title: string) => ({ id: title, title, content: "", date: "2026-12-13", tags: [], pinned: false });
const incoming = (title: string) => JSON.stringify({ notes: [note(title)] });
const titles = () => useDashboard.getState().notes.map((n) => n.title);
const pick = (title: string) => {
  const input = document.querySelector<HTMLInputElement>('input[type="file"][accept=".json"]')!;
  fireEvent.change(input, { target: { files: [new File([incoming(title)], title + ".json")] } });
};

// Wait for the actual asynchronous FileReader, including any abort triggered by the UI.
function readFile(title: string) {
  const original = FileReader.prototype.readAsText;
  return new Promise<void>((done) => {
    const spy = vi.spyOn(FileReader.prototype, "readAsText").mockImplementationOnce(function (this: FileReader, blob) {
      spy.mockRestore();
      this.addEventListener("loadend", () => done(), { once: true });
      original.call(this, blob);
    });
    pick(title);
  });
}

beforeEach(() => {
  localStorage.clear();
  useI18n.setState({ language: "cs" });
  useDashboard.setState({ ...useDashboard.getInitialState(), notes: [note("original")] });
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  localStorage.clear();
  useI18n.setState({ language: "cs" });
  useDashboard.setState(useDashboard.getInitialState());
});

it.each(["cs", "en"] as const)("offers recovery immediately after the first dashboard import (%s)", async (language) => {
  const en = language === "en";
  useI18n.setState({ language });
  const button = { name: en ? "Restore from backup" : "Obnovit ze zálohy" };
  const confirm = vi.spyOn(window, "confirm").mockReturnValueOnce(false).mockReturnValueOnce(true);
  const original = exportState();
  render(<SettingsPage />);
  expect(screen.queryByRole("button", button)).toBeNull();
  await act(async () => { await readFile("imported"); });
  expect(titles()).toEqual(["imported"]);
  expect(localStorage.getItem(backup)).toBe(original);
  const restore = screen.queryByRole("button", button);
  expect(restore).not.toBeNull();
  fireEvent.click(restore!);
  expect(titles()).toEqual(["imported"]);
  fireEvent.click(restore!);
  expect(confirm).toHaveBeenCalledTimes(2);
  // Hydration can reorder fields within a record; the recovery file itself must remain byte-identical.
  expect(JSON.parse(exportState())).toEqual(JSON.parse(original));
  expect(localStorage.getItem(backup)).toBe(original);
  expect(screen.getByRole("status").textContent).toBe(en ? "Data was restored from backup." : "Data byla obnovena ze zálohy.");
});

it.each(["leave", "reset", "restore"] as const)("does not let a pending import outlive %s", async (action) => {
  vi.spyOn(window, "confirm").mockReturnValue(true);
  const original = exportState();
  if (action === "restore") localStorage.setItem(backup, incoming("recovered"));
  const page = render(<SettingsPage />);
  const pending = readFile("too late");
  if (action === "leave") page.unmount();
  else fireEvent.click(screen.getByRole("button", { name: action === "reset" ? "Resetovat vše" : "Obnovit ze zálohy" }));
  const afterAction = exportState();
  if (action === "restore") expect(titles()).toEqual(["recovered"]);
  if (action === "reset") expect(localStorage.getItem(backup)).toBe(original);
  const saved = localStorage.getItem(backup);
  await act(async () => { await pending; });
  expect(titles()).not.toContain("too late");
  expect(exportState()).toBe(afterAction);
  expect(localStorage.getItem(backup)).toBe(saved);
});

it("only accepts the current file, even if an old load or error callback is delivered late", () => {
  class DelayedReader {
    static queue: DelayedReader[] = [];
    result = "";
    onload?: () => void;
    onerror?: () => void;
    onabort?: () => void;
    abort() { this.onabort?.(); }
    readAsText() { DelayedReader.queue.push(this); }
    finish(title: string) { this.result = incoming(title); this.onload?.(); }
  }
  vi.stubGlobal("FileReader", DelayedReader);
  const original = exportState();
  render(<SettingsPage />);
  pick("old");
  pick("new");
  const [old, latest] = DelayedReader.queue;
  act(() => latest.finish("new"));
  act(() => { old.finish("old"); old.onerror?.(); });
  expect(titles()).toEqual(["new"]);
  expect(localStorage.getItem(backup)).toBe(original);
  expect(screen.getByRole("status").textContent).toBe("Import proběhl v pořádku.");
});

it("cancels the old read when reopening the picker, even without a new selection", async () => {
  render(<SettingsPage />);
  const pending = readFile("too late");
  fireEvent.click(screen.getByRole("button", { name: "Importovat data" }));
  await act(async () => { await pending; });
  expect(titles()).toEqual(["original"]);
  expect(localStorage.getItem(backup)).toBeNull();
});

it("reports a synchronous read failure and accepts a subsequent file", async () => {
  render(<SettingsPage />);
  const read = vi.spyOn(FileReader.prototype, "readAsText").mockImplementationOnce(() => {
    throw new DOMException("unavailable", "NotReadableError");
  });
  pick("unreadable");
  read.mockRestore();
  expect(screen.queryByRole("status")?.textContent).toBe("Import se nezdařil.");
  expect(localStorage.getItem(backup)).toBeNull();
  await act(async () => { await readFile("next"); });
  expect(titles()).toEqual(["next"]);
});
