import {memo, useCallback, useEffect, useState, useSyncExternalStore} from "react";
import { motion, useReducedMotion } from "framer-motion";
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
import type { InstallEnvironment } from "@/lib/install";
import { ASTROLAB_DMG_PUBLISHED, ASTROLAB_DMG_URL, ASTROLAB_RELEASE_VERSION, getInstallEnvironment } from "@/lib/install";
import { useInstallPrompt } from "@/lib/installPrompt";
import { easeOutExpo } from "@/lib/motion";
import { getServiceWorkerStatus, subscribeServiceWorkerStatus } from "@/lib/pwaUpdate";
import { NeuButton, NeuCard } from "@/components/ui";
import { cn } from "@/lib/cn";
import { useI18n } from "@/lib/i18n/store";

const VERSION = `AstroLab ${ASTROLAB_RELEASE_VERSION}`;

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
    <span className={cn("nm-pill inline-flex min-h-[2.75rem] items-center px-4 py-2 text-xs font-semibold", ok ? "text-[var(--nm-accent-strong)]" : "text-[var(--nm-muted)]")}>
      {children}
    </span>
  );
}

function Step({ n, children }: { n: number; children: React.ReactNode }) {
  return (
    <li className="flex min-w-0 gap-3">
      <span className="nm-inset flex size-8 shrink-0 items-center justify-center rounded-nm-full text-sm font-bold text-[var(--nm-accent)]" aria-hidden="true">{n}</span>
      <span className="min-w-0 pt-1 text-sm leading-6 text-[var(--nm-muted)]">{children}</span>
    </li>
  );
}

function Panel({ title, icon: Icon, children, reveal = false }: { title: string; icon: typeof RocketLaunch; children: React.ReactNode; reveal?: boolean }) {
  const reduceMotion = useReducedMotion();
  const card = (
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
  if (!reveal) return card;
  return (
    <div style={{ perspective: 900 }}>
      <motion.div
        initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 24, rotateX: 12 }}
        animate={reduceMotion ? { opacity: 1 } : { opacity: 1, y: 0, rotateX: 0 }}
        transition={reduceMotion ? { duration: 0.15, ease: "easeOut" } : { duration: 0.55, ease: easeOutExpo }}
        style={{ transformStyle: "preserve-3d" }}
      >
        {card}
      </motion.div>
    </div>
  );
}

