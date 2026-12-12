import { useI18n } from "@/lib/i18n/store";

export interface RoadmapRadarPoint {
  oblast: string;
  pokrok: number;
}

const SIZE = 300;
const CENTER = SIZE / 2;
const RADIUS = 84;
const LABEL_RATIO = 1.12;
const FONT_SIZE = 11;
const LINE_HEIGHT = 13;
const CHAR_WIDTH = 5.5;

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

function wrapLabel(text: string, maxWidth: number): string[] {
  if (text.length * CHAR_WIDTH <= maxWidth) return [text];
  const lines: string[] = [];
  let current = "";
  const flush = () => {
    if (current) lines.push(current);
    current = "";
  };
  for (const word of text.split(" ")) {
    if (word.length * CHAR_WIDTH > maxWidth) {
      flush();
      const chunks = Math.ceil((word.length * CHAR_WIDTH) / maxWidth);
      const size = Math.ceil(word.length / chunks);
      for (let i = 0; i < word.length; i += size) lines.push(word.slice(i, i + size));
    } else if ((current ? `${current} ${word}` : word).length * CHAR_WIDTH > maxWidth) {
      flush();
      current = word;
    } else {
      current = current ? `${current} ${word}` : word;
    }
  }
  flush();
  return lines;
}

export default function RoadmapRadar({ data }: { data: RoadmapRadarPoint[] }) {
  const { t } = useI18n();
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
      <figcaption className="sr-only left-0 top-0">
        <p>{t("Pokrok podle oblastí:")}</p>
        <ul>
          {points.map((d) => (
            <li key={d.oblast}>{d.oblast}: {d.pokrok}&nbsp;%</li>
          ))}
        </ul>
      </figcaption>
      {count >= 3 && (
        <svg
          viewBox={`0 0 ${SIZE} ${SIZE}`}
          role="img"
          aria-label={t("Radar pokroku podle fyzikálních oblastí")}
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
            const label = at(i, count, LABEL_RATIO);
            const anchor = Math.abs(label.x - CENTER) < 8 ? "middle" : label.x > CENTER ? "start" : "end";
            const room = anchor === "start" ? SIZE - label.x : anchor === "end" ? label.x : Math.min(label.x, SIZE - label.x);
            const lines = wrapLabel(d.oblast, room - 2);
            const firstY = label.y - ((lines.length - 1) * LINE_HEIGHT) / 2;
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
                  fontSize={FONT_SIZE}
                  fill="var(--nm-muted)"
                >
                  {lines.map((line, li) => (
                    <tspan key={li} x={label.x} y={firstY + li * LINE_HEIGHT}>{line}</tspan>
                  ))}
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
    </figure>
  );
}
