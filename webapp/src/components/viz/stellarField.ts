/** Percentages of the plot's interior, not the page or the available stars' range. */
export function projectStar(temperature: number, luminosity: number) {
  return {
    x: 100 * (35000 - temperature) / (35000 - 2000),
    y: 100 * Math.log10(300000 / luminosity) / Math.log10(300000 / 0.0001),
  };
}

/** Hit-test in screen pixels. Changing aspect ratio should not distort the hit area. */
export function closestStar(points: readonly { x: number; y: number }[], x: number, y: number, width: number, height: number) {
  let nearest = 0;
  let distance = Infinity;
  for (const [i, p] of points.entries()) {
    const d = ((p.x - x) * width) ** 2 + ((p.y - y) * height) ** 2;
    if (d < distance) { nearest = i; distance = d; }
  }
  return nearest;
}

export function stepStar(key: string, index: number, length: number) {
  switch (key) {
    case "Home": return 0;
    case "End": return length - 1;
    case "ArrowUp":
    case "ArrowRight": return Math.min(length - 1, index + 1);
    case "ArrowDown":
    case "ArrowLeft": return Math.max(0, index - 1);
    case "PageUp": return Math.min(length - 1, index + 10);
    case "PageDown": return Math.max(0, index - 10);
    default: return null;
  }
}
