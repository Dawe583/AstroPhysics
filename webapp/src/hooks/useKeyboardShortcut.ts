import { useEffect, useRef } from "react";

const EDITABLE_TAGS = new Set(["INPUT", "TEXTAREA", "SELECT"]);

function isEditableTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  return target.isContentEditable || EDITABLE_TAGS.has(target.tagName);
}

export function useKeyboardShortcut(combo: string, handler: () => void): void {
  const handlerRef = useRef(handler);

  useEffect(() => {
    handlerRef.current = handler;
  }, [handler]);

  useEffect(() => {
    const parts = combo.toLowerCase().split("+").filter(Boolean);
    const key = parts[parts.length - 1];
    const needMod = parts.includes("mod");
    const needShift = parts.includes("shift");
    const needAlt = parts.includes("alt");
    // Shifted characters (napr. "?" na US/CZ klavesnici) vyzaduji Shift pro
    // vznik znaku, takze shiftKey===false by je nikdy nespustil. U techto
    // klaves rozhoduje samotny event.key, stav Shiftu se nekontroluje.
    const isShiftedChar = key.length === 1 && !/[a-z0-9]/i.test(key);

    const onKeyDown = (event: KeyboardEvent) => {
      const mod = event.metaKey || event.ctrlKey;
      if (needMod !== mod) return;
      if (!isShiftedChar && needShift !== event.shiftKey) return;
      if (needAlt !== event.altKey) return;
      if (event.key.toLowerCase() !== key) return;
      if (event.repeat || event.isComposing || isEditableTarget(event.target)) return;
      event.preventDefault();
      handlerRef.current();
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [combo]);
}
