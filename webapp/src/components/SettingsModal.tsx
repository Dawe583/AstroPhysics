import { ObservatoryPalette } from "./ObservatoryPalette";
import { useEffect, useId, useRef, useState } from "react";
import { useDashboard, exportState, importState, resetAll, hasRestoreBackup, restoreBackup } from "@/store";
import { NeuButton, NeuToggle } from "@/components/ui";
import { LanguageSelector } from "@/components/ui/LanguageSelector";
import { HighContrastToggle } from "@/components/ui/HighContrastToggle";
import { SupportSection } from "./SupportDesk";
import { AccountSection } from "@/components/AccountSection";
import {
  DownloadSimple,
  UploadSimple,
  ArrowClockwise,
  Clock,
  Sun,
  Planet,
  Database,
  Bell,
  Sparkle,
  ArrowSquareOut,
  type Icon,
} from "@/lib/icons";
import { useI18n } from "@/lib/i18n";
import { fetchSession, type SessionUser } from "@/lib/sync/auth";
import {
  isPushSupported,
  getNotificationPermission,
  requestNotificationPermission,
  subscribeToPush,
  unsubscribeFromPush,
  getExistingSubscription,
  isPushConfigured,
  onPushSubscriptionChanged,
} from "@/lib/push";

type StatusMsg = { key: string; params?: Record<string, string> };

const ActionRow = ({
  icon: IconCmp,
  title,
  description,
  onClick,
  variant = "default",
}: {
  icon: Icon;
  title: string;
  description: string;
  onClick: () => void;
  variant?: "default" | "primary" | "danger";
}) => {
  const hintId = useId();
  return (
    <div className={variant === "danger" ? "settings-action settings-reset" : "settings-action"}>
      <p id={hintId}>{description}</p>
      <NeuButton size="sm" variant={variant} icon={IconCmp}
        onClick={onClick} aria-describedby={hintId}>
        {title}
      </NeuButton>
    </div>
  );
};

function NotificationsSection() {
  const { t } = useI18n();
  const [supported, setSupported] = useState(false);
  const [permission, setPermission] = useState<NotificationPermission>("default");
  const [subscribed, setSubscribed] = useState(false);
  const [configured, setConfigured] = useState(false);
  const [status, setStatus] = useState<StatusMsg | null>(null);
  const [busy, setBusy] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    setConfigured(isPushConfigured());
    if (!isPushSupported()) return;
    setSupported(true);
    setPermission(getNotificationPermission());
    getExistingSubscription().then((sub) => setSubscribed(Boolean(sub))).catch(() => setSubscribed(false));
    return onPushSubscriptionChanged((sub) => setSubscribed(Boolean(sub)));
  }, []);

  const handleToggle = async (on: boolean) => {
    if (!supported) return;
    setBusy(true);
    setStatus(null);
    try {
      if (on) {
        let perm = permission;
        if (perm !== "granted") {
          perm = await requestNotificationPermission();
          setPermission(perm);
        }
        if (perm === "granted") {
          const sub = await subscribeToPush();
          setSubscribed(Boolean(sub));
        }
      } else {
        await unsubscribeFromPush();
        setSubscribed(false);
      }
      if (on && !(await getExistingSubscription().then(Boolean).catch(() => false))) {
        setStatus({ key: "Notifikace se nepodařilo zapnout. Zkus to prosím znovu." });
      }
    } catch {
      setStatus({ key: "Notifikace se nepodařilo změnit. Zkus to prosím znovu." });
      setSubscribed(await getExistingSubscription().then(Boolean).catch(() => false));
    } finally {
      setBusy(false);
    }
  };

  if (!mounted) return null;

  const denied = permission === "denied";

  return (
    <div className="settings-notice">
      <div className="setting-row">
        <p id="settings-notification-hint">
          {!supported
            ? t("Push notifikace nejsou v tomto prohlížeči podporovány.")
            : denied
              ? t("Oprávnění k notifikacím bylo odmítnuto. Povolte je v nastavení prohlížeče.")
              : !configured
                ? t("Push notifikace zatím nejsou nastavené na serveru, takže nemohou chodit.")
                : t("Dostávejte upozornění na nové úlohy a události.")}
        </p>
        <NeuToggle
          checked={supported && permission === "granted" && subscribed}
          onChange={handleToggle}
          disabled={!supported || denied || busy || !configured}
          label={t("Notifikace")}
          describedBy="settings-notification-hint"
        />
      </div>
      {status?.key && (
        <p role="status" className="nm-inset rounded-2xl px-4 py-3 text-sm font-semibold text-[var(--nm-muted)]">
          {t(status.key, status.params)}
        </p>
      )}
    </div>
  );
}

