"use client";
import { useCallback, useEffect, useState, type FormEvent } from "react";
import { HTML_LANG, type Locale, type UiKey } from "@sonora/i18n";
import type { PublicUser } from "@/lib/auth";
import { authErrorKey, useAuth } from "@/lib/auth-context";
import { browserAuth, errorMessage } from "@/lib/client";
import { useI18n } from "@/lib/i18n";
import { Section, Tag } from "./bits";
import { ConfirmButton } from "./Confirm";
import { Field } from "./AuthScreens";

const fmt = (iso: string, l: Locale) => new Date(iso).toLocaleDateString(HTML_LANG[l], { timeZone: "Europe/London", dateStyle: "medium" });

/** Administration: list, add, edit and remove the accounts of this browser. Admin only. */
export function AdminView() {
  const { status, user } = useAuth();
  const { t } = useI18n();
  if (status === "disabled") return <Notice testId="admin-server-only" title={t("admin.eyebrow")} body={t("admin.serverOnly")} />;
  if (!user) return null;
  if (user.role !== "admin") return <Notice testId="admin-denied" title={t("admin.denied.title")} body={t("admin.denied.body")} />;
  return <Users me={user} />;
}

function Notice({ title, body, testId }: { title: string; body: string; testId: string }) {
  return (
    <div className="panel max-w-xl space-y-2 p-6" data-testid={testId}>
      <h1 className="text-lg font-semibold">{title}</h1>
      <p className="text-sm text-steel">{body}</p>
    </div>
  );
}

function Users({ me }: { me: PublicUser }) {
  const { t, m, locale } = useI18n();
  const { refresh } = useAuth();
  const [users, setUsers] = useState<PublicUser[] | null>(null);
  // Kept as a key + params so the message follows a language switch.
  const [message, setMessage] = useState<{ tone: "ok" | "error"; key?: UiKey; name?: string; raw?: string } | null>(null);
  const [editing, setEditing] = useState<string | null>(null);
  const fail = useCallback((e: unknown) => { const k = authErrorKey(e); setMessage(k ? { tone: "error", key: k } : { tone: "error", raw: errorMessage(e) }); }, []);
  const load = useCallback(async () => { try { setUsers(await browserAuth().listUsers()); } catch (e) { fail(e); } }, [fail]);
  useEffect(() => { void load(); }, [load]);

  const admins = (users ?? []).filter((u) => u.role === "admin").length;
  async function remove(u: PublicUser) {
    try {
      await browserAuth().removeUser(u.id);
      setMessage({ tone: "ok", key: "admin.removed", name: u.username });
      await load();
    } catch (e) { fail(e); }
  }

  return (
    <div className="space-y-5" data-testid="admin">
      <Section eyebrow={t("admin.eyebrow")} title={t("admin.title")}>
        <p className="mb-4 text-sm text-steel">{t("admin.explain")}</p>
        {message && <p className={`mb-3 text-sm ${message.tone === "error" ? "text-error" : "text-bone"}`} role={message.tone === "error" ? "alert" : "status"} data-testid="admin-message">{message.key ? t(message.key, { name: message.name ?? "" }) : m(message.raw)}</p>}
        {!users ? <p className="text-sm text-steel">{t("auth.loading")}</p> : (
          <ul className="divide-y divide-graphite-raised rounded-lg border border-graphite-raised">
            {users.map((u) => (
              <li key={u.id} className="space-y-3 p-3" data-testid={`user-${u.username}`}>
                <div className="flex flex-wrap items-center gap-3">
                  <span className="mono text-sm" data-testid="user-name">{u.username}</span>
                  <Tag tone={u.role === "admin" ? "bone" : "steel"}>{t(u.role === "admin" ? "admin.role.admin" : "admin.role.user")}</Tag>
                  {u.id === me.id && <span className="text-xs text-steel">({t("admin.you")})</span>}
                  <span className="text-xs text-steel">{t("admin.created", { date: fmt(u.createdAt, locale) })}</span>
                  <div className="ml-auto flex flex-wrap items-center gap-2">
                    {editing !== u.id && <button type="button" className="btn btn-ghost py-1 text-xs" onClick={() => { setEditing(u.id); setMessage(null); }} data-testid="edit-user">{t("admin.edit")}</button>}
                    {u.role === "admin" && admins <= 1
                      ? <span className="text-xs text-steel" data-testid="last-admin">{t("admin.lastAdmin")}</span>
                      : <ConfirmButton testId="remove-user" label={t("admin.remove")} confirmLabel={t("admin.removeYes")} question={t("admin.removeConfirm", { name: u.username })} onConfirm={() => remove(u)} />}
                  </div>
                </div>
                {editing === u.id && (
                  <EditUser user={u} onCancel={() => setEditing(null)} onError={fail}
                    onSaved={async (saved) => { setEditing(null); setMessage({ tone: "ok", key: "admin.saved", name: saved.username }); await load(); if (saved.id === me.id) await refresh(); }} />
                )}
              </li>
            ))}
          </ul>
        )}
      </Section>
      <AddUser onAdded={async (u) => { setMessage({ tone: "ok", key: "admin.added", name: u.username }); await load(); }} onError={fail} />
    </div>
  );
}

