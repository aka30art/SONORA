import { RuleViolation, replay, type CategoryId, type Project, type PromptVersion, type SessionState } from "@sonora/blueprint";
import { blueprintView, type BlueprintSectionView, type QcReport } from "@sonora/prompt-compiler";
import { planNext } from "@sonora/question-engine";
import { dispatch, defaultEnv, newSession, type Command, type StudioSession } from "@sonora/studio-engine";
import { canCopy, verifyStylePrompt } from "@sonora/verifier";
import type { Repository, SessionRecord } from "./repository";

export type ClientCommand =
  | Exclude<Command, { type: "NEW_BEAT" } | { type: "PROMPT_REFINEMENT" } | { type: "PROMPT_VARIATIONS" } | { type: "PROMOTE_VARIATION" } | { type: "SUNO_PROMPT" }>
  | { type: "SUNO_PROMPT" }
  | { type: "PROMPT_REFINEMENT"; parentVersionId: string; symptoms: string[]; note?: string }
  | { type: "PROMPT_VARIATIONS"; parentVersionId: string; categories: CategoryId[]; count: number }
  | { type: "PROMOTE_VARIATION"; versionId: string };

export interface SessionView {
  session: SessionState;
  project: Project;
  versions: PromptVersion[];
  blueprint: BlueprintSectionView[];
  lastDelivery: SessionRecord["lastDelivery"] | null;
  plan: { questionsAsked: number; max: 15; nextReason: string | null; stop?: string };
  qc?: QcReport;
  message?: string;
  variations?: PromptVersion[];
  pendingRefinement?: StudioSession["meta"]["pendingRefinement"];
}

/**
 * The studio service: projects, sessions, commands and versions over any
 * `Repository`. Pure TypeScript with no Node imports, so the same code runs
 * behind the Next.js API (JSON file store) and in the browser on GitHub Pages
 * (localStorage). Every change still goes through `dispatch` → `applyEvent`,
 * which throws `RuleViolation` for anything the master prompt forbids.
 */
export interface ServiceOptions {
  /**
   * Signed-in account id (static build with browser accounts). When given, every project,
   * session and version is scoped to that owner; `null` means nobody is signed in and nothing is visible.
   * Omitted on the server runtime, where projects are not scoped.
   */
  owner?: () => string | null;
}

