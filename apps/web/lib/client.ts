"use client";
import type { Project, PromptVersion } from "@sonora/blueprint";
import { BrowserRepository } from "./browser-store";
import { createAuth, type Auth } from "./auth";
import { createService, type ClientCommand, type SessionView, type StudioService } from "./service";

/**
 * How the UI talks to the studio engine.
 * - `server` runtime (`pnpm dev` / `pnpm start`): HTTP to the Next.js API, which
 *   runs the engine against the JSON file store. A RuleViolation comes back as 422.
 * - `static` runtime (GitHub Pages): the same service runs in the browser against
 *   localStorage. A RuleViolation is thrown directly.
 * Either way the UI receives an `Error` with the rule's message and nothing is applied.
 */
export const RUNTIME: "server" | "static" = process.env.NEXT_PUBLIC_SONORA_RUNTIME === "static" ? "static" : "server";
export const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

export type ProjectSummary = Project & { versionCount: number };
export type ProjectDetail = NonNullable<Awaited<ReturnType<StudioService["projectDetail"]>>>;
export type StartInput = Parameters<StudioService["startSession"]>[0];

export interface SonoraClient {
  listProjects(): Promise<ProjectSummary[]>;
  projectDetail(id: string): Promise<ProjectDetail | null>;
  updateProject(id: string, patch: Partial<Pick<Project, "name" | "tags" | "status" | "notes">>): Promise<Project | null>;
  /** Deletes the project with its sessions and versions; null if it was not found. */
  deleteProject(id: string): Promise<{ deleted: string } | null>;
  startSession(input: StartInput): Promise<SessionView>;
  getSessionView(id: string): Promise<SessionView | null>;
  runCommand(sessionId: string, cmd: ClientCommand): Promise<SessionView>;
  recordCopy(versionId: string): Promise<PromptVersion | null>;
  addGenerationNote(versionId: string, note: { text: string; rating?: number; symptoms?: string[] }): Promise<PromptVersion | null>;
}

async function http<T>(path: string, init?: { method?: string; body?: unknown }): Promise<T | null> {
  const res = await fetch(`${BASE_PATH}${path}`, {
    method: init?.method ?? "GET",
    ...(init?.body !== undefined ? { headers: { "content-type": "application/json" }, body: JSON.stringify(init.body) } : {}),
  });
  if (res.status === 404) return null;
  const data = (await res.json().catch(() => ({}))) as { error?: string; code?: string };
  // The API's 422 carries the RuleViolation message verbatim ("[code] message"), so both runtimes show the same text.
  if (res.status === 422) throw Object.assign(new Error(data.error ?? "Rejected."), { name: "RuleViolation", code: data.code });
  if (!res.ok) throw new Error(data.error ?? `Request failed (${res.status}).`);
  return data as T;
}

const must = <T,>(v: T | null, what: string): T => { if (v === null) throw new Error(`${what} not found.`); return v; };

export const httpClient: SonoraClient = {
  listProjects: async () => (await http<ProjectSummary[]>("/api/projects")) ?? [],
  projectDetail: (id) => http(`/api/projects/${encodeURIComponent(id)}`),
  updateProject: (id, patch) => http(`/api/projects/${encodeURIComponent(id)}`, { method: "PATCH", body: patch }),
  deleteProject: (id) => http(`/api/projects/${encodeURIComponent(id)}`, { method: "DELETE" }),
  startSession: async (input) => must(await http<SessionView>("/api/sessions", { method: "POST", body: input }), "Project"),
  getSessionView: (id) => http(`/api/sessions/${encodeURIComponent(id)}`),
  runCommand: async (id, cmd) => must(await http<SessionView>(`/api/sessions/${encodeURIComponent(id)}/commands`, { method: "POST", body: cmd }), "Session"),
  recordCopy: (id) => http(`/api/versions/${encodeURIComponent(id)}/copy`, { method: "POST" }),
  addGenerationNote: (id, note) => http(`/api/versions/${encodeURIComponent(id)}/notes`, { method: "POST", body: note }),
};

let local: StudioService | null = null;
let localRepo: BrowserRepository | null = null;
let localAuth: Auth | null = null;
function repo(): BrowserRepository {
  if (!localRepo) localRepo = new BrowserRepository(window.localStorage);
  return localRepo;
}
/** Browser accounts (static build only). Projects are scoped to the account signed in on this browser. */
export function browserAuth(): Auth {
  if (!localAuth) localAuth = createAuth({ repo: repo(), storage: window.localStorage });
  return localAuth;
}
function localService(): StudioService {
  if (!local) local = createService(repo, { owner: () => browserAuth().signedInId() });
  return local;
}

export const browserClient: SonoraClient = {
  listProjects: () => localService().listProjects(),
  projectDetail: (id) => localService().projectDetail(id),
  updateProject: (id, patch) => localService().updateProject(id, patch),
  deleteProject: (id) => localService().deleteProject(id),
  startSession: (input) => localService().startSession(input),
  getSessionView: (id) => localService().getSessionView(id),
  runCommand: (id, cmd) => localService().runCommand(id, cmd),
  recordCopy: (id) => localService().recordCopy(id),
  addGenerationNote: (id, note) => localService().addGenerationNote(id, note),
};

export const client: SonoraClient = RUNTIME === "static" ? browserClient : httpClient;

export const errorMessage = (e: unknown) => (e instanceof Error ? e.message : "Something went wrong.");