function AddUser({ onAdded, onError }: { onAdded: (u: PublicUser) => Promise<void>; onError: (e: unknown) => void }) {
  const { t } = useI18n();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    try {
      const u = await browserAuth().addUser({ username, password });
      setUsername(""); setPassword("");
      await onAdded(u);
    } catch (err) { onError(err); } finally { setBusy(false); }
  }
  return (
    <Section eyebrow={t("admin.eyebrow")} title={t("admin.add.title")}>
      <form className="grid gap-3 md:grid-cols-[1fr_1fr_auto] md:items-end" onSubmit={(e) => void submit(e)} data-testid="add-user-form">
        <Field label={t("auth.username")} testId="add-username" value={username} onChange={setUsername} autoComplete="off" />
        <Field label={t("auth.password")} testId="add-password" type="password" value={password} onChange={setPassword} autoComplete="new-password" />
        <button className="btn btn-primary justify-center" type="submit" disabled={busy} data-testid="add-user">{busy ? t("auth.working") : t("admin.add.submit")}</button>
        <p className="text-xs text-steel md:col-span-3">{t("auth.rules")}</p>
      </form>
    </Section>
  );
}

function EditUser({ user, onSaved, onCancel, onError }: { user: PublicUser; onSaved: (u: PublicUser) => Promise<void>; onCancel: () => void; onError: (e: unknown) => void }) {
  const { t } = useI18n();
  const [username, setUsername] = useState(user.username);
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    try { await onSaved(await browserAuth().editUser(user.id, { username, ...(password ? { password } : {}) })); }
    catch (err) { onError(err); } finally { setBusy(false); }
  }
  return (
    <form className="grid gap-3 md:grid-cols-[1fr_1fr_auto_auto] md:items-end" onSubmit={(e) => void submit(e)} data-testid="edit-user-form">
      <Field label={t("auth.username")} testId="edit-username" value={username} onChange={setUsername} autoComplete="off" />
      <label className="block space-y-1">
        <span className="eyebrow">{t("admin.newPassword")}</span>
        <input className="input" type="password" value={password} onChange={(e) => setPassword(e.target.value)} data-testid="edit-password" autoComplete="new-password" />
      </label>
      <button className="btn btn-primary justify-center" type="submit" disabled={busy} data-testid="save-user">{busy ? t("auth.working") : t("admin.save")}</button>
      <button className="btn btn-ghost justify-center" type="button" onClick={onCancel} data-testid="cancel-edit">{t("admin.cancel")}</button>
    </form>
  );
}
