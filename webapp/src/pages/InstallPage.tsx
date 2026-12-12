import { memo, useCallback, useEffect, useState, useSyncExternalStore, type ReactNode } from "react";
import { motion, useReducedMotion } from "framer-motion";
import {
  AppleLogo,
  Globe,
  CheckCircle,
  DesktopTower,
  DeviceMobile,
  DownloadSimple,
  Info,
} from "@/lib/icons";
import type { InstallEnvironment } from "@/lib/install";
import { ASTROLAB_DMG_PUBLISHED, ASTROLAB_DMG_URL, ASTROLAB_RELEASE_VERSION, getInstallEnvironment } from "@/lib/install";
import { useInstallPrompt } from "@/lib/installPrompt";
import { easeOutExpo } from "@/lib/motion";
import { getServiceWorkerStatus, subscribeServiceWorkerStatus } from "@/lib/pwaUpdate";
import { NeuButton } from "@/components/ui";
import { SupportHeader, SupportSection } from "@/components/SupportDesk";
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

function Reveal({ children }: { children: ReactNode }) {
  const reduceMotion = useReducedMotion();
  return (
    <div className="min-w-0" style={{ perspective: 900 }}>
      <motion.div
        initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 24, rotateX: 12 }}
        animate={reduceMotion ? { opacity: 1 } : { opacity: 1, y: 0, rotateX: 0 }}
        transition={reduceMotion ? { duration: 0.15, ease: "easeOut" } : { duration: 0.55, ease: easeOutExpo }}
        style={{ transformStyle: "preserve-3d" }}
      >
        {children}
      </motion.div>
    </div>
  );
}

function BrowserGuide({ environment, prompt }: {
  environment: InstallEnvironment;
  prompt: ReturnType<typeof useInstallPrompt>;
}) {
  const { t, language } = useI18n();
  const en = language === "en";
  const { deferredPrompt, installed, promptResult, runPrompt } = prompt;
  const ready = environment.standalone || installed;
  let title: string;
  let icon = Globe;
  let guide: ReactNode;

  if (ready) {
    title = t("AstroLab je nainstalovaný");
    icon = CheckCircle;
    guide = (
      <p>{en
        ? "Open AstroLab from your apps. The web app stores your work in this browser."
        : "AstroLab najdeš mezi aplikacemi. Webová aplikace ukládá tvou práci v tomto prohlížeči."}</p>
    );
  } else if (deferredPrompt) {
    title = t("Instalace v Chromium prohlížeči");
    guide = (
      <>
        <p>{t("Prohlížeč oznámil podporu webové instalace. Použij systémový dialog a potvrď AstroLab jako aplikaci.")}</p>
        <NeuButton variant="primary" icon={DownloadSimple} onClick={runPrompt}>
          {t("Nainstalovat AstroLab")}
        </NeuButton>
      </>
    );
  } else if (environment.ios) {
    title = t("iPhone a iPad: permanentní Safari PWA");
    icon = DeviceMobile;
    guide = (
      <ol className="install-steps">
        <li>{t("Otevři tuto stránku v Safari.")}</li>
        <li>{t("Klepni na tlačítko Sdílet v panelu Safari (iPhone: dole, iPad: nahoře v liště adresy).")}</li>
        <li>{t("Vyber Přidat na plochu a potvrď název AstroLab.")}</li>
        <li>{t("Spouštěj AstroLab z ikony na ploše. Otevře se jako samostatná PWA.")}</li>
      </ol>
    );
  } else if (environment.macos && environment.safari) {
    title = t("macOS Safari: Přidat do Docku");
    icon = AppleLogo;
    guide = (
      <ol className="install-steps">
        <li>{t("V Safari otevři menu Soubor.")}</li>
        <li>{t("Vyber Přidat do Docku.")}</li>
        <li>{t("Potvrď název AstroLab a spusť aplikaci z Docku.")}</li>
      </ol>
    );
  } else {
    title = t("Webová instalace v prohlížeči");
    guide = (
      <p>{t("Pokud prohlížeč nabídne instalaci, použij ikonu v adresním řádku nebo položku v menu prohlížeče. Když nabídku nevidíš, ponech si tuto stránku jako záložku a použij webovou verzi.")}</p>
    );
  }

  const section = (
    <SupportSection id="install-web" title={title} icon={icon}>
      {guide}
      {promptResult?.key && (
        <p data-testid="install-prompt-status" role="status" className="support-feedback">
          {t(promptResult.key)}
        </p>
      )}
    </SupportSection>
  );
  return ready ? <Reveal>{section}</Reveal> : section;
}

