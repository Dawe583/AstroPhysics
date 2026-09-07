import { useEffect, useRef } from "react";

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

    const onKeyDown = (event: KeyboardEvent) => {
      const mod = event.metaKey || event.ctrlKey;
      if (needMod !== mod) return;
      if (needShift !== event.shiftKey) return;
      if (needAlt !== event.altKey) return;
      if (event.key.toLowerCase() !== key) return;
      event.preventDefault();
      handlerRef.current();
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [combo]);
}
