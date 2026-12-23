/** December 2026 Drive archive findings. Quoted study numbers, not new observations. */

export type ArchiveKind = "audit" | "timing" | "astrometry" | "geometry";

export interface ArchiveFinding {
  id: string;
  kind: ArchiveKind;
  titleCs: string;
  titleEn: string;
  summaryCs: string;
  summaryEn: string;
  values: { labelCs: string; labelEn: string; value: string }[];
  sourceCs: string;
  sourceEn: string;
}

export const ARCHIVE_FINDINGS: ArchiveFinding[] = [
  {
    id: "j0437-radius",
    kind: "audit",
    titleCs: "PSR J0437−4715 · dva mediány NICER",
    titleEn: "PSR J0437−4715 · two NICER medians",
    summaryCs: "Dvě uvolněné analýzy NICER dávají mediány poloměru 11,36 km a 13,892 km na stejných 8 640 buňkách četností. Rozdíl není nové měření hvězdy.",
    summaryEn: "Two released NICER analyses yield median radii of 11.36 km and 13.892 km on the same 8,640 count cells. The gap is not a new stellar measurement.",
    values: [
      { labelCs: "Medián A", labelEn: "Median A", value: "11.36 km" },
      { labelCs: "Medián B", labelEn: "Median B", value: "13.892 km" },
      { labelCs: "Buňky", labelEn: "Count cells", value: "8640" },
    ],
    sourceCs: "Archiv prosinec 2026 · zpráva 01, NICER a pulsary",
    sourceEn: "December 2026 archive · report 01, NICER and pulsars",
  },
  {
    id: "wasp12-oc",
    kind: "timing",
    titleCs: "WASP-12 b · kvadratická efemerida vs TESS",
    titleEn: "WASP-12 b · quadratic ephemeris vs TESS",
    summaryCs: "Publikovaná kvadratická efemerida míjí pozdější primární tranzity TESS o medián 0,49–0,76 min na sektor, bez nového fitu.",
    summaryEn: "The published quadratic ephemeris misses later TESS primary transits by a median 0.49–0.76 min per sector, without a new fit.",
    values: [
      { labelCs: "Dolní medián", labelEn: "Lower median", value: "0.49 min" },
      { labelCs: "Horní medián", labelEn: "Upper median", value: "0.76 min" },
    ],
    sourceCs: "Archiv prosinec 2026 · zpráva 03, exoplanety a tranzity",
    sourceEn: "December 2026 archive · report 03, exoplanets and transits",
  },
  {
    id: "ed138",
    kind: "astrometry",
    titleCs: "2026 ED138 · rezidua astrometrie",
    titleEn: "2026 ED138 · astrometry residuals",
    summaryCs: "Všech 74 objevových poloh odpovídá katalogu. Starší měření DECam zlepší zpětnou předpověď první zadržené polohy OGLE z 4,496″ na 0,129″.",
    summaryEn: "All 74 discovery positions match the catalog. Older DECam measurements improve the retrospective prediction of the first withheld OGLE position from 4.496″ to 0.129″.",
    values: [
      { labelCs: "Objevové polohy", labelEn: "Discovery positions", value: "74" },
      { labelCs: "Před DECam", labelEn: "Before DECam", value: "4.496″" },
      { labelCs: "Po DECam", labelEn: "After DECam", value: "0.129″" },
    ],
    sourceCs: "Archiv prosinec 2026 · zpráva 04, malá tělesa",
    sourceEn: "December 2026 archive · report 04, small bodies",
  },
  {
    id: "roman-wfi",
    kind: "geometry",
    titleCs: "Roman WFI · stopa detektoru",
    titleEn: "Roman WFI · detector footprint",
    summaryCs: "Známá planetka leží v 120 ze 120 stop detektoru při souřadnicích sondy a v 0 ze 120 při středu Země. Jde o kontrolu paralaxy, ne o nový objev.",
    summaryEn: "A known asteroid falls inside 120 of 120 detector footprints from spacecraft coordinates and 0 of 120 from Earth's center. This is a parallax check, not a new discovery.",
    values: [
      { labelCs: "Sonda", labelEn: "Spacecraft", value: "120 / 120" },
      { labelCs: "Střed Země", labelEn: "Earth center", value: "0 / 120" },
    ],
    sourceCs: "Archiv prosinec 2026 · zpráva 04, Roman WFI",
    sourceEn: "December 2026 archive · report 04, Roman WFI",
  },
  {
    id: "novelty",
    kind: "audit",
    titleCs: "Audit novosti · 73 PDF",
    titleEn: "Novelty audit · 73 PDFs",
    summaryCs: "Audit 73 historických PDF (276 stran) nenašel nárok na novou planetu, biosignaturu, vlastnost neutronové hvězdy ani neznámý jev.",
    summaryEn: "An audit of 73 historical PDFs (276 pages) found no claim of a new planet, biosignature, neutron-star property, or unknown phenomenon.",
    values: [
      { labelCs: "PDF", labelEn: "PDFs", value: "73" },
      { labelCs: "Strany", labelEn: "Pages", value: "276" },
    ],
    sourceCs: "Archiv prosinec 2026 · zpráva 05, audit novosti",
    sourceEn: "December 2026 archive · report 05, novelty audit",
  },
  {
    id: "j1738",
    kind: "audit",
    titleCs: "PSR J1738+0333 · 3 z 18 řádků",
    titleEn: "PSR J1738+0333 · 3 of 18 rows",
    summaryCs: "Přesně lokalizovaný nesoulad ve 3 z 18 spektroskopických řádků auditu radiálních rychlostí Gemini.",
    summaryEn: "A precisely localized discrepancy in 3 of 18 spectroscopic rows in the Gemini radial-velocity audit.",
    values: [
      { labelCs: "Nesoulad", labelEn: "Discrepant rows", value: "3 / 18" },
    ],
    sourceCs: "Archiv prosinec 2026 · audit J1738+0333",
    sourceEn: "December 2026 archive · J1738+0333 audit",
  },
];
