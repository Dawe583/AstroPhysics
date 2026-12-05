export interface RoadmapRadarPoint {
  oblast: string;
  pokrok: number;
}

const SIZE = 280;
const CENTER = SIZE / 2;
const RADIUS = 104;

function at(index: number, count: number, ratio: number): { x: number; y: number } {
  const angle = (Math.PI * 2 * index) / count - Math.PI / 2;
  return { x: CENTER + Math.cos(angle) * RADIUS * ratio, y: CENTER + Math.sin(angle) * RADIUS * ratio };
}

function ring(count: number, ratio: number): string {
  return Array.from({ length: count }, (_, i) => {
    const p = at(i, count, ratio);
    return `${p.x.toFixed(2)},${p.y.toFixed(2)}`;
  }).join(" ");
}

export default function RoadmapRadar({ data }: { data: RoadmapRadarPoint[] }) {
  const points = data.map((d) => ({ ...d, pokrok: Math.max(0, Math.min(100, d.pokrok)) }));
  const count = points.length;
  const shape = points
    .map((d, i) => {
      const p = at(i, count, d.pokrok / 100);
      return `${p.x.toFixed(2)},${p.y.toFixed(2)}`;
    })
    .join(" ");

  return (
    <figure className="m-0">
      {count >= 3 && (
        <svg
          viewBox={`0 0 ${SIZE} ${SIZE}`}
          role="img"
          aria-label="Radar pokroku podle fyzikálních oblastí"
          className="mx-auto block h-auto w-full max-w-[280px]"
        >
          {[0.25, 0.5, 0.75, 1].map((ratio) => (
            <polygon
              key={ratio}
              points={ring(count, ratio)}
              fill="none"
              stroke="color-mix(in srgb, var(--nm-muted) 30%, transparent)"
              strokeWidth={1}
            />
          ))}
          {points.map((d, i) => {
            const edge = at(i, count, 1);
            const label = at(i, count, 1.18);
            const anchor = Math.abs(label.x - CENTER) < 8 ? "middle" : label.x > CENTER ? "start" : "end";
            return (
              <g key={d.oblast}>
                <line
                  x1={CENTER}
                  y1={CENTER}
                  x2={edge.x}
                  y2={edge.y}
                  stroke="color-mix(in srgb, var(--nm-muted) 30%, transparent)"
                  strokeWidth={1}
                />
                <text
                  x={label.x}
                  y={label.y}
                  textAnchor={anchor}
                  dominantBaseline="middle"
                  fontSize={11}
                  fill="var(--nm-muted)"
                >
                  {d.oblast}
                </text>
              </g>
            );
          })}
          <polygon
            points={shape}
            fill="var(--nm-accent)"
            fillOpacity={0.25}
            stroke="var(--nm-accent)"
            strokeWidth={2}
          />
        </svg>
      )}
      <figcaption className="sr-only">
        <table>
          <caption>Pokrok podle oblastí</caption>
          <thead>
            <tr>
              <th scope="col">Oblast</th>
              <th scope="col">Pokrok (%)</th>
            </tr>
          </thead>
          <tbody>
            {points.map((d) => (
              <tr key={d.oblast}>
                <th scope="row">{d.oblast}</th>
                <td>{d.pokrok}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </figcaption>
    </figure>
  );
}
