# API Reference — Client (TypeScript)

Typed fetch helper pro workspace sync a autentizaci. Definován v `webapp/src/lib/sync/`.

## Struktura

```
webapp/src/lib/sync/
├── client.ts    — HTTP requesty, ApiError/NetworkError
├── auth.ts      — createAccount, signIn, signOut, fetchSession
├── syncStore.ts — pushSnapshot, pullLatest, konfliktní resolution
```

## Exportované funkce

### Autentizace

#### `createAccount(email, password)`
*Zaregistruje nového uživatele.*

```ts
async createAccount(email: string, password: string): Promise<SessionUser>
```

**Throws:** `ApiError` (status, detail) | `NetworkError`.

---

#### `signIn(email, password)`
*Přihláší se.*

```ts
async signIn(email: string, password: string): Promise<SessionUser>
```

**Throws:** stejné jako createAccount.

---

#### `signOut()`
*Odhlásí se.*

```ts
async signOut(): Promise<void>
```

**Throws:** NetworkError, ApiError (pokud server shodil 204).

---

#### `fetchSession()`
*Vyžádá si aktuálně přihlášeného uživatele.*

```ts
async fetchSession(): Promise<SessionUser | null>
```

**Returns:** `null` pokud neautentizováno, jinak `{ email }`.

---

### Sync Store

#### `pullLatest()`
*Stáhne nejnovější snapshot ze serveru (ruční).

```ts
async pullLatest(): Promise<PullResult>
```

**Typ:**
```ts
type PullResult = { ok: true; applied: boolean; version: number | null } | SyncFailure
```

- `ok: true` + `applied: false` => slot neexistuje (`version: null`).
- `ok: true` + `applied: true` => aplikace proběhla (`version` uložena).
- `ok: false` => chyba (viz SyncFailure níže).

---

#### `pushSnapshot()`
*Uloží aktuální lokální stav na server (ruční).

```ts
async pushSnapshot(): Promise<PushResult>
```

**Typ:**
```ts
type PushResult = { ok: true; version: number } | SyncFailure
```

---

#### `resetSyncState()`
*Vyresetuje lokální počítadlo generací (voláno při úspěšné operaci).

```ts
resetSyncState(): void
```

---

#### `SyncFailure` union
```ts
type SyncFailure =
  | { ok: false; reason: "conflict"; currentVersion: number | null }
  | { ok: false; reason: "too-large" }
  | { ok: false; reason: "network" }
  | { ok: false; reason: "unauthorized" }
  | { ok: false; reason: "error"; message: string }
```

## Interní nástroje

### `api` objekt
Všechny veřejné funkce jsou baleny do `api` pro udržování kompaktního API.

### Nastavení

- **Base URL:** relativní URL (`/api/...`) – stejné jméno hostitele.
- **Credentials:** `same-origin` (pošle cookies).
- **Content-Type:** `application/json`.
- **Timeout:** síťová chyba chycena v klientovi.
