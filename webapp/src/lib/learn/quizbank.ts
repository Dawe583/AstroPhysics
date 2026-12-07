/**
 * Banka karet: definice (z glosare) + vzorce/cisla (~20 klicovych rovnic) + koncepty.
 * Port SLQuizBank (read-only zdroj). Id stabilni: def.*, eq.*, kb.*.
 */
import { GLOSSARY_TERMS } from "./glossary";

export type QuizCardKind = "definition" | "formula" | "number" | "concept";

export interface QuizCard {
  id: string;
  front: string;
  back: string;
  equation?: string;
  topic: string;
  kind: QuizCardKind;
  lang?: string;
}

export const GLOSSARY_TOPIC = "Glosář";
export const CONCEPT_TOPIC = "Koncepty";

interface FormulaSeed {
  id: string;
  title: string;
  group: string;
  equation: string;
  back: string;
  numeric?: boolean;
}

// ~20 klicovych rovnic: vztahy zebricku + vybrane polozky FormulaCatalog + zakladni astro vztahy.
const FORMULA_SEEDS: FormulaSeed[] = [
  { id: "parallax", title: "Paralaktická vzdálenost", group: "Žebříček", equation: "d\\,[\\mathrm{pc}] = 1 / p\\,[^{\\prime\\prime}]", back: "Definice parsecu: vzdálenost, ze které má 1 AU úhlovou velikost 1″. Gaia DR3 ~0,02 mas ⇒ 10% horizont ~5 kpc." },
  { id: "distmod", title: "Modul vzdálenosti", group: "Žebříček", equation: "\\mu = 5\\log_{10}(d/\\mathrm{pc}) - 5", back: "Rozdíl zdánlivé a absolutní magnitudy bez extinkce; μ(10 pc) = 0 přesně." },
  { id: "leavitt", title: "Leavittův zákon (cefeidy)", group: "Žebříček", equation: "M_V = -2{,}81\\,\\log_{10}(P/\\mathrm{den}) - 1{,}43", back: "Galaktický V-pás vztah Feast & Catchpole (1997), nula z Hipparcosovy paralaxy. P = 10 d ⇒ M = −4,24." },
  { id: "snia", title: "Supernovy Ia po korekci", group: "Žebříček", equation: "M_B = -19{,}3", back: "Fiduciální maximum po Phillipsově korekci tvaru křivky; rozptyl 0,15 mag ⇒ 7 % vzdálenost." },
  { id: "tf", title: "Tully-Fisheruv vztah", group: "Žebříček", equation: "M = M_{MW} - 2{,}5\\,\\alpha\\,\\log_{10}(v/220\\,\\mathrm{km\\,s^{-1}})", back: "L ∝ v^α ukotveno na Mléčnou dráhu (M_MW ≈ −20,94). Rozptyl 0,4 mag ⇒ 20 %." },
  { id: "hubble", title: "Hubbleův zákon", group: "Žebříček", equation: "v = H_0\\,d", back: "Lokální tok; pod ~70 Mpc dominují pekuliární rychlosti, nad z ≈ 0,1 jen plný integrál." },
  { id: "lumdist", title: "Luminiscenční vzdálenost", group: "Žebříček", equation: "D_L = (1+z)\\,D_M", back: "Vzdálenost, pro kterou platí zákon převrácených čtverců F = L/(4πD_L²)." },
  { id: "angdist", title: "Úhlově-průměrová vzdálenost", group: "Žebříček", equation: "D_A = D_M/(1+z)", back: "Nemonotónní: roste, vrcholí (Planck z ≈ 1,59) a klesá — vzdálené galaxie vypadají větší." },
  { id: "lookback", title: "Lookback čas", group: "Žebříček", equation: "t_L = \\frac{1}{H_0}\\int_0^z\\frac{dz'}{(1+z')E(z')}", back: "Doba letu světla; není to žádná vzdálenost dělená c." },
  { id: "NG", title: "Nambu-Goto akce", group: "Kvantování", equation: "S = -T \\int d^2\\sigma\\, \\sqrt{-\\det(\\partial_a X^\\mu \\partial_b X_\\mu)}", back: "Plocha, kterou struna vyměte v prostoročase; odmocnina z determinantu brání přímému kvantování." },
  { id: "POL", title: "Polyakova akce", group: "Kvantování", equation: "S = -\\frac{1}{4\\pi\\alpha'} \\int d^2\\sigma\\, \\sqrt{-g}\\, g^{ab}\\, \\partial_a X^\\mu \\partial_b X^\\nu \\eta_{\\mu\\nu}", back: "Klasicky ekvivalentní Nambu-Goto, kvadratická v X; Weylova symetrie anomální ⇒ kritická dimenze." },
  { id: "VIR", title: "Virasorova algebra", group: "Kritická dimenze", equation: "[L_m,\\,L_n] = (m-n)\\, L_{m+n} + \\frac{c}{12}\\, m(m^2-1)\\, \\delta_{m+n,0}, \\; c = D", back: "Centrální člen vznikne čistě kvantově normálním uspořádáním; ověřeno 2940 identitami." },
  { id: "ZETA", title: "ζ-regularizace", group: "Kritická dimenze", equation: "\\zeta(-1) = -\\frac{1}{12}", back: "Součtu 1+2+3+… patří −1/12 analytickým pokračováním; 4 nezávislé regularizace se shodnou.", numeric: true },
  { id: "LVL2", title: "D = 26 z hladiny 2", group: "Kritická dimenze", equation: "|\\psi\\rangle = (L_{-2} + \\tfrac{3}{2}L_{-1}^2)|\\chi\\rangle, \\; h_\\chi = -1", back: "Dvě kalibrační podmínky na úrovni 2 vynutí c = 26 ⇒ D = 26 (no-ghost teorem)." },
  { id: "SLVL", title: "Superstruna D = 10", group: "Kritická dimenze", equation: "a = \\tfrac{1}{2},\\; c = \\tfrac{3D}{2} = 15 \\;\\Rightarrow\\; D = 10", back: "Fermiony na světostraně zdvojnásobí oscilátory; super-Virasoro se uzavře jen v D = 10." },
  { id: "VEN", title: "Venezianova amplituda", group: "Amplitudy", equation: "A(s,t) = B(-\\alpha(s), -\\alpha(t))", back: "Amplituda z 1968 s poly na Reggeho trajektoriích a křížením s↔t — zrodek teorie strun." },
  { id: "HAG", title: "Hagedornova teplota", group: "Spektrum", equation: "\\rho(m) \\sim m^{-a} e^{m/T_H}", back: "Exponenciální růst hustoty stavu struny ⇒ maximální teplota; nad ní popis selhává." },
  { id: "ALC", title: "Alcubierrova metrika", group: "Hyperpohon", equation: "ds^2 = -dt^2 + (dx - v_s f(r_s)\\,dt)^2 + dy^2 + dz^2", back: "Bublina stlačuje prostor vepředu a roztahuje vzadu; energetický účet záporný (exotická hmota).", numeric: true },
  { id: "schwarzschild", title: "Schwarzschildův poloměr", group: "Černé díry", equation: "r_s = 2GM/c^2", back: "Velikost obzoru nerotující díry ≈ 3 km na hmotnost Slunce." },
  { id: "hawking", title: "Hawkingova teplota", group: "Černé díry", equation: "T_H = \\frac{\\hbar c^3}{8\\pi G M k_B}", back: "Sluneční díra má 61 nK — chladnější než CMB, takže absorbuje, ne vypařuje se.", numeric: true },
  { id: "eddington", title: "Eddingtonova zářivost", group: "Akrece", equation: "L_{Edd} = \\frac{4\\pi G M m_p c}{\\sigma_T}", back: "Rovnováha tlaku záření a gravitace ≈ 1,26×10³¹ W na hmotnost Slunce." },
  { id: "chirp", title: "Chirp hmotnost", group: "Gravitační vlny", equation: "\\mathcal{M} = \\frac{(m_1 m_2)^{3/5}}{(m_1 + m_2)^{1/5}}", back: "Ridi inspirálu dvojice; GW150914 dosáhl deformace ~10⁻²¹.", numeric: true },
  { id: "casimir", title: "Casimirův tlak", group: "Vakuum", equation: "P = \\frac{\\pi^2 \\hbar c}{240\\, d^4}", back: "Dvě neutrální desky se přitahují; při 1 µm je tlak 1,30 mPa.", numeric: true },
  { id: "drake", title: "Drakeova rovnice (stacionárně)", group: "Fermi", equation: "N = \\lambda L", back: "Počet civilizací = rychlost vzniku × doba života; nejistotě dominuje L.", numeric: true },
  { id: "transit", title: "Hloubka tranzitu", group: "Exoplanety", equation: "\\delta = (R_p/R_*)^2", back: "Země před Sluncem: 83,86 ppm; geometrická pravděpodobnost ≈ R*/a." },
];

