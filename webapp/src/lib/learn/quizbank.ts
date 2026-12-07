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
  { id: "parallax", title: "Paralakticka vzdalenost", group: "Žebříček", equation: "d\\,[\\mathrm{pc}] = 1 / p\\,[^{\\prime\\prime}]", back: "Definice parsecu: vzdalenost, ze ktere ma 1 AU uhlovou velikost 1″. Gaia DR3 ~0,02 mas ⇒ 10% horizont ~5 kpc." },
  { id: "distmod", title: "Modul vzdalenosti", group: "Žebříček", equation: "\\mu = 5\\log_{10}(d/\\mathrm{pc}) - 5", back: "Rozdil zdanlive a absolutni magnitudy bez extinkce; μ(10 pc) = 0 presne." },
  { id: "leavitt", title: "Leavittuv zakon (cefeidy)", group: "Žebříček", equation: "M_V = -2{,}81\\,\\log_{10}(P/\\mathrm{den}) - 1{,}43", back: "Galakticky V-pas vztah Feast & Catchpole (1997), nula z Hipparcos paralax. P = 10 d ⇒ M = −4,24." },
  { id: "snia", title: "Supernovy Ia po korekci", group: "Žebříček", equation: "M_B = -19{,}3", back: "Fiducialni maximum po Phillipsove korekci tvaru krivky; rozptyl 0,15 mag ⇒ 7 % vzdalenost." },
  { id: "tf", title: "Tully-Fisheruv vztah", group: "Žebříček", equation: "M = M_{MW} - 2{,}5\\,\\alpha\\,\\log_{10}(v/220\\,\\mathrm{km\\,s^{-1}})", back: "L ∝ v^α ukotveno na Mlecnou drahu (M_MW ≈ −20,94). Rozptyl 0,4 mag ⇒ 20 %." },
  { id: "hubble", title: "Hubbleuv zakon", group: "Žebříček", equation: "v = H_0\\,d", back: "Lokalni tok; pod ~70 Mpc dominuji pekuliarni rychlosti, nad z ≈ 0,1 jen plny integral." },
  { id: "lumdist", title: "Luminiscencni vzdalenost", group: "Žebříček", equation: "D_L = (1+z)\\,D_M", back: "Vzdalenost, pro kterou plati zakon prevracenych ctvercu F = L/(4πD_L²)." },
  { id: "angdist", title: "Uhlovo-prumerova vzdalenost", group: "Žebříček", equation: "D_A = D_M/(1+z)", back: "Nemonotonni: roste, vrcholi (Planck z ≈ 1,59) a klesa — vzdalene galaxie vypadaji vetsi." },
  { id: "lookback", title: "Lookback cas", group: "Žebříček", equation: "t_L = \\frac{1}{H_0}\\int_0^z\\frac{dz'}{(1+z')E(z')}", back: "Doba letu svetla; neni to zadna vzdalenost delena c." },
  { id: "NG", title: "Nambu-Goto akce", group: "Kvantování", equation: "S = -T \\int d^2\\sigma\\, \\sqrt{-\\det(\\partial_a X^\\mu \\partial_b X_\\mu)}", back: "Plocha, kterou struna vymete v prostoročase; odmocnina z determinantu brani prímemu kvantovani." },
  { id: "POL", title: "Polyakova akce", group: "Kvantování", equation: "S = -\\frac{1}{4\\pi\\alpha'} \\int d^2\\sigma\\, \\sqrt{-g}\\, g^{ab}\\, \\partial_a X^\\mu \\partial_b X^\\nu \\eta_{\\mu\\nu}", back: "Klasicky ekvivalentni Nambu-Goto, kvadraticka v X; Weylova symetrie anomalni ⇒ kriticka dimenze." },
  { id: "VIR", title: "Virasorova algebra", group: "Kritická dimenze", equation: "[L_m,\\,L_n] = (m-n)\\, L_{m+n} + \\frac{c}{12}\\, m(m^2-1)\\, \\delta_{m+n,0}, \\; c = D", back: "Centralni clen vznikne ciste kvantove normalnim usporadanim; overeno 2940 identitami." },
  { id: "ZETA", title: "ζ-regularizace", group: "Kritická dimenze", equation: "\\zeta(-1) = -\\frac{1}{12}", back: "Souctu 1+2+3+… patri −1/12 analytickym pokracovanim; 4 nezavisle regularizace se shodnou.", numeric: true },
  { id: "LVL2", title: "D = 26 z hladiny 2", group: "Kritická dimenze", equation: "|\\psi\\rangle = (L_{-2} + \\tfrac{3}{2}L_{-1}^2)|\\chi\\rangle, \\; h_\\chi = -1", back: "Dve kalibracni podminky na urovni 2 vynuti c = 26 ⇒ D = 26 (no-ghost teorem)." },
  { id: "SLVL", title: "Superstruna D = 10", group: "Kritická dimenze", equation: "a = \\tfrac{1}{2},\\; c = \\tfrac{3D}{2} = 15 \\;\\Rightarrow\\; D = 10", back: "Fermiony na svetocare zdvojnasobi oscilatory; super-Virasoro se uzavre jen v D = 10." },
  { id: "VEN", title: "Venezianova amplituda", group: "Amplitudy", equation: "A(s,t) = B(-\\alpha(s), -\\alpha(t))", back: "Amplituda z 1968 s poly na Reggeho trajektoriich a krizenim s↔t — zrodek teorie strun." },
  { id: "HAG", title: "Hagedornova teplota", group: "Spektrum", equation: "\\rho(m) \\sim m^{-a} e^{m/T_H}", back: "Exponencialni rust hustoty stavu struny ⇒ maximalni teplota; nad ni popis selhava." },
  { id: "ALC", title: "Alcubierrova metrika", group: "Hyperpohon", equation: "ds^2 = -dt^2 + (dx - v_s f(r_s)\\,dt)^2 + dy^2 + dz^2", back: "Bublina stlacuje prostor vepredu a roztahuje vzadu; energeticky ucet zaporny (exoticka hmota).", numeric: true },
  { id: "schwarzschild", title: "Schwarzschildův poloměr", group: "Černé díry", equation: "r_s = 2GM/c^2", back: "Velikost obzoru nerotujici diry ≈ 3 km na hmotnost Slunce." },
  { id: "hawking", title: "Hawkingova teplota", group: "Černé díry", equation: "T_H = \\frac{\\hbar c^3}{8\\pi G M k_B}", back: "Slunecni dira ma 61 nK — chladnejsi nez CMB, takze absorbuje, ne vyparuje se.", numeric: true },
  { id: "eddington", title: "Eddingtonova zářivost", group: "Akrece", equation: "L_{Edd} = \\frac{4\\pi G M m_p c}{\\sigma_T}", back: "Rovnovaha tlaku zareni a gravitace ≈ 1,26×10³¹ W na hmotnost Slunce." },
  { id: "chirp", title: "Chirp hmotnost", group: "Gravitační vlny", equation: "\\mathcal{M} = \\frac{(m_1 m_2)^{3/5}}{(m_1 + m_2)^{1/5}}", back: "Ridi inspirálu dvojice; GW150914 dosahl deformace ~10⁻²¹.", numeric: true },
  { id: "casimir", title: "Casimirův tlak", group: "Vakuum", equation: "P = \\frac{\\pi^2 \\hbar c}{240\\, d^4}", back: "Dve neutralni desky se pritahuji; pri 1 µm je tlak 1,30 mPa.", numeric: true },
  { id: "drake", title: "Drakeova rovnice (stacionarne)", group: "Fermi", equation: "N = \\lambda L", back: "Pocet civilizaci = rychlost vzniku × doba zivota; nejistote dominuje L.", numeric: true },
  { id: "transit", title: "Hloubka tranzitu", group: "Exoplanety", equation: "\\delta = (R_p/R_*)^2", back: "Zeme pred Sluncem: 83,86 ppm; geometricka pravdepodobnost ≈ R*/a." },
];

