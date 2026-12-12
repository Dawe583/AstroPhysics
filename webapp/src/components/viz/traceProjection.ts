/** Padded display ticks for dimensionless relative flux. Never clip a sample. */
export function fluxTicks(values: readonly number[]) {
  const low = Math.min(...values);
  const high = Math.max(...values);
  const span = high - low;
  if (!span) return [-2, -1, 0, 1, 2].map(n => Number((low + n / 1000).toFixed(3)));
  const target = Math.max(0.001, span * 1.1 / 4.5);
  const base = 10 ** Math.floor(Math.log10(target));
  const step = ([1, 2, 5].find(n => n * base >= target) ?? 10) * base;
  const first = Math.floor((low - span * 0.05) / step);
  const last = Math.ceil((high + span * 0.05) / step);
  return Array.from({ length: last - first + 1 }, (_, i) => Number(((first + i) * step).toFixed(3)));
}

/** The model reports a discrete grid, which may not include a line centre. */
export function nearestSample(grid: readonly number[], target: number) {
  return grid.reduce((best, value, i) =>
    Math.abs(value - target) < Math.abs(grid[best] - target) ? i : best, 0);
}

/** Navigate contiguous flags; the independent period estimator retains its own grouping rule. */
export function nextDip(flags: readonly number[], current: number, direction: -1 | 1) {
  const starts = flags.filter((sample, i) => !i || sample !== flags[i - 1] + 1);
  if (!starts.length) return current;
  if (direction === -1) starts.reverse();
  return starts.find(index => (index - current) * direction > 0) ?? starts[0];
}