interface ConceptSeed {
  id: string;
  title: string;
  summary: string;
  equation?: string;
}

// Prevzato z KnowledgeBase (read-only zdroj) — ~15 konceptu.
const CONCEPT_SEEDS: ConceptSeed[] = [
  { id: "d26", title: "Proč D = 26", summary: "Bosonická struna ztratí duchy jen v 26 dimenzích: no-ghost teorem, výpočet na hladině 2 i light-cone 1 − (D−2)/24 = 0.", equation: "D - 2 = 24 \\;\\Rightarrow\\; c = D = 26" },
  { id: "d10", title: "Proč D = 10 pro superstruny", summary: "Fermiony zdvojnásobí oscilátory; super-Virasoro s a = 1/2 a c = 15 se uzavře jen v deseti dimenzích.", equation: "a = \\tfrac{1}{2},\\; c = \\tfrac{3D}{2} = 15 \\;\\Rightarrow\\; D = 10" },
  { id: "zeta", title: "ζ-regularizace a −1/12", summary: "Součtu 1+2+3+… patří −1/12 analytickým pokračováním ζ(s); posouvá intercept normálního uspořádání." },
  { id: "veneziano", title: "Venezianova amplituda", summary: "Amplituda z 1968 s poly na Reggeho trajektoriích a křížením — zrodek teorie strun." },
  { id: "hawking", title: "Hawkingova teplota", summary: "Dira vyzaruje T_H = ħc³/(8πGMk_B); slunecni dira 61 nK, chladnejsi nez CMB." },
  { id: "entropy", title: "Bekenstein-Hawkingova entropie", summary: "Entropie je čtvrtina plochy obzoru v Planckových jednotkách; sluneční díra ~10⁷⁷ bitů." },
  { id: "eddington", title: "Eddingtonova zářivost", summary: "Tlak záření vyrovná gravitaci při L_Edd; kvasary nad ní musí být přechodné nebo fokusované." },
  { id: "bpt", title: "Účinnost akrece (BPT)", summary: "Z 5,7 % (nerotující) na ~32 % při Thornově limitu a* = 0,998; extrémní Kerr 42 %." },
  { id: "chirp", title: "Chirp hmotnost a gravitační vlny", summary: "Inspirálu vládne chirp hmotnost; pokles oběžné doby Hulse-Taylor souhlasí s OTR na 0,008 %." },
  { id: "lcdm", title: "Stáří vesmíru ΛCDM", summary: "Integrace 1/H(z) s Planckovými parametry dává 13,80 Gyr; temná energie přidá ~48 % proti hmotě samotné." },
  { id: "twins", title: "Paradox dvojčat přesně", summary: "Při β = 3/5 je γ = 5/4: cestovatel na 4 ly zestárně o 6 let, doma uběhne 7,5 roku. Asymetrie je zrychlení." },
  { id: "casimir", title: "Casimirova síla", summary: "Neutrální desky se přitahují tlakem P = π²ħc/(240 d⁴); při 10 nm jde o ~100 atm." },
  { id: "bekenstein-bound", title: "Bekensteinova mez a holografie", summary: "Informace v oblasti škáluje s plochou, ne objemem: I ≤ 2πRE/ħc ln2. AdS/CFT to činí přesným." },
  { id: "alcubierre", title: "Alcubierrova warp metrika", summary: "Bublina stlačuje prostor vepředu; účet E = −v²R²/(36Δ) je záporný a porušuje Ford-Roman o řády." },
  { id: "drake", title: "Drakeova rovnice jako rovnováha", summary: "dN/dt = λ − N/L ⇒ N = λL; nejistotě dominuje samotné L (9,7 řádů)." },
  { id: "transit", title: "Tranzitní fotometrie", summary: "Hloubka δ = (R_p/R_★)²; TRAPPIST-1 ztmaví hvězdu jen o 84 ppm, protože trpaslík je malý." },
  { id: "hohmann", title: "Hohmannův přechod", summary: "Nejlevnější přechod mezi kruhovými dráhami: LEO→GEO stojí celkem 3,90 km/s." },
  { id: "tov", title: "Limit neutronových hvězd (TOV)", summary: "Nad ~2,2 M☉ degenerace neutronů neudrží hvězdu — zhroutí se do černé díry." },
  { id: "rocket", title: "Relativistická raketová rovnice", summary: "Poměr hmot roste jako exp((c/v_e) artanh β); 0,5c s fotonovým pohonem chce √3 ≈ 1,73 t na tunu." },
  { id: "godel-kerr", title: "Uzavřené časupodobné křivky", summary: "Kerr je připouští uvnitř vnitřního obzoru; Gödel nad u > ln(1+√2). Hawkingova ochrana chronologie říká, že kvanta smyčky zničí." },
];

