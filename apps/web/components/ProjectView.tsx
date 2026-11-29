"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CATEGORIES, diffBlueprints, diffPrompts, type Project, type ProjectStatus, type PromptVersion } from "@sonora/blueprint";
import { canCopy, verifyStylePrompt } from "@sonora/verifier";
import { Section, Tag } from "./bits";

type Detail = {
  project: Project;
  sessions: { id: string; createdAt: string; mode: string; questionsAsked: number; phase: string; references: string[] }[];
  versions: PromptVersion[];
};

const STATUSES: ProjectStatus[] = ["Idea", "In session", "Prompt ready", "Refining", "Final", "Archived"];
const fmt = (iso: string) => new Date(iso).toLocaleString("en-GB", { timeZone: "Europe/London", dateStyle: "medium", timeStyle: "short" });

export function ProjectView({ initial }: { initial: Detail }) {
  const router = useRouter();
  const [p, setP] = useState(initial.project);
  const [versions, setVersions] = useState(initial.versions);
  const [compare, setCompare] = useState<string[]>([]);
  const [tagText, setTagText] = useState(p.tags.join(", "));

  async function patch(update: Partial<Project>) {
    const res = await fetch(`/api/projects/${p.id}`, { method: "PATCH", headers: { "content-type": "application/json" }, body: JSON.stringify(update) });
    if (res.ok) setP(await res.json());
  }
  async function copy(v: PromptVersion) {
    if (!canCopy(v.stylePrompt, verifyStylePrompt(v.stylePrompt))) return;
    await navigator.clipboard?.writeText(v.stylePrompt).catch(() => undefined);
    const res = await fetch(`/api/versions/${v.id}/copy`, { method: "POST" });
    if (res.ok) { const nv = await res.json(); setVersions(versions.map((x) => (x.id === nv.id ? nv : x))); }
  }
  async function newSession() {
    const res = await fetch("/api/sessions", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ projectId: p.id, text: "" }) });
    const data = await res.json();
    if (res.ok) router.push(`/studio/${data.session.id}`);
  }
  const [a, b] = compare.map((id) => versions.find((v) => v.id === id)!);

  return (
    <div className="space-y-5">
      <Section eyebrow="Project" actions={<button className="btn btn-primary" onClick={() => void newSession()}>New session in this project</button>}>
        <div className="grid gap-3 md:grid-cols-[1fr_200px]">
          <input className="input text-lg" value={p.name} onChange={(e) => setP({ ...p, name: e.target.value })} onBlur={() => void patch({ name: p.name })} aria-label="Project name" />
          <select className="input" value={p.status} onChange={(e) => void patch({ status: e.target.value as ProjectStatus })} aria-label="Status">{STATUSES.map((s) => <option key={s}>{s}</option>)}</select>
          <input className="input" placeholder="Tags, comma separated" value={tagText} onChange={(e) => setTagText(e.target.value)} onBlur={() => void patch({ tags: tagText.split(",").map((t) => t.trim()).filter(Boolean) })} />
          <span />
          <textarea className="input md:col-span-2" placeholder="Notes" value={p.notes} onChange={(e) => setP({ ...p, notes: e.target.value })} onBlur={() => void patch({ notes: p.notes })} />
        </div>
      </Section>
      <Section eyebrow="Sessions">
        <ul className="space-y-2 text-sm">
          {initial.sessions.map((s) => (
            <li key={s.id} className="flex flex-wrap items-center gap-3">
              <Link className="hover:underline" href={`/studio/${s.id}`}>{fmt(s.createdAt)}</Link>
              <Tag>{s.mode === "reference_led" ? "Reference-Led" : "Blank Canvas"}</Tag>
              <span className="mono text-xs text-steel">{s.questionsAsked} / 15 · {s.phase}</span>
              {s.references.length > 0 && <span className="text-xs text-steel">{s.references.join("; ")}</span>}
            </li>
          ))}
        </ul>
      </Section>
      <Section eyebrow="Prompt versions" title={`${versions.length} version${versions.length === 1 ? "" : "s"}`} actions={<span className="text-xs text-steel">Tick two to compare</span>}>
        <div className="space-y-3">
          {[...versions].reverse().map((v) => (
            <div key={v.id} className="rounded-lg border border-graphite-raised p-3" data-testid={`version-${v.number}`}>
              <div className="flex flex-wrap items-center gap-2">
                <input type="checkbox" checked={compare.includes(v.id)} onChange={() => setCompare(compare.includes(v.id) ? compare.filter((x) => x !== v.id) : [...compare.slice(-1), v.id])} aria-label={`Compare v${v.number}`} />
                <span className="mono">v{v.number}</span>
                <Tag>{v.kind}</Tag>{v.promoted && <Tag tone="cyan">Promoted</Tag>}
                <span className="mono text-xs text-steel">{v.countLabel}</span>
                <span className="text-xs text-steel">{fmt(v.createdAt)}</span>
                <button className="btn ml-auto py-1 text-xs" disabled={!v.withinLimit} onClick={() => void copy(v)}>Copy</button>
              </div>
              <p className="mt-2 text-sm leading-relaxed">{v.stylePrompt}</p>
              <p className="mt-1 text-xs text-steel">{v.settings.map((s) => s.label).join(" · ")}</p>
              {v.refinement && <p className="mt-1 text-xs text-steel">Refined for: {v.refinement.symptoms.join(", ")}</p>}
              {v.copyHistory.length > 0 && <p className="mt-1 text-xs text-steel">Copied {v.copyHistory.length}× · last {fmt(v.copyHistory[v.copyHistory.length - 1]!)}</p>}
              {v.generationNotes.map((n) => <p key={n.at} className="mt-1 text-xs text-steel">Note ({fmt(n.at)}): {n.text}</p>)}
            </div>
          ))}
        </div>
        {a && b && (
          <div className="mt-5 border-t border-graphite-raised pt-4 text-sm">
            <div className="eyebrow mb-2">v{a.number} → v{b.number}</div>
            {diffBlueprints(a.blueprintSnapshot, b.blueprintSnapshot).map((f) => <p key={f.category}><span className="mono text-xs text-steel">{CATEGORIES[f.category].title}</span>: <span className="text-steel line-through">{f.before}</span> → <span className="text-locked">{f.after}</span></p>)}
            {(() => { const d = diffPrompts(a.stylePrompt, b.stylePrompt); return <>{d.removed.map((c) => <p key={`r${c}`} className="text-error/80 line-through">− {c}</p>)}{d.added.map((c) => <p key={`a${c}`} className="text-locked">+ {c}</p>)}</>; })()}
          </div>
        )}
      </Section>
    </div>
  );
}
