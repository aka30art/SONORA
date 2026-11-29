"use client";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  CATEGORIES, CATEGORY_IDS, MANUAL_OPTION_ID, MAX_QUESTIONS, diffBlueprints, diffPrompts,
  type BlueprintField, type CategoryId, type PromptVersion, type Question,
} from "@sonora/blueprint";
import {
  fieldText, localiseLabelList, localiseSymptom, optionDemonstrates, optionLabel, optionSummary,
  productionIdentity, projectName, sectionTitle, settingLabel, type UiKey,
} from "@sonora/i18n";
import { canCopy, verifyStylePrompt } from "@sonora/verifier";
import type { ClientCommand, SessionView } from "@/lib/service";
import { client, errorMessage } from "@/lib/client";
import { projectHref } from "@/lib/routes";
import { LockIcon, Section, Tag } from "./bits";
import { SYMPTOM_OPTIONS } from "./symptoms";
import { questionPrompt, useI18n } from "@/lib/i18n";
import { RANDOMISER_MODES, newSeed } from "@/lib/seed";

type Panel = "question" | "reference" | "blueprint" | "prompt" | "refine" | "variations" | "qc" | "manual" | "producer" | "refmode" | "randomiser";
type Cmd = Record<string, unknown> & { type: string };

/** `id` is the stable English command id used for test ids; labels and hints are translated. */
const COMMANDS: { id: string; label: UiKey; hint: UiKey; panel?: Panel; cmd?: Cmd }[] = [
  { id: "new-beat", label: "cmd.newBeat", hint: "hint.newBeat" },
  { id: "producer-mode", label: "cmd.producer", hint: "hint.producer", panel: "producer" },
  { id: "manual-mode", label: "cmd.manual", hint: "hint.manual", panel: "manual" },
  { id: "reference-mode", label: "cmd.reference", hint: "hint.reference", panel: "refmode" },
  { id: "beat-blueprint", label: "cmd.blueprint", hint: "hint.blueprint", panel: "blueprint", cmd: { type: "BEAT_BLUEPRINT" } },
  { id: "suno-prompt", label: "cmd.prompt", hint: "hint.prompt", cmd: { type: "SUNO_PROMPT" } },
  { id: "prompt-refinement", label: "cmd.refine", hint: "hint.refine", panel: "refine" },
  { id: "prompt-variations", label: "cmd.variations", hint: "hint.variations", panel: "variations" },
  { id: "quality-control", label: "cmd.qc", hint: "hint.qc", cmd: { type: "QUALITY_CONTROL" } },
  { id: "randomiser", label: "cmd.randomiser", hint: "hint.randomiser", panel: "randomiser" },
  { id: "reset", label: "cmd.reset", hint: "hint.reset" },
];

function pickPanel(v: SessionView, cmd?: Cmd): Panel {
  if ((cmd?.type === "SUNO_PROMPT" || cmd?.type === "RANDOMISE") && v.session.phase === "delivered") return "prompt";
  if (cmd?.type === "QUALITY_CONTROL") return "qc";
  if (cmd?.type === "PROMPT_VARIATIONS") return "variations";
  if (cmd?.type === "BEAT_BLUEPRINT") return "blueprint";
  if (cmd?.type === "REFERENCE_MODE") return "reference";
  if (v.session.openQuestion || v.session.pendingMapping) return "question";
  if (v.session.startingMode === "reference_led" && v.session.questionsAsked === 0) return "reference";
  if (v.session.phase === "delivered" && v.lastDelivery) return "prompt";
  return "blueprint";
}

/** One-shot message handed over from the start page (e.g. the Randomiser summary). */
function takeHandoffMessage(id: string): string | null {
  if (typeof window === "undefined") return null;
  try {
    return window.sessionStorage.getItem(`sonora:message:${id}`);
  } catch {
    return null;
  }
}

