import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { RefObject } from "react";
import { toast } from "sonner";
import { NeuButton, NeuCard } from "@/components/ui";
import { cn } from "@/lib/cn";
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

type StatusMsg = { key: string; params?: Record<string, string> };

function detailString(body: unknown): string | null {
  if (typeof body !== "object" || body === null) return null;
  const detail = (body as { detail?: unknown }).detail;
  return typeof detail === "string" ? detail : null;
}

function detailItems(body: unknown): { loc: unknown; type: unknown }[] | null {
  if (typeof body !== "object" || body === null) return null;
  const detail = (body as { detail?: unknown }).detail;
  if (!Array.isArray(detail)) return null;
  return detail
    .filter((item) => typeof item === "object" && item !== null)
    .map((item) => ({
      loc: (item as { loc?: unknown }).loc,
      type: (item as { type?: unknown }).type,
    }));
}

function locHas(loc: unknown, needle: string): boolean {
  if (Array.isArray(loc)) {
    return loc.some((part) => typeof part === "string" && part.toLowerCase().includes(needle));
  }
  return typeof loc === "string" && loc.toLowerCase().includes(needle);
}

type FormErrors = {
  email?: StatusMsg;
  password?: StatusMsg;
  form?: StatusMsg;
};

const GENERIC_422: StatusMsg = { key: "Chyba {status}", params: { status: "422" } };

function passwordMessage(type: unknown): StatusMsg {
  if (type === "string_too_long") return { key: "Heslo je příliš dlouhé." };
  if (type === "string_too_short") return { key: "Nejméně 8 znaků." };
  return GENERIC_422;
}

function mapAuthError(err: unknown, mode: Mode): FormErrors {
  if (err instanceof NetworkError) {
    return { form: { key: "Server je nedostupný — aplikace funguje bez připojení." } };
  }
  if (err instanceof ApiError) {
    if (err.status === 422) {
      const items = detailItems(err.body) ?? [];
      const passwordTypes = items.filter((item) => locHas(item.loc, "password")).map((item) => item.type);
      const errors: FormErrors = {};
      if (passwordTypes.length > 0) {
        errors.password = passwordTypes.includes("string_too_long")
          ? passwordMessage("string_too_long")
          : passwordTypes.includes("string_too_short")
            ? passwordMessage("string_too_short")
            : GENERIC_422;
      }
      if (items.some((item) => locHas(item.loc, "email"))) {
        errors.email = { key: "Zkontrolujte zadaný e-mail." };
      }
      if (errors.email || errors.password) return errors;
      return { form: GENERIC_422 };
    }
    switch (err.status) {
      case 401:
        return { form: { key: "Přihlášení se nezdařilo — zkontrolujte e-mail a heslo." } };
      case 403:
        return mode === "register" && detailString(err.body) === "Registration is disabled"
          ? { form: { key: "Registrace je momentálně zakázaná." } }
          : { form: { key: "Chyba {status}", params: { status: String(err.status) } } };
      case 409:
        return { form: { key: "Účet s tímto e-mailem už existuje." } };
      case 429:
        return { form: { key: "Příliš mnoho pokusů — počkejte chvíli a zkuste to znovu." } };
      default:
        return { form: { key: "Chyba {status}", params: { status: String(err.status) } } };
    }
  }
  return { form: { key: "Operace se nezdařila." } };
}

type AuthInputProps = {
  id: string;
  name: string;
  label: string;
  type: "email" | "password";
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  autoComplete: string;
  autoCapitalize?: string;
  autoCorrect?: string;
  spellCheck?: boolean;
  error?: string;
  hint?: string;
  disabled?: boolean;
  inputRef?: RefObject<HTMLInputElement | null>;
};

function AuthInput({
  id, name, label, type, value, onChange, placeholder, autoComplete,
  autoCapitalize, autoCorrect, spellCheck, error, hint, disabled, inputRef,
}: AuthInputProps) {
  const hintId = hint ? `${id}-hint` : undefined;
  const errorId = error ? `${id}-error` : undefined;
  return (
    <div className="w-full" data-depth={0}>
      <label htmlFor={id} className="mb-2 block text-[13px] font-semibold text-[var(--nm-text)]">
        {label}
      </label>
      <div className={cn("nm-input relative flex items-center gap-2 pl-4", error && "nm-input-error", disabled && "opacity-60")}>
        <input
          ref={inputRef}
          id={id}
          name={name}
          type={type}
          value={value}
          placeholder={placeholder}
          autoComplete={autoComplete}
          autoCapitalize={autoCapitalize}
          autoCorrect={autoCorrect}
          spellCheck={spellCheck}
          required
          aria-required="true"
          aria-invalid={error ? true : undefined}
          aria-describedby={[hintId, errorId].filter(Boolean).join(" ") || undefined}
          aria-errormessage={errorId}
          disabled={disabled}
          onChange={(event) => onChange(event.target.value)}
          className="min-h-[46px] w-full bg-transparent py-3 pr-4 text-[16px] text-[var(--nm-text)] outline-none placeholder:text-[var(--nm-muted)] sm:text-sm"
        />
      </div>
      {hint && <p id={hintId} className="mt-2 text-xs text-[var(--nm-muted)]">{hint}</p>}
      {error && <p id={errorId} role="alert" className="mt-2 text-xs font-medium text-[var(--nm-red)]">{error}</p>}
    </div>
  );
}

