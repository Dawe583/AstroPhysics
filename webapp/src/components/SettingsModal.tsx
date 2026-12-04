import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useDashboard, exportState, importState, resetAll } from "@/store";
import { NeuButton, NeuCard, NeuToggle } from "@/components/ui";
import { LanguageSelector } from "@/components/ui/LanguageSelector";
import { HighContrastToggle } from "@/components/ui/HighContrastToggle";
import { PWAInstallBanner } from "@/components/ui/PWAInstallBanner";
import { AccountSection } from "@/components/AccountSection";
import {
  DownloadSimple,
  UploadSimple,
  ArrowClockwise,
  Sun,
  Planet,
  Database,
  Bell,
  X,
  Sparkle,
  type Icon,
} from "@/lib/icons";
import { transitionHover } from "@/lib/motion";
import { useI18n } from "@/lib/i18n";
import { fetchSession, type SessionUser } from "@/lib/sync/auth";
import {
  isPushSupported,
  getNotificationPermission,
  requestNotificationPermission,
  subscribeToPush,
  unsubscribeFromPush,
  getExistingSubscription,
} from "@/lib/push";

const TECH_STACK = ["React", "TypeScript", "Vite", "Tailwind", "Framer Motion", "Lucide"];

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

export function getDepthOverlay(): boolean {
  try {
    return document.documentElement.dataset.showDepth === "true" || localStorage.getItem("nm-show-depth") === "1";
  } catch { return document.documentElement.dataset.showDepth === "true"; }
}

export function setDepthOverlay(on: boolean) {
  document.documentElement.dataset.showDepth = on ? "true" : "false";
  try { localStorage.setItem("nm-show-depth", on ? "1" : "0"); } catch { /* ignore */ }
}

function NotificationsSection() {
  const { t } = useI18n();
  const [supported, setSupported] = useState(false);
  const [permission, setPermission] = useState<NotificationPermission>("default");
  const [subscribed, setSubscribed] = useState(false);
  const [busy, setBusy] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    if (!isPushSupported()) return;
    setSupported(true);
    setPermission(getNotificationPermission());
    getExistingSubscription().then((sub) => setSubscribed(Boolean(sub))).catch(() => setSubscribed(false));
  }, []);

  const handleToggle = async (on: boolean) => {
    if (!supported) return;
    setBusy(true);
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
    } finally {
      setBusy(false);
    }
  };

  if (!mounted) return null;

  const denied = permission === "denied";

  return (
    <div className="space-y-4">
      <NeuCard variant="inset-sm" className="flex flex-wrap items-center justify-between gap-4 px-5 py-4">
        <div className="min-w-0">
          <div className="text-sm font-semibold text-[var(--nm-text)]">
            {t("Notifikace")}
          </div>
          <div className="mt-0.5 text-xs text-[var(--nm-muted)]">
            {!supported
              ? "Push notifikace nejsou v tomto prohlížeči podporovány."
              : denied
                ? "Oprávnění k notifikacím bylo odmítnuto. Povolte je v nastavení prohlížeče."
                : "Dostávejte upozornění na nové úlohy a události."}
          </div>
        </div>
        <NeuToggle
          checked={supported && permission === "granted" && subscribed}
          onChange={handleToggle}
          disabled={!supported || denied || busy}
          label={t("Notifikace")}
        />
      </NeuCard>
      <PWAInstallBanner />
    </div>
  );
}

