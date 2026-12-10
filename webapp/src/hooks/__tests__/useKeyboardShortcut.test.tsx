import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { useKeyboardShortcut } from "../useKeyboardShortcut";

function Harness({ onQuestion, onN }: { onQuestion: () => void; onN: () => void }) {
  useKeyboardShortcut("?", onQuestion);
  useKeyboardShortcut("n", onN);
  return <input aria-label="pole" />;
}

function setup() {
  const onQuestion = vi.fn();
  const onN = vi.fn();
  render(<Harness onQuestion={onQuestion} onN={onN} />);
  return { onQuestion, onN };
}

describe("useKeyboardShortcut", () => {
  it('fires "?" when produced with Shift (event.key match, shift ignored for shifted chars)', () => {
    const { onQuestion } = setup();
    fireEvent.keyDown(window, { key: "?", shiftKey: true });
    expect(onQuestion).toHaveBeenCalledTimes(1);
  });

  it('fires "?" also without Shift (layouts where "?" needs no Shift)', () => {
    const { onQuestion } = setup();
    fireEvent.keyDown(window, { key: "?", shiftKey: false });
    expect(onQuestion).toHaveBeenCalledTimes(1);
  });

  it('keeps plain-letter guard: "n" with Shift does not fire, without Shift fires', () => {
    const { onN } = setup();
    fireEvent.keyDown(window, { key: "N", shiftKey: true });
    expect(onN).not.toHaveBeenCalled();
    fireEvent.keyDown(window, { key: "n", shiftKey: false });
    expect(onN).toHaveBeenCalledTimes(1);
  });

  it("does not fire from editable targets", () => {
    const { onQuestion, onN } = setup();
    const input = screen.getByLabelText("pole");
    fireEvent.keyDown(input, { key: "?", shiftKey: true });
    fireEvent.keyDown(input, { key: "n", shiftKey: false });
    expect(onQuestion).not.toHaveBeenCalled();
    expect(onN).not.toHaveBeenCalled();
  });

  it("does not fire while composing or on key repeat", () => {
    const { onQuestion } = setup();
    const composing = new KeyboardEvent("keydown", { key: "?", shiftKey: true, bubbles: true });
    Object.defineProperty(composing, "isComposing", { value: true });
    window.dispatchEvent(composing);
    fireEvent.keyDown(window, { key: "?", shiftKey: true, repeat: true });
    expect(onQuestion).not.toHaveBeenCalled();
  });
});
