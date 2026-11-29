"use client";
import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  CATEGORIES, CATEGORY_IDS, MANUAL_OPTION_ID, describeField, diffBlueprints, diffPrompts,
  type CategoryId, type PromptVersion, type Question,
} from "@sonora/blueprint";
import { canCopy, verifyStylePrompt } from "@sonora/verifier";
import type { ClientCommand, SessionView } from "@/lib/service";
import { client, errorMessage } from "@/lib/client";
import { projectHref } from "@/lib/routes";
import { LockIcon, Section, Tag } from "./bits";
import { SYMPTOM_OPTIONS } from "./symptoms";

type Panel = "question" | "reference" | "blueprint" | "prompt" | "refine" | "variations" | "qc" | "manual" | "producer" | "refmode";
type Cmd = Record<string, unknown> & { type: string };

const COMMANDS: { label: string; panel?: Panel; cmd?: Cmd; hint: string }[] = [
  { label: "NEW BEAT", hint: "Start a new session" },
  { label: "PRODUCER MODE", panel: "producer", hint: "Delegate decisions as recommendations" },
  { label: "MANUAL MODE", panel: "manual", hint: "Write fields directly" },
  { label: "REFERENCE MODE", panel: "refmode", hint: "Add an artist or song reference" },
  { label: "BEAT BLUEPRINT", panel: "blueprint", cmd: { type: "BEAT_BLUEPRINT" }, hint: "Review the specification" },
  { label: "SUNO PROMPT", cmd: { type: "SUNO_PROMPT" }, hint: "Compile, verify and deliver A–E" },
  { label: "PROMPT REFINEMENT", panel: "refine", hint: "Fix a generation by symptom" },
  { label: "PROMPT VARIATIONS", panel: "variations", hint: "2–4 sibling directions" },
  { label: "QUALITY CONTROL", cmd: { type: "QUALITY_CONTROL" }, hint: "Coherence and prompt checks" },
  { label: "RESET", hint: "Clear this session's selections" },
];

function pickPanel(v: SessionView, cmd?: Cmd): Panel {
  if (cmd?.type === "SUNO_PROMPT" && v.session.phase === "delivered") return "prompt";
  if (cmd?.type === "QUALITY_CONTROL") return "qc";
  if (cmd?.type === "PROMPT_VARIATIONS") return "variations";
  if (cmd?.type === "BEAT_BLUEPRINT") return "blueprint";
  if (cmd?.type === "REFERENCE_MODE") return "reference";
  if (v.session.openQuestion || v.session.pendingMapping) return "question";
  if (v.session.startingMode === "reference_led" && v.session.questionsAsked === 0) return "reference";
  if (v.session.phase === "delivered" && v.lastDelivery) return "prompt";
  return "blueprint";
}

