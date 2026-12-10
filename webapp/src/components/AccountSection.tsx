import { useLayoutEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { NeuButton, NeuCard, NeuInput } from "@/components/ui";
import { CloudArrowDown, CloudArrowUp, UserCircle } from "@/lib/icons";
import {
  createAccount,
  signIn,
  signOut,
  type SessionUser,
} from "@/lib/sync/auth";
import {
  cancelPendingSync,
  getSyncGeneration,
  isGenerationCurrent,
  pullLatest,
  pushSnapshot,
  resetSyncState,
  restoreRemoteAfterConflict,
} from "@/lib/sync/syncStore";
import { ApiError, NetworkError } from "@/lib/sync/client";
import { backupBeforeRestore } from "@/store";
import { useI18n } from "@/lib/i18n";

type Mode = "login" | "register";

type PendingOverwrite = { kind: "push" } | { kind: "restore"; version: number } | null;

function AuthSection({ onConnected }: { onConnected: (user: SessionUser) => void }) {
  const { t } = useI18n();
  const [mode, setMode] = useState<Mode>("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const generationRef = useRef(0);

  useLayoutEffect(() => () => {
    generationRef.current += 1;
  }, []);

  const submit = async () => {
    if (busy || !email || !password) return;
    const myGeneration = ++generationRef.current;
    const syncGeneration = getSyncGeneration();
    const isCurrent = () => myGeneration === generationRef.current && isGenerationCurrent(syncGeneration);
    setBusy(true);
    setError(null);
    try {
      const user =
        mode === "login"
          ? await signIn(email, password)
          : await createAccount(email, password);
      if (!isCurrent()) return;
      setBusy(false);
      onConnected(user);
      toast.success(mode === "login" ? t("Připojeno.") : t("Účet vytvořen."));
    } catch (err) {
      if (!isCurrent()) return;
      setError(err instanceof Error ? err.message : t("Operace se nezdařila."));
    } finally {
      if (isCurrent()) setBusy(false);
    }
  };

  return (
    <form className="space-y-4" noValidate onSubmit={(event) => { event.preventDefault(); void submit(); }}>
      <div className="flex items-center gap-3">
        <UserCircle size={28} weight="light" className="text-[var(--nm-accent)]" aria-hidden />
        <div>
          <div className="text-sm font-semibold text-[var(--nm-text)]">{t("Účet AstroLab")}</div>
          <div className="text-xs text-[var(--nm-muted)]">
            {t("Volitelné — aplikace funguje bez serveru. Připojení umožní ruční ukládání a obnovu dat mezi zařízeními.")}
          </div>
        </div>
      </div>
      <NeuInput
        label={t("E-mail")}
        type="email"
        value={email}
        onChange={setEmail}
        placeholder={t("jmeno@example.com")}
        name="email"
        disabled={busy}
      />
      <NeuInput
        label={t("Heslo")}
        type="password"
        value={password}
        onChange={setPassword}
        error={error ?? undefined}
        hint={mode === "register" ? t("Nejméně 8 znaků.") : undefined}
        name="password"
        disabled={busy}
      />
      <div className="flex items-center gap-3">
        <NeuButton type="submit" size="sm" disabled={busy || !email || !password}>
          {mode === "login" ? t("Přihlásit se") : t("Vytvořit účet")}
        </NeuButton>
        <button
          type="button"
          onClick={() => {
            setMode(mode === "login" ? "register" : "login");
            setError(null);
          }}
          className="text-xs font-medium text-[var(--nm-accent)] hover:opacity-80"
        >
          {mode === "login" ? t("Nemám účet — zaregistrovat") : t("Mám účet — přihlásit")}
        </button>
      </div>
    </form>
  );
}

export function AccountSection({
  user,
  sessionChecked,
  onUserChange,
  onConnect,
}: {
  user: SessionUser | null;
  sessionChecked: boolean;
  onUserChange: (user: SessionUser | null) => void;
  onConnect: () => void;
}) {
  const { t } = useI18n();
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState<string | null>(null);
  const [pendingOverwrite, setPendingOverwrite] = useState<PendingOverwrite>(null);
  const mountedRef = useRef(true);
  const previousEmailRef = useRef<string | undefined>(undefined);
  const identitySeenRef = useRef(false);

  useLayoutEffect(() => {
    mountedRef.current = true;
    const email = user?.email;
    if (identitySeenRef.current && previousEmailRef.current !== undefined && previousEmailRef.current !== email) {
      resetSyncState();
    }
    identitySeenRef.current = true;
    previousEmailRef.current = email;
    return () => {
      mountedRef.current = false;
      cancelPendingSync();
    };
  }, [user?.email]);

  const isCurrent = (myGeneration: number) => mountedRef.current && isGenerationCurrent(myGeneration);

  const handleConnected = (connected: SessionUser) => {
    if (!mountedRef.current) return;
    resetSyncState();
    setBusy(false);
    setStatus(null);
    setPendingOverwrite(null);
    onUserChange(connected);
  };

  const handleDisconnect = async () => {
    resetSyncState();
    setPendingOverwrite(null);
    setStatus(null);
    const myGeneration = getSyncGeneration();
    setBusy(true);
    try {
      await signOut();
      if (!isCurrent(myGeneration)) return;
      setBusy(false);
      resetSyncState();
      onUserChange(null);
      toast.info(t("Odhlášeno — data zůstávají v prohlížeči."));
    } catch (err) {
      if (!isCurrent(myGeneration)) return;
      if (err instanceof ApiError && err.status === 401) {
        setBusy(false);
        onUserChange(null);
        toast.info(t("Odhlášeno — data zůstávají v prohlížeči."));
        return;
      }
      setStatus(
        err instanceof NetworkError
          ? t("Server je nedostupný — zůstáváte přihlášeni.")
          : t("Odhlášení se nezdařilo — zůstáváte přihlášeni."),
      );
    } finally {
      if (isCurrent(myGeneration)) setBusy(false);
    }
  };

  const handlePush = async () => {
    setPendingOverwrite(null);
    setStatus(null);
    const myGeneration = getSyncGeneration();
    setBusy(true);
    try {
      const result = await pushSnapshot();
      if (!isCurrent(myGeneration)) return;
      if (result.ok) {
        setStatus(t("Data uložena na server (verze {version}).", { version: String(result.version) }));
      } else if (result.reason === "conflict") {
        setPendingOverwrite(
          result.currentVersion === null
            ? { kind: "push" }
            : { kind: "restore", version: result.currentVersion },
        );
        setStatus(
          result.currentVersion === null
            ? t("Na serveru zatím nejsou pro tento účet uložená žádná data. Uložením se lokální data nahrají na server.")
            : t("Konflikt verzí — server má novější data (verze {version}).", { version: String(result.currentVersion) }),
        );
      } else if (result.reason === "too-large") {
        setStatus(t("Data přesahují limit 512 kB pro synchronizaci. Použijte export do souboru."));
      } else if (result.reason === "network") {
        setStatus(t("Server je nedostupný. Lokální data zůstávají beze změny."));
      } else if (result.reason === "unauthorized") {
        onUserChange(null);
        setStatus(t("Přihlášení vypršelo — přihlas se znovu. Lokální data zůstávají."));
      } else if (result.reason === "error") {
        setStatus(result.status !== undefined ? t("Chyba {status}", { status: String(result.status) }) : t(result.message || "Uložení na server se nezdařilo."));
      }
    } finally {
      if (isCurrent(myGeneration)) setBusy(false);
    }
  };

  const handlePull = async () => {
    const myGeneration = getSyncGeneration();
    const confirmed = window.confirm(`${t("Obnovit data ze serveru?")} ${t("Všechna lokální data budou přepsána.")}`);
    if (!isCurrent(myGeneration)) return;
    if (!confirmed) {
      setStatus(t("Obnova zrušena — lokální data zůstávají beze změny."));
      return;
    }
    setBusy(true);
    try {
      const result = await pullLatest();
      if (!isCurrent(myGeneration)) return;
      if (result.ok) {
        if (result.applied) {
          setPendingOverwrite(null);
          setStatus(t("Data obnovena ze serveru (verze {version}).", { version: String(result.version) }));
        } else {
          setStatus(t("Na serveru zatím nejsou žádná data."));
        }
      } else if (result.reason === "network") {
        setStatus(t("Server je nedostupný. Lokální data zůstávají beze změny."));
      } else if (result.reason === "unauthorized") {
        onUserChange(null);
        setStatus(t("Přihlášení vypršelo — přihlas se znovu. Lokální data zůstávají."));
      } else if (result.reason === "error") {
        setStatus(result.status !== undefined ? t("Chyba {status}", { status: String(result.status) }) : t(result.message || "Stažení ze serveru se nezdařilo."));
      }
    } finally {
      if (isCurrent(myGeneration)) setBusy(false);
    }
  };

  const handleOverwrite = async () => {
    if (!pendingOverwrite) return;
    const myGeneration = getSyncGeneration();
    const message =
      pendingOverwrite.kind === "restore"
        ? t("Přepsat verzi {version} na serveru lokálními daty?", { version: String(pendingOverwrite.version) })
        : t("Přepsat data na serveru lokálními?");
    const confirmed = window.confirm(message);
    if (!isCurrent(myGeneration)) return;
    setPendingOverwrite(null);
    if (!confirmed) {
      setStatus(t("Přepsání zrušeno — lokální i serverová data zůstávají."));
      return;
    }
    if (!backupBeforeRestore()) {
      setStatus(t("Zálohu místních dat před přepsáním serveru se nepodařilo uložit; přepsání serveru bylo zrušeno."));
      return;
    }
    if (pendingOverwrite.kind === "push") {
      await restoreRemoteAfterConflict(null);
      await handlePush();
      return;
    }
    setBusy(true);
    try {
      await restoreRemoteAfterConflict(pendingOverwrite.version);
      if (!isCurrent(myGeneration)) return;
      await handlePush();
    } finally {
      if (isCurrent(myGeneration)) setBusy(false);
    }
  };

  const statusNotice =
    status !== null ? (
      <p role="status" className="text-xs text-[var(--nm-muted)]">
        {status}
      </p>
    ) : null;

  if (!user) {
    return (
      <NeuCard className="space-y-5 px-5 py-5">
        {statusNotice}
        {!sessionChecked ? (
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <UserCircle size={28} weight="light" className="text-[var(--nm-accent)]" aria-hidden />
              <div>
                <div className="text-sm font-semibold text-[var(--nm-text)]">{t("Účet AstroLab")}</div>
                <div className="text-xs text-[var(--nm-muted)]">
                  {t("Volitelné — aplikace funguje offline. Připojení umožní ruční ukládání a obnovu dat mezi zařízeními.")}
                </div>
              </div>
            </div>
            <NeuButton size="sm" onClick={onConnect}>
              {t("Připojit k serveru")}
            </NeuButton>
          </div>
        ) : (
          <AuthSection onConnected={handleConnected} />
        )}
      </NeuCard>
    );
  }

  return (
    <NeuCard className="space-y-5 px-5 py-5">
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <UserCircle size={28} weight="light" className="text-[var(--nm-accent)]" aria-hidden />
          <div>
            <div className="text-sm font-semibold text-[var(--nm-text)]">{user.email}</div>
            <div className="text-xs text-[var(--nm-muted)]">{t("Připojeno k serveru")}</div>
          </div>
        </div>
        <NeuButton size="sm" variant="danger" onClick={() => void handleDisconnect()} disabled={busy}>
          {t("Odhlásit")}
        </NeuButton>
      </div>
      {statusNotice}
      <div className="flex flex-wrap gap-2">
        <NeuButton size="sm" icon={CloudArrowUp} onClick={() => void handlePush()} disabled={busy}>
          {t("Uložit na server")}
        </NeuButton>
        <NeuButton size="sm" icon={CloudArrowDown} onClick={() => void handlePull()} disabled={busy}>
          {t("Obnovit ze serveru")}
        </NeuButton>
      </div>
      {pendingOverwrite !== null && (
        <NeuButton size="sm" variant="danger" onClick={() => void handleOverwrite()} disabled={busy}>
          {pendingOverwrite.kind === "restore"
            ? t("Přepsat server verzi {version} lokálními daty", { version: String(pendingOverwrite.version) })
            : t("Přepsat serverová data lokálními")}
        </NeuButton>
      )}
    </NeuCard>
  );
}

