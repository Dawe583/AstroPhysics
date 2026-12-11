/** Typed fetch client for the AstroLab backend (cookie-session based, same-origin). */

const JSON_HEADERS = { "Content-Type": "application/json" } as const;

export class ApiError extends Error {
  readonly status: number;
  readonly body: unknown;

  constructor(status: number, body: unknown, message?: string) {
    super(message ?? `API error ${status}`);
    this.name = "ApiError";
    this.status = status;
    this.body = body;
    Object.setPrototypeOf(this, ApiError.prototype);
  }
}

export class NetworkError extends Error {
  constructor() {
    super("Server je nedostupný — aplikace funguje bez připojení.");
    this.name = "NetworkError";
    Object.setPrototypeOf(this, NetworkError.prototype);
  }
}

const REQUEST_TIMEOUT_MS = 10_000;
const MAX_ATTEMPTS = 3;
const RETRY_BASE_MS = 500;
const RETRY_MAX_MS = 5_000;

class RetryableError extends Error {
  readonly delayMs: number;
  readonly cause: unknown;

  constructor(delayMs: number, cause: unknown) {
    super("Retryable request failure");
    this.name = "RetryableError";
    this.delayMs = delayMs;
    this.cause = cause;
    Object.setPrototypeOf(this, RetryableError.prototype);
  }
}

function isAbortOrTimeout(err: unknown): boolean {
  return (
    err instanceof DOMException &&
    (err.name === "AbortError" || err.name === "TimeoutError")
  );
}

export function createTimeoutSignal(): { signal: AbortSignal; cleanup: () => void } {
  try {
    return { signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS), cleanup: () => undefined };
  } catch {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
    return { signal: controller.signal, cleanup: () => clearTimeout(timer) };
  }
}

function isSafeRead(init?: RequestInit): boolean {
  return (init?.method ?? "GET").toUpperCase() === "GET";
}

function isRetryableStatus(status: number): boolean {
  return status === 429 || status >= 500;
}

function retryAfterMs(response: Response): number | null {
  const value = response.headers?.get?.("Retry-After");
  if (!value) return null;
  const trimmed = value.trim();
  if (/^\d+$/.test(trimmed)) return Number(trimmed) * 1000;
  const timestamp = Date.parse(trimmed);
  if (Number.isNaN(timestamp)) return null;
  return Math.max(0, timestamp - Date.now());
}

function retryDelayMs(attempt: number, retryAfter: number | null): number | null {
  if (retryAfter !== null) return retryAfter <= RETRY_MAX_MS ? retryAfter : null;
  const ceiling = Math.min(RETRY_MAX_MS, RETRY_BASE_MS * 2 ** (attempt - 1));
  return Math.floor(Math.random() * ceiling);
}

function sleep(ms: number, signal?: AbortSignal | null): Promise<void> {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) {
      reject(new NetworkError());
      return;
    }
    const onAbort = () => {
      clearTimeout(timer);
      reject(new NetworkError());
    };
    const timer = setTimeout(() => {
      signal?.removeEventListener("abort", onAbort);
      resolve();
    }, ms);
    signal?.addEventListener("abort", onAbort, { once: true });
  });
}

async function attemptRequest<T>(
  path: string,
  init: RequestInit | undefined,
  attempt: number,
): Promise<T> {
  const timeout = init?.signal ? null : createTimeoutSignal();
  const signal = init?.signal ?? timeout?.signal;
  try {
    let response: Response;
    try {
      response = await fetch(path, {
        credentials: "same-origin",
        cache: "no-store",
        ...init,
        signal,
        headers: { ...JSON_HEADERS, ...init?.headers },
      });
    } catch {
      if (signal?.aborted) throw new NetworkError();
      throw new RetryableError(retryDelayMs(attempt, null) ?? 0, new NetworkError());
    }
    if (!response.ok) {
      let body: unknown = null;
      try {
        body = await response.json();
      } catch (err) {
        if (isAbortOrTimeout(err)) throw new NetworkError();
        body = null;
      }
      if (isRetryableStatus(response.status)) {
        const delay = retryDelayMs(attempt, retryAfterMs(response));
        if (delay !== null) throw new RetryableError(delay, new ApiError(response.status, body));
      }
      throw new ApiError(response.status, body);
    }
    if (response.status === 204) return undefined as T;
    try {
      return (await response.json()) as T;
    } catch (err) {
      if (isAbortOrTimeout(err)) throw new NetworkError();
      throw err;
    }
  } finally {
    timeout?.cleanup();
  }
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const maxAttempts = isSafeRead(init) ? MAX_ATTEMPTS : 1;
  for (let attempt = 1; ; attempt += 1) {
    try {
      return await attemptRequest<T>(path, init, attempt);
    } catch (err) {
      if (!(err instanceof RetryableError)) throw err;
      if (attempt >= maxAttempts) throw err.cause;
      await sleep(err.delayMs, init?.signal);
    }
  }
}

