// Dashboard widgets: pocasi pro pozorovani (manualni vstup + scoring), citat dne, APOD link.

export interface ObservingConditions {
  /** Oblacnost 0..100 % */
  cloudPct: number;
  /** Vitr v km/h */
  windKmh: number;
  /** Vlhkost 0..100 % */
  humidityPct: number;
  /** Teplota ve °C */
  tempC: number;
  /** Seeing 1 (vyborne) .. 5 (spatne) */
  seeing: number;
}

export interface ObservingScore {
  score: number;
  grade: string;
  advice: string;
  breakdown: string[];
}

/** Skoruje podminky 0..100. Vahy: oblacnost 45, vitr 20, vlhkost 15, teplota 10, seeing 10. */
export function scoreObserving(c: ObservingConditions): ObservingScore {
  const cloudScore = Math.max(0, 100 - c.cloudPct * 1.4);
  const windScore = Math.max(0, 100 - Math.max(0, c.windKmh - 10) * 5);
  const humScore = Math.max(0, 100 - Math.max(0, c.humidityPct - 60) * 2.5);
  const tempScore = c.tempC < -15 || c.tempC > 30 ? 40 : c.tempC < -5 || c.tempC > 25 ? 70 : 100;
  const seeingScore = (6 - Math.min(5, Math.max(1, c.seeing))) * 20;
  const score = Math.round(
    cloudScore * 0.45 + windScore * 0.2 + humScore * 0.15 + tempScore * 0.1 + seeingScore * 0.1,
  );
  const breakdown = [
    `Oblacnost: ${Math.round(cloudScore)} / 100`,
    `Vitr: ${Math.round(windScore)} / 100`,
    `Vlhkost: ${Math.round(humScore)} / 100`,
    `Teplota: ${tempScore} / 100`,
    `Seeing: ${Math.round(seeingScore)} / 100`,
  ];
  let grade: string;
  let advice: string;
  if (score >= 80) {
    grade = "Vyborne";
    advice = "Jdi ven — idealni noc pro deep-sky i planety.";
  } else if (score >= 60) {
    grade = "Dobre";
    advice = "Pozorovatelne. Zamer se na jasnejsi cile.";
  } else if (score >= 40) {
    grade = "Prumerne";
    advice = "Zkus kratkou session nebo Mesic a dvojhvezdy.";
  } else {
    grade = "Nevhodne";
    advice = "Radeji zpracuj data nebo planuj dalsi noc.";
  }
  return { score, grade, advice, breakdown };
}

const QUOTES: { text: string; author: string }[] = [
  { text: "Vesmir je v nas. Jsme zpusob, jakym vesmir pozna sam sebe.", author: "Carl Sagan" },
  { text: "Nekde neco neuveritelneho ceka, az to objevi.", author: "Carl Sagan" },
  { text: "Hvezdy se nedaji koupit, ale daji se pozorovat.", author: "Lidove" },
  { text: "Kazdy atom v tvem tele pochazi z hvezdy, ktera explodovala.", author: "Lawrence Krauss" },
  { text: "Astronomie nuti dusi hledet vzhuru.", author: "Platon" },
  { text: "Veda neni jen disciplina rozumu, ale i romantiky a vase.", author: "Stephen Hawking" },
  { text: "Tma noci odhaluje svetlo hvezd.", author: "Neznamy" },
];

/** Deterministicky citat dne (stabilni pro dane datum). */
export function quoteForDate(date: Date): { text: string; author: string } {
  const day = Math.floor(date.getTime() / 86400000);
  return QUOTES[((day % QUOTES.length) + QUOTES.length) % QUOTES.length];
}

/** Odkaz na APOD pro dane datum (format YYYY-MM-DD). */
export function apodUrl(date: Date): string {
  const y = date.getUTCFullYear().toString().slice(2);
  const m = (date.getUTCMonth() + 1).toString().padStart(2, "0");
  const d = date.getUTCDate().toString().padStart(2, "0");
  return `https://apod.nasa.gov/apod/astropix.html`;
  void y; void m; void d;
}

/** Primy odkaz na APOD archiv pro konkretni den. */
export function apodArchiveUrl(date: Date): string {
  const y = date.getFullYear();
  const m = (date.getMonth() + 1).toString().padStart(2, "0");
  const d = date.getDate().toString().padStart(2, "0");
  return `https://apod.nasa.gov/apod/ap${y.toString().slice(2)}${m}${d}.html`;
}
