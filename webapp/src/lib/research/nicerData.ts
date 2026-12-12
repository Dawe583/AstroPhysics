/** Frozen, public-facing study results. Do not mix EOS predictions and posterior medians. */
export const referenceMass = 1.418;
export const fixedMassModels = [
  { name: "SLy", radiusKm: 11.7122, massiveRadiusKm: null, maximumMass: 2.0490 },
  { name: "APR4 EPP", radiusKm: 11.3166, massiveRadiusKm: 10.6977, maximumMass: 2.1590 },
  { name: "H4", radiusKm: 13.6828, massiveRadiusKm: null, maximumMass: 2.0314 },
] as const;

// At |M/M_sun - 1.418| <= 0.011. Clipping is solely the 16 km upper radius cut.
export const commonMassComparison = [
  { analysis: "Choudhury", count: 22629, median: 11.3251, clipped: 11.3251 },
  { analysis: "Stammler", count: 12370, median: 11.4528, clipped: 11.4527 },
  { analysis: "Miller", count: 18748, median: 14.1786, clipped: 14.0438 },
] as const;
