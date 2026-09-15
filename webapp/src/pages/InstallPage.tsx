import { useCallback, useEffect, useState } from "react";
import {
  AppleLogo,
  Browser,
  CheckCircle,
  DesktopTower,
  DeviceMobile,
  DownloadSimple,
  Info,
  RocketLaunch,
} from "@/lib/icons";
import type { BeforeInstallPromptEvent, InstallEnvironment } from "@/lib/install";
import { ASTROLAB_DMG_PUBLISHED, ASTROLAB_DMG_URL, getInstallEnvironment } from "@/lib/install";
import { NeuButton, NeuCard } from "@/components/ui";
import { cn } from "@/lib/cn";

const WEB_APP_URL = "https://astro-physics.vercel.app/install";
const VERSION = "AstroLab web v2.1.0";

function useInstallEnvironment() {
  const [environment, setEnvironment] = useState<InstallEnvironment>(() => getInstallEnvironment(window));
  const refresh = useCallback(() => setEnvironment(getInstallEnvironment(window)), []);

  useEffect(() => {
    refresh();
    const media = window.matchMedia?.("(display-mode: standalone)");
    media?.addEventListener?.("change", refresh);
    window.addEventListener("focus", refresh);
    return () => {
      media?.removeEventListener?.("change", refresh);
      window.removeEventListener("focus", refresh);
    };
  }, [refresh]);

  return environment;
}

function StatusPill({ children, ok = false }: { children: string; ok?: boolean }) {
  return (
    <span className={cn("nm-pill inline-flex min-h-[2.75rem] items-center px-4 py-2 text-xs font-semibold", ok ? "text-emerald-700 dark:text-emerald-300" : "text-[var(--nm-muted)]")}>
      {children}
    </span>
  );
}

function Step({ n, children }: { n: number; children: React.ReactNode }) {
  return (
    <li className="flex min-w-0 gap-3">
      <span className="nm-inset flex size-8 shrink-0 items-center justify-center rounded-full text-sm font-bold text-[var(--nm-accent)]">{n}</span>
      <span className="min-w-0 pt-1 text-sm leading-6 text-[var(--nm-muted)]">{children}</span>
    </li>
  );
}

function Panel({ title, icon: Icon, children }: { title: string; icon: typeof RocketLaunch; children: React.ReactNode }) {
  return (
    <NeuCard className="min-w-0 space-y-4 p-5 sm:p-6">
      <div className="flex min-w-0 items-center gap-3">
        <span className="nm-inset flex size-11 shrink-0 items-center justify-center rounded-2xl text-[var(--nm-accent)]">
          <Icon size={22} weight="bold" aria-hidden="true" />
        </span>
        <h2 className="display min-w-0 text-xl font-bold text-[var(--nm-text)]">{title}</h2>
      </div>
      {children}
    </NeuCard>
  );
}

