export function PhaseDisc({
  fraction,
  waning = false,
}: {
  fraction: number;
  waning?: boolean;
}) {
  const x = 1 - 2 * fraction;
  return (
    <svg className="phase-disc" viewBox="0 0 100 100" aria-hidden="true">
      <circle
        cx="50"
        cy="50"
        r="49"
        fill="#192132"
        stroke="#71819c"
        strokeWidth="1.6"
      />
      <path
        transform={waning ? "translate(100 0) scale(-1 1)" : undefined}
        fill="#fcf8ee"
        d={`M50 1 A49 49 0 0 1 50 99 A${Math.abs(x * 49)} 49 0 0 ${Number(x < 0)} 50 1`}
      />
      <image
        href="/moon/disc.webp"
        width="100"
        height="100"
        style={{ mixBlendMode: "multiply" }}
      />
    </svg>
  );
}
