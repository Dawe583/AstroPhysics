function Shadow({ en }: { en: boolean }) {
  // Put the two lengths side by side, not on top of a mock observation.
  const unit = 12; // GM/c² in drawing units
  return <>
    <path d="M12 80H308 M65 44V116 M208 8V152" className="plate-guide" />
    {[
      { x: 65, radius: 2 * unit, label: en ? "Horizon" : "Horizont" },
      { x: 208, radius: Math.sqrt(27) * unit, label: en ? "Shadow" : "Stín" },
    ].map(({ x, radius, label }) => (
      <g key={x}>
        <circle cx={x} cy="80" r={radius} className="plate-disc" />
        <path d={`M${x} 80h${radius}m0 -5v10`} />
        <circle cx={x} cy="80" r="2" fill="currentColor" />
        <text x={x} y="174">{label}</text>
      </g>
    ))}
  </>;
}

function Throat() {
  return <>
    <path d="M16 90H304 M160 24V156" className="plate-guide" />
    {/* A schematic flared surface, not a reconstruction of a metric. */}
    <g className="plate-wire">
      {Array.from({ length: 13 }, (_, i) => {
        const radius = 24 + 48 * ((i - 6) / 6) ** 2;
        return <ellipse key={i} cx={40 + i * 20} cy="90" rx={radius / 4} ry={radius} />;
      })}
      {[-1, -0.75, -0.4, 0.4, 0.75, 1].map(f => (
        <path key={f} d={`M40 ${90 + f * 72} Q160 ${90 - f * 24} 280 ${90 + f * 72}`} />
      ))}
    </g>
    <ellipse cx="160" cy="90" rx="6" ry="24" />
    <path d="M160 90V66l16 -34h18" />
    <text x="210" y="37">r₀</text>
  </>;
}

function Rotation() {
  // x runs from r to 2r; a fixed enclosed mass gives v(x)/v(r) = √(r/x).
  const falling = Array.from({ length: 25 }, (_, i) =>
    [48 + 8 * i, 144 - 112 / Math.sqrt(1 + i / 24)].join(",")).join(" ");
  return <>
    <path d="M48 22V144H294 M240 22V144" className="plate-guide" />
    <path d="M48 32H240" />
    <polyline points={falling} strokeDasharray="6 5" stroke="var(--nm-text)" />
    <circle cx="48" cy="32" r="3" fill="currentColor" />
    <circle cx="240" cy="32" r="3" fill="currentColor" />
    <text x="48" y="167">r</text><text x="240" y="167">2r</text>
    <text x="266" y="37">v</text><text x="274" y="70">v/√2</text>
  </>;
}

export function AtlasPlate({ kind, en }: { kind: "black-hole" | "wormhole" | "dark-matter"; en: boolean }) {
  // The caption and equations supply the same information as the diagram.
  return (
    <svg viewBox="0 0 320 184" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2">
      {kind === "black-hole" ? <Shadow en={en} /> : kind === "wormhole" ? <Throat /> : <Rotation />}
    </svg>
  );
}
