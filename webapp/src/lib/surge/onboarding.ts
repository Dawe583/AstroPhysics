// Onboarding tour + klavesove zkratky + PWA offline check.

export interface TourStep {
  id: string;
  title: string;
  text: string;
  target: string;
}

export const TOUR_STEPS: TourStep[] = [
  { id: "start", title: "Vitej v AstroPhysics Lab", text: "Tento kratky pruvodce te provede klicovymi nastroji pro kazdodenni praci.", target: "prehled" },
  { id: "night", title: "Nocni planovac", text: "Zjisti fazi Mesice, delku astronomicke noci a tipy na cile.", target: "/night" },
  { id: "lines", title: "Spektralni cary", text: "Vyhledej caru a prepocitej ji na libovolny redshift.", target: "/lines" },
  { id: "lab", title: "Svetelne krivky", text: "Nahraj CSV a ziskej graf + statistiku.", target: "/lightcurve" },
  { id: "journal", title: "Export pro clanek", text: "BibTeX a tiskova verze zapisniku.", target: "/journal" },
];

export interface Shortcut {
  keys: string;
  action: string;
}

export const SHORTCUTS: Shortcut[] = [
  { keys: "g then n", action: "Nocni planovac" },
  { keys: "g then l", action: "Spektralni cary" },
  { keys: "g then e", action: "Efemeridy" },
  { keys: "g then s", action: "Druzice / SNR kalkulacka" },
  { keys: "?", action: "Otevrit napovedu zkratek" },
  { keys: "t", action: "Prepnout tema" },
  { keys: "Ctrl/Cmd + P", action: "Tisk / export stranky" },
];

const TOUR_KEY = "surge-tour-done-v1";

export function isTourDone(): boolean {
  try {
    return localStorage.getItem(TOUR_KEY) === "1";
  } catch {
    return true;
  }
}

export function markTourDone(): void {
  try {
    localStorage.setItem(TOUR_KEY, "1");
  } catch {
    /* offline nebo blokovane uloziste */
  }
}

export interface PwaCheck {
  label: string;
  ok: boolean;
  hint: string;
}

/** Kontrola PWA/offline pripravenosti (manifest + service worker + stav site). */
export async function pwaReadiness(): Promise<PwaCheck[]> {
  const out: PwaCheck[] = [];
  const manifest = document.querySelector('link[rel="manifest"]');
  out.push({
    label: "Web manifest",
    ok: manifest !== null,
    hint: manifest ? "Manifest nalezen." : "Chybi <link rel=manifest> v index.html.",
  });
  let sw = false;
  try {
    if ("serviceWorker" in navigator) {
      const regs = await navigator.serviceWorker.getRegistrations();
      sw = regs.length > 0;
    }
  } catch {
    sw = false;
  }
  out.push({ label: "Service Worker", ok: sw, hint: sw ? "Aktivni." : "Neni registrovan — offline rezim nebude fungovat." });
  out.push({
    label: "Stav site",
    ok: navigator.onLine,
    hint: navigator.onLine ? "Online." : "Offline — zobrazuji ulozene stranky.",
  });
  return out;
}