function MacRelease() {
  const { t } = useI18n();
  return (
    <SupportSection id="install-mac" title="macOS DMG" icon={DesktopTower}>
      <p>
        {ASTROLAB_DMG_PUBLISHED
          ? t("DMG {version} je k dispozici na release adrese projektu na GitHubu.", { version: ASTROLAB_RELEASE_VERSION })
          : t("DMG zatím není publikovaný. Tlačítko se aktivuje po publikaci release assetu.")}
      </p>
      <p className="support-hint" id="install-signature">
        {t("DMG obsahuje ad-hoc podepsaný macOS wrapper. Při prvním spuštění může Gatekeeper vyžadovat Otevřít přes kontextové menu nebo dialog v Nastavení soukromí a zabezpečení.")}
      </p>
      {ASTROLAB_DMG_PUBLISHED ? (
        <a href={ASTROLAB_DMG_URL} className="nm-btn nm-btn-primary install-file" aria-describedby="install-signature">
          <DownloadSimple size={18} aria-hidden="true" />
          <span>{t("Stáhnout AstroLab-macOS.dmg")}</span>
        </a>
      ) : (
        <button type="button" disabled aria-disabled="true" className="nm-btn install-file">
          <DownloadSimple size={18} aria-hidden="true" />
          <span>{t("AstroLab-macOS.dmg čeká na publikaci")}</span>
        </button>
      )}
      <p className="install-address">
        {t("Release adresa: {url}", { url: "" })}
        <bdi dir="ltr">
          {ASTROLAB_DMG_URL.split("/").map((part, index) => (
            <span key={index}>{index > 0 && "/"}{index > 2 && <wbr />}{part}</span>
          ))}
        </bdi>
      </p>
    </SupportSection>
  );
}

function PlatformReadout({ environment, promptReady }: {
  environment: InstallEnvironment;
  promptReady: boolean;
}) {
  const { t, language } = useI18n();
  const en = language === "en";
  const worker = useSyncExternalStore(subscribeServiceWorkerStatus, getServiceWorkerStatus);
  const registration = {
    registered: en ? "Registered" : "Registrován",
    pending: en ? "Unconfirmed" : "Nepotvrzeno",
    failed: en ? "Failed" : "Selhání",
    unsupported: en ? "Unsupported" : "Bez podpory",
  }[worker];
  const checks = [
    ["iOS / iPadOS", environment.ios],
    ["macOS", environment.macos],
    ["Safari", environment.safari],
    ["Standalone", environment.standalone],
    ["Prompt připraven", promptReady],
  ] as const;
  return (
    <SupportSection id="install-platform" title={t("Stav platformy")} icon={Info}>
      <dl className="install-readout">
        {checks.map(([label, value]) => (
          <div key={label}>
            <dt>{t(label)}</dt>
            <dd data-active={value}>{value ? t("ano") : t("ne")}</dd>
          </div>
        ))}
        <div>
          <dt>{t("Service Worker")}</dt>
          <dd data-active={worker === "registered"}>{registration}</dd>
        </div>
      </dl>
      <p className="install-offline">
        {en
          ? "Registration alone does not guarantee offline access. Open what you need while you are online."
          : "Samotná registrace nezaručuje dostupnost offline. Co budeš potřebovat, otevři ještě s připojením."}
      </p>
    </SupportSection>
  );
}

function InstallPage() {
  const { t, language } = useI18n();
  const environment = useInstallEnvironment();
  const prompt = useInstallPrompt();
  const detail = environment.standalone
    ? t("Spuštěno jako instalovaná aplikace")
    : ASTROLAB_DMG_PUBLISHED ? t("PWA + macOS DMG") : t("PWA (DMG čeká na publikaci)");

  return (
    <div className="support-desk install-desk">
      <SupportHeader
        eyebrow={t("DISTRIBUCE")}
        edition={VERSION}
        title={t("Instalace AstroLab")}
        detail={detail}
        navLabel={language === "en" ? "Installation options" : "Možnosti instalace"}
        links={[
          { id: "install-web", label: language === "en" ? "This browser" : "Tento prohlížeč" },
          { id: "install-mac", label: "macOS DMG" },
          { id: "install-platform", label: t("Stav platformy") },
        ]}
      />
      <div className="support-folio">
        <div>
          <BrowserGuide environment={environment} prompt={prompt} />
          <MacRelease />
        </div>
        <div>
          <PlatformReadout environment={environment} promptReady={Boolean(prompt.deferredPrompt)} />
        </div>
      </div>
    </div>
  );
}

export default memo(InstallPage);
