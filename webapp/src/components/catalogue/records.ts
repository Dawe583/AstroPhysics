export function recordRowId(kind: "planet" | "event", id: string) {
  return `${kind}-row-${id.replaceAll(" ", "-")}`;
}

/** Activating a row is an explicit jump to its reader; stepping inside it keeps focus in place. */
export function focusRecord(id: string) {
  const panel = document.getElementById(id);
  panel?.focus({ preventScroll: true });
  panel?.scrollIntoView?.({ block: "start", behavior: "instant" });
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