export function SettingsBody() {
  const { t } = useI18n();
  const dark = useDashboard((s) => s.dark);
  const toggleTheme = useDashboard((s) => s.toggleTheme);
  const fileRef = useRef<HTMLInputElement>(null);
  const [showDepth, setShowDepth] = useState(false);
  const [user, setUser] = useState<SessionUser | null>(null);
  const [sessionChecked, setSessionChecked] = useState(false);
  useEffect(() => { setShowDepth(getDepthOverlay()); }, []);
  useEffect(() => {
    let live = true;
    fetchSession()
      .then((u) => { if (live) setUser(u); })
      .catch(() => { if (live) setUser(null); })
      .finally(() => { if (live) setSessionChecked(true); });
    return () => { live = false; };
  }, []);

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
      if (result.ok) {
        alert("Import proběhl v pořádku.");
      } else {
        alert(result.error ?? "Import se nezdařil.");
      }
    };
    reader.readAsText(file);
  };

  const handleReset = () => {
    if (!window.confirm(t("Opravdu resetovat VŠECHNA data?"))) return;
    resetAll();
  };

  return (
    <div className="space-y-8">
      <section className="space-y-4">
        <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-[var(--nm-muted)]">
          <Sun className="size-3.5 text-[var(--nm-accent)]" weight="bold" />
          Vzhled
        </div>
        <NeuCard variant="inset-sm" className="flex flex-wrap items-center justify-between gap-4 px-5 py-4">
          <div className="min-w-0">
            <div className="text-sm font-semibold text-[var(--nm-text)]">{t("Tmavý režim (beta)")}</div>
            <div className="mt-0.5 text-xs text-[var(--nm-muted)]">
              {t("Design je optimalizovaný pro světlý vzhled — tmavý režim je experimentální.")}
            </div>
          </div>
          <NeuToggle checked={dark} onChange={() => toggleTheme()} label={t("Tmavý režim (beta)")} />
        </NeuCard>
        <LanguageSelector />
        <HighContrastToggle />
      </section>

      <section className="space-y-4">
        <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-[var(--nm-muted)]">
          <Sparkle className="size-3.5 text-[var(--nm-accent)]" weight="bold" />
          Debug design-systému
        </div>
        <NeuCard variant="inset-sm" className="flex flex-wrap items-center justify-between gap-4 px-5 py-4">
          <div className="min-w-0">
            <div className="text-sm font-semibold text-[var(--nm-text)]">{t("Hloubka vrstev (data-depth overlay)")}</div>
            <div className="mt-0.5 text-xs text-[var(--nm-muted)]">
              {t("Zvýrazní vrstvy L0–L4 barevným obrysem + štítkem. Slouží ke kontrole 3D hloubky.")}
            </div>
          </div>
          <NeuToggle checked={showDepth} onChange={(v) => { setShowDepth(v); setDepthOverlay(v); }} label="Depth overlay" />
        </NeuCard>
      </section>

      <section className="space-y-4">
        <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-[var(--nm-muted)]">
          <Bell className="size-3.5 text-[var(--nm-accent)]" weight="bold" />
          {t("Notifikace")}
        </div>
        <NotificationsSection />
      </section>

      <section className="space-y-4">
        <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-[var(--nm-muted)]">
          <Planet className="size-3.5 text-[var(--nm-accent)]" weight="bold" />
          Účet
        </div>
        <AccountSection
          user={user}
          sessionChecked={sessionChecked}
          onUserChange={setUser}
          onConnect={() => setSessionChecked(true)}
        />
      </section>

      <section className="space-y-4">
        <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-[var(--nm-muted)]">
          <Database className="size-3.5 text-[var(--nm-accent)]" weight="bold" />
          Data
        </div>
        <NeuCard className="space-y-5 px-5 py-5">
          <ActionRow
            icon={DownloadSimple}
            title={t("Exportovat data")}
            description="Stáhne JSON se všech dat dashboardu"
            onClick={handleExport}
          />
          <ActionRow
            icon={UploadSimple}
            title={t("Importovat data")}
            description="Nahraje data z předchozího exportu"
            onClick={() => fileRef.current?.click()}
          />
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
            description={t("Smaže všechna data a obnoví výchozí stav")}
            onClick={handleReset}
            danger
          />
        </NeuCard>
      </section>

      <section className="space-y-4">
        <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-[var(--nm-muted)]">
          <Sparkle className="size-3.5 text-[var(--nm-accent)]" weight="fill" />
          {t("O aplikaci")}
        </div>
        <NeuCard className="space-y-4 px-5 py-5">
          <div className="flex items-center justify-between gap-4">
            <div className="text-sm text-[var(--nm-text)]">
              Offline-first astrofyzikální dashboard. Všechna data se ukládají pouze lokálně
              (localStorage), bez externích API a serverů.
            </div>
            <span className="nm-pill shrink-0 px-3 py-1 text-xs font-semibold">v2.1.0</span>
          </div>
          <div className="flex flex-wrap gap-2">
            {TECH_STACK.map((tech) => (
              <span key={tech} className="nm-pill px-3 py-1 text-xs">
                {tech}
              </span>
            ))}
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

export interface SettingsModalProps {
  open: boolean;
  onClose: () => void;
}

function SettingsModal({ open, onClose }: SettingsModalProps) {
  const { t } = useI18n();
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
          data-depth="scrim" style={{ zIndex: "var(--z-modal)" }} className="fixed inset-0 flex items-center justify-center p-4"
          onClick={onClose}
        >
          <motion.div
            initial={{ y: 20, opacity: 0, scale: 0.97 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: 20, opacity: 0, scale: 0.97 }}
            transition={transitionHover}
            onClick={(e) => e.stopPropagation()}
            data-depth={4} className="nm-raised-lg max-h-[85vh] w-[92vw] max-w-xl overflow-y-auto p-8"
          >
            <div className="mb-6 flex items-center justify-between gap-4">
              <h2 className="display text-2xl font-bold nm-gradient-text">{t("Nastavení")}</h2>
              <NeuButton variant="ghost" size="sm" icon={X} onClick={onClose} aria-label={t("Zavřít")} />
            </div>
            <SettingsBody />
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export default SettingsModal;