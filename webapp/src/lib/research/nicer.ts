import { fixedMassModels, commonMassComparison } from "./nicerData";
import type { Language } from "@/lib/i18n/types";

type Source = [name: string, url: string];
type Chapter = {
  title: string;
  kind: string;
  body: string;
  equations: string[];
  columns: string[];
  rows: string[][];
  limit: string;
  sources: Source[];
};

const lal: Source = ["LALSimulation · TOV", "https://lscsoft.docs.ligo.org/lalsuite/dev/lalsimulation/group___l_a_l_sim_neutron_star_t_o_v__c.html"];
const choudhury: Source = ["Choudhury et al. · J0437", "https://arxiv.org/abs/2407.06789"];
const samples: Source[] = [
  choudhury,
  ["Stammler et al. · J0437", "https://arxiv.org/abs/2610.41846"],
  ["Miller et al. · J0437", "https://arxiv.org/abs/2512.08790"],
  ["JESTER · NICER", "https://nuclear-multimessenger-astronomy.github.io/jester/overview/likelihoods/nicer.html"],
];

export function nicerCredit(language: Language) {
  return language === "cs"
    ? "David Sak · pracovní studie s pomocí AI · 12. 12. 2026"
    : "David Sak · working study with AI assistance · 12 Dec 2026";
}