function AuthSection({ onConnected }: { onConnected: (user: SessionUser) => void }) {
  const { t } = useI18n();
  const [mode, setMode] = useState<Mode>("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [errors, setErrors] = useState<FormErrors>({});
  const generationRef = useRef(0);
  const emailRef = useRef<HTMLInputElement>(null);
  const passwordRef = useRef<HTMLInputElement>(null);

  useLayoutEffect(() => () => {
    generationRef.current += 1;
  }, []);

  useEffect(() => {
    if (busy) return;
    if (errors.email) emailRef.current?.focus();
    else if (errors.password) passwordRef.current?.focus();
  }, [busy, errors]);

  const submit = async () => {
    if (busy) return;
    const invalid: FormErrors = {};
    if (!email.trim()) invalid.email = { key: "Zkontrolujte zadaný e-mail." };
    if (!password) invalid.password = { key: "Nejméně 8 znaků." };
    if (invalid.email || invalid.password) {
      setErrors(invalid);
      return;
    }
    const myGeneration = ++generationRef.current;
    const syncGeneration = getSyncGeneration();
    const isCurrent = () => myGeneration === generationRef.current && isGenerationCurrent(syncGeneration);
    setBusy(true);
    setErrors({});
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
      setErrors(mapAuthError(err, mode));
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
      <AuthInput
        id="auth-email"
        name="email"
        label={t("E-mail")}
        type="email"
        value={email}
        onChange={setEmail}
        placeholder={t("jmeno@example.com")}
        autoComplete="email"
        autoCapitalize="off"
        autoCorrect="off"
        spellCheck={false}
        error={errors.email ? t(errors.email.key, errors.email.params) : undefined}
        disabled={busy}
        inputRef={emailRef}
      />
      <AuthInput
        id="auth-password"
        name="password"
        label={t("Heslo")}
        type="password"
        value={password}
        onChange={setPassword}
        autoComplete={mode === "register" ? "new-password" : "current-password"}
        error={errors.password ? t(errors.password.key, errors.password.params) : undefined}
        hint={mode === "register" ? t("Nejméně 8 znaků.") : undefined}
        disabled={busy}
        inputRef={passwordRef}
      />
      {errors.form && (
        <p role="alert" className="text-xs font-medium text-[var(--nm-red)]">
          {t(errors.form.key, errors.form.params)}
        </p>
      )}
      <div className="flex items-center gap-3">
        <NeuButton type="submit" size="sm" disabled={busy}>
          {mode === "login" ? t("Přihlásit se") : t("Vytvořit účet")}
        </NeuButton>
        <button
          type="button"
          onClick={() => {
            setMode(mode === "login" ? "register" : "login");
            setErrors({});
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
  const [status, setStatus] = useState<StatusMsg | null>(null);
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
      setStatus({
        key: err instanceof NetworkError
          ? "Server je nedostupný — zůstáváte přihlášeni."
          : "Odhlášení se nezdařilo — zůstáváte přihlášeni.",
      });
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
        setStatus({ key: "Data uložena na server (verze {version}).", params: { version: String(result.version) } });
      } else if (result.reason === "conflict") {
        setPendingOverwrite(
          result.currentVersion === null
            ? { kind: "push" }
            : { kind: "restore", version: result.currentVersion },
        );
        setStatus(
          result.currentVersion === null
            ? { key: "Na serveru zatím nejsou pro tento účet uložená žádná data. Uložením se lokální data nahrají na server." }
            : { key: "Konflikt verzí — server má novější data (verze {version}).", params: { version: String(result.currentVersion) } },
        );
      } else if (result.reason === "too-large") {
        setStatus({ key: "Data přesahují limit 512\u00A0kB pro synchronizaci. Použijte export do souboru." });
      } else if (result.reason === "network") {
        setStatus({ key: "Server je nedostupný. Lokální data zůstávají beze změny." });
      } else if (result.reason === "unauthorized") {
        onUserChange(null);
        setStatus({ key: "Přihlášení vypršelo — přihlas se znovu. Lokální data zůstávají." });
      } else if (result.reason === "quota") {
        setStatus({ key: "Účet už má na serveru maximální počet slotů. Nové úložiště „main“ nelze vytvořit — smažte nepoužívaný slot na serveru mimo tuto aplikaci (přes API) a zkuste uložení znovu. Lokální data zůstávají beze změny." });
      } else if (result.reason === "error") {
        setStatus(result.status !== undefined ? { key: "Chyba {status}", params: { status: String(result.status) } } : { key: result.message || "Uložení na server se nezdařilo." });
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
      setStatus({ key: "Obnova zrušena — lokální data zůstávají beze změny." });
      return;
    }
    setBusy(true);
    try {
      const result = await pullLatest();
      if (!isCurrent(myGeneration)) return;
      if (result.ok) {
        if (result.applied) {
          setPendingOverwrite(null);
          setStatus({ key: "Data obnovena ze serveru (verze {version}).", params: { version: String(result.version) } });
        } else {
          setStatus({ key: "Na serveru zatím nejsou žádná data." });
        }
      } else if (result.reason === "network") {
        setStatus({ key: "Server je nedostupný. Lokální data zůstávají beze změny." });
      } else if (result.reason === "unauthorized") {
        onUserChange(null);
        setStatus({ key: "Přihlášení vypršelo — přihlas se znovu. Lokální data zůstávají." });
      } else if (result.reason === "error") {
        setStatus(result.status !== undefined ? { key: "Chyba {status}", params: { status: String(result.status) } } : { key: result.message || "Stažení ze serveru se nezdařilo." });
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
      setStatus({ key: "Přepsání zrušeno — lokální i serverová data zůstávají." });
      return;
    }
    if (!backupBeforeRestore()) {
      setStatus({ key: "Zálohu místních dat před přepsáním serveru se nepodařilo uložit; přepsání serveru bylo zrušeno." });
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
    status && status.key ? (
      <p role="status" className="text-xs text-[var(--nm-muted)]">
        {t(status.key, status.params)}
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

