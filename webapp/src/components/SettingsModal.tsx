import { useRef } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Download, GitBranch, RefreshCw, Sparkles, Sun, Upload, X } from "lucide-react";
import { useDashboard } from "@/store";
import type { DashboardState } from "@/store";
import { NeuButton, NeuCard, NeuToggle } from "@/components/ui";

const STORAGE_KEY = "astrophysics-dashboard-v2";

const TECH_STACK = ["React", "TypeScript", "Vite", "Tailwind", "Framer Motion"];

const ActionRow = ({
  icon: Icon,
  title,
  description,
  onClick,
  danger,
}: {
  icon: typeof Download;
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
    <NeuButton size="sm" variant={danger ? "danger" : "default"} icon={Icon} onClick={onClick}>
      {title}
    </NeuButton>
  </div>
);

export function SettingsBody() {
  const dark = useDashboard((s) => s.dark);
  const toggleTheme = useDashboard((s) => s.toggleTheme);
  const fileRef = useRef<HTMLInputElement>(null);

  const handleExport = () => {
    const data = useDashboard.getState();
    const payload = {
      weeks: data.weeks,
      projects: data.projects,
      notes: data.notes,
      tasks: data.tasks,
      resources: data.resources,
      roadmap: data.roadmap,
      dark: data.dark,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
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
      try {
        const parsed: unknown = JSON.parse(String(reader.result));
        if (parsed && typeof parsed === "object" && Array.isArray((parsed as DashboardState).weeks)) {
          useDashboard.setState(parsed as Partial<DashboardState>);
        } else {
          alert("Neplatný formát souboru: očekávám JSON s polem weeks.");
        }
      } catch {
        alert("Import se nezdařil: soubor není platný JSON.");
      }
    };
    reader.readAsText(file);
  };

  const handleReset = () => {
    if (!window.confirm("Opravdu resetovat VŠECHNA data?")) return;
    localStorage.removeItem(STORAGE_KEY);
    window.location.reload();
  };

  return (
    <div className="space-y-8">
      <section className="space-y-4">
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-[var(--nm-accent)]">
          <Sun className="size-3.5" strokeWidth={2} />
          Vzhled
        </div>
        <NeuCard variant="inset-sm" className="flex items-center justify-between gap-4 px-5 py-4">
          <div>
            <div className="text-sm font-semibold text-[var(--nm-text)]">Tmavý režim (beta)</div>
            <div className="mt-0.5 text-xs text-[var(--nm-muted)]">
              Design je optimalizovaný pro světlý vzhled.
            </div>
          </div>
          <NeuToggle checked={dark} onChange={() => toggleTheme()} label="Tmavý režim" />
        </NeuCard>
      </section>

      <section className="space-y-4">
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-[var(--nm-accent)]">
          <Sparkles className="size-3.5" strokeWidth={2} />
          Data
        </div>
        <NeuCard className="space-y-5 px-5 py-5">
          <ActionRow
            icon={Download}
            title="Exportovat data"
            description="Stáhne JSON se všemi daty dashboardu"
            onClick={handleExport}
          />
          <ActionRow
            icon={Upload}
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
            icon={RefreshCw}
            title="Resetovat vše"
            description="Smaže všechna data a obnoví výchozí stav"
            onClick={handleReset}
            danger
          />
        </NeuCard>
      </section>

      <section className="space-y-4">
        <div className="text-xs font-semibold uppercase tracking-widest text-[var(--nm-accent)]">
          O aplikaci
        </div>
        <NeuCard className="space-y-4 px-5 py-5">
          <div className="flex items-center justify-between gap-4">
            <div className="text-sm text-[var(--nm-text)]">
              Offline-first astrofyzikální dashboard. Všechna data se ukládají pouze lokálně
              (localStorage), bez externích API a serverů.
            </div>
            <span className="nm-pill shrink-0 text-xs font-semibold">v2.0.0</span>
          </div>
          <div className="flex flex-wrap gap-2">
            {TECH_STACK.map((tech) => (
              <span key={tech} className="nm-pill text-xs">
                {tech}
              </span>
            ))}
          </div>
        </NeuCard>
      </section>

      <footer className="flex justify-center border-t border-[var(--nm-border)] pt-6">
        <a href="https://github.com/Dawe583/AstroPhysics" target="_blank" rel="noreferrer">
          <NeuButton variant="ghost" size="sm" icon={GitBranch}>
            github.com/Dawe583/AstroPhysics
          </NeuButton>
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
          transition={{ duration: 0.18 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[rgba(44,48,64,0.3)] p-4 backdrop-blur-sm"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            transition={{ type: "spring", stiffness: 320, damping: 30 }}
            onClick={(e) => e.stopPropagation()}
            className="nm-raised-lg max-h-[85vh] w-[92vw] max-w-xl overflow-y-auto p-8"
          >
            <div className="mb-6 flex items-center justify-between gap-4">
              <h2 className="text-2xl font-bold nm-gradient-text">Nastavení</h2>
              <NeuButton variant="ghost" size="sm" icon={X} onClick={onClose} aria-label="Zavřít" />
            </div>
            <SettingsBody />
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export default SettingsModal;
