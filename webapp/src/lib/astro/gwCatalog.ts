export interface GwEvent {
  id: string;
  date: string;
  cat: string;
  m1: number;
  m1lo: number;
  m1hi: number;
  m2: number;
  m2lo: number;
  m2hi: number;
  mc: number;
  mclo: number;
  mchi: number;
  dl: number;
  dllo: number;
  dlhi: number;
  z: number;
  snr: number;
  mf: number | null;
  far: number | null;
  pastro: number | null;
  note: string;
  src_catalog?: string;
  src_ref?: string;
  mass_frame?: string;
  ci_level?: number;
  class_src?: string;
}

export type GwClass = "BNS" | "BBH" | "NSBH";

export interface DerivedGw extends GwEvent {
  totalMass: number;
  massRatio: number;
  symmetricMassRatio: number;
  chirpCalculated: number;
  chirpDeviationPct: number;
  gwClass: GwClass;
  remnantMass: number | null;
  remnantExceedsTotal: boolean;
  radiatedMass: number | null;
}

const NS_CUT = 3;

/** Chirp mass m_c = (m1·m2)^(3/5)/(m1+m2)^(1/5), stejný tvar jako astro-studio check. */
export function chirpMass(m1: number, m2: number): number {
  return Math.pow(m1 * m2, 0.6) / Math.pow(m1 + m2, 0.2);
}

export function classOf(e: Pick<GwEvent, "m1" | "m2">): GwClass {
  if (e.m1 < NS_CUT && e.m2 < NS_CUT) return "BNS";
  if (e.m1 >= NS_CUT && e.m2 >= NS_CUT) return "BBH";
  return "NSBH";
}

export function deriveGw(e: GwEvent): DerivedGw {
  const totalMass = e.m1 + e.m2;
  const mu = (e.m1 * e.m2) / totalMass;
  const chirpCalculated = chirpMass(e.m1, e.m2);
  return {
    ...e,
    totalMass,
    massRatio: e.m2 / e.m1,
    symmetricMassRatio: mu / totalMass,
    chirpCalculated,
    chirpDeviationPct: 100 * (chirpCalculated / e.mc - 1),
    gwClass: classOf(e),
    remnantMass: e.mf,
    remnantExceedsTotal: e.mf != null && e.mf >= totalMass,
    radiatedMass: e.mf != null && e.mf < totalMass ? totalMass - e.mf : null,
  };
}
