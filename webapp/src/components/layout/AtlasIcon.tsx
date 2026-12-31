import type { ReactNode } from "react";
import type { IconProps, IconType } from "@/lib/icons";

/** A 24-unit engraved line set. The same glyphs travel between rail, dock and drawer. */
function engraving(path: string): IconType {
  return function Engraving({ size = 20, weight, ...props }: IconProps) {
    return (
      <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none"
        stroke="currentColor" strokeWidth={weight === "bold" ? 2 : 1.65}
        strokeLinecap="round" strokeLinejoin="round" {...props}>
        <path d={path} />
      </svg>
    );
  };
}

function plate(children: ReactNode): IconType {
  return function Plate({ size = 20, weight, ...props }: IconProps) {
    return (
      <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none"
        stroke="currentColor" strokeWidth={weight === "bold" ? 2 : 1.65}
        strokeLinecap="round" strokeLinejoin="round" {...props}>
        {children}
      </svg>
    );
  };
}

export const AtlasIcon = {
  network: engraving("M6 6a2 2 0 1 1-4 0 2 2 0 1 1 4 0M22 8a2 2 0 1 1-4 0 2 2 0 1 1 4 0M14 19a2 2 0 1 1-4 0 2 2 0 1 1 4 0M6 6l12 2M5 8l6 9m2 0 6-7"),
  fleet: engraving("M7 12l5-5 5 5-5 5zM10 9 5 4 2 7l5 5m7 3 5 5 3-3-5-5M15 3a6 6 0 0 1 6 6M15 6a3 3 0 0 1 3 3"),
  workspace: engraving("M3 4h18v13H3zM10 4v13M6 8h1m-1 4h1m6 0 2-3 2 2 2-4M12 17v3m-4 0h8"),
  orbit: plate(<><ellipse cx="12" cy="12" rx="11" ry="6.3" transform="rotate(-32 12 12)" /><circle cx="16" cy="10" r="2" /><circle cx="6" cy="9" r="1.7" fill="currentColor" /></>),
  lunar: plate(<><path d="M15.7 2.8a9.5 9.5 0 1 0 5.5 12.1A8 8 0 0 1 15.7 2.8Z"/><circle cx="7.5" cy="12.3" r="1.55"/><path d="M12 17.4h.03M18.5 5.7v4m-2-2h4"/></>),
  sky: engraving("M3 16 8 7l7 7 6-10M3 14v4m-2-2h4M8 5v4M6 7h4m5 5v4m-2-2h4m4-12v4m-2-2h4"),
  materials: engraving("M3 5q5-2 9 2 4-4 9-2v14q-5-2-9 2-4-4-9-2ZM12 7v14"),
  scope: engraving("M12 2v5m0 10v5M2 12h5m10 0h5M4.6 8a8.4 8.4 0 0 1 11.6-3.3M19.4 8A8.4 8.4 0 0 1 8 19.4M4.6 16l.01.01M10 12a2 2 0 1 0 4 0 2 2 0 1 0-4 0"),
  cube: engraving("m12 2 9 5v10l-9 5-9-5V7zM3 7l9 5 9-5M12 12v10m-4.5-17.5 9 5"),
  archive: engraving("M3 3h18v5H3zM5 8v12h14V8m-9 4h4"),
  experiments: plate(<>
    <path d="M3 3h18M8 3v10m5-10v10m0-10 6 6" />
    <circle cx="8" cy="16" r="2.6" />
    <circle cx="13.2" cy="16" r="2.6" />
    <circle cx="20" cy="10" r="2.4" fill="currentColor" />
    <path d="M17.5 20q3-1 4-4" />
  </>),
  studio: plate(<>
    <circle cx="12" cy="12" r="9.4" />
    <circle cx="12" cy="12" r="6.5" strokeDasharray="19 5 6 10.85" />
    <path d="m10.5 9 5 3-5 3Z" fill="currentColor" />
  </>),
  prism: engraving("M3 19 11 4l8 15H3ZM2 12h8l11-3m-11 3 12 1m-12-1 12 6"),
  wave: engraving("M2 13h3l3-7 4 13 3-16 3 10h4M2 20h3m12 0h5"),
  paper: engraving("M13 3H5v18h14v-8M8 16h3l10-10-3-3L8 13v3ZM15 6l3 3M8 7h3"),
  learn: engraving("m2 9 10-5 10 5-10 5L2 9Zm4 4v4l6 3 6-3v-4m4-4v7"),
  ladder: engraving("M4 20h4v-5h5v-5h5V5h3M3 12l8-8M5 4h6v6"),
  study: engraving("M12 6v14m0-14c-3-2-6-2-10-2v14c4 0 7 0 10 2 3-2 6-2 10-2V4c-4 0-7 0-10 2M5 9h3m-3 4h3"),
  projects: engraving("M3 6a2 2 0 0 1 2-2h5l2 3h7a2 2 0 0 1 2 2v10H3V6Zm0 5h18"),
  tasks: engraving("m3 6 2 2 4-5m3 3h9M3 13l2 2 4-5m3 3h9m-9 6h9M3 19h4"),
  resources: engraving("M4 4h3v16H4zm6 0h3v16h-3zm6 2 3-1 3 14-3 1z"),
  roadmap: engraving("M4 6a2 2 0 1 0 4 0 2 2 0 1 0-4 0Zm4 0h10a3 3 0 1 1 0 6H6a3 3 0 1 0 0 6h10m0 0a2 2 0 1 0 4 0 2 2 0 1 0-4 0Z"),
  settings: engraving("M6 3v7m0 5v6M12 3v3m0 5v10M18 3v10m0 5v3M4 10h4v5H4zm6-4h4v5h-4zm6 7h4v5h-4z"),
  install: engraving("M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5"),
  search: engraving("M3 10a7 7 0 1 0 14 0 7 7 0 1 0-14 0Zm12 5 6 6"),
  bell: engraving("M4 17h16l-2-4V9a6 6 0 0 0-12 0v4l-2 4Zm6 3a3 3 0 0 0 4 0M12 2v1"),
  menu: engraving("M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zm11 3.5h7m-3.5-3.5v7"),
  close: engraving("m5 5 14 14m0-14L5 19"),
  more: engraving("M4 11h2v2H4zm7 0h2v2h-2zm7 0h2v2h-2z"),
  arrow: engraving("M3 12h17m-7-7 7 7-7 7"),
  external: engraving("M5 19 19 5M7 5h12v12"),
  reset: engraving("M4 10a8 8 0 1 1 1 7M4 4v6h6"),
  halo: plate(
    <>
      <circle cx="12" cy="12" r="3.1" />
      <ellipse cx="12" cy="12" rx="9.2" ry="5.4" />
      <ellipse cx="12" cy="12" rx="6.4" ry="8.6" transform="rotate(28 12 12)" />
    </>,
  ),
  einsteinRing: plate(
    <>
      <circle cx="12" cy="12" r="2.2" />
      <circle cx="12" cy="12" r="7.4" />
      <circle cx="12" cy="12" r="9.3" opacity="0.55" />
    </>,
  ),
  accretion: plate(
    <>
      <circle cx="12" cy="12" r="3.4" />
      <ellipse cx="12" cy="12" rx="10" ry="4.1" />
      <path d="M4.2 10.4c2.4-1.6 5-2.3 7.8-2.3s5.4.7 7.8 2.3" />
    </>,
  ),
  whiteHole: plate(
    <>
      <circle cx="12" cy="12" r="3.2" />
      <path d="M12 3.4v3.2M12 17.4v3.2M3.4 12h3.2M17.4 12h3.2M6.1 6.1l2.2 2.2M15.7 15.7l2.2 2.2M17.9 6.1l-2.2 2.2M8.3 15.7l-2.2 2.2" />
    </>,
  ),
  pulsar: plate(
    <>
      <circle cx="12" cy="12" r="2.4" />
      <path d="M12 9.4 7.2 3.8M12 14.6l4.8 5.6M9.5 12H3.6M14.5 12h5.9" />
      <path d="M8.4 8.2a5.2 5.2 0 0 1 7.2 0M8.4 15.8a5.2 5.2 0 0 0 7.2 0" />
    </>,
  ),
  interferometer: plate(
    <>
      <path d="M4 18h16M7 18V9l5-5 5 5v9" />
      <path d="M9.2 13.2h5.6M12 8.4v9.6" />
      <circle cx="12" cy="8.2" r="1.3" />
    </>,
  ),
  transitCurve: plate(
    <>
      <path d="M3 8h4.2l1.6 8h6.4l1.6-8H21" />
      <path d="M3 18h18" />
      <path d="M8.6 8v8M15.4 8v8" opacity="0.55" />
    </>,
  ),
};
