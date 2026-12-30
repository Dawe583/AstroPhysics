// Treat unavailable hardware hints as unknown, not as low memory.
export function pixelRatio(width: number, height: number, limit: number) {
  const memory = (navigator as Navigator & { deviceMemory?: number })
    .deviceMemory;
  const modest =
    (memory !== undefined && memory <= 4) ||
    (navigator.hardwareConcurrency > 0 && navigator.hardwareConcurrency <= 4);
  const budget = modest ? 1200000 : 2400000;
  return Math.min(
    devicePixelRatio,
    modest ? 1.25 : limit,
    Math.sqrt(budget / Math.max(1, width * height)),
  );
}
