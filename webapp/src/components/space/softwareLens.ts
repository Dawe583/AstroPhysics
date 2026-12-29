/** Canvas 2D approximation of the studio's two disk images. Cache the
 * projection when paused or playing. Only the emission varies with time. */
export function softwareLens(context: CanvasRenderingContext2D) {
  const { canvas } = context;
  const colours = new Uint8ClampedArray(1024 * 3);
  for (let n = 0; n < 1024; n++) {
    const light = n / 225;
    for (let c = 0; c < 3; c++) {
      const energy =
        [1, 0.51, 0.22][c] * light +
        [0.49, 0.65, 0.72][c] * light * light * 0.45;
      colours[n * 3 + c] = 250 * (1 - Math.exp(-1.55 * energy));
    }
  }

  let image: ImageData;
  let intensity: Float32Array, phase: Float32Array, rate: Float32Array;
  let previous = "";
  function project(tilt: number, spin: number, zoom: number) {
    const { width, height } = canvas;
    const pixels = width * height;
    if (!image || image.width !== width || image.height !== height) {
      image = context.createImageData(width, height);
      intensity = new Float32Array(pixels);
      phase = new Float32Array(pixels);
      rate = new Float32Array(pixels);
    }
    const scale = 4.85 / (height * zoom);
    // Suppress rings that would be narrower than two pixels when seen edge-on.
    const detail = Math.min(1, (tilt / scale) * 0.045);
    for (let i = 0; i < pixels; i++) {
      const u = ((i % width) + 0.5 - width / 2) * scale;
      const v = (height / 2 - Math.floor(i / width) - 0.5) * scale;
      const x = 0.985 * u - 0.172 * v,
        y = 0.172 * u + 0.985 * v;
      const radius = Math.sqrt(x * x + y * y);
      const bend = Math.exp(-0.58 * x * x);
      const h = (y - (y > 0 ? 1 : -0.86) * bend) / (tilt + 0.09 * bend);
      const k = (y + 0.15 * bend) / tilt;
      const near = Math.sqrt(x * x + k * k);
      const foreground = y < -0.1 * bend && near > 1.02;
      const r = foreground ? near : Math.sqrt(x * x + h * h);
      const angle = Math.atan2(foreground ? k : Math.abs(h), x);
      const red = (1 + ((0.16 + 0.27 * spin) * x) / Math.max(0.5, radius)) ** 2;
      const delta = Math.abs(radius - 1);
      const ring = 0.82 * Math.exp(-137 * delta) + 0.16 * Math.exp(-13 * delta);
      const exposure = foreground ? 1 : radius < 1 ? 0 : y > 0 ? 1 : 0.44;
      const emission =
        Math.min(1, Math.max(0, (r - 1.02) * 6)) *
        Math.exp(-0.86 * Math.max(0, r - 1.3));
      const bands =
        0.54 +
        0.16 * Math.sin(23 * r + 1.7 * Math.sin(9 * r)) +
        detail * (0.12 * Math.sin(52 * r + angle) + 0.09 * Math.cos(91 * r));
      const haze =
        radius < 1
          ? 0
          : 0.13 * Math.exp(-Math.abs(y) * 2.1 - Math.abs(x) * 0.52);
      intensity[i] =
        haze +
        red * (ring + exposure * emission * (0.18 + 1.9 * bands * bands));
      phase[i] = angle * 3 + r * 15 + Math.sin(r * 38);
      rate[i] = (3 * (0.38 + spin)) / Math.max(1, r ** 1.5);
    }
  }
  return (time: number, tilt: number, spin: number, zoom: number) => {
    const key = [canvas.width, canvas.height, tilt, spin, zoom].join("/");
    if (key !== previous) {
      project(tilt, spin, zoom);
      previous = key;
    }
    const { data } = image;
    for (let i = 0; i < intensity.length; i++) {
      const a = phase[i] - rate[i] * time;
      const light =
        intensity[i] * (1 + 0.26 * Math.sin(a) + 0.16 * Math.cos(3 * a));
      const n = Math.min(1023, Math.round(225 * light)) * 3;
      data[4 * i] = 4 + colours[n];
      data[4 * i + 1] = 7 + colours[n + 1];
      data[4 * i + 2] = 14 + colours[n + 2];
      data[4 * i + 3] = 255;
    }
    context.putImageData(image, 0, 0);
  };
}