export function createService(getRepo: () => Repository, options: ServiceOptions = {}) {
  const repository = getRepo;
  const now = () => new Date().toISOString();
  const scoped = typeof options.owner === "function";
  const visible = (p: Project | null): Project | null => {
    if (!p) return null;
    if (!scoped) return p;
    const who = options.owner!();
    return who !== null && p.ownerId === who ? p : null;
  };
  /** Project by id, only if the signed-in account may see it. */
  const ownProject = async (id: string) => visible(await repository().getProject(id));

  function toStudio(r: SessionRecord): StudioSession {
    return { state: replay(r.events), events: r.events, meta: r.meta };
  }

  async function view(r: SessionRecord, extra: Partial<SessionView> = {}): Promise<SessionView> {
    const repo = repository();
    const state = replay(r.events);
    const project = (await repo.getProject(r.projectId))!;
    const versions = await repo.listVersions(r.projectId);
    const plan = planNext(state);
    return {
      session: state, project, versions, blueprint: blueprintView(state), lastDelivery: r.lastDelivery ?? null,
      plan: { questionsAsked: state.questionsAsked, max: 15, nextReason: state.openQuestion?.reason ?? plan.reason, ...(plan.stop ? { stop: plan.stop } : {}) },
      ...(r.meta.pendingRefinement ? { pendingRefinement: r.meta.pendingRefinement } : {}),
      ...extra,
    };
  }

  async function createProject(name: string): Promise<Project> {
    const t = now();
    let ownerId: string | undefined;
    if (scoped) {
      const who = options.owner!();
      if (!who) throw new RuleViolation("invalid-command", "Please sign in first.");
      ownerId = who;
    }
    const p: Project = { id: defaultEnv.id("prj"), name: name.trim() || "Untitled beat", tags: [], status: "Idea", notes: "", createdAt: t, updatedAt: t, sessionIds: [], ...(ownerId ? { ownerId } : {}) };
    await repository().saveProject(p);
    return p;
  }

  async function updateProject(id: string, patch: Partial<Pick<Project, "name" | "tags" | "status" | "notes">>) {
    const repo = repository();
    const p = await ownProject(id);
    if (!p) return null;
    const next = { ...p, ...patch, updatedAt: now() };
    await repo.saveProject(next);
    return next;
  }

  async function startSession(input: { projectId?: string; projectName?: string; text?: string; mode?: "auto" | "blank_canvas" | "reference_led" }) {
    const repo = repository();
    const project = input.projectId ? await ownProject(input.projectId) : await createProject(input.projectName || deriveName(input.text));
    if (!project) throw new RuleViolation("invalid-command", "Project not found.");
    const r = dispatch(newSession(), { type: "NEW_BEAT", projectId: project.id, input: input.text ?? "", mode: input.mode ?? "auto" });
    const t = now();
    const rec: SessionRecord = { id: r.session.state.id, projectId: project.id, createdAt: t, updatedAt: t, events: r.session.events, meta: r.session.meta };
    await repo.saveSession(rec);
    await repo.saveProject({ ...project, sessionIds: [...project.sessionIds, rec.id], status: "In session", updatedAt: t });
    return view(rec, { message: r.message });
  }

  function deriveName(text?: string) {
    const t = (text ?? "").trim();
    return t ? (t.length > 40 ? `${t.slice(0, 40)}…` : t) : `Blank Canvas · ${new Date().toLocaleDateString("en-GB")}`;
  }

  async function getSessionView(id: string) {
    const r = await repository().getSession(id);
    return r && (await ownProject(r.projectId)) ? view(r) : null;
  }

  async function runCommand(sessionId: string, cmd: ClientCommand): Promise<SessionView> {
    const repo = repository();
    const rec = await repo.getSession(sessionId);
    if (!rec || !(await ownProject(rec.projectId))) throw new RuleViolation("invalid-command", "Session not found.");
    const studio = toStudio(rec);
    const versions = await repo.listVersions(rec.projectId);
    const nextNumber = versions.reduce((m, v) => Math.max(m, v.number), 0) + 1;
    const need = async (id: string) => {
      const v = await repo.getVersion(id);
      if (!v || v.projectId !== rec.projectId) throw new RuleViolation("invalid-command", "Prompt version not found.");
      return v;
    };
    let engineCmd: Command;
    switch (cmd.type) {
      case "SUNO_PROMPT": engineCmd = { type: "SUNO_PROMPT", versionNumber: nextNumber }; break;
      case "PROMPT_REFINEMENT": engineCmd = { type: "PROMPT_REFINEMENT", parent: await need(cmd.parentVersionId), symptoms: cmd.symptoms, ...(cmd.note ? { note: cmd.note } : {}) }; break;
      case "PROMPT_VARIATIONS": engineCmd = { type: "PROMPT_VARIATIONS", parent: await need(cmd.parentVersionId), categories: cmd.categories, count: cmd.count, startNumber: nextNumber }; break;
      case "PROMOTE_VARIATION": engineCmd = { type: "PROMOTE_VARIATION", variation: await need(cmd.versionId) }; break;
      default: engineCmd = cmd;
    }
    const result = dispatch(studio, engineCmd);
    const t = now();
    const next: SessionRecord = { ...rec, events: result.session.events, meta: result.session.meta, updatedAt: t };
    if (cmd.type === "RESET") delete next.lastDelivery;
    for (const v of result.versions ?? []) await repo.saveVersion(v);
    if (result.delivery && result.versions?.[0]) {
      const { compiled: _c, qc: _q, ...rest } = result.delivery;
      next.lastDelivery = { ...rest, versionId: result.versions[0].id };
    }
    if (cmd.type === "PROMOTE_VARIATION") {
      const v = await need(cmd.versionId);
      await repo.saveVersion({ ...v, promoted: true });
    }
    await repo.saveSession(next);
    const project = (await repo.getProject(rec.projectId))!;
    const status: Project["status"] = cmd.type === "PROMPT_REFINEMENT" ? "Refining" : result.delivery ? "Prompt ready" : project.status;
    await repo.saveProject({ ...project, status, updatedAt: t });
    return view(next, {
      ...(result.message ? { message: result.message } : {}),
      ...(result.qc ? { qc: result.qc } : result.delivery ? { qc: result.delivery.qc } : {}),
      ...(cmd.type === "PROMPT_VARIATIONS" && result.versions ? { variations: result.versions } : {}),
    });
  }

  /** Records a copy only for a version whose stored text re-verifies within the limit. */
  async function recordCopy(versionId: string) {
    const repo = repository();
    const v = await repo.getVersion(versionId);
    if (!v || !(await ownProject(v.projectId))) return null;
    const ver = verifyStylePrompt(v.stylePrompt);
    if (!canCopy(v.stylePrompt, ver) || ver.count !== v.verifiedCount) throw new RuleViolation("not-within-limit", "Copy blocked: the prompt is not verified within 1,000 characters.");
    const next = { ...v, copyHistory: [...v.copyHistory, now()] };
    await repo.saveVersion(next);
    return next;
  }

  async function addGenerationNote(versionId: string, note: { text: string; rating?: number; symptoms?: string[] }) {
    const repo = repository();
    const v = await repo.getVersion(versionId);
    if (!v || !(await ownProject(v.projectId))) return null;
    const next = { ...v, generationNotes: [...v.generationNotes, { at: now(), ...note }] };
    await repo.saveVersion(next);
    return next;
  }

  async function projectDetail(id: string) {
    const repo = repository();
    const project = await ownProject(id);
    if (!project) return null;
    const sessions = (await repo.listSessions(id)).map((r) => {
      const s = replay(r.events);
      return { id: r.id, createdAt: r.createdAt, updatedAt: r.updatedAt, mode: s.startingMode, questionsAsked: s.questionsAsked, phase: s.phase, references: s.references.map((x) => [x.artist, x.song].filter(Boolean).join(" — ")) };
    });
    return { project, sessions, versions: await repo.listVersions(id) };
  }

  async function listProjects() {
    const repo = repository();
    const projects = (await repo.listProjects()).filter((p) => visible(p) !== null);
    return Promise.all(projects.map(async (p) => ({ ...p, versionCount: (await repo.listVersions(p.id)).length })));
  }

  /** Deletes a project the signed-in account owns, with its sessions and prompt versions. */
  async function deleteProject(id: string) {
    if (!(await ownProject(id))) return null;
    return (await repository().deleteProject(id)) ? { deleted: id } : null;
  }

  return { createProject, updateProject, deleteProject, startSession, getSessionView, runCommand, recordCopy, addGenerationNote, projectDetail, listProjects };
}

export type StudioService = ReturnType<typeof createService>;
