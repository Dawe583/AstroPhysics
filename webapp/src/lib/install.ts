export const ASTROLAB_DMG_URL = "https://github.com/Dawe583/AstroPhysics/releases/latest/download/AstroLab-macOS.dmg";
export const ASTROLAB_DMG_PUBLISHED = false;
export const ASTROLAB_RELEASE_VERSION = "0.2.0-beta.1";

export interface InstallEnvironment {
  ios: boolean;
  macos: boolean;
  standalone: boolean;
  safari: boolean;
  canPrompt: boolean;
}

export interface BeforeInstallPromptEvent extends Event {
  readonly platforms?: string[];
  readonly userChoice?: Promise<{ outcome: "accepted" | "dismissed"; platform: string }>;
  prompt: () => Promise<{ outcome: "accepted" | "dismissed"; platform: string } | void>;
}

export function getInstallEnvironment(win: Window): InstallEnvironment {
  const nav = win.navigator as Navigator & { standalone?: boolean };
  const ua = nav.userAgent || "";
  const platform = nav.platform || "";
  const ios = /iPad|iPhone|iPod/.test(platform) || (/Macintosh/.test(ua) && "ontouchend" in win.document);
  const macos = !ios && (/Mac/.test(platform) || /Macintosh/.test(ua));
  const standalone = Boolean(nav.standalone) || win.matchMedia?.("(display-mode: standalone)").matches === true;
  const safari = /Safari/i.test(ua) && !/Chrome|Chromium|CriOS|FxiOS|Edg|OPR|DuckDuckGo/i.test(ua);

  return {
    ios,
    macos,
    standalone,
    safari,
    canPrompt: !ios && !standalone && typeof (win as Window & { onbeforeinstallprompt?: unknown }).onbeforeinstallprompt !== "undefined",
  };
}
