/** Account/session UI wiring for workspace sync. */

import { api } from "./client";

export interface SessionUser {
  email: string;
}

export async function fetchSession(): Promise<SessionUser | null> {
  return api.me();
}

export async function createAccount(
  email: string,
  password: string,
): Promise<SessionUser> {
  return api.register(email, password);
}

export async function signIn(
  email: string,
  password: string,
): Promise<SessionUser> {
  return api.login(email, password);
}

export async function signOut(): Promise<void> {
  await api.logout();
}
