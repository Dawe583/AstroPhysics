import { useCallback, useState } from "react";

export function useLocalStorage<T>(key: string, initial: T): [T, (value: T | ((prev: T) => T)) => void] {
  const [value, setValue] = useState<T>(() => {
    try {
      const stored = window.localStorage.getItem(key);
      return stored !== null ? (JSON.parse(stored) as T) : initial;
    } catch {
      return initial;
    }
  });

  const set = useCallback(
    (next: T | ((prev: T) => T)) => {
      try {
        setValue((prev) => {
          const resolved = typeof next === "function" ? (next as (p: T) => T)(prev) : next;
          window.localStorage.setItem(key, JSON.stringify(resolved));
          return resolved;
        });
      } catch {
        setValue((prev) => (typeof next === "function" ? (next as (p: T) => T)(prev) : next));
      }
    },
    [key],
  );

  return [value, set];
}