interface ConceptSeed {
  id: string;
  title: string;
  summary: string;
  equation?: string;
}

// Prevzato z KnowledgeBase (read-only zdroj) — ~15 konceptu.
const CONCEPT_SEEDS: ConceptSeed[] = [
  { id: "d26", title: "Proč D = 26", summary: "Bosonicka struna ztrati duchy jen v 26 dimenzich: no-ghost teorem, vypocet na hladine 2 i light-cone 1 − (D−2)/24 = 0.", equation: "D - 2 = 24 \\;\\Rightarrow\\; c = D = 26" },
  { id: "d10", title: "Proč D = 10 pro superstruny", summary: "Fermiony zdvojnasobi oscilatory; super-Virasoro s a = 1/2 a c = 15 se uzavre jen v deseti dimenzich.", equation: "a = \\tfrac{1}{2},\\; c = \\tfrac{3D}{2} = 15 \\;\\Rightarrow\\; D = 10" },
  { id: "zeta", title: "ζ-regularizace a −1/12", summary: "Souctu 1+2+3+… patri −1/12 analytickym pokracovanim ζ(s); posouva intercept normalniho usporadani." },
  { id: "veneziano", title: "Venezianova amplituda", summary: "Amplituda z 1968 s poly na Reggeho trajektoriich a krizenim — zrodek teorie strun." },
  { id: "hawking", title: "Hawkingova teplota", summary: "Dira vyzaruje T_H = ħc³/(8πGMk_B); slunecni dira 61 nK, chladnejsi nez CMB." },
  { id: "entropy", title: "Bekenstein-Hawkingova entropie", summary: "Entropie je ctvrtina plochy obzoru v Planckovych jednotkach; slunecni dira ~10⁷⁷ bitu." },
  { id: "eddington", title: "Eddingtonova zářivost", summary: "Tlak zareni vyrovna gravitaci pri L_Edd; kvasary nad ni musi byt prechodne nebo fokusovane." },
  { id: "bpt", title: "Účinnost akrece (BPT)", summary: "Z 5,7 % (nerotujici) na ~32 % pri Thornove limitu a* = 0,998; extremalni Kerr 42 %." },
  { id: "chirp", title: "Chirp hmotnost a gravitační vlny", summary: "Inspiralu vladne chirp hmotnost; pokles obezne doby Hulse-Taylor souhlasi s OTR na 0,008 %." },
  { id: "lcdm", title: "Stáří vesmíru ΛCDM", summary: "Integrace 1/H(z) s Planckovymi parametry dava 13,80 Gyr; temna energie prida ~48 % proti hmote samotne." },
  { id: "twins", title: "Paradox dvojčat přesně", summary: "Při β = 3/5 je γ = 5/4: cestovatel na 4 ly zestárně o 6 let, doma ubehne 7,5 roku. Asymetrie je zrychleni." },
  { id: "casimir", title: "Casimirova síla", summary: "Neutralni desky se pritahuji tlakem P = π²ħc/(240 d⁴); pri 10 nm jde o ~100 atm." },
  { id: "bekenstein-bound", title: "Bekensteinova mez a holografie", summary: "Informace v oblasti skalu s plochou, ne objemem: I ≤ 2πRE/ħc ln2. AdS/CFT to cini presnym." },
  { id: "alcubierre", title: "Alcubierrova warp metrika", summary: "Bublina stlacuje prostor vepredu; ucet E = −v²R²/(36Δ) je zaporny a porusuje Ford-Roman o rady." },
  { id: "drake", title: "Drakeova rovnice jako rovnováha", summary: "dN/dt = λ − N/L ⇒ N = λL; nejistote dominuje samotne L (9,7 radu)." },
  { id: "transit", title: "Tranzitní fotometrie", summary: "Hloubka δ = (R_p/R_★)²; TRAPPIST-1 ztmavi hvezdu jen o 84 ppm, protoze trpaslik je maly." },
  { id: "hohmann", title: "Hohmannův přechod", summary: "Nejlevnejsi prechod mezi kruhovymi drahami: LEO→GEO stoji celkem 3,90 km/s." },
  { id: "tov", title: "Limit neutronových hvězd (TOV)", summary: "Nad ~2,2 M☉ degenerace neutrony neudrzi hvezdu — zhrouti se do cerne diry." },
  { id: "rocket", title: "Relativistická raketová rovnice", summary: "Pomer hmot roste jako exp((c/v_e) artanh β); 0,5c s fotonovym pohonem chce √3 ≈ 1,73 t na tunu." },
  { id: "godel-kerr", title: "Uzavřené časupodobné křivky", summary: "Kerr je pripousti uvnitr vnitrniho obzoru; Gödel nad u > ln(1+√2). Hawkingova ochrana chronologie rika, ze kvanta smycky znici." },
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