// Numerical results are snapshots of the study, not a live solver or instrument feed.
export function nicerChapters(language: Language): Chapter[] {
  const cs = language === "cs";
  const model = cs ? "Statický model" : "Static model";
  const posterior = cs ? "Analýza veřejných vzorků" : "Public sample analysis";
  const check = cs ? "Numerická kontrola" : "Numerical check";
  return [
    {
      title: cs ? "Jak velká může být nerotující hvězda?" : "How large can a nonrotating star be?",
      kind: model,
      body: cs
        ? "Pro každou stavovou rovnici (EOS) zvolíme centrální tlak a integrujeme od středu k povrchu při nulovém tlaku. V geometrických jednotkách jsou G a c rovny jedné. Tabulka uvádí poloměry v km při dvou pevných hmotnostech a maximum stabilní větve v hmotnostech Slunce."
        : "For each equation of state (EOS), set the central pressure and integrate from the centre to zero surface pressure. In geometric units G and c equal one. The table gives radii in km at two fixed masses and the stable branch maximum in solar units.",
      equations: [String.raw`\frac{dm}{dr}=4\pi r^2\varepsilon`, String.raw`\frac{dP}{dr}=-\frac{(\varepsilon+P)(m+4\pi r^3P)}{r(r-2m)}`],
      columns: ["EOS", "R (1.418)", "R (2.073)", "M max"],
      rows: fixedMassModels.map(({ name, radiusKm, massiveRadiusKm, maximumMass }) => [
        name, radiusKm.toFixed(4), massiveRadiusKm?.toFixed(4) ?? "—", maximumMass.toFixed(4),
      ]),
      limit: cs
        ? "Pomlčka znamená, že model nemá při dané hmotnosti stabilní řešení. Nejde o vyloučení EOS: hmotnost pulsaru má nejistotu a statický model zanedbává rotaci."
        : "A dash means no stable solution at that mass. It does not rule out an EOS: pulsar masses are uncertain and this calculation neglects rotation.",
      sources: [lal, ["Salmi et al. · J0740", "https://arxiv.org/abs/2406.14466"], choudhury],
    },
    {
      title: cs ? "Kde křivka prochází společným rozdělením?" : "Where does a curve cross the joint distribution?",
      kind: posterior,
      body: cs
        ? "Pro každý soubor odhadneme hustotu z 3 500 vzorků a najdeme její maximum na 801 bodech stabilní křivky. Skóre v procentech říká, jaká část 6 000 odložených vzorků má vyšší hustotu než toto maximum. Nižší skóre znamená průchod hustší oblastí. Zde používáme Scottovu šířku jádra."
        : "For each release, estimate density on 3,500 draws and find its peak along 801 stable curve points. The score is the percentage of 6,000 held-out draws with higher density than this peak. Lower scores reach denser regions. These values use Scott’s bandwidth.",
      equations: [String.raw`q_E=\frac{1}{N}\sum_i\mathbf{1}\!\left[\hat f(M_i,R_i)>\max_M\hat f(M,R_E(M))\right]`],
      columns: [cs ? "Analýza" : "Analysis", "SLy", "APR4 EPP", "H4"],
      rows: [
        ["J0437 · Choudhury", "30.3", "3.8", "96.5"], ["J0437 · Stammler", "41.4", "<1", "100.0"],
        ["J0437 · Miller", "66.7", "70.3", "17.2"], ["J0740 · Salmi", "83.7", "76.8", "15.7"],
        ["J0740 · Riley", "74.5", "55.9", "4.6"], ["J0740 · Miller", "79.1", "77.8", "15.2"],
      ],
      limit: cs
        ? "U PSR J0437−4715 je H4 mimo 90% oblast u Choudhury a Stammlera, ale uvnitř 68% oblasti u Millera. Skóre není pravděpodobnost modelu. Různé analýzy téhož pulsaru nelze násobit jako nezávislá měření."
        : "For PSR J0437−4715, H4 misses the 90% regions of Choudhury and Stammler but enters Miller’s 68% region. Scores are not model probabilities. Analyses of the same pulsar cannot be multiplied as independent measurements.",
      sources: [...samples, ["Salmi · PSR J0740+6620", "https://zenodo.org/records/10519473"], ["Riley · J0740", "https://zenodo.org/records/7096886"], ["Miller · J0740", "https://zenodo.org/records/4670689"]],
    },
    {
      title: cs ? "Vysvětlí rozdíl horní mez 16 km?" : "Does a 16 km ceiling explain the gap?",
      kind: posterior,
      body: cs
        ? "Ze tří rozdělení pro J0437 vybereme vzorky ve stejném hmotnostním okně. Porovnáme jejich počet a medián poloměru v km před omezením a po něm. U Millera horní mez odstraní přibližně 7 % vybraných vzorků."
        : "Select the same mass window in each J0437 release. Compare the initial count and median radii in km before and after the radius cut. The ceiling removes about 7% of the selected Miller draws.",
      equations: [String.raw`|M/M_\odot-1.418|\le0.011,\qquad R\le16\,\mathrm{km}`],
      columns: [cs ? "Analýza" : "Analysis", "N", cs ? "Před" : "Before", cs ? "Po" : "After"],
      rows: commonMassComparison.map(({ analysis, count, median, clipped }) => [
        analysis, String(count), median.toFixed(4), clipped.toFixed(4),
      ]),
      limit: cs
        ? "Rozdíl mezi Millerem a Choudhury zůstává 2,72 km. Ořez pouze podmiňuje existující vzorky. Neopakujeme analýzu fotonů s jednotným apriorním rozdělením."
        : "The Miller–Choudhury gap remains 2.72 km. Clipping only conditions the existing samples. It does not refit the photon data under a common prior.",
      sources: samples,
    },
    {
      title: cs ? "Odkud se vzalo 58 metrů?" : "Where did 58 metres come from?",
      kind: check,
      body: cs
        ? "Při čtyřech stejných centrálních tlacích se integrace podle poloměru a entalpie shodly do 0,2 mm. Při pevné hmotnosti se ale pro SLy lišily výsledky s různými reprezentacemi tabulky. Zachováme uzly a doplníme přibližně 8 000 bodů podle tvarově zachovávající kubické interpolace v logaritmických souřadnicích."
        : "At four matched central pressures the radial and enthalpy integrations agreed within 0.2 mm. At fixed mass, two representations of SLy gave different radii. Keep all original knots and add about 8,000 points using shape-preserving cubic interpolation in log coordinates.",
      equations: [String.raw`M=1.418\,M_\odot,\quad \log\varepsilon=\mathrm{PCHIP}(\log P)`],
      columns: [cs ? "Reprezentace SLy" : "SLy representation", "R (km)"],
      rows: [[cs ? "Výchozí integrace" : "Baseline", "11.712221"], ["LAL · " + (cs ? "původní" : "original"), "11.770660"], ["LAL · " + (cs ? "zahuštěná" : "refined"), "11.712216"]],
      limit: cs
        ? "Odchylka klesla z 58,44 m pod 1 cm. Všech 54 počtů při třech šířkách jádra zůstalo stejných s rozlišením 1/6 000. Zahuštění tabulky nezpřesňuje samotnou jadernou fyziku."
        : "The offset fell from 58.44 m to less than 1 cm. All 54 counts across three bandwidths matched at 1/6,000 resolution. A denser table does not improve the underlying nuclear physics.",
      sources: [lal],
    },
    {
      title: cs ? "Které apriorní podmínky umíme ověřit?" : "Which prior conditions can we verify?",
      kind: cs ? "Částečná kontrola" : "Partial audit",
      body: cs
        ? "Preferovaný model Choudhury pro J0437 používá rádiovou informaci o hmotnosti a rovnoměrnou složku pro poloměr. Pro periodu 5,7575 ms kontrolujeme meze efektivní gravitace ve všech zeměpisných šířkách včetně vnitřních extrémů."
        : "Choudhury’s preferred J0437 model uses radio mass information and a uniform radius component. At a 5.7575 ms period, test effective gravity over every latitude, including interior extrema.",
      equations: [String.raw`M/M_\odot\sim\mathcal N(1.418,0.044^2),\quad 3GM_\odot/c^2\le R\le16\,\mathrm{km}`, String.raw`13.7\le\log_{10}\!\left(g_{\rm eff}/(\mathrm{cm\,s^{-2}})\right)\le15`, String.raw`\log L_{\rm birth}<-10^{80}`],
      columns: [cs ? "Vzorky" : "Samples", cs ? "Vyhovělo" : "Passed"],
      rows: [[cs ? "Původní s váhami" : "Original weighted", "619729 / 619729"], ["JESTER", "100000 / 100000"]],
      limit: cs
        ? "Soubory se překrývají. Test gravitace neověřuje geometrii horkých oblastí ani kompletní apriorní rozdělení. Prvních 144 MiB archivu neobsahovalo hledaný kód. V prvních 16 MiB starší verze splnilo podmínku pro počáteční logaritmus věrohodnosti výše 45 446 z 53 011 úplných řádků. To je více než 20 000 živých bodů: práh nedokáže izolovat počáteční vzorek. Váhy reálných dat neměníme."
        : "The releases overlap. Passing the gravity test does not validate hot-region geometry or the complete prior. The first 144 MiB did not reveal the relevant code. In the first 16 MiB of the earlier release, 45,446 of 53,011 complete rows passed the birth threshold above. This exceeds the 20,000 live points: the cut cannot isolate the initial set. No real samples were reweighted.",
      sources: [choudhury, ["Zenodo · J0437 v3", "https://zenodo.org/records/13766753"], ["Zenodo · J0437 v2", "https://zenodo.org/records/12703175"]],
    },
    {
      title: cs ? "Jak může skrytá podmínka obrátit pořadí?" : "How can a hidden condition reverse the ranking?",
      kind: cs ? "Simulace bez dat NICER" : "Simulation without NICER data",
      body: cs
        ? "V umělém příkladu zafixujeme normalizovanou hmotnost na nule. Porovnáme dva normalizované poloměry A a B. Při zanedbání podílu přípustných geometrií a zůstane ve výsledku navíc tento faktor."
        : "In this toy example fix normalized mass at zero. Compare two normalized radii A and B. Ignoring the allowed fraction of geometries leaves an extra factor of a in the inferred result.",
      equations: [String.raw`y_A=-0.45,\quad y_B=0.60,\quad L(y)=e^{-y^2/(2\cdot0.50^2)}`, String.raw`a(y)=0.55(0.65+0.30y),\quad -0.75\le y\le1`],
      columns: [cs ? "Veličina" : "Quantity", "A / B"],
      rows: [["L", "1.3702593"], ["L × a", "0.8502211"]],
      limit: cs
        ? "Poměr klesl pod jedničku, takže nyní vede B. Jde o protipříklad, ne o zjištěnou chybu v analýze NICER. Tam, kde je apriorní hustota nulová, dělit nelze."
        : "The ratio drops below one, so B now leads. This is a counterexample, not a detected error in a NICER analysis. Division is undefined where prior density vanishes.",
      sources: [],
    },
    {
      title: cs ? "Jak citlivá je slapová deformovatelnost?" : "How sensitive is tidal deformability?",
      kind: model,
      body: cs
        ? "Porovnáme bezrozměrnou slapovou deformovatelnost z původní a zahuštěné tabulky v LALSuite 8.0.2. Závisí na Loveově čísle druhého řádu i na páté mocnině převrácené kompaktnosti. Hmotnosti jsou v jednotkách hmotnosti Slunce."
        : "Compare dimensionless tidal deformability from original and refined tables in LALSuite 8.0.2. The response depends on the quadrupolar Love number and the fifth power of inverse compactness. Masses are in solar units.",
      equations: [String.raw`C=\frac{GM}{Rc^2},\qquad \Lambda=\frac{2k_2}{3C^5}`],
      columns: ["EOS", "M", cs ? "Původní" : "Original", cs ? "Zahuštěná" : "Refined"],
      rows: [
        ["SLy", "1.400", "313.652", "297.212"], ["APR4 EPP", "1.400", "247.788", "247.666"], ["H4", "1.400", "896.481", "896.830"],
        ["SLy", "1.418", "287.673", "272.651"], ["APR4 EPP", "1.418", "228.385", "228.272"], ["H4", "1.418", "827.980", "828.297"],
        ["APR4 EPP", "2.073", "9.343", "9.334"],
      ],
      limit: cs
        ? "V prvním řádku je původní hodnota o 5,53 % vyšší než zahuštěná. Mezi 8 000 a 16 000 body jsou rozdíly pod 0,0006 % ve všech sedmi případech. Jde o předpovědi, nikoli o měření gravitačních vln."
        : "In the first row the original result exceeds the refined one by 5.53%. Differences between 8,000 and 16,000 points stay below 0.0006% for all seven cases. These are predictions, not gravitational-wave measurements.",
      sources: [lal, ["Hinderer · Tidal Love Numbers", "https://arxiv.org/abs/0711.2420"]],
    },
  ];
}

export function nicerMarkdown(language: Language) {
  const chapters = nicerChapters(language).map((chapter, i) => [
    "## " + (i + 1) + ". " + chapter.title,
    "*" + chapter.kind + "*",
    chapter.body,
    ...chapter.equations.map(eq => "$$\n" + eq + "\n$$"),
    [chapter.columns, chapter.columns.map(() => "---"), ...chapter.rows]
      .map(row => "| " + row.join(" | ") + " |").join("\n"),
    chapter.limit,
    chapter.sources.map(([name, url]) => "- [" + name + "](" + url + ")").join("\n"),
  ].join("\n\n"));
  return ["# NICER · Neutron Star Methods", nicerCredit(language), ...chapters].join("\n\n");
}
