import { useId } from "react";

/** The same ringed lens is used for the wordmark and the Menu key. */
export function Orb({ menu = false }: { menu?: boolean }) {
  const id = useId();
  const fill = (name: string) => `url(#${id}-${name})`;
  return (
    <svg
      aria-hidden="true"
      className="observatory-orb"
      width={38}
      height={38}
      viewBox={menu ? "-32 -32 64 64" : "-41 -41 82 82"}
      fill="none"
    >
      <defs>
        <radialGradient id={id + "-body"} cx=".43" cy=".35" r=".69">
          <stop stopColor="var(--orbit-mid)" />
          <stop offset=".56" stopColor="var(--orbit-deep)" />
          <stop offset=".83" stopColor="var(--orbit-mid)" />
          <stop offset=".95" stopColor="var(--orbit-light)" />
          <stop offset="1" stopColor="var(--orbit-mid)" />
        </radialGradient>
        <linearGradient id={id + "-shine"} x1="0" y1="0" x2=".28" y2="1">
          <stop stopColor="white" stopOpacity=".94" />
          <stop offset=".4" stopColor="var(--orbit-light)" stopOpacity=".55" />
          <stop offset="1" stopColor="white" stopOpacity="0" />
        </linearGradient>
        <linearGradient id={id + "-ring"}>
          <stop stopColor="var(--orbit-light)" />
          <stop offset=".24" stopColor="white" />
          <stop offset=".63" stopColor="var(--orbit-light)" stopOpacity=".5" />
          <stop offset="1" stopColor="white" />
        </linearGradient>
      </defs>
      <g transform="rotate(-26)">
        <path
          d="M-39 0a39 11 0 1 1 78 0"
          stroke={fill("ring")}
          strokeWidth="1.6"
        />
        <circle
          r="30"
          fill={fill("body")}
          stroke={fill("ring")}
          strokeWidth="1.15"
        />
        <path
          d="M-26 -8C-20 -34 17 -36 25 -10C12 -3 -12 -3 -26 -8Z"
          fill={fill("shine")}
        />
        <path
          d="M-19 -19Q-8 -30 6 -26"
          stroke="white"
          strokeOpacity=".83"
          strokeLinecap="round"
          strokeWidth="1.5"
        />
        <path
          d="M-20 18Q-1 35 20 18"
          stroke="var(--orbit-light)"
          strokeWidth="1.2"
          strokeOpacity=".55"
        />
        {menu ? (
          <path
            d="M-39 0Q-39 9 -15 12M15 12Q39 9 39 0"
            stroke={fill("ring")}
            strokeWidth="1.35"
          />
        ) : (
          <path
            d="M-39 0a39 11 0 0 0 78 0"
            stroke={fill("ring")}
            strokeWidth="3.5"
          />
        )}
        <circle cx="-33" cy="6.4" r={menu ? 2 : 3.25} fill="white" />
      </g>
      {menu ? (
        <g fill="#fff" className="orb-glyph">
          <rect x="-11" y="-11" width="9" height="9" rx="3" />
          <rect x="-11" y="2" width="9" height="9" rx="3" />
          <rect x="2" y="2" width="9" height="9" rx="3" />
          <path d="M6.5 -13Q7 -7 13 -6.5Q7 -6 6.5 0Q6 -6 0 -6.5Q6 -7 6.5 -13Z" />
        </g>
      ) : (
        <path
          d="M20 -34Q21 -26 28 -25Q21 -24 20 -16Q19 -24 12 -25Q19 -26 20 -34Z"
          fill="white"
        />
      )}
    </svg>
  );
}
