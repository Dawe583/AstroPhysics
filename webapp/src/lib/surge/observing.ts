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
  if (![c.cloudPct, c.windKmh, c.humidityPct, c.tempC, c.seeing].every(Number.isFinite) || c.cloudPct < 0 || c.cloudPct > 100 || c.windKmh < 0 || c.humidityPct < 0 || c.humidityPct > 100 || c.seeing < 1 || c.seeing > 5) return { score: 0, grade: "Neplatné vstupy", advice: "Zkontroluj rozsahy počasí a seeing 1–5.", breakdown: [] };
  const cloudScore = Math.max(0, 100 - c.cloudPct * 1.4);
  const windScore = Math.max(0, 100 - Math.max(0, c.windKmh - 10) * 5);
  const humScore = Math.max(0, 100 - Math.max(0, c.humidityPct - 60) * 2.5);
  const tempScore = c.tempC < -15 || c.tempC > 30 ? 40 : c.tempC < -5 || c.tempC > 25 ? 70 : 100;
  const seeingScore = (6 - Math.min(5, Math.max(1, c.seeing))) * 20;
  const score = Math.round(
    cloudScore * 0.45 + windScore * 0.2 + humScore * 0.15 + tempScore * 0.1 + seeingScore * 0.1,
  );
  const breakdown = [
    `Oblačnost: ${Math.round(cloudScore)} / 100`,
    `Vítr: ${Math.round(windScore)} / 100`,
    `Vlhkost: ${Math.round(humScore)} / 100`,
    `Teplota: ${tempScore} / 100`,
    `Seeing: ${Math.round(seeingScore)} / 100`,
  ];
  let grade: string;
  let advice: string;
  if (score >= 80) {
    grade = "Výborné";
    advice = "Zadané počasí vypadá příznivě; ověř tmu a místní podmínky.";
  } else if (score >= 60) {
    grade = "Dobře";
    advice = "Pozorovatelně. Zaměř se na jasnější cíle.";
  } else if (score >= 40) {
    grade = "Průměrné";
    advice = "Zkus krátkou session nebo Měsíc a dvojhvězdy.";
  } else {
    grade = "Nevhodné";
    advice = "Raději zpracuj data nebo plánuj další noc.";
  }
  if (c.cloudPct >= 90) {
    return { score: Math.min(score, 20), grade: "Zataženo", advice: "Oblačnost brání většině pozorování. Skóre je jen heuristika, ne předpověď.", breakdown };
  }
  return { score, grade, advice: `${advice} Orientační heuristika; nezohledňuje soumrak, Měsíc ani světelné znečištění.`, breakdown };
}

const QUOTES: { text: string; author: string }[] = [
  { text: "Vesmír je v nás. Jsme způsob, jakým vesmír pozná sám sebe.", author: "Carl Sagan" },
  { text: "Někde něco neuvěřitelného čeká, až to objeví.", author: "Carl Sagan" },
  { text: "Hvězdy se nedají koupit, ale dají se pozorovat.", author: "Lidové" },
  { text: "Mnoho těžších prvků v našem těle vzniklo ve hvězdách; většina vodíku pochází z raného vesmíru.", author: "Redakční poznámka" },
  { text: "Astronomie nutí duši hledět vzhůru.", author: "Neznámý" },
  { text: "Věda není jen disciplína rozumu, ale i romantiky a vášně.", author: "Stephen Hawking" },
  { text: "Tma noci odhaluje světlo hvězd.", author: "Neznámý" },
];

/** Deterministicky citat dne (stabilni pro dane datum). */
export function quoteForDate(date: Date): { text: string; author: string } {
  const day = Math.floor(date.getTime() / 86400000);
  return QUOTES[((day % QUOTES.length) + QUOTES.length) % QUOTES.length];
}

/** Odkaz na APOD pro dane datum (format YYYY-MM-DD). */
export function apodUrl(date: Date): string {
  return apodArchiveUrl(date);
}

/** Primy odkaz na APOD archiv pro konkretni den. */
export function apodArchiveUrl(date: Date): string {
  const y = date.getUTCFullYear();
  const m = (date.getUTCMonth() + 1).toString().padStart(2, "0");
  const d = date.getUTCDate().toString().padStart(2, "0");
  return `https://apod.nasa.gov/apod/ap${y.toString().slice(2)}${m}${d}.html`;
}
