import { useEffect, useRef, useState } from "react";
import { useDashboard, exportState, importState, resetAll, hasRestoreBackup, restoreBackup } from "@/store";
import { NeuButton, NeuCard, NeuToggle } from "@/components/ui";
import { LanguageSelector } from "@/components/ui/LanguageSelector";
import { HighContrastToggle } from "@/components/ui/HighContrastToggle";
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
  danger,
}: {
  icon: Icon;
  title: string;
  description: string;
  onClick: () => void;
  danger?: boolean;
}) => (
  <div className="flex items-center justify-between gap-4">
    <div>
      <div className="text-sm font-semibold text-[var(--nm-text)]">{title}</div>
      <div className="mt-0.5 text-xs text-[var(--nm-muted)]">{description}</div>
    </div>
    <NeuButton size="sm" variant={danger ? "danger" : "default"} icon={IconCmp} onClick={onClick}>
      {title}
    </NeuButton>
  </div>
);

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
    <div className="space-y-4">
      <NeuCard variant="inset-sm" className="setting-row">
        <div className="min-w-0">
          <div className="text-sm font-semibold text-[var(--nm-text)]">
            {t("Notifikace")}
          </div>
          <div className="mt-0.5 text-xs text-[var(--nm-muted)]">
            {!supported
              ? t("Push notifikace nejsou v tomto prohlížeči podporovány.")
              : denied
                ? t("Oprávnění k notifikacím bylo odmítnuto. Povolte je v nastavení prohlížeče.")
                : !configured
                  ? t("Push notifikace zatím nejsou nastavené na serveru, takže nemohou chodit.")
                  : t("Dostávejte upozornění na nové úlohy a události.")}
          </div>
        </div>
        <NeuToggle
          checked={supported && permission === "granted" && subscribed}
          onChange={handleToggle}
          disabled={!supported || denied || busy || !configured}
          label={t("Notifikace")}
        />
      </NeuCard>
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

  const handleImportFile = (file: File) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = importState(String(reader.result));
      if (result.ok && result.dropped?.length) {
        setImportStatus({ key: "Import proběhl, ale část dat byla přeskočena: {dropped}.", params: { dropped: result.dropped.join(", ") } });
      } else if (result.ok) {
        setImportStatus({ key: "Import proběhl v pořádku." });
      } else {
        setImportStatus({ key: result.error ?? "Import se nezdařil." });
      }
    };
    reader.onerror = () => setImportStatus({ key: "Import se nezdařil." });
    reader.readAsText(file);
  };

  const handleReset = () => {
    if (!window.confirm(t("Opravdu resetovat VŠECHNA data?"))) return;
    const result = resetAll();
    setResetStatus(result.ok ? null : { key: result.error ?? "Reset se nezdařil." });
    setRestoreAvailable(hasRestoreBackup());
  };

  const handleRestore = () => {
    if (!window.confirm(t("Opravdu obnovit data ze zálohy? Aktuální stav bude nejdřív zálohován."))) return;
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
    <div className="space-y-8">
      <section className="space-y-4">
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-[var(--nm-muted)]">
          <Sun className="size-3.5 text-[var(--nm-accent)]" weight="bold" />
          {t("Vzhled")}
        </div>
        <NeuCard variant="inset-sm" className="setting-row">
          <div className="min-w-0">
            <div className="text-sm font-semibold text-[var(--nm-text)]">{language === "en" ? "Dark mode" : "Tmavý režim"}</div>
            <div className="mt-0.5 text-xs text-[var(--nm-muted)]">
              {language === "en" ? "Graphite at night, paper in daylight." : "Grafit na noc, papír na den."}
            </div>
          </div>
          <NeuToggle checked={dark} onChange={() => toggleTheme()} label={language === "en" ? "Dark mode" : "Tmavý režim"} />
        </NeuCard>
        <LanguageSelector />
        <HighContrastToggle />
        <NeuCard variant="inset-sm" className="setting-row">
          <div className="min-w-0">
            <div className="text-sm font-semibold text-[var(--nm-text)]">{t("Zobrazit 3D hloubku")}</div>
            <div className="mt-0.5 text-xs text-[var(--nm-muted)]">
              {t("Zvýrazní vrstvy barevným obrysem a štítkem 3D hloubky. Změna se projeví okamžitě.")}
            </div>
          </div>
          <NeuToggle checked={showDepth} onChange={handleDepthChange} label={t("Zobrazit 3D hloubku")} />
        </NeuCard>
      </section>

      <section className="space-y-4">
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-[var(--nm-muted)]">
          <Bell className="size-3.5 text-[var(--nm-accent)]" weight="bold" />
          {t("Notifikace")}
        </div>
        <NotificationsSection />
      </section>

      <section className="space-y-4">
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-[var(--nm-muted)]">
          <Planet className="size-3.5 text-[var(--nm-accent)]" weight="bold" />
          {t("Účet")}
        </div>
        <AccountSection
          user={user}
          sessionChecked={sessionChecked}
          onUserChange={setUser}
          onConnect={handleConnect}
        />
      </section>

      <section className="space-y-4">
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-[var(--nm-muted)]">
          <Database className="size-3.5 text-[var(--nm-accent)]" weight="bold" />
          {t("Data")}
        </div>
        <NeuCard className="space-y-5 px-5 py-5">
          <ActionRow
            icon={DownloadSimple}
            title={t("Exportovat data")}
            description={t("Stáhne soubor JSON se všemi daty dashboardu")}
            onClick={handleExport}
          />
          <ActionRow
            icon={UploadSimple}
            title={t("Importovat data")}
            description={t("Nahraje data z předchozího exportu")}
            onClick={() => fileRef.current?.click()}
          />
          {importStatus?.key && <p role="status" className="text-sm text-[var(--nm-muted)]">{t(importStatus.key, importStatus.params)}</p>}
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
          <ActionRow
            icon={ArrowClockwise}
            title={t("Resetovat vše")}
            description={t("Reset obnoví ukázkový výchozí plán (včetně předvyplněných úkolů a pokroku).")}
            onClick={handleReset}
            danger
          />
          {resetStatus?.key && <p role="status" className="text-sm text-[var(--nm-muted)]">{t(resetStatus.key, resetStatus.params)}</p>}
          {restoreAvailable && (
            <ActionRow
              icon={Clock}
              title={t("Obnovit ze zálohy")}
              description={t("Vrátí data ze zálohy vytvořené před posledním importem nebo resetem")}
              onClick={handleRestore}
            />
          )}
          {restoreStatus?.key && <p role="status" className="text-sm text-[var(--nm-muted)]">{t(restoreStatus.key, restoreStatus.params)}</p>}
        </NeuCard>
      </section>

      <section className="space-y-4">
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-[var(--nm-muted)]">
          <Sparkle className="size-3.5 text-[var(--nm-accent)]" weight="fill" />
          {t("O aplikaci")}
        </div>
        <NeuCard className="space-y-4 px-5 py-5">
          <div className="flex items-center justify-between gap-4">
            <div className="text-sm text-[var(--nm-text)]">
              {t("Offline-first astrofyzikální dashboard. Data jsou uložena lokálně (localStorage); volitelná synchronizace účtu používá server.")}
            </div>
          </div>
        </NeuCard>
      </section>

      <footer className="flex justify-center border-t border-[rgba(163,177,198,0.35)] pt-6">
        <a
          href="https://github.com/Dawe583/AstroPhysics"
          target="_blank"
          rel="noreferrer"
          className="inline-flex min-h-[44px] items-center gap-2 px-2 text-xs font-medium text-[var(--nm-accent)] transition-opacity hover:opacity-80"
        >
          <Planet className="size-4" weight="bold" />
          github.com/Dawe583/AstroPhysics
        </a>
      </footer>
    </div>
  );
}
