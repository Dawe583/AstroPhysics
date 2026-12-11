export const OSCILLATOR_PERIOD = 2 * Math.PI;

interface State {
  x: number;
  v: number;
}

interface Approximation extends State {
  error: number;
}

export interface OscillatorSample {
  t: number;
  exactX: number;
  euler: Approximation;
  rk4: Approximation;
}

const derivative = ({ x, v }: State): State => ({ x: v, v: -x });

function advance(state: State, slope: State, step: number): State {
  return { x: state.x + step * slope.x, v: state.v + step * slope.v };
}

function rk4Step(state: State, step: number): State {
  const k1 = derivative(state);
  const k2 = derivative(advance(state, k1, step / 2));
  const k3 = derivative(advance(state, k2, step / 2));
  const k4 = derivative(advance(state, k3, step));
  return advance(state, {
    x: k1.x + 2 * k2.x + 2 * k3.x + k4.x,
    v: k1.v + 2 * k2.v + 2 * k3.v + k4.v,
  }, step / 6);
}

function measure(state: State, exactX: number, exactV: number): Approximation {
  return { ...state, error: Math.hypot(state.x - exactX, state.v - exactV) };
}

/** Oscilátor v bezrozměrných souřadnicích: x′ = v, v′ = −x. */
export function compareOscillator(count: number): { step: number; samples: OscillatorSample[] } {
  if (!Number.isInteger(count) || count < 1) throw new RangeError("Počet kroků musí být kladné celé číslo.");

  const step = OSCILLATOR_PERIOD / count;
  const samples: OscillatorSample[] = [];
  let euler: State = { x: 1, v: 0 };
  let rk4 = euler;

  for (let n = 0; n <= count; n++) {
    const t = n * step;
    const exactX = Math.cos(t);
    const exactV = -Math.sin(t);
    samples.push({ t, exactX, euler: measure(euler, exactX, exactV), rk4: measure(rk4, exactX, exactV) });
    if (n === count) break;
    euler = advance(euler, derivative(euler), step);
    rk4 = rk4Step(rk4, step);
  }
  return { step, samples };
}
