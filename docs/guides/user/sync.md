# Workspace Sync

Workspace sync je volitelná funkce, která ukládá lokální stav dashboardu na server a zpětně ho obnovuje na jiném zařízení.

## Co to dělá

1. **Uživatelský účet** — registrace, přihlášení, odhlášení (e-mail + heslo).
2. **Ruční ukládání** - tlačítko „Uložit na server" (push).
3. **Ruční obnova** - tlačítko „Obnovit ze serveru" (pull).
4. **Konflikty** — verze založená detekce a možnost restore/push.
5. **Offline režim** — všechna data fungují bez připojení (localStorage).

## Workflow

### První návštěva

1. Otevři **Nastavení** → **Účet AstroLab**.
2. Klikni **Připojit k serveru**.
3. Vyber **Registrace** nebo **Přihlášení**.
4. Zadej e-mail a heslo (při registraci min. 8 znaků). Server vyžaduje e-mail ve tvaru jmeno@domena.cz (včetně tečky v doméně, nejvýše 255 znaků).
5. Po úspěšném přihlášení se zobrazí „Připojeno".

### Synchronizace

1. V Nastavení je tlačítko **Uložit na server** — uloží aktuální stav.
2. Tlačítko **Obnovit ze serveru** — stáhne poslední snapshot.
3. Pokud se na serveru změnilo jiným zařízením, objeví se **konflikt** (409).
4. Vyber: **Obnovit** (přepsat lokální) nebo **Uložit** (přepsat serverovou verzi).

## Formát dat

Stav je JSON objekt (max 512 KB):

```json
{
  "weeks": [],
  "projects": [],
  "notes": [],
  "tasks": [],
  "resources": [],
  "roadmap": [],
  "dark": false,
  "monthlyGoals": [],
  "habits": [],
  "diary": [],
  "library": [],
  "observations": [],
  "schemaVersion": 3
}
```

## Konfliktní resolution

- Každý snapshot má `version` (monotónně rostoucí).
- Při `PUT /{slot}` se odesílá `base_version`.
- Pokud `base_version != current.version`, server vrátí `409 Conflict` s `current_version`.
- Klient pak může:
  - **Obnovit** — stáhnout `current_version` a přepsat lokální data.
  - **Uložit** — zvýšit `base_version` na `current_version` a odeslat znovu.

## Bezpečnost

- Hesla: Argon2id.
- Session token: SHA-256 hash v DB (raw token se neukládá).
- Cookie: `HttpOnly`, `SameSite=Lax`; `Secure` jen když je proměnná `COOKIE_SECURE` zapnutá (výchozí stav je zapnuto, vypne ji nastavení `COOKIE_SECURE=false`).
- Registrace je ve výchozím stavu `false` (env `REGISTRATION_ENABLED`).

## Omezení

- Server musí být dostupný (stejné jméno hostitele).
- Při vypnutí serveru se zobrazí „Server je nedostupný — aplikace funguje bez připojení."
- Na serveru se uchovává nejvýše 100 nejnovějších verzí na slot; starší verze se mažou při uložení nové verze. Slot, který se od nasazení neukládal, může dočasně obsahovat více než 100 verzí. Historie (GET /{slot}/history) vrací nejvýše 100 položek (parametr limit, výchozí 20).
- Max 512 KB payload.