function buildDeck(): QuizCard[] {
  const seen = new Set<string>();
  const out: QuizCard[] = [];
  const push = (c: QuizCard): void => {
    if (seen.has(c.id)) return;
    seen.add(c.id);
    out.push(c);
  };
  for (const t of GLOSSARY_TERMS) {
    if (!t.termEN.trim() || !t.definitionEN.trim()) continue;
    push({ id: `def.${t.id}`, front: t.termEN, back: t.definitionEN, topic: GLOSSARY_TOPIC, kind: "definition", lang: "en" });
  }
  for (const f of FORMULA_SEEDS) {
    push({
      id: `eq.${f.id}`,
      front: `Uveď vztah: ${f.title}.`,
      back: f.back,
      equation: f.equation,
      topic: f.group,
      kind: f.numeric ? "number" : "formula",
    });
  }
  for (const k of CONCEPT_SEEDS) {
    push({ id: `kb.${k.id}`, front: k.title, back: k.summary, equation: k.equation, topic: CONCEPT_TOPIC, kind: "concept" });
  }
  return out;
}

export const QUIZ_CARDS: QuizCard[] = buildDeck();

export function quizTopics(): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const c of QUIZ_CARDS) {
    if (!seen.has(c.topic)) {
      seen.add(c.topic);
      out.push(c.topic);
    }
  }
  return out;
}

export function quizCards(topic?: string | null): QuizCard[] {
  if (!topic) return QUIZ_CARDS;
  return QUIZ_CARDS.filter((c) => c.topic === topic);
}

export function quizCard(id: string): QuizCard | undefined {
  return QUIZ_CARDS.find((c) => c.id === id);
}
