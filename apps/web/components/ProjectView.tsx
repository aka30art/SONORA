"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { MAX_QUESTIONS, diffBlueprints, diffPrompts, type Project, type ProjectStatus, type PromptVersion } from "@sonora/blueprint";
import { canCopy, verifyStylePrompt } from "@sonora/verifier";
import { Section, Tag } from "./bits";
import { ConfirmButton } from "./Confirm";
import { client } from "@/lib/client";
import { studioHref } from "@/lib/routes";
import { useI18n } from "@/lib/i18n";
import { HTML_LANG, fieldText, localiseSymptom, projectName, settingLabel, type Locale, type UiKey } from "@sonora/i18n";

type Detail = {
  project: Project;
  sessions: { id: string; createdAt: string; mode: string; questionsAsked: number; phase: string; references: string[] }[];
  versions: PromptVersion[];
};

const STATUSES: ProjectStatus[] = ["Idea", "In session", "Prompt ready", "Refining", "Final", "Archived"];
const fmt = (iso: string, l: Locale) => new Date(iso).toLocaleString(HTML_LANG[l], { timeZone: "Europe/London", dateStyle: "medium", timeStyle: "short" });

export function ProjectView({ initial }: { initial: Detail }) {
  const router = useRouter();
  const { t, tp, m, cat, locale } = useI18n();
  const [p, setP] = useState(initial.project);
  const [versions, setVersions] = useState(initial.versions);
  const [compare, setCompare] = useState<string[]>([]);
  const [tagText, setTagText] = useState(p.tags.join(", "));
  // Generated names ("Blank Canvas · …") display localised; only a real edit is saved.
  const [nameDraft, setNameDraft] = useState<string | null>(null);

  async function patch(update: Partial<Project>) {
    const next = await client.updateProject(p.id, update);
    if (next) setP(next);
  }
  async function copy(v: PromptVersion) {
    if (!canCopy(v.stylePrompt, verifyStylePrompt(v.stylePrompt))) return;
    await navigator.clipboard?.writeText(v.stylePrompt).catch(() => undefined);
    const nv = await client.recordCopy(v.id).catch(() => null);
    if (nv) setVersions(versions.map((x) => (x.id === nv.id ? nv : x)));
  }
  async function newSession() {
    const view = await client.startSession({ projectId: p.id, text: "" });
    router.push(studioHref(view.session.id));
  }
  async function remove() {
    await client.deleteProject(p.id);
    router.push("/projects");
  }
  const [a, b] = compare.map((id) => versions.find((v) => v.id === id)!);

  return (
    <div className="space-y-5">
      <Section eyebrow={t("project.eyebrow")} actions={<button className="btn btn-primary" onClick={() => void newSession()}>{t("project.newSession")}</button>}>
        <div className="grid gap-3 md:grid-cols-[1fr_200px]">
          <input className="input text-lg" value={nameDraft ?? projectName(p.name, locale)} onChange={(e) => setNameDraft(e.target.value)} onBlur={() => { if (nameDraft !== null && nameDraft !== projectName(p.name, locale)) void patch({ name: nameDraft }); setNameDraft(null); }} aria-label={t("project.name")} />
          <select className="input" value={p.status} onChange={(e) => void patch({ status: e.target.value as ProjectStatus })} aria-label={t("project.status")}>{STATUSES.map((s) => <option key={s} value={s}>{t(`status.${s}` as UiKey)}</option>)}</select>
          <input className="input" placeholder={t("project.tags")} value={tagText} onChange={(e) => setTagText(e.target.value)} onBlur={() => void patch({ tags: tagText.split(",").map((t) => t.trim()).filter(Boolean) })} />
          <span />
          <textarea className="input md:col-span-2" placeholder={t("project.notes")} value={p.notes} onChange={(e) => setP({ ...p, notes: e.target.value })} onBlur={() => void patch({ notes: p.notes })} />
        </div>
        <div className="mt-4 flex justify-end">
          <ConfirmButton testId="delete-project" label={t("projects.deleteYes")} confirmLabel={t("projects.deleteYes")}
            question={t("projects.deleteConfirm", { name: projectName(p.name, locale) })} onConfirm={remove} />
        </div>
      </Section>
      <Section eyebrow={t("project.sessions")}>
        <ul className="space-y-2 text-sm">
          {initial.sessions.map((s) => (
            <li key={s.id} className="flex flex-wrap items-center gap-3">
              <Link className="hover:underline" href={studioHref(s.id)}>{fmt(s.createdAt, locale)}</Link>
              <Tag>{t(s.mode === "reference_led" ? "start.card.ref.title" : "start.card.blank.title")}</Tag>
              <span className="mono text-xs text-steel">{s.questionsAsked} / {MAX_QUESTIONS} · {t(`phase.${s.phase}` as UiKey)}</span>
              {s.references.length > 0 && <span className="text-xs text-steel">{s.references.join("; ")}</span>}
            </li>
          ))}
        </ul>
      </Section>
      <Section eyebrow={t("project.versions")} title={tp("projects.versionCount", versions.length)} actions={<span className="text-xs text-steel">{t("project.tickTwo")}</span>}>
        <div className="space-y-3">
          {[...versions].reverse().map((v) => (
            <div key={v.id} className="rounded-lg border border-graphite-raised p-3" data-testid={`version-${v.number}`}>
              <div className="flex flex-wrap items-center gap-2">
                <input type="checkbox" checked={compare.includes(v.id)} onChange={() => setCompare(compare.includes(v.id) ? compare.filter((x) => x !== v.id) : [...compare.slice(-1), v.id])} aria-label={t("project.compare", { n: v.number })} />
                <span className="mono">v{v.number}</span>
                <Tag>{t(`kind.${v.kind}` as UiKey)}</Tag>{v.promoted && <Tag tone="cyan">{t("vr.promoted")}</Tag>}
                <span className="mono text-xs text-steel">{v.countLabel}</span>
                <span className="text-xs text-steel">{fmt(v.createdAt, locale)}</span>
                <button className="btn ml-auto py-1 text-xs" disabled={!v.withinLimit} onClick={() => void copy(v)}>{t("project.copy")}</button>
              </div>
              <p className="mt-2 text-sm leading-relaxed">{v.stylePrompt}</p>
              <p className="mt-1 text-xs text-steel">{v.settings.map((s) => settingLabel(s, locale)).join(" · ")}</p>
              {v.refinement && <p className="mt-1 text-xs text-steel">{t("project.refinedFor", { list: v.refinement.symptoms.map((x) => localiseSymptom(x, locale)).join(", ") })}</p>}
              {v.copyHistory.length > 0 && <p className="mt-1 text-xs text-steel">{t("project.copied", { n: v.copyHistory.length, date: fmt(v.copyHistory[v.copyHistory.length - 1]!, locale) })}</p>}
              {v.generationNotes.map((n) => <p key={n.at} className="mt-1 text-xs text-steel">{t("project.note", { date: fmt(n.at, locale), text: n.text })}</p>)}
            </div>
          ))}
        </div>
        {a && b && (
          <div className="mt-5 border-t border-graphite-raised pt-4 text-sm">
            <div className="eyebrow mb-2">v{a.number} → v{b.number}</div>
            {diffBlueprints(a.blueprintSnapshot, b.blueprintSnapshot).map((f) => <p key={f.category}><span className="mono text-xs text-steel">{cat(f.category)}</span>: <span className="text-steel line-through">{fieldText(a.blueprintSnapshot[f.category], locale)}</span> → <span className="text-locked">{fieldText(b.blueprintSnapshot[f.category], locale)}</span></p>)}
            {(() => { const d = diffPrompts(a.stylePrompt, b.stylePrompt); return <>{d.removed.map((c) => <p key={`r${c}`} className="text-error/80 line-through">− {c}</p>)}{d.added.map((c) => <p key={`a${c}`} className="text-locked">+ {c}</p>)}</>; })()}
          </div>
        )}
      </Section>
    </div>
  );
}