export function Studio({ initial }: { initial: SessionView }) {
  const [view, setView] = useState(initial);
  const [panel, setPanel] = useState<Panel>(() => pickPanel(initial));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(initial.message ?? null);
  const [confirmReset, setConfirmReset] = useState(false);
  const [variations, setVariations] = useState<PromptVersion[]>([]);
  const s = view.session;

  const send = useCallback(async (cmd: Cmd, opts: { stay?: boolean } = {}) => {
    setBusy(true); setError(null);
    try {
      let v: SessionView;
      // Rules are enforced by the engine (on the server, or in this browser on GitHub Pages);
      // a RuleViolation surfaces here and nothing is applied.
      try { v = await client.runCommand(s.id, cmd as unknown as ClientCommand); }
      catch (e) { setError(errorMessage(e)); return null; }
      setView(v);
      setMessage(v.message ?? null);
      if (v.variations) setVariations(v.variations);
      if (!opts.stay) setPanel(pickPanel(v, cmd));
      return v;
    } finally { setBusy(false); }
  }, [s.id]);

  const recommended = CATEGORY_IDS.filter((c) => s.fields[c].state === "recommended");
  const latest = [...view.versions].filter((v) => v.kind !== "variation").sort((a, b) => b.number - a.number)[0];

  return (
    <div className="grid gap-5 xl:grid-cols-[200px_minmax(0,1fr)_340px]">
      {/* Command rail */}
      <nav className="space-y-1" aria-label="Studio commands">
        <div className="mb-2 flex items-center justify-between">
          <span className="eyebrow">Commands</span>
          <span className="mono text-xs text-steel" data-testid="question-counter">{s.questionsAsked} / 15</span>
        </div>
        {COMMANDS.map((c) => (
          c.label === "NEW BEAT" ? (
            <Link key={c.label} href="/" title={c.hint} className="btn btn-ghost mono w-full justify-start text-xs">{c.label}</Link>
          ) : (
            <button key={c.label} title={c.hint} data-testid={`cmd-${c.label.replace(/\s+/g, "-").toLowerCase()}`} disabled={busy}
              className={`btn btn-ghost mono w-full justify-start text-xs ${panel === c.panel ? "border-steel" : ""}`}
              onClick={() => {
                if (c.label === "RESET") return setConfirmReset(true);
                if (c.cmd) void send(c.cmd);
                else if (c.panel) setPanel(c.panel);
              }}>
              {c.label}
              {c.label === "PRODUCER MODE" && s.producerMode.enabled && <span className="ml-auto text-cyan">●</span>}
              {c.label === "MANUAL MODE" && s.manualMode && <span className="ml-auto text-cyan">●</span>}
            </button>
          )
        ))}
        <div className="pt-4 text-xs text-steel">
          <div className="eyebrow mb-1">Session</div>
          <div className="mono">{s.startingMode === "reference_led" ? "REFERENCE-LED" : "BLANK CANVAS"}</div>
          <Link href={projectHref(view.project.id)} className="mt-1 block truncate hover:text-bone">{view.project.name}</Link>
        </div>
      </nav>

      {/* Main */}
      <div className="min-w-0 space-y-4">
        {message && <div className="panel border-graphite-raised p-3 text-sm text-steel" data-testid="message">{message}</div>}
        {error && <div className="panel p-3 text-sm text-error" role="alert" data-testid="error">{error}</div>}
        {s.pendingMapping && <MappingCard view={view} busy={busy} send={send} />}
        {panel === "question" && <QuestionPanel view={view} busy={busy} send={send} onReview={() => void send({ type: "BEAT_BLUEPRINT" })} />}
        {panel === "reference" && <ReferencePanel view={view} busy={busy} send={send} />}
        {panel === "blueprint" && <BlueprintReview view={view} busy={busy} send={send} />}
        {panel === "prompt" && <PromptDesk view={view} busy={busy} send={send} onRefine={() => setPanel("refine")} onVary={() => setPanel("variations")} />}
        {panel === "refine" && <RefinementDesk view={view} latest={latest} busy={busy} send={send} />}
        {panel === "variations" && <VariationsPanel view={view} latest={latest} variations={variations} busy={busy} send={send} />}
        {panel === "qc" && <QcPanel view={view} />}
        {panel === "manual" && <ManualPanel view={view} busy={busy} send={send} />}
        {panel === "producer" && <ProducerPanel view={view} busy={busy} send={send} />}
        {panel === "refmode" && <ReferenceModePanel busy={busy} send={send} />}
        {confirmReset && (
          <div className="fixed inset-0 z-50 grid place-items-center bg-black/70 p-4" role="dialog" aria-modal="true">
            <div className="panel max-w-md space-y-4 p-6">
              <h2 className="text-lg font-semibold">Reset this session?</h2>
              <p className="text-sm text-steel">Clears every creative selection in this session. Saved prompt versions stay in the project.</p>
              <div className="flex justify-end gap-2">
                <button className="btn" onClick={() => setConfirmReset(false)}>Cancel</button>
                <button className="btn btn-primary" data-testid="confirm-reset" onClick={() => { setConfirmReset(false); void send({ type: "RESET" }); }}>Reset session</button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Blueprint sidebar */}
      <BlueprintSidebar view={view} busy={busy} send={send} recommendedCount={recommended.length} />
    </div>
  );
}

type Send = (cmd: Cmd, opts?: { stay?: boolean }) => Promise<SessionView | null>;
interface P { view: SessionView; busy: boolean; send: Send }

/* ---------- Question card ---------- */
function QuestionPanel({ view, busy, send, onReview }: P & { onReview: () => void }) {
  const s = view.session;
  const q = s.openQuestion;
  if (!q) {
    return (
      <Section eyebrow="Questionnaire" title={s.questionsAsked >= 15 ? "Fifteen questions asked" : "No open question"}>
        <p className="text-sm text-steel">{view.plan.nextReason}</p>
        <div className="mt-4 flex gap-2">
          <button className="btn" disabled={busy} onClick={() => void send({ type: "NEXT_QUESTION" })}>Next question</button>
          <button className="btn btn-primary" disabled={busy} onClick={onReview}>Blueprint review</button>
        </div>
      </Section>
    );
  }
  return <QuestionCard key={q.id} q={q} view={view} busy={busy} send={send} onReview={onReview} />;
}

function QuestionCard({ q, view, busy, send, onReview }: P & { q: Question; onReview: () => void }) {
  const field = view.session.fields[q.category];
  const pendingIds = field.state === "pending" ? field.value?.selections.map((x) => x.optionId) ?? [] : [];
  const [manual, setManual] = useState(field.state === "pending" ? field.value?.manual?.text ?? "" : "");
  const [manualMode, setManualMode] = useState<"supplement" | "override">(field.value?.manual?.mode ?? "supplement");
  const [direct, setDirect] = useState("");
  const max = q.selection.kind === "single" ? 1 : q.selection.max;
  const meaningful = q.options.filter((o) => o.kind === "option");

  const toggle = useCallback((id: string) => {
    let next: string[];
    if (pendingIds.includes(id)) next = pendingIds.filter((x) => x !== id);
    else if (max === 1) next = [id];
    else if (pendingIds.length >= max) return;
    else next = [...pendingIds, id];
    void send({ type: "SELECT", questionId: q.id, optionIds: next });
  }, [pendingIds, max, q.id, send]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (t.tagName === "TEXTAREA" || t.tagName === "INPUT" || busy) return;
      if (/^[1-9]$/.test(e.key)) { const o = meaningful[Number(e.key) - 1]; if (o) toggle(o.id); }
      if (e.key === "Enter" && field.state === "pending") void send({ type: "CONFIRM" });
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [meaningful, toggle, field.state, busy, send]);

  return (
    <Section eyebrow={`${q.categoryNumber} · ${q.categoryTitle}`} title={q.prompt}
      actions={<><Tag>{max === 1 ? "Single" : `Multi · up to ${max}`}</Tag><span className="mono text-xs text-steel" data-testid="question-number">Q{q.number} of up to 15</span></>}>
      <p className="-mt-2 mb-4 text-xs text-steel">{q.reason}{q.refinement ? " · Refinement" : ""}</p>
      <div className="grid gap-2 sm:grid-cols-2 2xl:grid-cols-3" data-testid="options">
        {q.options.map((o, i) => {
          if (o.kind === "manual") {
            const active = !!(field.state === "pending" && field.value?.manual);
            return (
              <div key={o.id} data-testid="option-manual" className={`rounded-lg border border-graphite-raised p-3 sm:col-span-2 2xl:col-span-3 ${active ? "is-pending" : ""}`}>
                <div className="flex items-center justify-between"><span className="font-medium">{o.label}</span><Tag>{active ? "Pending" : "Always available"}</Tag></div>
                <p className="mt-1 text-xs text-steel">{o.meaning}</p>
                <textarea className="input mt-2 min-h-16" data-testid="manual-text" placeholder="Your own direction for this question" value={manual} onChange={(e) => setManual(e.target.value)} />
                <div className="mt-2 flex flex-wrap items-center gap-3 text-xs">
                  <label className="flex items-center gap-1"><input type="radio" checked={manualMode === "supplement"} onChange={() => setManualMode("supplement")} /> Add to selections</label>
                  <label className="flex items-center gap-1"><input type="radio" checked={manualMode === "override"} onChange={() => setManualMode("override")} /> Replace selections</label>
                  <button className="btn ml-auto py-1 text-xs" data-testid="manual-set" disabled={busy} onClick={() => void send({ type: "MANUAL", category: q.category, questionId: q.id, text: manual, mode: manualMode })}>Set manual input</button>
                </div>
              </div>
            );
          }
          const selected = pendingIds.includes(o.id);
          return (
            <button key={o.id} data-testid={`option-${o.id}`} disabled={busy} onClick={() => toggle(o.id)}
              className={`rounded-lg border border-graphite-raised p-3 text-left transition hover:border-steel ${selected ? "is-pending" : o.recommended ? "is-recommended" : ""}`}>
              <div className="flex items-start justify-between gap-2">
                <span className="font-medium"><span className="mono mr-2 text-xs text-steel">{i + 1 <= 9 ? i + 1 : "·"}</span>{o.label}</span>
                {selected ? <Tag tone="bone">Pending</Tag> : o.recommended ? <Tag>Recommended</Tag> : null}
              </div>
              <p className="mt-1 text-xs text-steel">{o.meaning}</p>
              {o.example && <p className="mt-1 text-[11px] text-steel/80">e.g. {o.example.track} — {o.example.demonstrates}</p>}
              {o.recommended && o.recommendationReason && !selected && <p className="mt-1 text-[11px] italic text-steel">{o.recommendationReason}</p>}
            </button>
          );
        })}
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-graphite-raised pt-4">
        <button className="btn btn-primary" data-testid="confirm" disabled={busy || field.state !== "pending"} onClick={() => void send({ type: "CONFIRM" })}>Confirm and lock</button>
        <button className="btn" disabled={busy || field.state !== "pending"} onClick={() => void send({ type: "CHANGE" })}>Change</button>
        <button className="btn btn-ghost" data-testid="skip" disabled={busy} onClick={() => void send({ type: "SKIP" })}>Skip question</button>
        <button className="btn btn-ghost ml-auto" disabled={busy} onClick={onReview}>Blueprint review</button>
      </div>
      <form className="mt-4 flex gap-2" onSubmit={(e) => { e.preventDefault(); if (direct.trim()) void send({ type: "DIRECT", text: direct }).then(() => setDirect("")); }}>
        <input className="input" data-testid="direct-input" placeholder="Or tell the producer directly — e.g. “144 bpm, sliding 808s, no vocals”" value={direct} onChange={(e) => setDirect(e.target.value)} />
        <button className="btn" disabled={busy || !direct.trim()}>Map</button>
      </form>
    </Section>
  );
}

function MappingCard({ view, busy, send }: P) {
  const m = view.session.pendingMapping!;
  return (
    <Section eyebrow="Direct instruction" title="Confirm the mapping" actions={<>
      <button className="btn btn-primary" data-testid="confirm-mapping" disabled={busy} onClick={() => void send({ type: "CONFIRM_MAPPING" })}>Confirm mapping</button>
      <button className="btn" disabled={busy} onClick={() => void send({ type: "REJECT_MAPPING" })}>Reject</button>
    </>}>
      <p className="mb-3 text-sm text-steel">“{m.text}”</p>
      <ul className="space-y-1 text-sm">
        {m.categories.map((c) => (
          <li key={c} className="flex gap-3"><span className="mono w-48 shrink-0 text-xs text-steel">{CATEGORIES[c].number} {CATEGORIES[c].title}</span><span>{describeField(view.session.fields[c])}</span></li>
        ))}
      </ul>
      {m.unmapped.length > 0 && <p className="mt-3 text-xs text-warning">Not mapped: {m.unmapped.join("; ")}</p>}
    </Section>
  );
}

/* ---------- Reference analysis ---------- */
function ReferencePanel({ view, busy, send }: P) {
  const s = view.session;
  const recs = CATEGORY_IDS.filter((c) => s.fields[c].state === "recommended" && s.fields[c].recommendation?.provenance.some((p) => p.kind === "reference"));
  const [keep, setKeep] = useState<CategoryId[]>(recs);
  return (
    <Section eyebrow="Reference-Led" title="Initial production direction" actions={<>
      <button className="btn btn-primary" data-testid="keep-traits" disabled={busy} onClick={() => void send({ type: "ACCEPT_RECOMMENDATIONS", categories: keep }).then((v) => { if (v && !v.session.openQuestion) void send({ type: "NEXT_QUESTION" }); })}>Keep {keep.length} trait{keep.length === 1 ? "" : "s"} and continue</button>
      <button className="btn" disabled={busy} onClick={() => void send({ type: "NEXT_QUESTION" })}>Continue without keeping</button>
    </>}>
      <div className="mb-4 flex flex-wrap gap-2">
        {s.references.map((r) => (
          <div key={r.id} className="rounded-lg border border-graphite-raised px-3 py-2 text-sm">
            <div>{[r.artist, r.song].filter(Boolean).join(" — ") || r.raw}</div>
            <div className="mt-1"><Tag>{r.level === "song" ? "Song-level traits" : r.level === "artist" ? "Artist identity" : "Not in catalogue · generic traits"}</Tag></div>
          </div>
        ))}
      </div>
      <p className="mb-3 text-xs text-steel">These are recommendations, not locks. Tick the traits to keep — they lock only when you continue. References are inspiration: the prompt will carry traits, never names, lyrics or note-for-note recreation.</p>
      {recs.length === 0 && <p className="text-sm text-steel">No curated traits for this reference. The questions will refine it from scratch without restarting the concept.</p>}
      <div className="grid gap-2 sm:grid-cols-2">
        {recs.map((c) => {
          const f = s.fields[c];
          const on = keep.includes(c);
          return (
            <label key={c} className={`flex cursor-pointer gap-3 rounded-lg border border-graphite-raised p-3 ${on ? "is-pending" : "is-recommended"}`}>
              <input type="checkbox" checked={on} onChange={() => setKeep(on ? keep.filter((x) => x !== c) : [...keep, c])} />
              <span>
                <span className="eyebrow">{CATEGORIES[c].number} {CATEGORIES[c].title}</span>
                <span className="block text-sm">{describeField(f)}</span>
                <span className="block text-xs text-steel">{f.recommendation?.reason}</span>
              </span>
            </label>
          );
        })}
      </div>
    </Section>
  );
}

/* ---------- Blueprint review ---------- */
function BlueprintReview({ view, busy, send }: P) {
  const s = view.session;
  const recs = CATEGORY_IDS.filter((c) => s.fields[c].state === "recommended");
  return (
    <Section eyebrow="Beat Blueprint" title="Locked Production Blueprint" actions={<>
      {recs.length > 0 && <button className="btn" disabled={busy} onClick={() => void send({ type: "ACCEPT_RECOMMENDATIONS", categories: "all" }, { stay: true })}>Accept all {recs.length} recommendations</button>}
      {s.questionsAsked < 15 && <button className="btn" disabled={busy} onClick={() => void send({ type: "NEXT_QUESTION" })}>Continue questions</button>}
      <button className="btn btn-primary" data-testid="build-prompt" disabled={busy} onClick={() => void send({ type: "SUNO_PROMPT" })}>Approve and build SUNO prompt</button>
    </>}>
      <BlueprintSections view={view} busy={busy} send={send} editable />
    </Section>
  );
}

function BlueprintSections({ view, busy, send, editable }: P & { editable?: boolean }) {
  return (
    <div className="grid gap-4 md:grid-cols-2">
      {view.blueprint.map((sec) => (
        <div key={sec.id}>
          <div className="eyebrow mb-2">{sec.title}</div>
          <div className="space-y-2">
            {sec.confirmed.map((i) => (
              <div key={i.category} className="is-locked rounded-lg border p-2 text-sm">
                <div className="flex items-center justify-between gap-2"><span className="text-locked flex items-center gap-1 text-xs"><LockIcon /> {i.title}</span>
                  {editable && <button className="text-xs text-steel hover:text-bone" disabled={busy} onClick={() => void send({ type: "UNLOCK", category: i.category }, { stay: true })}>Unlock</button>}</div>
                <div className="mt-1">{i.value}</div>
                <div className="text-[11px] text-steel">Confirmed · {i.source}</div>
              </div>
            ))}
            {sec.recommended.map((i) => (
              <div key={i.category} className={`rounded-lg border p-2 text-sm ${i.status === "recommendation-accepted" ? "is-locked" : i.status === "pending" ? "is-pending" : "is-recommended"}`}>
                <div className="flex items-center justify-between gap-2">
                  <span className={`flex items-center gap-1 text-xs ${i.status === "recommendation-accepted" ? "text-locked" : "text-steel"}`}>{i.status === "recommendation-accepted" && <LockIcon />} {i.title}</span>
                  <Tag tone={i.status === "pending" ? "bone" : "steel"}>{i.status === "recommendation-accepted" ? "Recommendation · accepted" : i.status === "pending" ? "Pending" : "Recommendation"}</Tag>
                </div>
                <div className="mt-1">{i.value}</div>
                <div className="text-[11px] text-steel">{i.source}</div>
                {i.status === "recommendation-open" && (
                  <div className="mt-1 flex gap-3 text-xs">
                    <button className="text-bone hover:underline" disabled={busy} onClick={() => void send({ type: "ACCEPT_RECOMMENDATIONS", categories: [i.category] }, { stay: true })}>Accept</button>
                    <button className="text-steel hover:underline" disabled={busy} onClick={() => void send({ type: "REJECT_RECOMMENDATION", category: i.category }, { stay: true })}>Reject</button>
                  </div>
                )}
                {i.status === "recommendation-accepted" && editable && <button className="mt-1 text-xs text-steel hover:text-bone" disabled={busy} onClick={() => void send({ type: "UNLOCK", category: i.category }, { stay: true })}>Unlock</button>}
              </div>
            ))}
          </div>
        </div>
      ))}
      {view.blueprint.length === 0 && <p className="text-sm text-steel">Nothing decided yet.</p>}
    </div>
  );
}

function BlueprintSidebar({ view, busy, send, recommendedCount }: P & { recommendedCount: number }) {
  const s = view.session;
  const locked = CATEGORY_IDS.filter((c) => s.fields[c].state === "locked").length;
  return (
    <aside className="space-y-3" aria-label="Blueprint">
      <div className="flex items-center justify-between"><span className="eyebrow">Blueprint</span><span className="mono text-xs text-steel">{locked} locked · {recommendedCount} rec.</span></div>
      {s.references.length > 0 && (
        <div className="flex flex-wrap gap-1">{s.references.map((r) => <Tag key={r.id}>{[r.artist, r.song].filter(Boolean).join(" — ")}</Tag>)}</div>
      )}
      {view.blueprint.map((sec) => (
        <div key={sec.id} className="panel p-3">
          <div className="eyebrow mb-1">{sec.title}</div>
          {[...sec.confirmed, ...sec.recommended].map((i) => (
            <div key={i.category} className="py-1 text-sm" data-testid={`bp-${i.category}`} data-status={i.status}>
              <div className={`flex items-center gap-1 text-[11px] ${i.status === "confirmed" || i.status === "recommendation-accepted" ? "text-locked" : "text-steel"}`}>
                {(i.status === "confirmed" || i.status === "recommendation-accepted") && <LockIcon />}{i.title}
                {i.status === "recommendation-open" && <span className="ml-auto rounded border border-dashed border-steel px-1 text-[9px] uppercase">rec</span>}
                {i.status === "pending" && <span className="ml-auto rounded border border-bone px-1 text-[9px] uppercase text-bone">pending</span>}
              </div>
              <div className={i.status === "recommendation-open" ? "text-steel" : ""}>{i.value}</div>
              {i.status === "recommendation-open" && <button className="text-[11px] text-bone hover:underline" disabled={busy} onClick={() => void send({ type: "ACCEPT_RECOMMENDATIONS", categories: [i.category] }, { stay: true })}>Accept</button>}
            </div>
          ))}
        </div>
      ))}
      {view.blueprint.length === 0 && <p className="panel p-3 text-sm text-steel">Empty. Blank Canvas assumes nothing.</p>}
    </aside>
  );
}

/* ---------- Prompt Desk: delivery A–E ---------- */
function PromptDesk({ view, busy, send, onRefine, onVary }: P & { onRefine: () => void; onVary: () => void }) {
  const d = view.lastDelivery;
  const [copied, setCopied] = useState(false);
  const version = view.versions.find((v) => v.id === d?.versionId);
  // Re-verify on the client with the same deterministic verifier, on the exact text shown.
  const check = useMemo(() => (d ? verifyStylePrompt(d.C.text) : null), [d]);
  const copyEnabled = !!d && !!check && canCopy(d.C.text, check) && check.count === d.C.verification.count;
  if (!d) {
    return <Section eyebrow="Prompt Desk" title="No prompt yet"><p className="text-sm text-steel">Run SUNO PROMPT to compile and verify.</p><button className="btn btn-primary mt-3" disabled={busy} onClick={() => void send({ type: "SUNO_PROMPT" })}>Build SUNO prompt</button></Section>;
  }
  async function copy() {
    if (!copyEnabled || !d) return;
    await navigator.clipboard?.writeText(d.C.text).catch(() => undefined);
    await client.recordCopy(d.versionId).catch(() => null);
    setCopied(true); setTimeout(() => setCopied(false), 1500);
  }
  return (
    <div className="space-y-4" data-testid="delivery">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div><div className="eyebrow">Prompt Desk</div><div className="mono text-sm">Prompt v{version?.number ?? "?"}{version?.kind === "refinement" ? " · refinement" : ""}</div></div>
        <div className="flex gap-2"><button className="btn" onClick={onRefine}>Prompt Refinement</button><button className="btn" onClick={onVary}>Prompt Variations</button></div>
      </div>
      <Section eyebrow="A" title={d.A.title}><div data-testid="section-A" className="space-y-1 text-sm">{d.A.text.map((t) => <p key={t}>{t}</p>)}</div></Section>
      <Section eyebrow="B" title={d.B.title}><div data-testid="section-B"><BlueprintSections view={{ ...view, blueprint: d.B.sections }} busy={busy} send={send} /></div></Section>
      <section className="panel is-locked border p-5" data-testid="section-C">
        <div className="eyebrow">C</div>
        <h2 className="mt-1 text-xl font-semibold tracking-tight">{d.C.title}</h2>
        <pre className="mt-4 whitespace-pre-wrap rounded-lg border border-graphite-raised bg-obsidian p-4 font-sans text-[15px] leading-relaxed" data-testid="prompt-text">{d.C.text}</pre>
        <div className="mt-3 flex flex-wrap items-center gap-3">
          <span className="mono text-sm text-locked" data-testid="char-count">{check?.label}</span>
          {check?.inTargetBand ? <Tag tone="cyan">Verified · in 850–950 band</Tag> : <Tag>Verified · outside target band</Tag>}
          <button className="btn btn-primary ml-auto" data-testid="copy" disabled={!copyEnabled} onClick={() => void copy()}>{copied ? "Copied" : "Copy prompt"}</button>
        </div>
      </section>
      <Section eyebrow="D" title={d.D.title}>
        <ul className="space-y-2 text-sm" data-testid="section-D">
          {d.D.settings.map((st) => (
            <li key={st.name} className="is-recommended rounded-lg border p-3">
              <div className="flex flex-wrap items-center gap-2"><span className="mono">{st.label}</span><Tag>{st.status === "unconfirmed_control" ? "Unconfirmed control" : "Recommendation"}</Tag></div>
              <p className="mt-1 text-xs text-steel">{st.reason}</p>
            </li>
          ))}
        </ul>
        <p className="mt-3 text-xs text-steel">{d.D.note}</p>
      </Section>
      <Section eyebrow="E" title={d.E.title}><ul className="list-disc space-y-1 pl-5 text-sm text-steel" data-testid="section-E">{d.E.notes.map((n) => <li key={n}>{n}</li>)}</ul></Section>
    </div>
  );
}

/* ---------- Refinement Desk ---------- */
function RefinementDesk({ view, latest, busy, send }: P & { latest?: PromptVersion }) {
  const mains = view.versions.filter((v) => v.kind !== "variation");
  const [parentId, setParentId] = useState(latest?.id ?? "");
  const [symptoms, setSymptoms] = useState<string[]>([]);
  const [note, setNote] = useState("");
  const parent = view.versions.find((v) => v.id === parentId);
  const child = [...view.versions].reverse().find((v) => v.parentVersionId === parentId && v.kind === "refinement");
  if (!mains.length) return <Section eyebrow="Prompt Refinement" title="Nothing to refine yet"><p className="text-sm text-steel">Build a SUNO prompt first.</p></Section>;
  return (
    <Section eyebrow="Prompt Refinement" title="What was wrong with the generation?">
      <div className="mb-3 flex items-center gap-2 text-sm"><span className="text-steel">Version</span>
        <select className="input w-auto py-1" value={parentId} onChange={(e) => setParentId(e.target.value)}>{mains.map((v) => <option key={v.id} value={v.id}>v{v.number} · {v.countLabel}</option>)}</select></div>
      <div className="grid gap-2 sm:grid-cols-2">
        {SYMPTOM_OPTIONS.map((sym) => {
          const on = symptoms.includes(sym.id);
          return (
            <label key={sym.id} className={`flex cursor-pointer gap-2 rounded-lg border border-graphite-raised p-3 text-sm ${on ? "is-pending" : ""}`}>
              <input type="checkbox" data-testid={`symptom-${sym.id}`} checked={on} onChange={() => setSymptoms(on ? symptoms.filter((x) => x !== sym.id) : [...symptoms, sym.id])} />
              <span>{sym.label}<span className="block text-xs text-steel">Reopens: {sym.affects.map((c) => CATEGORIES[c].title).join(", ")}</span></span>
            </label>
          );
        })}
      </div>
      <textarea className="input mt-3 min-h-16" placeholder="Generation note (what you heard in SUNO)" value={note} onChange={(e) => setNote(e.target.value)} />
      <div className="mt-3 flex gap-2">
        <button className="btn btn-primary" data-testid="refine" disabled={busy || !symptoms.length || !parentId} onClick={async () => {
          if (note.trim()) await client.addGenerationNote(parentId, { text: note, symptoms }).catch(() => null);
          await send({ type: "PROMPT_REFINEMENT", parentVersionId: parentId, symptoms, note });
        }}>Diagnose and reopen</button>
      </div>
      {view.pendingRefinement && <p className="mt-3 text-xs text-steel">Refinement in progress: answer the reopened questions or accept the fixes in Blueprint review, then run SUNO PROMPT for the new version.</p>}
      {parent && child && <VersionDiff a={parent} b={child} />}
    </Section>
  );
}

function VersionDiff({ a, b }: { a: PromptVersion; b: PromptVersion }) {
  const fields = diffBlueprints(a.blueprintSnapshot, b.blueprintSnapshot);
  const clauses = diffPrompts(a.stylePrompt, b.stylePrompt);
  return (
    <div className="mt-5 space-y-3 border-t border-graphite-raised pt-4" data-testid="diff">
      <div className="eyebrow">Diff v{a.number} → v{b.number} <span className="mono">({a.verifiedCount} → {b.verifiedCount} chars)</span></div>
      <ul className="space-y-1 text-sm">{fields.map((f) => <li key={f.category}><span className="mono text-xs text-steel">{CATEGORIES[f.category].title}</span>: <span className="line-through text-steel">{f.before}</span> → <span className="text-locked">{f.after}</span></li>)}</ul>
      <div className="text-sm">{clauses.removed.map((c) => <p key={`r${c}`} className="text-error/80 line-through">− {c}</p>)}{clauses.added.map((c) => <p key={`a${c}`} className="text-locked">+ {c}</p>)}</div>
    </div>
  );
}

/* ---------- Variations ---------- */
function VariationsPanel({ view, latest, variations, busy, send }: P & { latest?: PromptVersion; variations: PromptVersion[] }) {
  const lockedCats = CATEGORY_IDS.filter((c) => view.session.fields[c].state === "locked" && c !== "finalDirection");
  const [open, setOpen] = useState<CategoryId[]>([]);
  const [count, setCount] = useState(3);
  const list = variations.length ? variations : view.versions.filter((v) => v.kind === "variation" && v.parentVersionId === latest?.id);
  if (!latest) return <Section eyebrow="Prompt Variations" title="Nothing to vary yet"><p className="text-sm text-steel">Build a SUNO prompt first.</p></Section>;
  return (
    <Section eyebrow="Prompt Variations" title={`Alternative directions from v${latest.number}`}>
      <p className="mb-2 text-sm text-steel">Choose which categories may vary. Everything else stays locked.</p>
      <div className="flex flex-wrap gap-2">
        {lockedCats.map((c) => {
          const on = open.includes(c);
          return <button key={c} data-testid={`vary-${c}`} className={`btn py-1 text-xs ${on ? "is-pending" : ""}`} onClick={() => setOpen(on ? open.filter((x) => x !== c) : [...open, c])}>{CATEGORIES[c].title}</button>;
        })}
      </div>
      <div className="mt-3 flex items-center gap-2 text-sm"><span className="text-steel">Directions</span>
        {[2, 3, 4].map((n) => <button key={n} className={`btn mono py-1 text-xs ${count === n ? "is-pending" : ""}`} onClick={() => setCount(n)}>{n}</button>)}
        <button className="btn btn-primary ml-auto" data-testid="make-variations" disabled={busy || !open.length} onClick={() => void send({ type: "PROMPT_VARIATIONS", parentVersionId: latest.id, categories: open, count })}>Generate</button>
      </div>
      <div className="mt-5 grid gap-3 lg:grid-cols-2">
        {list.map((v) => {
          const diff = diffPrompts(latest.stylePrompt, v.stylePrompt);
          return (
            <div key={v.id} className="rounded-lg border border-graphite-raised p-3 text-sm">
              <div className="flex items-center justify-between gap-2"><span className="mono">v{v.number}</span><span className="mono text-xs text-steel">{v.countLabel}</span></div>
              <div className="mt-1 text-xs text-steel">{v.variation?.title}</div>
              <p className="mt-2 leading-relaxed">{v.stylePrompt.split(/(?<=\.)\s+/).map((c, i) => <span key={i} className={diff.added.includes(c) ? "text-bone underline decoration-steel underline-offset-4" : "text-steel"}>{c} </span>)}</p>
              <div className="mt-2 text-xs text-steel">{v.settings.map((st) => st.label).join(" · ")}</div>
              <button className="btn mt-3 py-1 text-xs" disabled={busy || v.promoted} onClick={async () => { const r = await send({ type: "PROMOTE_VARIATION", versionId: v.id }, { stay: true }); if (r) await send({ type: "SUNO_PROMPT" }); }}>{v.promoted ? "Promoted" : "Promote to main line"}</button>
            </div>
          );
        })}
      </div>
    </Section>
  );
}

/* ---------- Quality Control ---------- */
function QcPanel({ view }: { view: SessionView }) {
  const qc = view.qc;
  if (!qc) return <Section eyebrow="Quality Control" title="Run QUALITY CONTROL"><p className="text-sm text-steel">No report yet.</p></Section>;
  return (
    <Section eyebrow="Quality Control" title={qc.passed ? "No blocking issues" : `${qc.errors} blocking issue${qc.errors > 1 ? "s" : ""}`} actions={<span className="mono text-xs text-steel">{view.message}</span>}>
      <div className="grid gap-3 md:grid-cols-2" data-testid="qc">
        {Object.entries(qc.byDomain).map(([domain, issues]) => (
          <div key={domain} className="rounded-lg border border-graphite-raised p-3">
            <div className="flex items-center justify-between"><span className="eyebrow">{domain}</span>{issues.length === 0 ? <Tag tone="cyan">Clear</Tag> : <Tag tone={issues.some((i) => i.severity === "error") ? "error" : issues.some((i) => i.severity === "warning") ? "warning" : "steel"}>{issues.length}</Tag>}</div>
            <ul className="mt-2 space-y-1 text-xs">{issues.map((i, k) => <li key={k} className={i.severity === "error" ? "text-error" : i.severity === "warning" ? "text-warning" : "text-steel"}>{i.message}{i.fix ? ` ${i.fix}` : ""}</li>)}</ul>
          </div>
        ))}
      </div>
    </Section>
  );
}

/* ---------- Manual Mode ---------- */
function ManualPanel({ view, busy, send }: P) {
  const s = view.session;
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  return (
    <Section eyebrow="Manual Mode" title="Write the blueprint yourself" actions={
      <button className="btn" disabled={busy} onClick={() => void send({ type: "MANUAL_MODE", enabled: !s.manualMode }, { stay: true })}>{s.manualMode ? "Turn Manual Mode off" : "Turn Manual Mode on"}</button>}>
      <p className="mb-3 text-xs text-steel">Each field is pending until you confirm it. With Manual Mode on, only crucial gaps (genre, tempo, instrumentation) are asked as questions.</p>
      <div className="space-y-2">
        {CATEGORY_IDS.map((c) => {
          const f = s.fields[c];
          const locked = f.state === "locked";
          return (
            <div key={c} className={`grid items-center gap-2 rounded-lg border border-graphite-raised p-2 sm:grid-cols-[200px_1fr_auto] ${locked ? "is-locked" : f.state === "pending" ? "is-pending" : ""}`}>
              <span className={`text-xs ${locked ? "text-locked" : "text-steel"}`}>{locked && <LockIcon />} {CATEGORIES[c].number} {CATEGORIES[c].title}</span>
              {locked ? <span className="text-sm">{describeField(f)}</span> : (
                <input className="input py-1" data-testid={`manual-${c}`} placeholder={f.state === "pending" ? describeField(f) : "Type a direction"} value={drafts[c] ?? ""} onChange={(e) => setDrafts({ ...drafts, [c]: e.target.value })} />
              )}
              <div className="flex gap-1">
                {!locked && <button className="btn py-1 text-xs" disabled={busy || !(drafts[c] ?? "").trim()} onClick={() => void send({ type: "MANUAL", category: c, text: drafts[c], mode: "override" }, { stay: true })}>Set</button>}
                {f.state === "pending" && <button className="btn btn-primary py-1 text-xs" data-testid={`manual-confirm-${c}`} disabled={busy} onClick={() => void send({ type: "CONFIRM", category: c }, { stay: true })}>Confirm</button>}
                {locked && <button className="btn py-1 text-xs" disabled={busy} onClick={() => void send({ type: "UNLOCK", category: c }, { stay: true })}>Unlock</button>}
              </div>
            </div>
          );
        })}
      </div>
    </Section>
  );
}

/* ---------- Producer Mode ---------- */
function ProducerPanel({ view, busy, send }: P) {
  const s = view.session;
  const [scope, setScope] = useState<"session" | CategoryId[]>(s.producerMode.scope);
  const cats = CATEGORY_IDS.filter((c) => c !== "genre" && c !== "finalDirection");
  return (
    <Section eyebrow="Producer Mode" title="Grant creative control" actions={<>
      <button className="btn btn-primary" data-testid="producer-on" disabled={busy || (Array.isArray(scope) && !scope.length)} onClick={() => void send({ type: "PRODUCER_MODE", enabled: true, scope }, { stay: true })}>{s.producerMode.enabled ? "Update" : "Switch on"}</button>
      {s.producerMode.enabled && <button className="btn" disabled={busy} onClick={() => void send({ type: "PRODUCER_MODE", enabled: false }, { stay: true })}>Switch off</button>}
    </>}>
      <p className="mb-3 text-sm text-steel">The producer fills delegated fields as recommendations, each with a reason. Nothing locks until you accept it. With no genre established, the genre question is still asked first — no starting concept is assumed.</p>
      <div className="flex flex-wrap gap-2 text-sm">
        <button className={`btn py-1 text-xs ${scope === "session" ? "is-pending" : ""}`} onClick={() => setScope("session")}>Whole session</button>
        {cats.map((c) => {
          const on = Array.isArray(scope) && scope.includes(c);
          return <button key={c} className={`btn py-1 text-xs ${on ? "is-pending" : ""}`} onClick={() => setScope(Array.isArray(scope) ? (on ? scope.filter((x) => x !== c) : [...scope, c]) : [c])}>{CATEGORIES[c].title}</button>;
        })}
      </div>
    </Section>
  );
}

function ReferenceModePanel({ busy, send }: { busy: boolean; send: Send }) {
  const [text, setText] = useState("");
  return (
    <Section eyebrow="Reference Mode" title="Add a reference">
      <p className="mb-3 text-sm text-steel">Refines the current session — locked decisions stay as they are; new traits arrive as recommendations.</p>
      <form className="flex gap-2" onSubmit={(e) => { e.preventDefault(); if (text.trim()) void send({ type: "REFERENCE_MODE", input: text }); }}>
        <input className="input" data-testid="reference-input" placeholder="Artist — Song, or an artist name" value={text} onChange={(e) => setText(e.target.value)} />
        <button className="btn btn-primary" disabled={busy || !text.trim()}>Analyse</button>
      </form>
    </Section>
  );
}

export { MANUAL_OPTION_ID };