export default function InstallPage() {
  const environment = useInstallEnvironment();
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [promptResult, setPromptResult] = useState<string | null>(null);

  useEffect(() => {
    const onBeforeInstallPrompt = (event: Event) => {
      event.preventDefault();
      setDeferredPrompt(event as BeforeInstallPromptEvent);
      setPromptResult(null);
    };
    window.addEventListener("beforeinstallprompt", onBeforeInstallPrompt);
    return () => window.removeEventListener("beforeinstallprompt", onBeforeInstallPrompt);
  }, []);

  const runPrompt = async () => {
    if (!deferredPrompt) return;
    await deferredPrompt.prompt();
    const choice = await deferredPrompt.userChoice?.catch(() => null);
    setPromptResult(choice?.outcome === "accepted" ? "Instalace byla potvrzena." : "Instalace zůstala na později.");
    setDeferredPrompt(null);
  };
  const promptCapability = environment.canPrompt || Boolean(deferredPrompt);

  return (
    <div className="mx-auto w-full min-w-0 max-w-5xl space-y-8">
      <NeuCard variant="raised-lg" className="min-w-0 overflow-hidden p-6 sm:p-8">
        <div className="grid min-w-0 gap-6 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-center">
          <div className="min-w-0 space-y-4">
            <div className="flex flex-wrap gap-2">
              <StatusPill ok={environment.standalone}>
                {environment.standalone ? "Spuštěno jako instalovaná aplikace" : "PWA + DMG čeká na publikaci"}
              </StatusPill>
              <StatusPill>{VERSION}</StatusPill>
            </div>
            <div className="space-y-2">
              <span className="nm-pill inline-flex items-center gap-1.5 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.22em] text-[#0f766e] dark:text-[#5eead4]">
                <span className="inline-block size-1.5 rounded-full bg-[var(--nm-accent)]" aria-hidden="true" />
                DISTRIBUCE
              </span>
              <h1 className="display flex items-center gap-2.5 text-3xl font-black leading-tight text-[var(--nm-text)] sm:text-4xl">
                <RocketLaunch size={28} weight="duotone" aria-hidden="true" className="text-[var(--nm-accent)]" />
                Instalace AstroLab
              </h1>
              <p className="max-w-3xl text-sm leading-7 text-[var(--nm-muted)] sm:text-base">
                Trvalé instalační centrum pro Safari PWA, desktopovou webovou instalaci a budoucí macOS DMG.
              </p>
              <p className="max-w-3xl text-sm leading-7 text-[var(--nm-muted)] sm:text-base">
                iPhone a iPad používají Safari PWA. Desktopové prohlížeče mohou nabídnout webovou instalaci, když pošlou instalační událost.
              </p>
            </div>
          </div>
          <div className="nm-inset grid min-w-[12rem] grid-cols-2 gap-2 rounded-[28px] p-3">
            <span className="flex min-h-[4.5rem] flex-col items-center justify-center gap-1 rounded-2xl text-xs font-semibold text-[var(--nm-muted)]">
              <DeviceMobile size={24} weight="bold" aria-hidden="true" /> Safari PWA
            </span>
            <span className="flex min-h-[4.5rem] flex-col items-center justify-center gap-1 rounded-2xl text-xs font-semibold text-[var(--nm-muted)]">
              <DesktopTower size={24} weight="bold" aria-hidden="true" /> macOS DMG
            </span>
          </div>
        </div>
      </NeuCard>

      {environment.standalone ? (
        <Panel title="AstroLab je nainstalovaný" icon={CheckCircle}>
          <p className="text-sm leading-7 text-[var(--nm-muted)]">
            Běžíš v režimu samostatné aplikace. Data zůstávají lokálně v prohlížeči a offline režim se obnoví po první načtené návštěvě.
          </p>
        </Panel>
      ) : deferredPrompt ? (
        <Panel title="Instalace v Chromium prohlížeči" icon={Browser}>
          <p className="text-sm leading-7 text-[var(--nm-muted)]">
            Prohlížeč oznámil podporu webové instalace. Použij systémový dialog a potvrď AstroLab jako aplikaci.
          </p>
          <div className="flex flex-wrap items-center gap-3">
            <NeuButton variant="primary" size="lg" icon={DownloadSimple} onClick={runPrompt}>Nainstalovat AstroLab</NeuButton>
          </div>
        </Panel>
      ) : environment.ios ? (
        <Panel title="iPhone a iPad: permanentní Safari PWA" icon={DeviceMobile}>
          <ol className="space-y-3">
            <Step n={1}>Otevři tuto stránku v Safari.</Step>
            <Step n={2}>Klepni na Sdílet ve spodní liště Safari.</Step>
            <Step n={3}>Vyber Přidat na plochu a potvrď název AstroLab.</Step>
            <Step n={4}>Spouštěj AstroLab z ikony na ploše. Otevře se jako samostatná PWA.</Step>
          </ol>
        </Panel>
      ) : environment.macos && environment.safari ? (
        <Panel title="macOS Safari: Přidat do Docku" icon={AppleLogo}>
          <ol className="space-y-3">
            <Step n={1}>V Safari otevři menu Soubor.</Step>
            <Step n={2}>Vyber Přidat do Docku.</Step>
            <Step n={3}>Potvrď název AstroLab a spusť aplikaci z Docku.</Step>
          </ol>
        </Panel>
      ) : (
        <Panel title="Webová instalace v prohlížeči" icon={Browser}>
          <p className="text-sm leading-7 text-[var(--nm-muted)]">
            Pokud prohlížeč nabídne instalaci, použij ikonu v adresním řádku nebo položku v menu prohlížeče. Když nabídku nevidíš, ponech si tuto stránku jako záložku a použij webovou verzi.
          </p>
        </Panel>
      )}

      {promptResult && (
        <p data-testid="install-prompt-status" role="status" aria-live="polite" className="nm-inset rounded-2xl px-4 py-3 text-sm font-semibold text-[var(--nm-muted)]">
          {promptResult}
        </p>
      )}

      <div className="grid min-w-0 gap-5 lg:grid-cols-2">
        <Panel title="macOS DMG" icon={DesktopTower}>
          <p className="text-sm leading-7 text-[var(--nm-muted)]">
            DMG obsahuje ad-hoc podepsaný macOS wrapper. Při prvním spuštění může Gatekeeper vyžadovat Otevřít přes kontextové menu nebo dialog v Nastavení soukromí a zabezpečení.
          </p>
          <p className="text-sm leading-7 text-[var(--nm-muted)]">
            DMG zatím není publikovaný. Tlačítko zůstane neaktivní, dokud schválený release asset neexistuje a nevrátí HTTP 200.
          </p>
          {ASTROLAB_DMG_PUBLISHED ? (
            <a
              href={ASTROLAB_DMG_URL}
              className="nm-btn nm-btn-primary inline-flex min-h-[2.75rem] max-w-full items-center justify-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold text-white"
            >
              <DownloadSimple size={17} weight="bold" aria-hidden="true" />
              Stáhnout AstroLab-macOS.dmg
            </a>
          ) : (
            <button
              type="button"
              disabled
              aria-disabled="true"
              className="nm-btn inline-flex min-h-[2.75rem] max-w-full cursor-not-allowed items-center justify-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold opacity-70"
            >
              <DownloadSimple size={17} weight="bold" aria-hidden="true" />
              AstroLab-macOS.dmg čeká na publikaci
            </button>
          )}
          <p className="break-all text-xs leading-6 text-[var(--nm-muted)]">Budoucí ověřená adresa: {ASTROLAB_DMG_URL}</p>
        </Panel>

        <Panel title="Stav platformy" icon={Info}>
          <dl className="grid min-w-0 grid-cols-2 gap-3 text-sm">
            {[
              ["iOS / iPadOS", environment.ios],
              ["macOS", environment.macos],
              ["Safari", environment.safari],
              ["Standalone", environment.standalone],
              ["Prompt připraven", Boolean(deferredPrompt)],
              ["Prompt podporován", promptCapability],
            ].map(([label, value]) => (
              <div key={String(label)} className="nm-inset min-w-0 rounded-2xl p-3">
                <dt className="truncate text-xs text-[var(--nm-muted)]">{label}</dt>
                <dd className="mt-1 font-bold text-[var(--nm-text)]">{value ? "ano" : "ne"}</dd>
              </div>
            ))}
          </dl>
          <a
            href={WEB_APP_URL}
            className="nm-btn inline-flex min-h-[2.75rem] max-w-full items-center justify-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold"
          >
            <Browser size={17} weight="bold" aria-hidden="true" />
            Otevřít veřejnou instalační trasu
          </a>
        </Panel>
      </div>
    </div>
  );
}
