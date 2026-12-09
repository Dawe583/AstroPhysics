export function buildArxivUrl(q: string): string {
  return `https://arxiv.org/search/?query=${encodeURIComponent(q)}&searchtype=all&source=header`;
}
export function buildAdsUrl(q: string): string {
  return `https://ui.adsabs.harvard.edu/search/q=${encodeURIComponent(`abs:"${q}"`)}`;
}
export function buildExoplanetUrl(_q: string): string {
  // Exoplanet Archive TAP UI nemá přímé fulltext query; předáme hledaný řetězec jako odkaz na TAP + předvyplněný PS tabulkový dotaz
  return `https://exoplanetarchive.ipac.caltech.edu/cgi-bin/TblView/nph-tblView?app=ExoTbls&config=PS&constraint=default_flag%3D1`;
}
export function buildArxivIdUrl(idOrDoi: string): string {
  const t = idOrDoi.trim();
  if (/^10\.\d+\//.test(t)) return `https://doi.org/${t}`;
  const m = t.match(/(\d{4}\.\d{4,5})(v\d+)?/);
  if (m) return `https://arxiv.org/abs/${m[1]}`;
  return `https://arxiv.org/search/?query=${encodeURIComponent(t)}&searchtype=all`;
}

export const QUICK_LINKS = [
  { label: "arXiv astro-ph", href: "https://arxiv.org/list/astro-ph/new" },
  { label: "arXiv gr-qc", href: "https://arxiv.org/list/gr-qc/recent" },
  { label: "NASA ADS", href: "https://ui.adsabs.harvard.edu/" },
  { label: "Exoplanet Archive", href: "https://exoplanetarchive.ipac.caltech.edu/" },
  { label: "MAST / Kepler", href: "https://archive.stsci.edu/kepler/" },
  { label: "Simbad", href: "https://simbad.u-strasbg.fr/simbad/" },
] as const;
