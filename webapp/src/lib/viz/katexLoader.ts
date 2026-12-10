/** Sdílený singleton loader KaTeXu (JS + CSS dynamickým importem).
 *  Při selhání načtení se promise resetuje, takže další volání může zkusit znovu. */

export type KatexRenderer = typeof import("katex")["renderToString"];

let katexPromise: Promise<KatexRenderer> | null = null;
let katexRenderer: KatexRenderer | null = null;

export function loadKatex(): Promise<KatexRenderer> {
  if (!katexPromise) {
    katexPromise = Promise.all([import("katex"), import("katex/dist/katex.min.css")])
      .then(([katex]) => {
        katexRenderer = katex.renderToString;
        return katexRenderer;
      })
      .catch((error: unknown) => {
        katexPromise = null;
        throw error;
      });
  }
  return katexPromise;
}

/** Synchronní přístup k už načtenému rendereru (null, pokud ještě nenačten). */
export function getKatexRenderer(): KatexRenderer | null {
  return katexRenderer;
}
