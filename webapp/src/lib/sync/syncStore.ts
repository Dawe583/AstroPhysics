/** Workspace sync store: manual remote snapshot push/pull for the dashboard state. */

import { exportState, importState } from "@/store";
import { api, ApiError, NetworkError } from "./client";

export const SYNC_SLOT = "main";
export const MAX_REMOTE_BYTES = 512 * 1024;

export type SyncFailure =
  | { ok: false; reason: "conflict"; currentVersion: number | null }
  | { ok: false; reason: "too-large" }
  | { ok: false; reason: "quota" }
  | { ok: false; reason: "network" }
  | { ok: false; reason: "unauthorized" }
  | { ok: false; reason: "error"; message: string; status?: number };

export type PushResult = { ok: true; version: number } | SyncFailure;
export type PullResult =
  | { ok: true; applied: boolean; version: number | null }
  | SyncFailure;

let remoteVersion: number | null = null;
let generation = 0;

export function cancelPendingSync(): void {
  generation += 1;
}

export function resetSyncState(): void {
  cancelPendingSync();
  remoteVersion = null;
}

export function getSyncGeneration(): number {
  return generation;
}

export function isGenerationCurrent(myGeneration: number): boolean {
  return myGeneration === generation;
}

function failureOf(err: unknown, fallback: string): SyncFailure {
  if (err instanceof NetworkError) return { ok: false, reason: "network" };
  if (err instanceof ApiError) {
    if (err.status === 401) return { ok: false, reason: "unauthorized" };
    return { ok: false, reason: "error", message: `Chyba ${err.status}`, status: err.status };
  }
  return { ok: false, reason: "error", message: fallback };
}

export async function pullLatest(): Promise<PullResult> {
  const myGeneration = generation;
  let remote;
  try {
    remote = await api.latestSnapshot(SYNC_SLOT);
  } catch (err) {
    if (!isGenerationCurrent(myGeneration)) return { ok: false, reason: "error", message: "" };
    return failureOf(err, "Stažení ze serveru se nezdařilo.");
  }
  if (!isGenerationCurrent(myGeneration)) return { ok: false, reason: "error", message: "" };
  if (remote === null) {
    remoteVersion = null;
    return { ok: true, applied: false, version: null };
  }
  try {
    const json = JSON.stringify(remote.payload);
    if (!isGenerationCurrent(myGeneration)) return { ok: false, reason: "error", message: "" };
    // The importer validates first, then writes and verifies the sole recovery copy.
    const result = importState(json, {
      replace: true,
      backupErrorKey: "Zálohu místních dat před obnovením se nepodařilo uložit; obnovení ze serveru bylo zrušeno.",
    });
    if (!result.ok) {
      return {
        ok: false,
        reason: "error",
        message: result.error ?? "Data na serveru mají neplatný formát.",
      };
    }
    remoteVersion = remote.version;
    return { ok: true, applied: true, version: remote.version };
  } catch (err) {
    if (!isGenerationCurrent(myGeneration)) return { ok: false, reason: "error", message: "" };
    return failureOf(err, "Stažení ze serveru se nezdařilo.");
  }
}

export async function pushSnapshot(): Promise<PushResult> {
  const myGeneration = generation;
  let parsedPayload: unknown;
  try {
    const json = exportState();
    try {
      parsedPayload = JSON.parse(json);
    } catch {
      return { ok: false, reason: "error", message: "Lokální data nelze serializovat." };
    }
    const compact = JSON.stringify(parsedPayload);
    if (new TextEncoder().encode(compact).byteLength > MAX_REMOTE_BYTES) {
      return { ok: false, reason: "too-large" };
    }
    const saved = await api.saveSnapshot(SYNC_SLOT, remoteVersion, parsedPayload);
    if (!isGenerationCurrent(myGeneration)) {
      return { ok: false, reason: "error", message: "" };
    }
    remoteVersion = saved.version;
    return { ok: true, version: saved.version };
  } catch (err) {
    if (!isGenerationCurrent(myGeneration)) return { ok: false, reason: "error", message: "" };
    if (err instanceof ApiError && err.status === 409) {
      return { ok: false, reason: "conflict", currentVersion: api.conflictVersion(err) };
    }
    if (err instanceof ApiError && err.status === 413) {
      return { ok: false, reason: "too-large" };
    }
    if (api.quotaExceeded(err)) return { ok: false, reason: "quota" };
    return failureOf(err, "Uložení na server se nezdařilo.");
  }
}

export async function restoreRemoteAfterConflict(version: number | null): Promise<void> {
  remoteVersion = version;
}