export function Studio({ initial }: { initial: SessionView }) {
  const [view, setView] = useState(initial);
  const [panel, setPanel] = useState<Panel>(() => pickPanel(initial));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(() => initial.message ?? takeHandoffMessage(initial.session.id));
  useEffect(() => {
    try { window.sessionStorage.removeItem(`sonora:message:${initial.session.id}`); } catch { /* ignore */ }
  }, [initial.session.id]);
  const [confirmReset, setConfirmReset] = useState(false);
  const [variations, setVariations] = useState<PromptVersion[]>([]);
  const { t, m, locale } = useI18n();
  const s = view.session;
  // After an answer moves things on, bring the next step to the top of the screen.
  const [scrollTo, setScrollTo] = useState<{ target: "question" | "main"; n: number } | null>(null);
  const openId = useRef(initial.session.openQuestion?.id ?? null);
  useEffect(() => {
    if (!scrollTo) return;
    const el = document.querySelector<HTMLElement>(scrollTo.target === "question" ? '[data-testid="question-section"]' : '[data-testid="studio-main"]');
    if (el) window.scrollTo({ top: Math.max(0, el.getBoundingClientRect().top + window.scrollY - 12), behavior: "instant" as ScrollBehavior });
  }, [scrollTo]);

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
      const before = openId.current;
      const after = v.session.openQuestion?.id ?? null;
      openId.current = after;
      if (!opts.stay) {
        const nextPanel = pickPanel(v, cmd);
        setPanel(nextPanel);
        if (after && nextPanel === "question" && (after !== before || cmd.type === "REFRESH_OPTIONS")) setScrollTo((x) => ({ target: "question", n: (x?.n ?? 0) + 1 }));
        else if ((before && !after) || cmd.type === "RANDOMISE") setScrollTo((x) => ({ target: "main", n: (x?.n ?? 0) + 1 }));
      }
      return v;
    } finally { setBusy(false); }
  }, [s.id]);

  const recommended = CATEGORY_IDS.filter((c) => s.fields[c].state === "recommended");
  const latest = [...view.versions].filter((v) => v.kind !== "variation").sort((a, b) => b.number - a.number)[0];

  return (
    <div className="grid gap-5 xl:grid-cols-[200px_minmax(0,1fr)_340px]">
      {/* Command rail */}
      <nav className="space-y-1" aria-label={t("studio.commandsAria")}>
        <div className="mb-2 flex items-center justify-between">
          <span className="eyebrow">{t("studio.commands")}</span>
          <span className="mono text-xs text-steel" data-testid="question-counter">{s.questionsAsked} / {MAX_QUESTIONS}</span>
        </div>
        {COMMANDS.map((c) => (
          c.id === "new-beat" ? (
            <Link key={c.id} href="/" title={t(c.hint)} data-testid="cmd-new-beat" className="btn btn-ghost mono w-full justify-start text-xs">{t(c.label)}</Link>
          ) : (
            <button key={c.id} title={t(c.hint)} data-testid={`cmd-${c.id}`} disabled={busy}
              className={`btn btn-ghost mono w-full justify-start text-xs ${panel === c.panel ? "border-steel" : ""}`}
              onClick={() => {
                if (c.id === "reset") return setConfirmReset(true);
                if (c.cmd) void send(c.cmd);
                else if (c.panel) setPanel(c.panel);
              }}>
              {t(c.label)}
              {c.id === "producer-mode" && s.producerMode.enabled && <span className="ml-auto text-cyan">●</span>}
              {c.id === "manual-mode" && s.manualMode && <span className="ml-auto text-cyan">●</span>}
            </button>
          )
        ))}
        <div className="pt-4 text-xs text-steel">
          <div className="eyebrow mb-1">{t("studio.session")}</div>
          <div className="mono">{t(s.startingMode === "reference_led" ? "mode.reference" : "mode.blank")}</div>
          <Link href={projectHref(view.project.id)} className="mt-1 block truncate hover:text-bone">{projectName(view.project.name, locale)}</Link>
        </div>
      </nav>

      {/* Main */}
      <div className="min-w-0 space-y-4" data-testid="studio-main">
        {message && <div className="panel border-graphite-raised p-3 text-sm text-steel" data-testid="message">{m(message)}</div>}
        {error && <div className="panel p-3 text-sm text-error" role="alert" data-testid="error">{m(error)}</div>}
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
        {panel === "randomiser" && <RandomiserPanel view={view} busy={busy} send={send} />}
        {confirmReset && (
          <div className="fixed inset-0 z-50 grid place-items-center bg-black/70 p-4" role="dialog" aria-modal="true">
            <div className="panel max-w-md space-y-4 p-6">
              <h2 className="text-lg font-semibold">{t("reset.title")}</h2>
              <p className="text-sm text-steel">{t("reset.body")}</p>
              <div className="flex justify-end gap-2">
                <button className="btn" onClick={() => setConfirmReset(false)}>{t("reset.cancel")}</button>
                <button className="btn btn-primary" data-testid="confirm-reset" onClick={() => { setConfirmReset(false); void send({ type: "RESET" }); }}>{t("reset.confirm")}</button>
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
  const { t, m } = useI18n();
  const s = view.session;
  const q = s.openQuestion;
  if (!q) {
    return (
      <Section eyebrow={t("q.eyebrow")} title={t(s.questionsAsked >= MAX_QUESTIONS ? "q.capTitle" : "q.noOpen")}>
        <p className="text-sm text-steel">{m(view.plan.nextReason)}</p>
        <div className="mt-4 flex gap-2">
          <button className="btn" disabled={busy} onClick={() => void send({ type: "NEXT_QUESTION" })}>{t("q.next")}</button>
          <button className="btn btn-primary" disabled={busy} onClick={onReview}>{t("q.review")}</button>
        </div>
      </Section>
    );
  }
  return <QuestionCard key={q.id} q={q} view={view} busy={busy} send={send} onReview={onReview} />;
}

function QuestionCard({ q, view, busy, send, onReview }: P & { q: Question; onReview: () => void }) {
  const { t, m, cat, locale } = useI18n();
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

  const manualCard = (o: Question["options"][number]) => {
    const active = !!(field.state === "pending" && field.value?.manual);
    return (
      <div key={o.id} data-testid="option-manual" className={`rounded-lg border border-graphite-raised p-3 sm:col-span-2 2xl:col-span-3 ${active ? "is-pending" : ""}`}>
        <div className="flex items-center justify-between"><span className="font-medium">{optionLabel(o.id, o.label, locale)}</span><Tag>{t(active ? "q.pending" : "q.alwaysAvailable")}</Tag></div>
        <p className="mt-1 text-xs text-steel">{optionSummary(o.id, o.meaning, locale)}</p>
        <textarea className="input mt-2 min-h-16" data-testid="manual-text" placeholder={t("q.manualPlaceholder")} value={manual} onChange={(e) => setManual(e.target.value)} />
        {locale !== "en" && <p className="mt-1 text-[11px] text-steel/80">{t("hint.englishInput")}</p>}
        <div className="mt-2 flex flex-wrap items-center gap-3 text-xs">
          <label className="flex items-center gap-1"><input type="radio" checked={manualMode === "supplement"} onChange={() => setManualMode("supplement")} /> {t("q.addTo")}</label>
          <label className="flex items-center gap-1"><input type="radio" checked={manualMode === "override"} onChange={() => setManualMode("override")} /> {t("q.replace")}</label>
          <button className="btn ml-auto py-1 text-xs" data-testid="manual-set" disabled={busy} onClick={() => void send({ type: "MANUAL", category: q.category, questionId: q.id, text: manual, mode: manualMode })}>{t("q.setManual")}</button>
        </div>
      </div>
    );
  };

  return (
    <div data-testid="question-section" data-question-id={q.id} className="scroll-mt-3">
    <Section eyebrow={`${q.categoryNumber} · ${cat(q.category)}`} title={questionPrompt(q, locale)}
      actions={<><Tag>{max === 1 ? t("q.single") : t("q.multi", { n: max })}</Tag><span className="mono text-xs text-steel" data-testid="question-number">{t("q.number", { n: q.number })}</span></>}>
      <p className="-mt-2 mb-4 text-xs text-steel">{m(q.reason)}{q.refinement ? ` · ${t("q.refinement")}` : ""}</p>
      {(q.refreshes ?? 0) > 0 && <p className="-mt-2 mb-4 text-xs text-cyan" data-testid="refresh-note">{t(q.reshuffled ? "q.reshuffled" : "q.refreshed", { n: (q.refreshes ?? 0) + 1 })}</p>}
      <div className="grid gap-2 sm:grid-cols-2 2xl:grid-cols-3" data-testid="options">
        {q.options.map((o, i) => {
          if (o.kind === "manual") {
            return [
              <button key="refresh" type="button" data-testid="option-refresh" disabled={busy} onClick={() => void send({ type: "REFRESH_OPTIONS", questionId: q.id })}
                className="rounded-lg border border-dashed border-graphite-raised p-3 text-left transition hover:border-steel">
                <div className="flex items-start justify-between gap-2">
                  <span className="font-medium"><svg aria-hidden viewBox="0 0 16 16" className="mr-2 inline h-3 w-3 -translate-y-px text-steel" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d="M13.5 8a5.5 5.5 0 1 1-1.6-3.9" /><path d="M13.5 2.5v3h-3" /></svg>{t("q.refreshLabel")}</span>
                  <Tag>{t("q.refreshTag")}</Tag>
                </div>
                <p className="mt-1 text-xs leading-relaxed text-steel">{t("q.refreshSummary")}</p>
              </button>,
              manualCard(o),
            ];
          }
          const selected = pendingIds.includes(o.id);
          return (
            <button key={o.id} data-testid={`option-${o.id}`} disabled={busy} onClick={() => toggle(o.id)}
              className={`rounded-lg border border-graphite-raised p-3 text-left transition hover:border-steel ${selected ? "is-pending" : o.recommended ? "is-recommended" : ""}`}>
              <div className="flex items-start justify-between gap-2">
                <span className="font-medium"><span className="mono mr-2 text-xs text-steel">{i + 1 <= 9 ? i + 1 : "·"}</span>{optionLabel(o.id, o.label, locale)}</span>
                {selected ? <Tag tone="bone">{t("q.pending")}</Tag> : o.recommended ? <Tag>{t("q.recommended")}</Tag> : null}
              </div>
              <p className="mt-1 text-xs leading-relaxed text-steel" data-testid="option-summary">{optionSummary(o.id, o.meaning, locale)}</p>
              {o.example && <p className="mt-1 text-[11px] text-steel/80">{t("q.example", { track: o.example.track, what: optionDemonstrates(o.id, o.example.demonstrates, locale) })}</p>}
              {o.recommended && o.recommendationReason && !selected && <p className="mt-1 text-[11px] italic text-steel">{m(o.recommendationReason)}</p>}
            </button>
          );
        })}
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-graphite-raised pt-4">
        <button className="btn btn-primary" data-testid="confirm" disabled={busy || field.state !== "pending"} onClick={() => void send({ type: "CONFIRM" })}>{t("q.confirm")}</button>
        <button className="btn" disabled={busy || field.state !== "pending"} onClick={() => void send({ type: "CHANGE" })}>{t("q.change")}</button>
        <button className="btn btn-ghost" data-testid="skip" disabled={busy} onClick={() => void send({ type: "SKIP" })}>{t("q.skip")}</button>
        <button className="btn btn-ghost ml-auto" disabled={busy} onClick={onReview}>{t("q.review")}</button>
      </div>
      <form className="mt-4 flex gap-2" onSubmit={(e) => { e.preventDefault(); if (direct.trim()) void send({ type: "DIRECT", text: direct }).then(() => setDirect("")); }}>
        <input className="input" data-testid="direct-input" placeholder={t("q.directPlaceholder")} value={direct} onChange={(e) => setDirect(e.target.value)} />
        <button className="btn" disabled={busy || !direct.trim()}>{t("q.map")}</button>
      </form>
    </Section>
    </div>
  );
}

function MappingCard({ view, busy, send }: P) {
  const { t, cat, locale } = useI18n();
  const m = view.session.pendingMapping!;
  return (
    <Section eyebrow={t("map.eyebrow")} title={t("map.title")} actions={<>
      <button className="btn btn-primary" data-testid="confirm-mapping" disabled={busy} onClick={() => void send({ type: "CONFIRM_MAPPING" })}>{t("map.confirm")}</button>
      <button className="btn" disabled={busy} onClick={() => void send({ type: "REJECT_MAPPING" })}>{t("map.reject")}</button>
    </>}>
      <p className="mb-3 text-sm text-steel">“{m.text}”</p>
      <ul className="space-y-1 text-sm">
        {m.categories.map((c) => (
          <li key={c} className="flex gap-3"><span className="mono w-48 shrink-0 text-xs text-steel">{CATEGORIES[c].number} {cat(c)}</span><span>{fieldText(view.session.fields[c], locale)}</span></li>
        ))}
      </ul>
      {m.unmapped.length > 0 && <p className="mt-3 text-xs text-warning">{t("map.unmapped", { list: m.unmapped.join("; ") })}</p>}
    </Section>
  );
}

/* ---------- Reference analysis ---------- */
function ReferencePanel({ view, busy, send }: P) {
  const s = view.session;
  const recs = CATEGORY_IDS.filter((c) => s.fields[c].state === "recommended" && s.fields[c].recommendation?.provenance.some((p) => p.kind === "reference"));
  const [keep, setKeep] = useState<CategoryId[]>(recs);
  const { t, tp, m, cat, locale } = useI18n();
  return (
    <Section eyebrow={t("ref.eyebrow")} title={t("ref.title")} actions={<>
      <button className="btn btn-primary" data-testid="keep-traits" disabled={busy} onClick={() => void send({ type: "ACCEPT_RECOMMENDATIONS", categories: keep }).then((v) => { if (v && !v.session.openQuestion) void send({ type: "NEXT_QUESTION" }); })}>{tp("ref.keep", keep.length)}</button>
      <button className="btn" disabled={busy} onClick={() => void send({ type: "NEXT_QUESTION" })}>{t("ref.continueWithout")}</button>
    </>}>
      <div className="mb-4 flex flex-wrap gap-2">
        {s.references.map((r) => (
          <div key={r.id} className="rounded-lg border border-graphite-raised px-3 py-2 text-sm">
            <div>{[r.artist, r.song].filter(Boolean).join(" — ") || r.raw}</div>
            <div className="mt-1"><Tag>{t(r.level === "song" ? "ref.levelSong" : r.level === "artist" ? "ref.levelArtist" : "ref.levelGeneric")}</Tag></div>
          </div>
        ))}
      </div>
      <p className="mb-3 text-xs text-steel">{t("ref.explain")}</p>
      {recs.length === 0 && <p className="text-sm text-steel">{t("ref.none")}</p>}
      <div className="grid gap-2 sm:grid-cols-2">
        {recs.map((c) => {
          const f = s.fields[c];
          const on = keep.includes(c);
          return (
            <label key={c} className={`flex cursor-pointer gap-3 rounded-lg border border-graphite-raised p-3 ${on ? "is-pending" : "is-recommended"}`}>
              <input type="checkbox" checked={on} onChange={() => setKeep(on ? keep.filter((x) => x !== c) : [...keep, c])} />
              <span>
                <span className="eyebrow">{CATEGORIES[c].number} {cat(c)}</span>
                <span className="block text-sm">{fieldText(f, locale)}</span>
                <span className="block text-xs text-steel">{m(f.recommendation?.reason)}</span>
              </span>
            </label>
          );
        })}
      </div>
    </Section>
  );
}

/* ---------- Randomiser ---------- */
function RandomiserPanel({ view, busy, send }: P) {
  const { t } = useI18n();
  const kept = CATEGORY_IDS.filter((c) => view.session.fields[c].state === "locked").length;
  return (
    <Section eyebrow={t("rnd.eyebrow")} title={t("rnd.title")}>
      <p className="-mt-2 mb-2 text-sm text-steel">{t("rnd.sessionBody")}</p>
      {kept > 0 && <p className="mb-3 text-xs text-cyan" data-testid="randomiser-kept">{t("rnd.kept", { n: kept })}</p>}
      <div className="grid gap-2 sm:grid-cols-3" data-testid="randomiser-modes">
        {RANDOMISER_MODES.map((mode) => (
          <div key={mode} className="flex flex-col rounded-lg border border-graphite-raised p-3">
            <span className="font-medium">{t(`rnd.${mode}`)}</span>
            <span className="mt-1 flex-1 text-xs leading-relaxed text-steel">{t(`rnd.${mode}Body`)}</span>
            <button className="btn btn-primary mt-3" data-testid={`randomise-${mode}`} disabled={busy} onClick={() => void send({ type: "RANDOMISE", mode, seed: newSeed() })}>{t("rnd.roll", { mode: t(`rnd.${mode}`) })}</button>
          </div>
        ))}
      </div>
    </Section>
  );
}

/* ---------- Blueprint review ---------- */
function BlueprintReview({ view, busy, send }: P) {
  const s = view.session;
  const recs = CATEGORY_IDS.filter((c) => s.fields[c].state === "recommended");
  const { t, tp } = useI18n();
  return (
    <Section eyebrow={t("bp.eyebrow")} title={t("bp.title")} actions={<>
      {recs.length > 0 && <button className="btn" disabled={busy} onClick={() => void send({ type: "ACCEPT_RECOMMENDATIONS", categories: "all" }, { stay: true })}>{tp("bp.acceptAll", recs.length)}</button>}
      {s.questionsAsked < MAX_QUESTIONS && <button className="btn" disabled={busy} onClick={() => void send({ type: "NEXT_QUESTION" })}>{t("bp.continue")}</button>}
      <button className="btn btn-primary" data-testid="build-prompt" disabled={busy} onClick={() => void send({ type: "SUNO_PROMPT" })}>{t("bp.build")}</button>
    </>}>
      <BlueprintSections view={view} busy={busy} send={send} editable />
    </Section>
  );
}

function BlueprintSections({ view, busy, send, editable, fields }: P & { editable?: boolean; fields?: Record<CategoryId, BlueprintField> }) {
  const { t, m, cat, locale } = useI18n();
  const src = fields ?? view.session.fields;
  // English shows the engine's own text; other languages look labels up by option id.
  const title = (i: { category: CategoryId; title: string }) => (locale === "en" ? i.title : cat(i.category));
  const value = (i: { category: CategoryId; value: string }) => (locale === "en" ? i.value : fieldText(src[i.category], locale));
  return (
    <div className="grid gap-4 md:grid-cols-2">
      {view.blueprint.map((sec) => (
        <div key={sec.id}>
          <div className="eyebrow mb-2">{sectionTitle(sec.id, locale)}</div>
          <div className="space-y-2">
            {sec.confirmed.map((i) => (
              <div key={i.category} className="is-locked rounded-lg border p-2 text-sm">
                <div className="flex items-center justify-between gap-2"><span className="text-locked flex items-center gap-1 text-xs"><LockIcon /> {title(i)}</span>
                  {editable && <button className="text-xs text-steel hover:text-bone" disabled={busy} onClick={() => void send({ type: "UNLOCK", category: i.category }, { stay: true })}>{t("bp.unlock")}</button>}</div>
                <div className="mt-1">{value(i)}</div>
                <div className="text-[11px] text-steel">{t("bp.confirmed", { source: m(i.source) })}</div>
              </div>
            ))}
            {sec.recommended.map((i) => (
              <div key={i.category} className={`rounded-lg border p-2 text-sm ${i.status === "recommendation-accepted" ? "is-locked" : i.status === "pending" ? "is-pending" : "is-recommended"}`}>
                <div className="flex items-center justify-between gap-2">
                  <span className={`flex items-center gap-1 text-xs ${i.status === "recommendation-accepted" ? "text-locked" : "text-steel"}`}>{i.status === "recommendation-accepted" && <LockIcon />} {title(i)}</span>
                  <Tag tone={i.status === "pending" ? "bone" : "steel"}>{t(i.status === "recommendation-accepted" ? "bp.recAccepted" : i.status === "pending" ? "q.pending" : "bp.rec")}</Tag>
                </div>
                <div className="mt-1">{value(i)}</div>
                <div className="text-[11px] text-steel">{m(i.source)}</div>
                {i.status === "recommendation-open" && (
                  <div className="mt-1 flex gap-3 text-xs">
                    <button className="text-bone hover:underline" disabled={busy} onClick={() => void send({ type: "ACCEPT_RECOMMENDATIONS", categories: [i.category] }, { stay: true })}>{t("bp.accept")}</button>
                    <button className="text-steel hover:underline" disabled={busy} onClick={() => void send({ type: "REJECT_RECOMMENDATION", category: i.category }, { stay: true })}>{t("bp.reject")}</button>
                  </div>
                )}
                {i.status === "recommendation-accepted" && editable && <button className="mt-1 text-xs text-steel hover:text-bone" disabled={busy} onClick={() => void send({ type: "UNLOCK", category: i.category }, { stay: true })}>{t("bp.unlock")}</button>}
              </div>
            ))}
          </div>
        </div>
      ))}
      {view.blueprint.length === 0 && <p className="text-sm text-steel">{t("bp.nothing")}</p>}
    </div>
  );
}

function BlueprintSidebar({ view, busy, send, recommendedCount }: P & { recommendedCount: number }) {
  const s = view.session;
  const locked = CATEGORY_IDS.filter((c) => s.fields[c].state === "locked").length;
  const { t, cat, locale } = useI18n();
  return (
    <aside className="space-y-3" aria-label={t("side.title")}>
      <div className="flex items-center justify-between"><span className="eyebrow">{t("side.title")}</span><span className="mono text-xs text-steel">{t("side.counts", { locked, rec: recommendedCount })}</span></div>
      {s.references.length > 0 && (
        <div className="flex flex-wrap gap-1">{s.references.map((r) => <Tag key={r.id}>{[r.artist, r.song].filter(Boolean).join(" — ")}</Tag>)}</div>
      )}
      {view.blueprint.map((sec) => (
        <div key={sec.id} className="panel p-3">
          <div className="eyebrow mb-1">{sectionTitle(sec.id, locale)}</div>
          {[...sec.confirmed, ...sec.recommended].map((i) => (
            <div key={i.category} className="py-1 text-sm" data-testid={`bp-${i.category}`} data-status={i.status}>
              <div className={`flex items-center gap-1 text-[11px] ${i.status === "confirmed" || i.status === "recommendation-accepted" ? "text-locked" : "text-steel"}`}>
                {(i.status === "confirmed" || i.status === "recommendation-accepted") && <LockIcon />}{locale === "en" ? i.title : cat(i.category)}
                {i.status === "recommendation-open" && <span className="ml-auto rounded border border-dashed border-steel px-1 text-[9px] uppercase">{t("side.rec")}</span>}
                {i.status === "pending" && <span className="ml-auto rounded border border-bone px-1 text-[9px] uppercase text-bone">{t("side.pending")}</span>}
              </div>
              <div className={i.status === "recommendation-open" ? "text-steel" : ""}>{locale === "en" ? i.value : fieldText(s.fields[i.category], locale)}</div>
              {i.status === "recommendation-open" && <button className="text-[11px] text-bone hover:underline" disabled={busy} onClick={() => void send({ type: "ACCEPT_RECOMMENDATIONS", categories: [i.category] }, { stay: true })}>{t("bp.accept")}</button>}
            </div>
          ))}
        </div>
      ))}
      {view.blueprint.length === 0 && <p className="panel p-3 text-sm text-steel">{t("side.empty")}</p>}
    </aside>
  );
}

/* ---------- Prompt Desk: delivery A–E ---------- */
function PromptDesk({ view, busy, send, onRefine, onVary }: P & { onRefine: () => void; onVary: () => void }) {
  const d = view.lastDelivery;
  const { t, m, locale } = useI18n();
  const [copied, setCopied] = useState(false);
  const version = view.versions.find((v) => v.id === d?.versionId);
  // Re-verify on the client with the same deterministic verifier, on the exact text shown.
  const check = useMemo(() => (d ? verifyStylePrompt(d.C.text) : null), [d]);
  const copyEnabled = !!d && !!check && canCopy(d.C.text, check) && check.count === d.C.verification.count;
  if (!d) {
    return <Section eyebrow={t("pd.eyebrow")} title={t("pd.none")}><p className="text-sm text-steel">{t("pd.runHint")}</p><button className="btn btn-primary mt-3" disabled={busy} onClick={() => void send({ type: "SUNO_PROMPT" })}>{t("pd.build")}</button></Section>;
  }
  async function copy() {
    if (!copyEnabled || !d) return;
    await navigator.clipboard?.writeText(d.C.text).catch(() => undefined);
    await client.recordCopy(d.versionId).catch(() => null);
    setCopied(true); setTimeout(() => setCopied(false), 1500);
  }
  // Section A in CS/DE is rebuilt from the version's blueprint snapshot; English keeps the engine's prose.
  const refs = Number(/^Reference-led: (\d+)/.exec(d.A.text.find((x) => x.startsWith("Reference-led:")) ?? "")?.[1] ?? 0);
  const identity = (version && productionIdentity(version.blueprintSnapshot, { references: refs, instrumentalOnly: d.A.text.includes("Instrumental only, as requested.") }, locale)) ?? d.A.text;
  return (
    <div className="space-y-4" data-testid="delivery">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div><div className="eyebrow">{t("pd.eyebrow")}</div><div className="mono text-sm">{t("pd.version", { n: version?.number ?? "?" })}{version?.kind === "refinement" ? ` · ${t("pd.refinementSuffix")}` : ""}</div></div>
        <div className="flex gap-2"><button className="btn" onClick={onRefine}>{t("pd.refine")}</button><button className="btn" onClick={onVary}>{t("pd.vary")}</button></div>
      </div>
      <Section eyebrow="A" title={t("pd.A")}><div data-testid="section-A" className="space-y-1 text-sm">{identity.map((x) => <p key={x}>{x}</p>)}</div></Section>
      <Section eyebrow="B" title={t("pd.B")}><div data-testid="section-B"><BlueprintSections view={{ ...view, blueprint: d.B.sections }} fields={version?.blueprintSnapshot} busy={busy} send={send} /></div></Section>
      <section className="panel is-locked border p-5" data-testid="section-C">
        <div className="eyebrow">C</div>
        <h2 className="mt-1 text-xl font-semibold tracking-tight">{t("pd.C")}</h2>
        {locale !== "en" && <p className="mt-1 text-xs text-steel" data-testid="prompt-english-note">{t("pd.promptEnglish")}</p>}
        <pre lang="en" className="mt-4 whitespace-pre-wrap rounded-lg border border-graphite-raised bg-obsidian p-4 font-sans text-[15px] leading-relaxed" data-testid="prompt-text">{d.C.text}</pre>
        <div className="mt-3 flex flex-wrap items-center gap-3">
          <span className="mono text-sm text-locked" data-testid="char-count" lang="en">{check?.label}</span>
          {locale !== "en" && <span className="text-xs text-steel" data-testid="char-caption">({t("pd.countCaption")})</span>}
          {check?.inTargetBand ? <Tag tone="cyan">{t("pd.inBand")}</Tag> : <Tag>{t("pd.outBand")}</Tag>}
          <button className="btn btn-primary ml-auto" data-testid="copy" disabled={!copyEnabled} onClick={() => void copy()}>{t(copied ? "pd.copied" : "pd.copy")}</button>
        </div>
      </section>
      <Section eyebrow="D" title={t("pd.D")}>
        <ul className="space-y-2 text-sm" data-testid="section-D">
          {d.D.settings.map((st) => (
            <li key={st.name} className="is-recommended rounded-lg border p-3">
              <div className="flex flex-wrap items-center gap-2"><span className="mono">{settingLabel(st, locale)}</span><Tag>{t(st.status === "unconfirmed_control" ? "set.unconfirmed" : "set.recommendation")}</Tag></div>
              <p className="mt-1 text-xs text-steel">{m(st.reason)}</p>
            </li>
          ))}
        </ul>
        <p className="mt-3 text-xs text-steel">{m(d.D.note)}</p>
      </Section>
      <Section eyebrow="E" title={t("pd.E")}><ul className="list-disc space-y-1 pl-5 text-sm text-steel" data-testid="section-E">{d.E.notes.map((n) => <li key={n}>{m(n)}</li>)}</ul></Section>
    </div>
  );
}

/* ---------- Refinement Desk ---------- */
function RefinementDesk({ view, latest, busy, send }: P & { latest?: PromptVersion }) {
  const { t, cat, locale } = useI18n();
  const mains = view.versions.filter((v) => v.kind !== "variation");
  const [parentId, setParentId] = useState(latest?.id ?? "");
  const [symptoms, setSymptoms] = useState<string[]>([]);
  const [note, setNote] = useState("");
  const parent = view.versions.find((v) => v.id === parentId);
  const child = [...view.versions].reverse().find((v) => v.parentVersionId === parentId && v.kind === "refinement");
  if (!mains.length) return <Section eyebrow={t("rf.eyebrow")} title={t("rf.nothing")}><p className="text-sm text-steel">{t("rf.buildFirst")}</p></Section>;
  return (
    <Section eyebrow={t("rf.eyebrow")} title={t("rf.title")}>
      <div className="mb-3 flex items-center gap-2 text-sm"><span className="text-steel">{t("rf.version")}</span>
        <select className="input w-auto py-1" value={parentId} onChange={(e) => setParentId(e.target.value)}>{mains.map((v) => <option key={v.id} value={v.id}>v{v.number} · {v.countLabel}</option>)}</select></div>
      <div className="grid gap-2 sm:grid-cols-2">
        {SYMPTOM_OPTIONS.map((sym) => {
          const on = symptoms.includes(sym.id);
          return (
            <label key={sym.id} className={`flex cursor-pointer gap-2 rounded-lg border border-graphite-raised p-3 text-sm ${on ? "is-pending" : ""}`}>
              <input type="checkbox" data-testid={`symptom-${sym.id}`} checked={on} onChange={() => setSymptoms(on ? symptoms.filter((x) => x !== sym.id) : [...symptoms, sym.id])} />
              <span>{localiseSymptom(sym.id, locale)}<span className="block text-xs text-steel">{t("rf.reopens", { list: sym.affects.map((c) => cat(c)).join(", ") })}</span></span>
            </label>
          );
        })}
      </div>
      <textarea className="input mt-3 min-h-16" placeholder={t("rf.notePlaceholder")} value={note} onChange={(e) => setNote(e.target.value)} />
      <div className="mt-3 flex gap-2">
        <button className="btn btn-primary" data-testid="refine" disabled={busy || !symptoms.length || !parentId} onClick={async () => {
          if (note.trim()) await client.addGenerationNote(parentId, { text: note, symptoms }).catch(() => null);
          await send({ type: "PROMPT_REFINEMENT", parentVersionId: parentId, symptoms, note });
        }}>{t("rf.diagnose")}</button>
      </div>
      {view.pendingRefinement && <p className="mt-3 text-xs text-steel">{t("rf.inProgress")}</p>}
      {parent && child && <VersionDiff a={parent} b={child} />}
    </Section>
  );
}

function VersionDiff({ a, b }: { a: PromptVersion; b: PromptVersion }) {
  const fields = diffBlueprints(a.blueprintSnapshot, b.blueprintSnapshot);
  const clauses = diffPrompts(a.stylePrompt, b.stylePrompt);
  const { t, cat, locale } = useI18n();
  return (
    <div className="mt-5 space-y-3 border-t border-graphite-raised pt-4" data-testid="diff">
      <div className="eyebrow">{t("diff.title", { a: a.number, b: b.number })} <span className="mono">{t("diff.chars", { a: a.verifiedCount, b: b.verifiedCount })}</span></div>
      <ul className="space-y-1 text-sm">{fields.map((f) => <li key={f.category}><span className="mono text-xs text-steel">{cat(f.category)}</span>: <span className="line-through text-steel">{locale === "en" ? f.before : fieldText(a.blueprintSnapshot[f.category], locale)}</span> → <span className="text-locked">{locale === "en" ? f.after : fieldText(b.blueprintSnapshot[f.category], locale)}</span></li>)}</ul>
      <div className="text-sm" lang="en">{clauses.removed.map((c) => <p key={`r${c}`} className="text-error/80 line-through">− {c}</p>)}{clauses.added.map((c) => <p key={`a${c}`} className="text-locked">+ {c}</p>)}</div>
    </div>
  );
}

/* ---------- Variations ---------- */
function VariationsPanel({ view, latest, variations, busy, send }: P & { latest?: PromptVersion; variations: PromptVersion[] }) {
  const { t, cat, locale } = useI18n();
  const lockedCats = CATEGORY_IDS.filter((c) => view.session.fields[c].state === "locked" && c !== "finalDirection");
  const [open, setOpen] = useState<CategoryId[]>([]);
  const [count, setCount] = useState(3);
  const list = variations.length ? variations : view.versions.filter((v) => v.kind === "variation" && v.parentVersionId === latest?.id);
  if (!latest) return <Section eyebrow={t("vr.eyebrow")} title={t("vr.nothing")}><p className="text-sm text-steel">{t("rf.buildFirst")}</p></Section>;
  return (
    <Section eyebrow={t("vr.eyebrow")} title={t("vr.title", { n: latest.number })}>
      <p className="mb-2 text-sm text-steel">{t("vr.choose")}</p>
      <div className="flex flex-wrap gap-2">
        {lockedCats.map((c) => {
          const on = open.includes(c);
          return <button key={c} data-testid={`vary-${c}`} className={`btn py-1 text-xs ${on ? "is-pending" : ""}`} onClick={() => setOpen(on ? open.filter((x) => x !== c) : [...open, c])}>{cat(c)}</button>;
        })}
      </div>
      <div className="mt-3 flex items-center gap-2 text-sm"><span className="text-steel">{t("vr.directions")}</span>
        {[2, 3, 4].map((n) => <button key={n} className={`btn mono py-1 text-xs ${count === n ? "is-pending" : ""}`} onClick={() => setCount(n)}>{n}</button>)}
        <button className="btn btn-primary ml-auto" data-testid="make-variations" disabled={busy || !open.length} onClick={() => void send({ type: "PROMPT_VARIATIONS", parentVersionId: latest.id, categories: open, count })}>{t("vr.generate")}</button>
      </div>
      <div className="mt-5 grid gap-3 lg:grid-cols-2">
        {list.map((v) => {
          const diff = diffPrompts(latest.stylePrompt, v.stylePrompt);
          return (
            <div key={v.id} className="rounded-lg border border-graphite-raised p-3 text-sm">
              <div className="flex items-center justify-between gap-2"><span className="mono">v{v.number}</span><span className="mono text-xs text-steel">{v.countLabel}</span></div>
              <div className="mt-1 text-xs text-steel">{v.variation ? localiseLabelList(v.variation.title, locale) : null}</div>
              <p className="mt-2 leading-relaxed" lang="en">{v.stylePrompt.split(/(?<=\.)\s+/).map((c, i) => <span key={i} className={diff.added.includes(c) ? "text-bone underline decoration-steel underline-offset-4" : "text-steel"}>{c} </span>)}</p>
              <div className="mt-2 text-xs text-steel">{v.settings.map((st) => settingLabel(st, locale)).join(" · ")}</div>
              <button className="btn mt-3 py-1 text-xs" disabled={busy || v.promoted} onClick={async () => { const r = await send({ type: "PROMOTE_VARIATION", versionId: v.id }, { stay: true }); if (r) await send({ type: "SUNO_PROMPT" }); }}>{t(v.promoted ? "vr.promoted" : "vr.promote")}</button>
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
  const { t, tp, m } = useI18n();
  if (!qc) return <Section eyebrow={t("qc.eyebrow")} title={t("qc.run")}><p className="text-sm text-steel">{t("qc.noReport")}</p></Section>;
  return (
    <Section eyebrow={t("qc.eyebrow")} title={qc.passed ? t("qc.pass") : tp("qc.errors", qc.errors)} actions={<span className="mono text-xs text-steel">{m(view.message)}</span>}>
      <div className="grid gap-3 md:grid-cols-2" data-testid="qc">
        {Object.entries(qc.byDomain).map(([domain, issues]) => (
          <div key={domain} className="rounded-lg border border-graphite-raised p-3">
            <div className="flex items-center justify-between"><span className="eyebrow">{t(`qc.d.${domain}` as UiKey)}</span>{issues.length === 0 ? <Tag tone="cyan">{t("qc.clear")}</Tag> : <Tag tone={issues.some((i) => i.severity === "error") ? "error" : issues.some((i) => i.severity === "warning") ? "warning" : "steel"}>{issues.length}</Tag>}</div>
            <ul className="mt-2 space-y-1 text-xs">{issues.map((i, k) => <li key={k} className={i.severity === "error" ? "text-error" : i.severity === "warning" ? "text-warning" : "text-steel"}>{m(i.message)}{i.fix ? ` ${m(i.fix)}` : ""}</li>)}</ul>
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
  const { t, cat, locale } = useI18n();
  return (
    <Section eyebrow={t("mm.eyebrow")} title={t("mm.title")} actions={
      <button className="btn" disabled={busy} onClick={() => void send({ type: "MANUAL_MODE", enabled: !s.manualMode }, { stay: true })}>{t(s.manualMode ? "mm.off" : "mm.on")}</button>}>
      <p className="mb-3 text-xs text-steel">{t("mm.explain")}</p>
      {locale !== "en" && <p className="-mt-2 mb-3 text-xs text-steel">{t("hint.englishInput")}</p>}
      <div className="space-y-2">
        {CATEGORY_IDS.map((c) => {
          const f = s.fields[c];
          const locked = f.state === "locked";
          return (
            <div key={c} className={`grid items-center gap-2 rounded-lg border border-graphite-raised p-2 sm:grid-cols-[200px_1fr_auto] ${locked ? "is-locked" : f.state === "pending" ? "is-pending" : ""}`}>
              <span className={`text-xs ${locked ? "text-locked" : "text-steel"}`}>{locked && <LockIcon />} {CATEGORIES[c].number} {cat(c)}</span>
              {locked ? <span className="text-sm">{fieldText(f, locale)}</span> : (
                <input className="input py-1" data-testid={`manual-${c}`} placeholder={f.state === "pending" ? fieldText(f, locale) : t("mm.typePlaceholder")} value={drafts[c] ?? ""} onChange={(e) => setDrafts({ ...drafts, [c]: e.target.value })} />
              )}
              <div className="flex gap-1">
                {!locked && <button className="btn py-1 text-xs" disabled={busy || !(drafts[c] ?? "").trim()} onClick={() => void send({ type: "MANUAL", category: c, text: drafts[c], mode: "override" }, { stay: true })}>{t("mm.set")}</button>}
                {f.state === "pending" && <button className="btn btn-primary py-1 text-xs" data-testid={`manual-confirm-${c}`} disabled={busy} onClick={() => void send({ type: "CONFIRM", category: c }, { stay: true })}>{t("mm.confirm")}</button>}
                {locked && <button className="btn py-1 text-xs" disabled={busy} onClick={() => void send({ type: "UNLOCK", category: c }, { stay: true })}>{t("bp.unlock")}</button>}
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
  const cats = CATEGORY_IDS.filter((c) => c !== "genre" && c !== "subgenre" && c !== "finalDirection");
  const { t, cat } = useI18n();
  return (
    <Section eyebrow={t("pr.eyebrow")} title={t("pr.title")} actions={<>
      <button className="btn btn-primary" data-testid="producer-on" disabled={busy || (Array.isArray(scope) && !scope.length)} onClick={() => void send({ type: "PRODUCER_MODE", enabled: true, scope }, { stay: true })}>{t(s.producerMode.enabled ? "pr.update" : "pr.on")}</button>
      {s.producerMode.enabled && <button className="btn" disabled={busy} onClick={() => void send({ type: "PRODUCER_MODE", enabled: false }, { stay: true })}>{t("pr.off")}</button>}
    </>}>
      <p className="mb-3 text-sm text-steel">{t("pr.explain")}</p>
      <div className="flex flex-wrap gap-2 text-sm">
        <button className={`btn py-1 text-xs ${scope === "session" ? "is-pending" : ""}`} onClick={() => setScope("session")}>{t("pr.whole")}</button>
        {cats.map((c) => {
          const on = Array.isArray(scope) && scope.includes(c);
          return <button key={c} className={`btn py-1 text-xs ${on ? "is-pending" : ""}`} onClick={() => setScope(Array.isArray(scope) ? (on ? scope.filter((x) => x !== c) : [...scope, c]) : [c])}>{cat(c)}</button>;
        })}
      </div>
    </Section>
  );
}

function ReferenceModePanel({ busy, send }: { busy: boolean; send: Send }) {
  const [text, setText] = useState("");
  const { t } = useI18n();
  return (
    <Section eyebrow={t("rm.eyebrow")} title={t("rm.title")}>
      <p className="mb-3 text-sm text-steel">{t("rm.explain")}</p>
      <form className="flex gap-2" onSubmit={(e) => { e.preventDefault(); if (text.trim()) void send({ type: "REFERENCE_MODE", input: text }); }}>
        <input className="input" data-testid="reference-input" placeholder={t("rm.placeholder")} value={text} onChange={(e) => setText(e.target.value)} />
        <button className="btn btn-primary" disabled={busy || !text.trim()}>{t("rm.analyse")}</button>
      </form>
    </Section>
  );
}

export { MANUAL_OPTION_ID };
