function spectrum(data: number[][]) {
  const n = data.length;
  const step = (data[n - 1][0] - data[0][0]) / (n - 1);
  if (
    step <= 0 ||
    data.some(([x], i) => Math.abs(x - data[0][0] - i * step) > step * 0.001)
  )
    return null;
  const mean = data.reduce((s, p) => s + p[1], 0) / n;
  const values = data.map((p) => p[1] - mean);
  const bins = Array.from({ length: Math.floor(n / 2) }, (_, i) => {
    const k = i + 1,
      angle = (2 * Math.PI * k) / n;
    let re = 0,
      im = 0;
    for (let j = 0; j < n; j++) {
      re += values[j] * Math.cos(angle * j);
      im -= values[j] * Math.sin(angle * j);
    }
    return {
      f: k / (step * n),
      a: (Math.hypot(re, im) * (2 * k === n ? 1 : 2)) / n,
    };
  });
  const peak = bins.reduce((a, b) => (a.a > b.a ? a : b));
  return peak.a > 0 ? { bins, peak } : null;
}
self.onmessage = (event: MessageEvent<number[][]>) =>
  self.postMessage(spectrum(event.data));
export {};