function InstallPage() {
  const { t } = useI18n();
  const environment = useInstallEnvironment();
  const { deferredPrompt, installed, promptResult, runPrompt } = useInstallPrompt();
  const serviceWorkerStatus = useSyncExternalStore(subscribeServiceWorkerStatus, getServiceWorkerStatus);
  const standalone = environment.standalone;

  return (
    <div className="mx-auto w-full min-w-0 max-w-5xl space-y-8">
      <NeuCard variant="raised-lg" className="min-w-0 overflow-hidden p-6 sm:p-8">
        <div className="grid min-w-0 gap-6 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-center">
          <div className="min-w-0 space-y-4">
            <div className="flex flex-wrap gap-2">
              <StatusPill ok={standalone}>
                {standalone ? t("Spuštěno jako instalovaná aplikace") : ASTROLAB_DMG_PUBLISHED ? t("PWA + macOS DMG") : t("PWA (DMG čeká na publikaci)")}
              </StatusPill>
              <StatusPill>{VERSION}</StatusPill>
            </div>
            <div className="space-y-2">
              <span className="nm-pill inline-flex items-center gap-1.5 px-3 py-1 text-xs font-semibold uppercase tracking-[0.22em] text-[var(--nm-accent-strong)]">
                <span className="inline-block size-1.5 rounded-nm-full bg-[var(--nm-accent)]" aria-hidden="true" />
                {t("DISTRIBUCE")}
              </span>
              <h1 className="display flex min-w-0 flex-wrap items-center gap-2.5 text-3xl font-black leading-tight text-[var(--nm-text)] sm:text-4xl">
                <RocketLaunch size={28} weight="duotone" aria-hidden="true" className="text-[var(--nm-accent)]" />
                {t("Instalace AstroLab")}
              </h1>
              <p className="max-w-3xl text-sm leading-7 text-[var(--nm-muted)] sm:text-base">
                {t("Trvalé instalační centrum pro Safari PWA, desktopovou webovou instalaci a macOS DMG.")}
              </p>
              <p className="max-w-3xl text-sm leading-7 text-[var(--nm-muted)] sm:text-base">
                {t("iPhone a iPad používají Safari PWA. Desktopové prohlížeče mohou nabídnout webovou instalaci, když pošlou instalační událost.")}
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

      {standalone ? (
        <Panel reveal title={t("AstroLab je nainstalovaný")} icon={CheckCircle}>
          <p className="text-sm leading-7 text-[var(--nm-muted)]">
            {t("Běžíš v režimu samostatné aplikace. Data zůstávají lokálně v prohlížeči a offline režim se obnoví po první načtené návštěvě.")}
          </p>
        </Panel>
      ) : installed ? (
        <Panel reveal title={t("AstroLab je nainstalovaný")} icon={CheckCircle}>
          <p className="text-sm leading-7 text-[var(--nm-muted)]">
            {t("Data zůstávají lokálně v prohlížeči a offline režim se obnoví po první načtené návštěvě.")}
          </p>
        </Panel>
      ) : deferredPrompt ? (
        <Panel title={t("Instalace v Chromium prohlížeči")} icon={Browser}>
          <p className="text-sm leading-7 text-[var(--nm-muted)]">
            {t("Prohlížeč oznámil podporu webové instalace. Použij systémový dialog a potvrď AstroLab jako aplikaci.")}
          </p>
          <div className="flex flex-wrap items-center gap-3">
            <NeuButton variant="primary" size="lg" icon={DownloadSimple} onClick={runPrompt}>{t("Nainstalovat AstroLab")}</NeuButton>
          </div>
        </Panel>
      ) : environment.ios ? (
        <Panel title={t("iPhone a iPad: permanentní Safari PWA")} icon={DeviceMobile}>
          <ol className="space-y-3">
            <Step n={1}>{t("Otevři tuto stránku v Safari.")}</Step>
            <Step n={2}>{t("Klepni na tlačítko Sdílet v panelu Safari (iPhone: dole, iPad: nahoře v liště adresy).")}</Step>
            <Step n={3}>{t("Vyber Přidat na plochu a potvrď název AstroLab.")}</Step>
            <Step n={4}>{t("Spouštěj AstroLab z ikony na ploše. Otevře se jako samostatná PWA.")}</Step>
          </ol>
        </Panel>
      ) : environment.macos && environment.safari ? (
        <Panel title={t("macOS Safari: Přidat do Docku")} icon={AppleLogo}>
          <ol className="space-y-3">
            <Step n={1}>{t("V Safari otevři menu Soubor.")}</Step>
            <Step n={2}>{t("Vyber Přidat do Docku.")}</Step>
            <Step n={3}>{t("Potvrď název AstroLab a spusť aplikaci z Docku.")}</Step>
          </ol>
        </Panel>
      ) : (
        <Panel title={t("Webová instalace v prohlížeči")} icon={Browser}>
          <p className="text-sm leading-7 text-[var(--nm-muted)]">
            {t("Pokud prohlížeč nabídne instalaci, použij ikonu v adresním řádku nebo položku v menu prohlížeče. Když nabídku nevidíš, ponech si tuto stránku jako záložku a použij webovou verzi.")}
          </p>
        </Panel>
      )}

      {promptResult?.key && (
        <p data-testid="install-prompt-status" role="status" className="nm-inset rounded-2xl px-4 py-3 text-sm font-semibold text-[var(--nm-muted)]">
          {t(promptResult.key)}
        </p>
      )}

      <div className="grid min-w-0 gap-5 lg:grid-cols-2">
        <Panel title="macOS DMG" icon={DesktopTower}>
          <p className="text-sm leading-7 text-[var(--nm-muted)]">
            {t("DMG obsahuje ad-hoc podepsaný macOS wrapper. Při prvním spuštění může Gatekeeper vyžadovat Otevřít přes kontextové menu nebo dialog v Nastavení soukromí a zabezpečení.")}
          </p>
          <p className="text-sm leading-7 text-[var(--nm-muted)]">
            {ASTROLAB_DMG_PUBLISHED
              ? t("DMG {version} je k dispozici na release adrese projektu na GitHubu.", { version: ASTROLAB_RELEASE_VERSION })
              : t("DMG zatím není publikovaný. Tlačítko se aktivuje po publikaci release assetu.")}
          </p>
          {ASTROLAB_DMG_PUBLISHED ? (
            <a
              href={ASTROLAB_DMG_URL}
              className="nm-btn nm-btn-primary inline-flex min-h-[2.75rem] max-w-full items-center justify-center gap-2 rounded-nm-full px-5 py-2.5 text-sm font-semibold"
            >
              <DownloadSimple size={17} weight="bold" aria-hidden="true" />
              {t("Stáhnout AstroLab-macOS.dmg")}
            </a>
          ) : (
            <button
              type="button"
              disabled
              aria-disabled="true"
              className="nm-btn inline-flex min-h-[2.75rem] max-w-full cursor-not-allowed items-center justify-center gap-2 rounded-nm-full px-5 py-2.5 text-sm font-semibold opacity-70"
            >
              <DownloadSimple size={17} weight="bold" aria-hidden="true" />
              {t("AstroLab-macOS.dmg čeká na publikaci")}
            </button>
          )}
          <p className="break-all text-xs leading-6 text-[var(--nm-muted)]">
            {t("Release adresa: {url}", { url: ASTROLAB_DMG_URL })}
          </p>
        </Panel>

        <Panel title={t("Stav platformy")} icon={Info}>
          <dl className="grid min-w-0 grid-cols-2 gap-3 text-sm">
            {[
              ["iOS / iPadOS", environment.ios],
              ["macOS", environment.macos],
              ["Safari", environment.safari],
              ["Standalone", environment.standalone],
              ["Prompt připraven", Boolean(deferredPrompt)],
              ["Service Worker", serviceWorkerStatus === "registered"],
            ].map(([label, value]) => (
              <div key={String(label)} className="nm-inset min-w-0 rounded-2xl p-3">
                <dt className="break-words text-xs text-[var(--nm-muted)]">{t(String(label))}</dt>
                <dd className="mt-1 font-bold text-[var(--nm-text)]">{value ? t("ano") : t("ne")}</dd>
              </div>
            ))}
          </dl>
        </Panel>
      </div>
    </div>
  );
}

export default memo(InstallPage);
