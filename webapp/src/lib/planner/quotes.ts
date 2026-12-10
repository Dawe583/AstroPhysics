// Original editorial mottos, not documented quotations — TodayPanel labels
// them "thought of the day" (myšlenka dne), not a quote attribution.
export const QUOTES: string[] = [
  "Malé kroky každý den — velké skoky každý týden.",
  "Nejprve jednotky, pak rovnice, pak intuice.",
  "Derivace tužkou, ověření v notebooku.",
  "Data nelžou — ale je třeba se jich správně ptát.",
  "Kepler trpělivě počítal. Ty to máš lehčí.",
  "Každý integrál je jen součet trpělivosti.",
  "Fyzika je dialog s přírodou — ptej se přesně.",
];

export function quoteOfDay(date = new Date()): string {
  const day = Math.floor(date.getTime() / 86400000);
  return QUOTES[((day % QUOTES.length) + QUOTES.length) % QUOTES.length];
}
