import {handbook} from "./handbook";
import { relations } from "./relations";
/**
 * Banka karet: definice (z glosare) + vzorce/cisla (včetně rozšířené sbírky) + koncepty.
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

const FORMULA_SEEDS: FormulaSeed[] = [
  ...relations,
  ...handbook,
  { id: "parallax", title: "Paralaktická vzdálenost", group: "Žebříček", equation: "d\\,[\\mathrm{pc}] = 1 / p\\,[^{\\prime\\prime}]", back: "Definice parsecu: vzdálenost, ze které má $1\\,\\mathrm{AU}$ úhlovou velikost 1″. Gaia DR3 ~0,02 mas ⇒ 10% horizont ~5 kpc." },
  { id: "distmod", title: "Modul vzdálenosti", group: "Žebříček", equation: "\\mu = 5\\log_{10}(d/\\mathrm{pc}) - 5", back: "Rozdíl zdánlivé a absolutní magnitudy bez extinkce; \\(\\mu(10\\,\\mathrm{pc}) = 0\\) přesně." },
  { id: "leavitt", title: "Leavittův zákon (cefeidy)", group: "Žebříček", equation: "M_V = -2{,}81\\,\\log_{10}(P/\\mathrm{den}) - 1{,}43", back: "Galaktický V-pás vztah Feast & Catchpole (1997), nula z Hipparcosovy paralaxy. P = 10 d ⇒ M = −4,24." },
  { id: "snia", title: "Supernovy Ia po korekci", group: "Žebříček", equation: "M_B = -19{,}3", back: "Fiduciální maximum po Phillipsově korekci tvaru křivky; rozptyl 0,15 mag ⇒ 7 % vzdálenost." },
  { id: "tf", title: "Tully-Fisherův vztah", group: "Žebříček", equation: "M = M_{MW} - 2{,}5\\,\\alpha\\,\\log_{10}(v/220\\,\\mathrm{km\\,s^{-1}})", back: "\\(L \\propto v^\\alpha\\) ukotveno na Mléčnou dráhu (\\(M_{\\mathrm{MW}} \\approx -20{,}94\\)). Rozptyl \\(0{,}4\\,\\mathrm{mag} \\Rightarrow 20\\,\\%\\)." },
  { id: "hubble", title: "Hubbleův zákon", group: "Žebříček", equation: "v = H_0\\,d", back: "Lokální tok; pod \\(\\sim 70\\,\\mathrm{Mpc}\\) dominují pekuliární rychlosti, nad \\(z \\approx 0{,}1\\) jen plný integrál." },
  { id: "lumdist", title: "Luminiscenční vzdálenost", group: "Žebříček", equation: "D_L = (1+z)\\,D_M", back: "Vzdálenost, pro kterou platí zákon převrácených čtverců \\(F = \\frac{L}{4\\pi D_L^2}\\)." },
  { id: "angdist", title: "Úhlově-průměrová vzdálenost", group: "Žebříček", equation: "D_A = D_M/(1+z)", back: "Nemonotónní: roste, vrcholí (Planck \\(z \\approx 1{,}59\\)) a klesá — vzdálené galaxie vypadají větší." },
  { id: "lookback", title: "Lookback čas", group: "Žebříček", equation: "t_L = \\frac{1}{H_0}\\int_0^z\\frac{dz'}{(1+z')E(z')}", back: "Doba letu světla; není to žádná vzdálenost dělená c." },
  { id: "NG", title: "Nambu-Goto akce", group: "Kvantování", equation: "S = -T \\int d^2\\sigma\\, \\sqrt{-\\det(\\partial_a X^\\mu \\partial_b X_\\mu)}", back: "Plocha, kterou struna vymetá v prostoročase; odmocnina z determinantu brání přímému kvantování." },
  { id: "POL", title: "Polyakova akce", group: "Kvantování", equation: "S = -\\frac{1}{4\\pi\\alpha'} \\int d^2\\sigma\\, \\sqrt{-g}\\, g^{ab}\\, \\partial_a X^\\mu \\partial_b X^\\nu \\eta_{\\mu\\nu}", back: "Klasicky ekvivalentní Nambu-Goto, kvadratická v X; Weylova symetrie anomální ⇒ kritická dimenze." },
  { id: "VIR", title: "Virasorova algebra", group: "Kritická dimenze", equation: "[L_m,\\,L_n] = (m-n)\\, L_{m+n} + \\frac{c}{12}\\, m(m^2-1)\\, \\delta_{m+n,0}, \\; c = D", back: "Centrální člen vznikne čistě kvantově normálním uspořádáním; ověřeno 2940 identitami." },
  { id: "ZETA", title: "ζ-regularizace", group: "Kritická dimenze", equation: "\\zeta(-1) = -\\frac{1}{12}", back: "Součtu 1+2+3+… patří −1/12 analytickým pokračováním; 4 nezávislé regularizace se shodnou.", numeric: true },
  { id: "LVL2", title: "D = 26 z hladiny 2", group: "Kritická dimenze", equation: "|\\psi\\rangle = (L_{-2} + \\tfrac{3}{2}L_{-1}^2)|\\chi\\rangle, \\; h_\\chi = -1", back: "Dvě kalibrační podmínky na úrovni 2 vynutí c = 26 ⇒ D = 26 (no-ghost teorem)." },
  { id: "SLVL", title: "Superstruna D = 10", group: "Kritická dimenze", equation: "a = \\tfrac{1}{2},\\; c = \\tfrac{3D}{2} = 15 \\;\\Rightarrow\\; D = 10", back: "Fermiony na světostraně zdvojnásobí oscilátory; super-Virasoro se uzavře jen v D = 10." },
  { id: "VEN", title: "Venezianova amplituda", group: "Amplitudy", equation: "A(s,t) = B(-\\alpha(s), -\\alpha(t))", back: "Amplituda z 1968 s poly na Reggeho trajektoriích a křížením s↔t — zrodek teorie strun." },
  { id: "HAG", title: "Hagedornova teplota", group: "Spektrum", equation: "\\rho(m) \\sim m^{-a} e^{m/T_H}", back: "Exponenciální růst hustoty stavu struny ⇒ maximální teplota; nad ní popis selhává." },
  { id: "ALC", title: "Alcubierrova metrika", group: "Hyperpohon", equation: "ds^2 = -dt^2 + (dx - v_s f(r_s)\\,dt)^2 + dy^2 + dz^2", back: "Bublina stlačuje prostor vepředu a roztahuje vzadu; energetický účet záporný (exotická hmota).", numeric: true },
  { id: "schwarzschild", title: "Schwarzschildův poloměr", group: "Černé díry", equation: "r_s = 2GM/c^2", back: "Velikost obzoru nerotující díry ≈ 3\u00A0km na hmotnost Slunce." },
  { id: "hawking", title: "Hawkingova teplota", group: "Černé díry", equation: "T_H = \\frac{\\hbar c^3}{8\\pi G M k_B}", back: "Sluneční díra má 61 nK — chladnější než CMB, takže absorbuje, ne vypařuje se.", numeric: true },
  { id: "eddington", title: "Eddingtonova zářivost", group: "Akrece", equation: "L_{Edd} = \\frac{4\\pi G M m_p c}{\\sigma_T}", back: "Rovnováha tlaku záření a gravitace ≈ 1,26×10³¹ W na hmotnost Slunce." },
  { id: "chirp", title: "Chirp hmotnost", group: "Gravitační vlny", equation: "\\mathcal{M} = \\frac{(m_1 m_2)^{3/5}}{(m_1 + m_2)^{1/5}}", back: "Řídí inspirálu dvojice; GW150914 dosáhl deformace ~10⁻²¹.", numeric: true },
  { id: "casimir", title: "Casimirův tlak", group: "Vakuum", equation: "P = \\frac{\\pi^2 \\hbar c}{240\\, d^4}", back: "Dvě neutrální desky se přitahují; při 1\u00A0µm je tlak 1,30\u00A0mPa.", numeric: true },
  { id: "drake", title: "Drakeova rovnice (stacionárně)", group: "Fermi", equation: "N = \\lambda L", back: "Počet civilizací = rychlost vzniku × doba života; nejistotě dominuje L.", numeric: true },
  { id: "transit", title: "Hloubka tranzitu", group: "Exoplanety", equation: "\\delta = (R_p/R_*)^2", back: "Země před Sluncem: \\(83{,}86\\,\\mathrm{ppm}\\); geometrická pravděpodobnost \\(\\approx R_*/a\\)." },
  { id: "kepler3", title: "Uveď třetí Keplerův zákon.", group: "Dynamika", equation: "P^2 = \\frac{4\\pi^2 a^3}{G(M+m)}", back: "\\(P^2 = \\frac{4\\pi^2 a^3}{G(M+m)}\\). Pro \\(a = 1\\,\\mathrm{au}\\) kolem Slunce vychází \\(P = 365{,}26\\,\\mathrm{d}\\), tedy siderický rok." },
  { id: "orbvel", title: "Jakou oběžnou rychlost má Země na 1 au?", group: "Dynamika", equation: "v = \\sqrt{\\frac{GM}{r}}", back: "\\(29{,}78\\,\\mathrm{km\\,s^{-1}}\\). Pro kruhovou dráhu platí \\(v = \\sqrt{GM/r}\\), nezávisle na hmotnosti obíhajícího tělesa.", numeric: true },
  { id: "escvel", title: "Jaká je úniková rychlost z povrchu Země?", group: "Dynamika", equation: "v_{\\mathrm{esc}} = \\sqrt{\\frac{2GM}{R}}", back: "11,19 km/s (často zaokrouhleno 11,2 km/s). Na oběžnou dráhu to nestačí: raketa musí nabrat i horizontální rychlost.", numeric: true },
  { id: "wien", title: "Na jaké vlnové délce má maximum záření Slunce s T = 5 772 K?", group: "Hvězdy", equation: "\\lambda_{\\max} = \\frac{b}{T}", back: "502 nm, tedy zelená část viditelného spektra. Wienův posun říká \\(\\lambda_{\\max} \\propto 1/T\\).", numeric: true },
  { id: "stefan", title: "Ověř zářivost Slunce ze Stefan-Boltzmannova zákona.", group: "Hvězdy", equation: "L = 4\\pi R^2 \\sigma T^4", back: "\\(L = 4\\pi R^2\\sigma T^4\\) při \\(R = 6{,}957\\times 10^8\\,\\mathrm{m}\\) a \\(T = 5\\,772\\,\\mathrm{K}\\) dá \\(3{,}828\\times 10^{26}\\,\\mathrm{W}\\), což je nominální \\(L_\\odot\\).", numeric: true },
  { id: "ml-relation", title: "Jak roste zářivost hvězdy hlavní posloupnosti s hmotností?", group: "Hvězdy", equation: "\\frac{L}{L_\\odot} \\approx \\left(\\frac{M}{M_\\odot}\\right)^{3{,}5}", back: "Hrubě L/L☉ ≈ (M/M☉)^3,5. Dvojnásobná hmotnost dá ~11 L☉, desetinásobná ~3 200 L☉." },
  { id: "doppler", title: "Jaký relativní posun vlnové délky způsobí rychlost 300 km/s?", group: "Pozorování", equation: "\\frac{\\Delta\\lambda}{\\lambda} = \\frac{v}{c}", back: "Δλ/λ ≈ 1,0×10⁻³, tj. 0,1 %; na vlnové délce 500 nm je posun 0,50 nm.", numeric: true },
  { id: "rv", title: "Jak velký radiální rozkmit má hvězda 1 M☉ s horkým Jupiterem (1 M_J) na 4denní dráze?", group: "Exoplanety", equation: "K = \\left(\\frac{2\\pi G}{P}\\right)^{1/3} \\frac{m_p \\sin i}{(M_* + m_p)^{2/3}}", back: "K ≈ 128 m/s pro kruhovou dráhu a sin i = 1. Amplituda roste s hmotností planety a klesá s hmotností hvězdy.", numeric: true },
  { id: "teq", title: "Jaká je rovnovážná teplota planety na 1 au od Slunce?", group: "Exoplanety", equation: "T_{\\mathrm{eq}} = T_* \\sqrt{\\frac{R_*}{2a}}", back: "278 K při nulovém albedu; se středním albedem 0,3 klesne na 255 K. Skleníkový efekt ji dále zvyšuje.", numeric: true },
  { id: "roche", title: "V jaké vzdálenosti se rozpadne tuhý měsíc o hustotě 3 344 kg/m³ u Země?", group: "Dynamika", equation: "d = R_M \\left(\\frac{2\\rho_M}{\\rho_m}\\right)^{1/3}", back: "Tuhý odhad je 9 483 km od středu Země; kapalné těleso má mez až ~18 365 km. Záleží na hustotě měsíce i planety.", numeric: true },
  { id: "chandra", title: "Jaká je Chandrasekharova mez pro elektronově degenerovaný plyn?", group: "Hvězdy", equation: "M_{\\mathrm{Ch}} \\approx \\frac{5{,}836}{\\mu_e^2}\\,M_\\odot", back: "Zhruba 1,46 M☉ pro μ_e = 2 (uhlík–kyslík). Nad ní tlak elektronů gravitaci neudrží.", numeric: true },
  { id: "bh-density", title: "Jaká je střední hustota uvnitř obzoru černé díry o hmotnosti 10 M☉?", group: "Relativita", equation: "\\rho = \\frac{3c^6}{32\\pi G^3 M^2}", back: "\\(r_s = 29{,}5\\,\\mathrm{km}\\) a střední hustota \\(1{,}84\\times 10^{17}\\,\\mathrm{kg\\,m^{-3}}\\). U hmotnějších děr hustota klesá jako \\(1/M^2\\).", numeric: true },
  { id: "hubble-time", title: "Jaký je Hubbleův čas pro H₀ = 70 km/s/Mpc?", group: "Kosmologie", equation: "t_H = \\frac{1}{H_0}", back: "13,97 Gyr. Je to jen orientační horní míra věku pro danou rychlost expanze; v ΛCDM je věk vesmíru menší.", numeric: true },
  { id: "critdens", title: "Jaká je kritická hustota vesmíru pro H₀ = 70 km/s/Mpc?", group: "Kosmologie", equation: "\\rho_c = \\frac{3H_0^2}{8\\pi G}", back: "9,2×10⁻²⁷ kg/m³, zhruba 5,5 hmotnosti protonu na krychlový metr. Vesmír s touto hustotou by byl plochý.", numeric: true },
  { id: "pogson", title: "Jaký poměr toků odpovídá rozdílu 1 magnitudy?", group: "Pozorování", equation: "m_1 - m_2 = -2{,}5\\log_{10}\\!\\left(\\frac{F_1}{F_2}\\right)", back: "\\(10^{0{,}4} \\approx 2{,}512\\); rozdíl \\(5\\,\\mathrm{mag}\\) je přesně faktor \\(100\\).", numeric: true },
  { id: "angsize", title: "Jak velký úhlový průměr má Měsíc (R = 1 737 km, d = 384 400 km)?", group: "Pozorování", equation: "\\theta \\approx \\frac{2R}{d}", back: "\\(0{,}518^\\circ\\), tedy \\(31{,}1'\\). Pro malé úhly stačí \\(\\theta \\approx 2R/d\\).", numeric: true },
  { id: "rayleigh", title: "Jaké difrakční rozlišení má 6,5m teleskop na 2 μm?", group: "Pozorování", equation: "\\theta = 1{,}22\\,\\frac{\\lambda}{D}", back: "0,077″ (3,75×10⁻⁷ rad). Kratší vlnová délka nebo větší apertura rozlišení zlepší.", numeric: true },
  { id: "extinction", title: "Jakou extinkci ve V způsobí E(B−V) = 0,5 mag?", group: "Pozorování", equation: "A_V = R_V\\,E(B-V)", back: "A_V = 1,55 mag, takže tok klesne na ~24 %.", numeric: true },
  { id: "scaleheight", title: "Jaká je tlaková výška zemské atmosféry při 288 K?", group: "Atmosféry", equation: "H = \\frac{kT}{\\mu g}", back: "8,4 km pro μ = 28,97 u a g = 9,81 m/s². Atmosféra je proto jen tenká vrstva.", numeric: true },
  { id: "synodic", title: "Za jak dlouho se Mars vrátí do opozice se Sluncem?", group: "Sluneční soustava", equation: "\\frac{1}{S} = \\frac{1}{P_1} - \\frac{1}{P_2}", back: "Po 780 dnech. Mars obíhá 687 d, Země 365,26 d; synodická perioda je delší než obě.", numeric: true },
  { id: "lightmin", title: "Jak dlouho letí světlo ze Slunce na Zemi?", group: "Sluneční soustava", equation: "t = \\frac{d}{c}", back: "499 s = 8,32 min. Jeden parsek světlo urazí za 3,26 roku.", numeric: true },
  { id: "shapiro", title: "Jak velké je Shapirovo zpoždění signálu těsně kolem Slunce?", group: "Relativita", equation: "\\Delta t = \\frac{2GM}{c^3}\\ln\\!\\left(\\frac{4r_1 r_2}{b^2}\\right)", back: "Pro r₁ = r₂ = 1 au a nárazový parametr b = R☉ je to 119 μs jedním směrem, 239 μs tam a zpět.", numeric: true },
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
  { id: "hawking", title: "Hawkingova teplota", summary: "Díra vyzařuje \\(T_H = \\frac{\\hbar c^3}{8\\pi GMk_B}\\); sluneční díra \\(61\\,\\mathrm{nK}\\), chladnější než CMB." },
  { id: "entropy", title: "Bekenstein-Hawkingova entropie", summary: "Entropie je čtvrtina plochy obzoru v Planckových jednotkách; sluneční díra ~10⁷⁷ bitů." },
  { id: "eddington", title: "Eddingtonova zářivost", summary: "Tlak záření vyrovná gravitaci při L_Edd; kvasary nad ní musí být přechodné nebo fokusované." },
  { id: "bpt", title: "Účinnost akrece (BPT)", summary: "Z 5,7\u00A0% (nerotující) na ~32\u00A0% při Thornově limitu a* = 0,998; extrémní Kerr 42\u00A0%." },
  { id: "chirp", title: "Chirp hmotnost a gravitační vlny", summary: "Inspirálu vládne chirp hmotnost; pokles oběžné doby Hulse-Taylor odpovídá předpovědi obecné relativity." },
  { id: "lcdm", title: "Stáří vesmíru ΛCDM", summary: "Integrace 1/H(z) s Planckovými parametry dává 13,80 Gyr; temná energie přidá ~42,5 % proti hmotě samotné." },
  { id: "twins", title: "Paradox dvojčat přesně", summary: "Při \\(\\beta = 3/5\\) je \\(\\gamma = 5/4\\): cestovatel jednosměrně na \\(4\\,\\mathrm{ly}\\) zestárne o \\(5{,}33\\,\\mathrm{roku}\\), doma uběhne \\(6{,}67\\,\\mathrm{roku}\\). Asymetrie je zrychlení." },
  { id: "casimir", title: "Casimirova síla", summary: "Neutrální desky se přitahují tlakem \\(P = \\frac{\\pi^2\\hbar c}{240d^4}\\); při \\(10\\,\\mathrm{nm}\\) jde o \\(\\sim 1{,}3\\,\\mathrm{atm}\\)." },
  { id: "bekenstein-bound", title: "Bekensteinova mez a holografie", summary: "Informace v oblasti škáluje s plochou, ne objemem: \\(I \\le \\frac{2\\pi RE}{\\hbar c\\ln 2}\\). AdS/CFT to činí přesným." },
  { id: "alcubierre", title: "Alcubierrova warp metrika", summary: "Bublina stlačuje prostor vepředu; účet \\(E = -\\frac{v^2R^2}{36\\Delta}\\) je záporný a porušuje Ford-Roman o řády." },
  { id: "drake", title: "Drakeova rovnice jako rovnováha", summary: "\\(\\frac{dN}{dt} = \\lambda - N/L \\Rightarrow N = \\lambda L\\); nejistotě dominuje samotné L (9,7 řádů)." },
  { id: "transit", title: "Tranzitní fotometrie", summary: "Hloubka \\(\\delta = (R_p/R_\\star)^2\\); TRAPPIST-1 b ztmaví hvězdu o \\(\\sim 0{,}74\\,\\%\\) (\\(\\approx 7\\,400\\,\\mathrm{ppm}\\)), protože malá hvězda tranzit prohlubuje." },
  { id: "hohmann", title: "Hohmannův přechod", summary: "Nejlevnější přechod mezi kruhovými dráhami: LEO→GEO stojí celkem 3,90 km/s." },
  { id: "tov", title: "Limit neutronových hvězd (TOV)", summary: "Nad \\(\\sim 2{,}0\\text{–}2{,}3\\,M_\\odot\\) (podle stavové rovnice jádra) degenerace neutronů neudrží hvězdu — zhroutí se do černé díry." },
  { id: "rocket", title: "Relativistická raketová rovnice", summary: "Poměr hmot roste jako \\(\\exp((c/v_e)\\operatorname{artanh}\\beta)\\); \\(0{,}5c\\) s fotonovým pohonem chce \\(\\sqrt{3} \\approx 1{,}73\\,\\mathrm{t/t}\\)." },
  { id: "godel-kerr", title: "Uzavřené časupodobné křivky", summary: "Kerr je připouští uvnitř vnitřního obzoru; Gödel nad u > ln(1+√2). Hawkingova ochrana chronologie říká, že kvanta smyčky zničí." },
  { id: "olbers", title: "Proč je noční obloha tmavá?", summary: "V nekonečném, věčném a statickém vesmíru by každý paprsek dříve či později skončil na povrchu hvězdy a obloha by zářila jako Slunce. Temnota je doklad konečného věku a expanze vesmíru." },
  { id: "cosmo-redshift", title: "Jak souvisí kosmologický rudý posuv se škálovým faktorem?", summary: "Pro z = 1 se vlnová délka zdvojnásobí a vesmír byl dvakrát menší. Nejde o běžný Dopplerův jev v pevném prostoru: expanze natahuje i samotný metrický prostor.", equation: "1+z = \\frac{a_0}{a}" },
  { id: "mag-inverted", title: "Proč má nejjasnější hvězda nejmenší magnitudu?", summary: "Ptolemaiova stupnice byla obrácená (1 = nejjasnější) a zůstala; moderní definice je logaritmická, takže větší tok znamená menší m. Pět magnitud je přesně faktor 100.", equation: "m = -2{,}5\\log_{10}F + C" },
  { id: "spectral-binary", title: "Co lze změřit ze spektroskopické dvojhvězdy?", summary: "Periodické posuny spektrálních čar dávají radiální rychlosti; z amplitud a periody se určí hmotnostní funkce. Sklon dráhy zůstává nejistý, dokud dvojice není i zákrytová." },
  { id: "degeneracy", title: "Proč degenerovaný plyn zastaví kolaps hvězdy?", summary: "Pauliho princip nutí fermiony zaplňovat vyšší hladiny; tlak pak závisí hlavně na hustotě, ne na teplotě. Elektrony udrží bílého trpaslíka, neutrony neutronovou hvězdu." },
  { id: "virial", title: "K čemu je viriálový teorém v astrofyzice?", summary: "V rovnovážném gravitačně vázaném systému stačí změřit rozptyl rychlostí a velikost: $M \\approx Rv^2/G$. Tak se váží hvězdokupy i galaxie, včetně temné hmoty.", equation: "2K + U = 0 \\;\\Rightarrow\\; E = -K = \\frac{U}{2}" },
  { id: "morris-thorne-throat", title: "Morris-Thorne hrdlo a exotická hmota", summary: "Tunel drží otevřené hrdlo bez horizontu; rozevírat se musí podmínkou flare-out $b\\prime(r_0) < 1$, a žádný tvar hrdla to neobejde — exotická hmota je nutnost, ne volba.", equation: "b'(r_0) < 1" },
  { id: "er-epr", title: "ER = EPR domněnka", summary: "Maldacena a Susskind navrhli, že každá provázaná dvojice je spojena mikroskopickým Einsteinovým–Rosenovým mostem: provázanost a geometrie by byly dvě tváře téže věci. Zůstává domněnkou, nikoli pozorovaným tunelem.", equation: "ER = EPR" },
  { id: "traversable-negative-energy", title: "Proč průchozí červí díra potřebuje zápornou energii", summary: "Vztah ρ + p_r = (b′(r₀) − 1)/(8πr₀²) dává v hrdle při splněném flare-out nutně zápornou hodnotu, takže tunel žádá exotickou hmotu porušující nulovou energetickou podmínku; volba tvaru p to neodstraní.", equation: "\\rho + p_r = \\frac{b'(r_0)-1}{8\\pi r_0^2} < 0" },
  { id: "isco-spin", title: "Jak poloha ISCO prozradí spin černé díry?", summary: "Vnitřní okraj disku končí na ISCO. Nerotující díra: \\(\\mathrm{ISCO} = 6GM/c^2\\) a účinnost akrece \\(\\eta \\approx 5{,}7\\,\\%\\); prograde rotace \\(a_* \\to 1\\) stahuje ISCO k \\(GM/c^2\\) a \\(\\eta\\) roste až k \\(\\sim 32\\,\\%\\) při \\(a_* = 0{,}998\\). Čím teplejší a jasnější vnitřní disk, tím pravděpodobněji rychleji rotuje díra.", equation: "\\eta(a_*) = 1 - E_{\\mathrm{ISCO}}" },
  { id: "tidal-disruption", title: "Co se stane, když supermasivní díra roztrhá hvězdu?", summary: "Hvězda, která se dostane blízko k supermasivní černé díře, překročí svou slapovou (Rocheovu) mez: její vlastní gravitace už neudrží strany pohromadě, hvězda se roztrhne na proud a část plynu se akretuje jako vzplanutí disku. Na rozdíl od špagetizace jde o celek hvězdy, ne jednotlivce." },
  { id: "hawking-evaporation", title: "Jak doba vypaření černé díry závisí na její hmotnosti?", summary: "Doba vypaření roste s třetí mocninou hmotnosti, \\(t \\propto M^3\\): díra \\(10M_\\odot\\) se vypařuje tisíckrát pomaleji než díra \\(1M_\\odot\\). Sluneční díra by potřebovala asi 2×10⁶⁷ let — a dnes je s 61 nK chladnější než CMB (2,7 K), takže záření okolí spíše pohlcuje.", equation: "t = \\frac{5120\\pi G^2 M^3}{\\hbar c^4}" },
  { id: "wimp-nulls", title: "Co přesně vylučuje nulový výsledek hledání temné hmoty?", summary: "Nevylučuje částici jako celek. Vylučuje jen kombinace parametrů — pro uvedený typ interakce, hmotnost a hladinu spolehlivosti (např. SI při 40 GeV/c² a 90% CL u LZ) — které by vyrobily signál nad pozadím; slabší interakce, jiné hmotnosti nebo jiné modely zůstávají otevřené. U ADMX totéž platí pro DFSZ při 3,27–3,34 μeV (90% CL) za SHM ρ = 0,45 GeV/cm³." },
  { id: "axion-misalignment", title: "Jak vznikají axiony misalignmentem?", summary: "Axionové pole je na počátku vychýlené z minima svého potenciálu a s rozpínáním vesmíru začne kolem minima kmitat. Tyto koherentní kmity se chovají jako chladná hmota, aniž by musely vznikat srážkami částic." },
  { id: "pbh-abundance", title: "Co znamená, že podíl f primordiálních černých děr na temné hmotě musí být menší než jedna?", summary: "f je podíl hustoty temné hmoty v primordiálních černých dírách; každé pozorování pro danou hmotnost stropuje, kolik neviditelné hmoty smí být v této formě. Kde strop klesne pod jedna, tam primordiální díry samy nestačí být veškerou temnou hmotou — buď chybí jiná složka, nebo daná hmotnostní oblast pro ně neplatí.", equation: "f_{PBH} < 1" },
  { id: "pair-gap", title: "Proč by mezi ~50 a ~120\u00A0M☉ neměly z hvězd vznikat černé díry?", summary: "Nestabilita párů mění tlak v jádru tak, že hvězda exploduje a nic nezbude. GW190521 ale obsahuje díru ~85\u00A0M☉ uvnitř mezery; hrana mezery závisí mj. na rychlosti ¹²C(α,γ)¹⁶O." },
  { id: "radius-valley", title: "Co je radius valley a proč je sporné?", summary: "Rozdělení poloměrů exoplanet má propad kolem 1,8\u00A0R⊕. Soutěží vysvětlení ztrátou H/He obálek (fotoevaporace, jaderná ztráta hmoty) versus primordiálně vodnaté minineptuny; rozhodnou přesné hmotnosti a složení atmosfér." },
  { id: "biosignature-false-positive", title: "Proč detekce O₂ sama o sobě nedokazuje život?", summary: "Bez znalosti pozadí atmosféry (N₂ vs CO vs O₂) nelze rozlišit biotické a abiotické O₂/CH₄. Kontext — H₂O, CO, CO₂ a UV záření hvězdy — musí být změřen současně." },
  { id: "titan-water", title: "Kde na Titanu může probíhat vodní prebiotická chemie?", summary: "Kandidáti: vnitřní hydrosféra (dimenze sporná), krátké kryovulkanické taveniny nebo dlouhé impaktní jezera chudá na amoniak. Rozhodne až in-situ měření mise Dragonfly." },
  { id: "cr-knee", title: "Co způsobuje koleno a kotník ve spektru kosmického záření?", summary: "Knee ~3×10¹⁵ eV, second knee ~10¹⁷ eV, ankle ~4×10¹⁸ eV. Zda zlomy znamenají konce galaktických složek, nebo galakticko-extragalaktické předání, je sporné: podle jednoho modelu jediná galaktická složka spektrum nad ~2×10¹⁶ eV nevysvětlí a druhá komponenta dá He/CNO-dominantní složení nad second knee, zatímco světový průměr Auger+TA klade předání až k ankle." },
  { id: "nanograv-origin", title: "Odkud pochází nanohertzové pozadí gravitačních vln?", summary: "NANOGrav (67 pulsarů, Hellings–Downs, BF > 10¹⁴) detekoval pozadí, ale jeho původ — spirálující supermasivní dvojice vs. kosmologické zdroje — není vyřešen; exotické modely nelze vyloučit." },
  { id: "frb-engine", title: "Co pohání rychlé rádiové záblesky?", summary: "Magnetar SGR J1935+2154 dokazuje magnetar u ≥1 události (FRB 20200428). Magnetosférická emise vs. rázové záření a univerzálnost motoru zůstávají otevřené; FRB 20240114A navíc napíná energetický rozpočet magnetaru." },
  { id: "hubble-tension", title: "Co je Hubbleovo napětí a proč se čísla liší podle roku?", summary: "SH0ES 2022 (lokální žebřík): \\(H_0 = 73{,}04 \\pm 1{,}04\\,\\mathrm{km\\,s^{-1}\\,Mpc^{-1}}\\). Planck 2018 (CMB v základním ΛCDM): \\(H_0 = 67{,}36 \\pm 0{,}54\\,\\mathrm{km\\,s^{-1}\\,Mpc^{-1}}\\). Rozdíl je 5,68 km/s/Mpc (8,4 %); prostou kvadraturou \\(|\\Delta|/\\sqrt{\\sigma_1^2+\\sigma_2^2} \\approx 4{,}9\\sigma\\), práce uvádí ~5σ. Katalogové \\(73{,}24 \\pm 1{,}74\\) (2016) a \\(74{,}03 \\pm 1{,}42\\) (2019) jsou starší vydání téhož měření — vždy uváděj rok a zdroj.", equation: "\\frac{|H_0^{\\mathrm{lok}}-H_0^{\\mathrm{CMB}}|}{\\sqrt{\\sigma_1^2+\\sigma_2^2}} \\approx 4{,}9" },
  { id: "direct-detection-curve", title: "Proč je limit přímé detekce křivka, ne jediné číslo?", summary: "Citlivost detektoru závisí na hmotnosti částice: vyloučená síla interakce se s hmotností mění, takže výsledek je křivka v prostoru hmotnost–účinný průřez. Proto LZ uvádí 2,2×10⁻⁴⁸ cm² při 40 GeV/c² (90% CL, SI), zatímco XENONnT má minimum 1,7×10⁻⁴⁷ cm² při 30 GeV/c² (90% CL, SI) — čísla pro různé hmotnosti nelze porovnávat jako jedinou univerzální hranici." },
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
