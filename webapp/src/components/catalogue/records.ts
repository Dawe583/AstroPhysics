import { startTransition, useLayoutEffect, useOptimistic, useRef } from "react";
import { useSearchParams } from "react-router-dom";

type RecordKind = "planet" | "event";

/** Resolve against catalogue order, not the current table sort. Stepping is one history entry. */
export function useCatalogueRecord<T extends { id: string }>(kind: RecordKind, catalogue: readonly T[]) {
  const [params, setParams] = useSearchParams();
  // Keep the controlled picker in step with rapid arrow keys while the router commits the URL.
  const [id, showSelection] = useOptimistic(params.get(kind));
  const match = catalogue.find(row => row.id === id);
  const select = (nextId: string) => {
    const next = new URLSearchParams(params);
    next.set(kind, nextId);
    startTransition(() => {
      showSelection(nextId);
      setParams(next, { replace: true, preventScrollReset: true });
    });
  };

  // Only an explicit row/bar jump moves focus. Measure after the invalid-link notice disappears.
  const focusReader = useRef(false);
  const inspect = (nextId: string) => {
    focusReader.current = true;
    select(nextId);
  };
  useLayoutEffect(() => {
    if (!focusReader.current) return;
    focusReader.current = false;
    const panel = document.getElementById(kind === "planet" ? "orbit-record" : "gw-detail");
    panel?.focus({ preventScroll: true });
    panel?.scrollIntoView?.({ block: "start", behavior: "instant" });
  });
  return { selected: match ?? catalogue[0], invalidLink: id !== null && !match, select, inspect };
}

export function recordRowId(kind: RecordKind, id: string) {
  return `${kind}-row-${id.replaceAll(" ", "-")}`;
}

/** Keep published small uncertainties in decimal notation without inventing significant digits. */
export function orbitDecimal(value: number): string {
  const raw = String(value);
  if (!raw.includes("e")) return raw;
  const [coefficient = "", exponentText = "0"] = raw.split("e");
  const exponent = Number(exponentText);
  const negative = coefficient.startsWith("-");
  const unsigned = negative ? coefficient.slice(1) : coefficient;
  const point = unsigned.indexOf(".");
  const decimalIndex = (point < 0 ? unsigned.length : point) + exponent;
  const digits = unsigned.replace(".", "");
  const decimal = decimalIndex <= 0
    ? `0.${"0".repeat(-decimalIndex)}${digits}`
    : decimalIndex >= digits.length
      ? `${digits}${"0".repeat(decimalIndex - digits.length)}`
      : `${digits.slice(0, decimalIndex)}.${digits.slice(decimalIndex)}`;
  return `${negative ? "-" : ""}${decimal}`;
}