export function SettingsBody() {
  const { t, language } = useI18n();
  const dark = useDashboard((s) => s.dark);
  const toggleTheme = useDashboard((s) => s.toggleTheme);
  const fileRef = useRef<HTMLInputElement>(null);
  const importReader = useRef<FileReader | null>(null);
  const [user, setUser] = useState<SessionUser | null>(null);
  const [importStatus, setImportStatus] = useState<StatusMsg | null>(null);
  const [resetStatus, setResetStatus] = useState<StatusMsg | null>(null);
  const [restoreStatus, setRestoreStatus] = useState<StatusMsg | null>(null);
  const [restoreAvailable, setRestoreAvailable] = useState(() => hasRestoreBackup());
  const [sessionChecked, setSessionChecked] = useState(false);
  const [showDepth, setShowDepth] = useState(() => {
    try {
      return localStorage.getItem("nm-show-depth") === "1";
    } catch {
      return false;
    }
  });

  const handleDepthChange = (value: boolean) => {
    setShowDepth(value);
    try {
      if (value) localStorage.setItem("nm-show-depth", "1");
      else localStorage.removeItem("nm-show-depth");
      document.documentElement.dataset.showDepth = value ? "true" : "false";
      window.dispatchEvent(new CustomEvent("nm-depth-changed"));
    } catch { /* ignore */ }
  };
  const handleConnect = () => {
    fetchSession()
      .then((u) => { if (u) setUser(u); })
      .catch(() => {})
      .finally(() => { setSessionChecked(true); });
  };

  const handleExport = () => {
    const blob = new Blob([exportState()], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "astrophysics-backup.json";
    a.click();
    URL.revokeObjectURL(url);
  };

  // An old reader must not replace the current dashboard or its recovery copy.
  const abortImport = () => {
    const active = importReader.current;
    importReader.current = null;
    active?.abort();
  };
  useEffect(() => abortImport, []);

  const discardImport = () => {
    abortImport();
    setImportStatus(null);
  };

  const handleImportFile = (file: File) => {
    discardImport();
    const reader = new FileReader();
    importReader.current = reader;
    reader.onload = () => {
      if (importReader.current !== reader || !fileRef.current) return;
      importReader.current = null;
      const result = importState(String(reader.result));
      if (result.ok) {
        setRestoreAvailable(hasRestoreBackup());
        setRestoreStatus(null);
        setResetStatus(null);
      }
      if (result.ok && result.dropped?.length) {
        setImportStatus({ key: "Import proběhl, ale část dat byla přeskočena: {dropped}.", params: { dropped: result.dropped.join(", ") } });
      } else if (result.ok) {
        setImportStatus({ key: "Import proběhl v pořádku." });
      } else {
        setImportStatus({ key: result.error ?? "Import se nezdařil." });
      }
    };
    const fail = () => {
      if (importReader.current !== reader) return;
      importReader.current = null;
      setImportStatus({ key: "Import se nezdařil." });
    };
    reader.onerror = reader.onabort = fail;
    try { reader.readAsText(file); } catch { fail(); }
  };

  const handleReset = () => {
    if (!window.confirm(t("Opravdu resetovat VŠECHNA data?"))) return;
    discardImport();
    setRestoreStatus(null);
    const result = resetAll();
    setResetStatus(result.ok ? null : { key: result.error ?? "Reset se nezdařil." });
    setRestoreAvailable(hasRestoreBackup());
  };

  const handleRestore = () => {
    if (!window.confirm(language === "en"
      ? "Restore from backup? This replaces your local data. To keep a copy, cancel and choose “Export data” first."
      : "Obnovit ze zálohy? Obnova nahradí místní data. Pokud si chceš uchovat kopii, zruš obnovu a nejdřív zvol „Exportovat data“.")) return;
    discardImport();
    setResetStatus(null);
    const result = restoreBackup();
    if (result.ok && result.dropped?.length) {
      setRestoreStatus({ key: "Data byla obnovena, ale část dat byla přeskočena: {dropped}.", params: { dropped: result.dropped.join(", ") } });
    } else if (result.ok) {
      setRestoreStatus({ key: "Data byla obnovena ze zálohy." });
    } else {
      setRestoreStatus({ key: result.error ?? "Obnovení se nezdařilo." });
    }
    setRestoreAvailable(hasRestoreBackup());
  };

  return (
    <div className="support-folio">
      <div>
        <SupportSection id="settings-appearance" title={t("Vzhled")} icon={Sun}>
          <div className="settings-rows">
            <div className="setting-row">
              <div>
                <div className="text-sm font-semibold">{language === "en" ? "Dark mode" : "Tmavý režim"}</div>
                <div id="settings-theme-hint" className="text-xs text-[var(--nm-muted)]">
                  {language === "en" ? "Graphite at night, paper in daylight." : "Grafit na noc, papír na den."}
                </div>
              </div>
              <NeuToggle checked={dark} onChange={() => toggleTheme()} describedBy="settings-theme-hint"
                label={language === "en" ? "Dark mode" : "Tmavý režim"} />
            </div>
            <ObservatoryPalette en={language === "en"} />
            <LanguageSelector />
            <HighContrastToggle />
            <div className="setting-row">
              <div>
                <div className="text-sm font-semibold">{t("Zobrazit 3D hloubku")}</div>
                <div id="settings-depth-hint" className="text-xs text-[var(--nm-muted)]">
                  {t("Zvýrazní vrstvy barevným obrysem a štítkem 3D hloubky. Změna se projeví okamžitě.")}
                </div>
              </div>
              <NeuToggle checked={showDepth} onChange={handleDepthChange}
                label={t("Zobrazit 3D hloubku")} describedBy="settings-depth-hint" />
            </div>
          </div>
        </SupportSection>

        <SupportSection id="settings-notifications" title={t("Notifikace")} icon={Bell}>
          <NotificationsSection />
        </SupportSection>

        <SupportSection id="settings-account" title={t("Účet")} icon={Planet}>
          <div className="settings-account">
            <AccountSection
              user={user}
              sessionChecked={sessionChecked}
              onUserChange={setUser}
              onConnect={handleConnect}
            />
          </div>
        </SupportSection>
      </div>

      <div>
        <SupportSection id="settings-data" title={t("Data")} icon={Database}>
          <p className="support-hint">
            {language === "en"
              ? "Download a backup before clearing browser data or importing a file. Imports can replace entire lists."
              : "Před vymazáním dat prohlížeče nebo importem si stáhni zálohu. Import může nahradit celé seznamy."}
          </p>
          <ActionRow
            icon={DownloadSimple}
            title={t("Exportovat data")}
            description={t("Stáhne soubor JSON se všemi daty dashboardu")}
            variant="primary"
            onClick={handleExport}
          />
          <ActionRow
            icon={UploadSimple}
            title={t("Importovat data")}
            description={language === "en" ? "Reads a JSON export on this device." : "Načte soubor JSON z tohoto zařízení."}
            onClick={() => {
              discardImport();
              fileRef.current?.click();
            }}
          />
          {importStatus?.key && <p role="status" className="support-feedback">{t(importStatus.key, importStatus.params)}</p>}
          <input
            ref={fileRef}
            type="file"
            accept=".json"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) handleImportFile(file);
              e.target.value = "";
            }}
          />
          {restoreAvailable && (
            <ActionRow
              icon={Clock}
              title={t("Obnovit ze zálohy")}
              description={t("Vrátí data ze zálohy vytvořené před posledním importem nebo resetem")}
              onClick={handleRestore}
            />
          )}
          {restoreStatus?.key && <p role="status" className="support-feedback">{t(restoreStatus.key, restoreStatus.params)}</p>}
          <ActionRow
            icon={ArrowClockwise}
            title={t("Resetovat vše")}
            description={t("Reset obnoví ukázkový výchozí plán (včetně předvyplněných úkolů a pokroku).")}
            onClick={handleReset}
            variant="danger"
          />
          {resetStatus?.key && <p role="status" className="support-feedback">{t(resetStatus.key, resetStatus.params)}</p>}
        </SupportSection>

        <SupportSection id="settings-about" title={t("O aplikaci")} icon={Sparkle}>
          <p>{t("Offline-first astrofyzikální dashboard. Data jsou uložena lokálně (localStorage); volitelná synchronizace účtu používá server.")}</p>
          <a className="settings-source" href="https://github.com/Dawe583/AstroPhysics" target="_blank" rel="noreferrer">
            <ArrowSquareOut size={17} aria-hidden="true" />
            <span>github.com/<wbr />Dawe583/<wbr />AstroPhysics</span>
          </a>
        </SupportSection>
      </div>
    </div>
  );
}
