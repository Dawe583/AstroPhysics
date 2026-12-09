// Onboarding tour + klavesove zkratky + PWA offline check.

export interface TourStep {
  id: string;
  title: string;
  text: string;
  target: string;
}

export const TOUR_STEPS: TourStep[] = [
  { id: "start", title: "Vítej v AstroPhysics Lab", text: "Tento krátký průvodce tě provede klíčovými nástroji pro každodenní práci.", target: "prehled" },
  { id: "night", title: "Noční plánovač", text: "Zjisti fázi Měsíce, délku astronomické noci a tipy na cíle.", target: "/night" },
  { id: "lines", title: "Spektrální čáry", text: "Vyhledej čáru a přepočítej ji na libovolný redshift.", target: "/lines" },
  { id: "lab", title: "Světelné křivky", text: "Nahraj CSV a získej graf + statistiku.", target: "/lightcurve" },
  { id: "journal", title: "Export pro článek", text: "BibTeX a tisková verze zápisu.", target: "/research" },
];

export interface Shortcut {
  keys: string;
  action: string;
}

export const SHORTCUTS: Shortcut[] = [
  { keys: "g then n", action: "Noční plánovač" },
  { keys: "g then l", action: "Spektrální čáry" },
  { keys: "g then e", action: "Efemeridy" },
  { keys: "g then s", action: "Družice / SNR kalkulačka" },
  { keys: "?", action: "Otevřít nápovědu zkratek" },
  { keys: "t", action: "Přepnout téma" },
  { keys: "Ctrl/Cmd + P", action: "Tisk / export stránky" },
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
    hint: manifest ? "Manifest nalezen." : "Chybí <link rel=manifest> v index.html.",
  });
  let sw = false;
  try {
    if ("serviceWorker" in navigator) {
      const regs = await navigator.serviceWorker.getRegistrations();
      sw = regs.some((r) => r.active);
    }
  } catch {
    sw = false;
  }
  out.push({ label: "Service Worker", ok: sw, hint: sw ? "Aktivní service worker běží." : "Není aktivní service worker — offline režim nebude fungovat." });
  out.push({
    label: "Stav sítě",
    ok: navigator.onLine,
    hint: navigator.onLine ? "Prohlížeč hlásí připojení k síti. Dosah serveru se nekontroluje." : "Offline — zobrazuji uložené stránky.",
  });
  return out;
}
