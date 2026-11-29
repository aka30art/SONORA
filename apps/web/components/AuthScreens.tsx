"use client";
import { useState, type FormEvent, type ReactNode } from "react";
import type { UiKey } from "@sonora/i18n";
import { authErrorKey, useAuth } from "@/lib/auth-context";
import { errorMessage } from "@/lib/client";
import { useI18n } from "@/lib/i18n";

/** Shows the one-time admin setup or the sign-in screen until someone is signed in (static build only). */
export function AuthGate({ children }: { children: ReactNode }) {
  const { status, user } = useAuth();
  const { t } = useI18n();
  if (status === "disabled") return <>{children}</>;
  if (status === "loading") return <p className="text-sm text-steel" data-testid="auth-loading">{t("auth.loading")}</p>;
  if (status === "setup") return <SetupScreen />;
  if (status === "login" || !user) return <LoginScreen />;
  // Re-mount the studio per account so nothing from the previous account stays on screen.
  return <div key={user.id} className="contents">{children}</div>;
}

/** Keeps the error as a key (or raw engine text) so it follows a language switch. */
function useFormError() {
  const { t, m } = useI18n();
  const [err, setErr] = useState<{ key: UiKey | null; raw: string } | null>(null);
  const show = (e: unknown) => setErr({ key: authErrorKey(e), raw: errorMessage(e) });
  const error = err ? (err.key ? t(err.key) : m(err.raw)) : null;
  return { error, setError: (_: null) => setErr(null), show };
}

export function Field({ label, testId, type = "text", value, onChange, autoComplete }: { label: string; testId: string; type?: string; value: string; onChange: (v: string) => void; autoComplete?: string }) {
  return (
    <label className="block space-y-1">
      <span className="eyebrow">{label}</span>
      <input className="input" type={type} value={value} onChange={(e) => onChange(e.target.value)} data-testid={testId} autoComplete={autoComplete} required />
    </label>
  );
}

function Card({ eyebrow, title, intro, children, testId }: { eyebrow: string; title: string; intro: ReactNode; children: ReactNode; testId: string }) {
  const { t } = useI18n();
  return (
    <div className="mx-auto max-w-md py-6" data-testid={testId}>
      <section className="panel space-y-4 p-6">
        <div>
          <div className="eyebrow">{eyebrow}</div>
          <h1 className="mt-1 text-xl font-semibold tracking-tight">{title}</h1>
        </div>
        <div className="space-y-2 text-sm text-steel">{intro}</div>
        {children}
      </section>
      <p className="mt-3 text-xs text-steel" data-testid="auth-note">{t("auth.note")}</p>
    </div>
  );
}

function SetupScreen() {
  const { t } = useI18n();
  const { setup } = useAuth();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [busy, setBusy] = useState(false);
  const { error, setError, show } = useFormError();
  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true); setError(null);
    try { await setup({ username, password, confirm }); } catch (err) { show(err); setBusy(false); }
  }
  return (
    <Card testId="setup-screen" eyebrow={t("auth.setup.eyebrow")} title={t("auth.setup.title")} intro={<><p>{t("auth.setup.explain")}</p><p>{t("auth.setup.existing")}</p></>}>
      <form className="space-y-3" onSubmit={(e) => void submit(e)}>
        <Field label={t("auth.username")} testId="setup-username" value={username} onChange={setUsername} autoComplete="username" />
        <Field label={t("auth.password")} testId="setup-password" type="password" value={password} onChange={setPassword} autoComplete="new-password" />
        <Field label={t("auth.confirm")} testId="setup-confirm" type="password" value={confirm} onChange={setConfirm} autoComplete="new-password" />
        <p className="text-xs text-steel">{t("auth.rules")}</p>
        {error && <p className="text-sm text-error" role="alert" data-testid="auth-error">{error}</p>}
        <button className="btn btn-primary w-full justify-center" type="submit" disabled={busy} data-testid="setup-submit">{busy ? t("auth.working") : t("auth.setup.submit")}</button>
      </form>
    </Card>
  );
}

function LoginScreen() {
  const { t } = useI18n();
  const { login } = useAuth();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const { error, setError, show } = useFormError();
  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true); setError(null);
    try { await login(username, password); } catch (err) { show(err); setPassword(""); setBusy(false); }
  }
  return (
    <Card testId="login-screen" eyebrow={t("auth.login.eyebrow")} title={t("auth.login.title")} intro={<p>{t("auth.login.explain")}</p>}>
      <form className="space-y-3" onSubmit={(e) => void submit(e)}>
        <Field label={t("auth.username")} testId="login-username" value={username} onChange={setUsername} autoComplete="username" />
        <Field label={t("auth.password")} testId="login-password" type="password" value={password} onChange={setPassword} autoComplete="current-password" />
        {error && <p className="text-sm text-error" role="alert" data-testid="auth-error">{error}</p>}
        <button className="btn btn-primary w-full justify-center" type="submit" disabled={busy} data-testid="login-submit">{busy ? t("auth.working") : t("auth.login.submit")}</button>
      </form>
    </Card>
  );
}
