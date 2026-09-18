import { useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useDashboard, exportState, importState, resetAll } from "@/store";
import { NeuButton, NeuCard, NeuToggle } from "@/components/ui";
import { AccountSection } from "@/components/AccountSection";
import { fetchSession } from "@/lib/sync/auth";
import { resetSyncState } from "@/lib/sync/syncStore";
import {
  DownloadSimple,
  UploadSimple,
  ArrowClockwise,
  Sun,
  Planet,
  Database,
  X,
  Sparkle,
  UserCircle,
  type Icon,
} from "@/lib/icons";
import { transitionHover } from "@/lib/motion";
import type { SessionUser } from "@/lib/sync/auth";

const TECH_STACK = ["React", "TypeScript", "Vite", "Tailwind", "Framer Motion", "Phosphor"];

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

export function SettingsBody() {
  const dark = useDashboard((s) => s.dark);
  const toggleTheme = useDashboard((s) => s.toggleTheme);
  const fileRef = useRef<HTMLInputElement>(null);
  const [showDepth, setShowDepth] = useState(getDepthOverlay);
  const [user, setUser] = useState<SessionUser | null>(null);
  const [sessionChecked, setSessionChecked] = useState(false);

  const connect = () => {
    void fetchSession()
      .then((found) => {
        if (found !== null) resetSyncState();
        setUser(found);
        setSessionChecked(true);
      })
      .catch(() => {
        setUser(null);
        setSessionChecked(true);
      });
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
      if (result.ok) {
        alert("Import proběhl v pořádku.");
      } else {
        alert(result.error ?? "Import se nezdařil.");
      }
    };
    reader.readAsText(file);
  };

  const handleReset = () => {
    if (!window.confirm("Opravdu resetovat VŠECHNA data?")) return;
    resetAll();
  };

  return (
    <div className="space-y-8">
      <section className="space-y-4">
        <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-[var(--nm-muted)]">
          <Sun className="size-3.5 text-[var(--nm-accent)]" weight="bold" />
          Vzhled
        </div>
        <NeuCard variant="inset-sm" className="flex items-center justify-between gap-4 px-5 py-4">
          <div>
            <div className="text-sm font-semibold text-[var(--nm-text)]">Tmavý režim (beta)</div>
            <div className="mt-0.5 text-xs text-[var(--nm-muted)]">
              Design je optimalizovaný pro světlý vzhled — tmavý režim je experimentální.
            </div>
          </div>
          <NeuToggle checked={dark} onChange={() => toggleTheme()} label="Tmavý režim" />
        </NeuCard>
      </section>

      <section className="space-y-4">
        <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-[var(--nm-muted)]">
          <Sparkle className="size-3.5 text-[var(--nm-accent)]" weight="bold" />
          Debug design-systému
        </div>
        <NeuCard variant="inset-sm" className="flex items-center justify-between gap-4 px-5 py-4">
          <div>
            <div className="text-sm font-semibold text-[var(--nm-text)]">Hloubka vrstev (data-depth overlay)</div>
            <div className="mt-0.5 text-xs text-[var(--nm-muted)]">
              Zvýrazní vrstvy L0–L4 barevným obrysem + štítkem. Slouží ke kontrole 3D hloubky.
            </div>
          </div>
          <NeuToggle checked={showDepth} onChange={(v) => { setShowDepth(v); setDepthOverlay(v); }} label="Depth overlay" />
        </NeuCard>
      </section>

      <section className="space-y-4">
        <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-[var(--nm-muted)]">
          <UserCircle className="size-3.5 text-[var(--nm-accent)]" weight="bold" />
          Účet a synchronizace
        </div>
        <AccountSection
          user={user}
          sessionChecked={sessionChecked}
          onUserChange={(next) => {
            if (next === null) resetSyncState();
            setUser(next);
          }}
          onConnect={connect}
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
            title="Exportovat data"
            description="Stáhne JSON se všech dat dashboardu"
            onClick={handleExport}
          />
          <ActionRow
            icon={UploadSimple}
            title="Importovat data"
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
            title="Resetovat vše"
            description="Smaže všechna data a obnoví výchozí stav"
            onClick={handleReset}
            danger
          />
        </NeuCard>
      </section>

      <section className="space-y-4">
        <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-[var(--nm-muted)]">
          <Sparkle className="size-3.5 text-[var(--nm-accent)]" weight="fill" />
          O aplikaci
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
          className="control-target inline-flex items-center gap-2 text-xs font-medium text-[var(--nm-accent)] transition-opacity hover:opacity-80"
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
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
          data-depth="scrim" style={{ zIndex: "var(--z-sheet)" }} className="fixed inset-0 flex items-center justify-center bg-[rgba(44,52,64,0.3)] p-4 backdrop-blur-md"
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
              <h2 className="display text-2xl font-bold nm-gradient-text">Nastavení</h2>
              <NeuButton variant="ghost" size="sm" icon={X} onClick={onClose} aria-label="Zavřít" />
            </div>
            <SettingsBody />
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export default React.memo(SettingsModal;);
