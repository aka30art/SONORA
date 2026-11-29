"use client";
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import type { UiKey } from "@sonora/i18n";
import { AuthError, type PublicUser } from "./auth";
import { RUNTIME, browserAuth } from "./client";

/**
 * Account state for the UI.
 * - `disabled`: server runtime (`pnpm dev` / `pnpm start`) — no accounts, the studio is open as before.
 * - `setup`: static build with no account in this browser — only the one-time admin setup is shown.
 * - `login`: accounts exist, nobody signed in.
 * - `ready`: signed in; projects are scoped to `user`.
 */
export type AuthStatus = "loading" | "disabled" | "setup" | "login" | "ready";
interface AuthState {
  status: AuthStatus;
  user: PublicUser | null;
  setup(input: { username: string; password: string; confirm: string }): Promise<void>;
  login(username: string, password: string): Promise<void>;
  logout(): void;
  refresh(): Promise<void>;
}

const Ctx = createContext<AuthState | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<AuthStatus>(RUNTIME === "static" ? "loading" : "disabled");
  const [user, setUser] = useState<PublicUser | null>(null);

  const refresh = useCallback(async () => {
    if (RUNTIME !== "static") return;
    const auth = browserAuth();
    if (await auth.needsSetup()) { setUser(null); setStatus("setup"); return; }
    const me = await auth.currentUser();
    setUser(me);
    setStatus(me ? "ready" : "login");
  }, []);
  useEffect(() => { void refresh(); }, [refresh]);
  // Another tab signing in or out of this browser updates this one too.
  useEffect(() => {
    if (RUNTIME !== "static") return;
    const on = (e: StorageEvent) => { if (!e.key || e.key.startsWith("sonora:")) void refresh(); };
    window.addEventListener("storage", on);
    return () => window.removeEventListener("storage", on);
  }, [refresh]);

  const value = useMemo<AuthState>(() => ({
    status,
    user,
    refresh,
    async setup(input) { const u = await browserAuth().setupAdmin(input); setUser(u); setStatus("ready"); },
    async login(username, password) { const u = await browserAuth().login(username, password); setUser(u); setStatus("ready"); },
    logout() { browserAuth().logout(); setUser(null); setStatus("login"); },
  }), [status, user, refresh]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useAuth(): AuthState {
  const v = useContext(Ctx);
  if (!v) throw new Error("useAuth must be used inside <AuthProvider>.");
  return v;
}

/** Translation key for an account error; anything else falls back to the generic message. */
export function authErrorKey(e: unknown): UiKey | null {
  return e instanceof AuthError ? (`auth.err.${e.code}` as UiKey) : null;
}
