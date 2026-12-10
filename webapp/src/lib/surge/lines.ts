// Spektralni cary: vyhledavatelna DB + redshift posun.

export interface SpectralLine {
  id: string;
  element: string;
  label: string;
  /** Laboratorni vlnova delka v nm */
  lambdaNm: number;
  series: string;
  note: string;
}

export const SPECTRAL_LINES: SpectralLine[] = [
  { id: "lya", element: "H", label: "Lyman-alfa", lambdaNm: 121.567, series: "Lyman", note: "Rezonanční čára vodíku, klíčová pro vysoké redshifty." },
  { id: "hbeta", element: "H", label: "H-beta", lambdaNm: 486.133, series: "Balmer", note: "Modrozelená Balmerova čára." },
  { id: "halpha", element: "H", label: "H-alfa", lambdaNm: 656.28, series: "Balmer", note: "Nejsilnější optická čára vodíku, tvorba hvězd." },
  { id: "hgamma", element: "H", label: "H-gama", lambdaNm: 434.047, series: "Balmer", note: "Slabší Balmerova čára." },
  { id: "hdelta", element: "H", label: "H-delta", lambdaNm: 410.174, series: "Balmer", note: "Modrá Balmerova čára." },
  { id: "he5876", element: "He", label: "He I 587.6", lambdaNm: 587.562, series: "He I", note: "Neutrální helium, horké hvězdy." },
  { id: "he4686", element: "He", label: "He II 468.6", lambdaNm: 468.571, series: "He II", note: "Ionizované helium, Wolf-Rayet hvězdy." },
  { id: "cahk", element: "Ca", label: "Ca II K", lambdaNm: 393.366, series: "Ca H&K", note: "Vápník, chromosférická aktivita." },
  { id: "cahh", element: "Ca", label: "Ca II H", lambdaNm: 396.847, series: "Ca H&K", note: "Vápník, chromosférická aktivita." },
  { id: "nad", element: "Na", label: "Na I D (dvojce)", lambdaNm: 589.293, series: "sodík D", note: "Sodíkový dublet 589.0/589.6\u00A0nm." },
  { id: "oiii5007", element: "O", label: "[O III] 500.7", lambdaNm: 500.684, series: "zakázaná", note: "Planetární mlhoviny a Seyfertovy galaxie." },
  { id: "oiii4959", element: "O", label: "[O III] 495.9", lambdaNm: 495.891, series: "zakázaná", note: "Slabší složka dubletu [O III]." },
  { id: "oii3727", element: "O", label: "[O II] 372.7", lambdaNm: 372.71, series: "zakázaná", note: "Stopař tvorby hvězd ve vzdálených galaxiích." },
  { id: "nii6584", element: "N", label: "[N II] 658.4", lambdaNm: 658.345, series: "zakázaná", note: "BPT diagramy aktivních galaxií." },
  { id: "sii6716", element: "S", label: "[S II] 671.6", lambdaNm: 671.644, series: "zakázaná", note: "Měření elektronové hustoty." },
  { id: "mg5175", element: "Mg", label: "Mg I b", lambdaNm: 517.268, series: "triplet", note: "Horčík, chladné hvězdy." },
  { id: "fe5270", element: "Fe", label: "Fe 527.0", lambdaNm: 527.039, series: "Lick", note: "Lickův index metalicity." },
  { id: "co26", element: "CO", label: "CO(2-1) 1.3\u00A0mm", lambdaNm: 1300000, series: "molekulární", note: "Molekulární plyn (radiové pásmo)." },
  { id: "hi21", element: "H", label: "H I 21\u00A0cm", lambdaNm: 211061140, series: "radiová", note: "Spin-flip vodíku, radiová astronomie." },
];

export function searchLines(query: string, element?: string): SpectralLine[] {
  const q = query.trim().toLowerCase();
  return SPECTRAL_LINES.filter((l) => {
    if (element && element !== "vše" && l.element !== element) return false;
    if (!q) return true;
    return (
      l.label.toLowerCase().includes(q) ||
      l.element.toLowerCase().includes(q) ||
      l.series.toLowerCase().includes(q) ||
      l.note.toLowerCase().includes(q)
    );
  });
}

/** Pozorovana vlnova delka pri redshitu z: lambda_obs = lambda_emit * (1+z) */
export function redshifted(labNm: number, z: number): number {
  return labNm * (1 + z);
}

/** Odhad redshitu z pozorovane a laboratorni delky. */
export function redshiftFromObserved(labNm: number, obsNm: number): number {
  if (labNm <= 0) return Number.NaN;
  return obsNm / labNm - 1;
}