export interface UserResponse {
  email: string;
}

export interface SnapshotSaveResponse {
  slot: string;
  version: number;
  payload: unknown;
  created_at: string;
}

export interface SnapshotLatestResponse {
  slot: string;
  version: number;
  payload: unknown;
  created_at: string;
}

function messageOf(err: ApiError): string {
  if (typeof err.body === "object" && err.body !== null) {
    const detail = (err.body as { detail?: unknown }).detail;
    if (typeof detail === "string") return detail;
    if (Array.isArray(detail)) {
      const parts = detail
        .map((item) => {
          if (typeof item === "string") return item;
          if (typeof item === "object" && item !== null && "msg" in item && typeof item.msg === "string") return item.msg;
          return "";
        })
        .filter(Boolean);
      if (parts.length > 0) return parts.join("; ");
    }
  }
  return `Chyba ${err.status}`;
}

function encodeSlot(slot: string): string {
  return encodeURIComponent(slot);
}

export const api = {
  async register(email: string, password: string): Promise<UserResponse> {
    try {
      return await request<UserResponse>("/api/auth/register", {
        method: "POST",
        body: JSON.stringify({ email, password }),
      });
    } catch (err) {
      if (err instanceof ApiError) throw new ApiError(err.status, err.body, messageOf(err));
      throw err;
    }
  },

  async login(email: string, password: string): Promise<UserResponse> {
    try {
      return await request<UserResponse>("/api/auth/login", {
        method: "POST",
        body: JSON.stringify({ email, password }),
      });
    } catch (err) {
      if (err instanceof ApiError) throw new ApiError(err.status, err.body, messageOf(err));
      throw err;
    }
  },

  async logout(): Promise<void> {
    try {
      await request<void>("/api/auth/logout", { method: "POST" });
    } catch (err) {
      if (err instanceof NetworkError) throw err;
      throw err;
    }
  },

  async me(): Promise<UserResponse | null> {
    try {
      return await request<UserResponse>("/api/auth/me");
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) return null;
      throw err;
    }
  },

  async saveSnapshot(
    slot: string,
    baseVersion: number | null,
    payload: unknown,
  ): Promise<SnapshotSaveResponse> {
    return request<SnapshotSaveResponse>(`/api/workspace/${encodeSlot(slot)}`, {
      method: "PUT",
      body: JSON.stringify({ base_version: baseVersion, payload }),
    });
  },

  async latestSnapshot(slot: string): Promise<SnapshotLatestResponse | null> {
    try {
      return await request<SnapshotLatestResponse>(
        `/api/workspace/${encodeSlot(slot)}/latest`,
      );
    } catch (err) {
      if (err instanceof ApiError && err.status === 404) return null;
      throw err;
    }
  },

  conflictVersion(err: unknown): number | null {
    if (err instanceof ApiError && err.status === 409) {
      if (typeof err.body === "object" && err.body !== null) {
        const current = (err.body as { current_version?: unknown }).current_version;
        if (typeof current === "number") return current;
      }
    }
    return null;
  },

  quotaExceeded(err: unknown): boolean {
    if (err instanceof ApiError && err.status === 403) {
      if (typeof err.body === "object" && err.body !== null) {
        return (err.body as { detail?: unknown }).detail === "Too many slots";
      }
    }
    return false;
  },
};
