"use client";
import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { parseInput } from "@sonora/reference-analysis";

/** NEW BEAT: one input. Mode is resolved from it; the user can switch before Q1. */
export function StartScreen() {
  const router = useRouter();
  const [text, setText] = useState("");
  const [override, setOverride] = useState<"auto" | "blank_canvas" | "reference_led">("auto");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const parsed = useMemo(() => parseInput(text), [text]);
  const auto = parsed.references.length > 0 ? "reference_led" : "blank_canvas";
  const mode = override === "auto" ? auto : override;

  async function start(blank = false) {
    setBusy(true); setError(null);
    const res = await fetch("/api/sessions", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(blank ? { text: "", mode: "blank_canvas" } : { text, mode: override }) });
    const data = await res.json();
    setBusy(false);
    if (!res.ok) return setError(data.error ?? "Could not start the session.");
    router.push(`/studio/${data.session.id}`);
  }

  return (
    <section className="space-y-6">
      <div>
        <div className="eyebrow">Beat Builder Prompt Studio</div>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">Shape the Sound. Build the Music.</h1>
        <p className="mt-3 max-w-2xl text-steel">One question at a time, twelve or more options each, nothing locked until you confirm. The result is one verified SUNO Style of Music prompt of 1,000 characters or fewer, plus recommended settings.</p>
      </div>
      <div className="panel space-y-4 p-5">
        <label className="eyebrow" htmlFor="start-input">Describe an idea, or name artists/songs</label>
        <textarea id="start-input" data-testid="start-input" className="input min-h-28 text-base" placeholder="e.g. Travis Scott — MY EYES   ·   Future — Mask Off; Joji — SLOW DANCING IN THE DARK   ·   lo-fi hip-hop, Rhodes, 84 bpm" value={text} onChange={(e) => setText(e.target.value)} />
        <div className="flex flex-wrap items-center gap-3 text-sm">
          <span className="text-steel">Mode:</span>
          <span data-testid="mode-preview" className="mono rounded border border-graphite-raised px-2 py-0.5">{mode === "reference_led" ? "REFERENCE-LED" : "BLANK CANVAS"}</span>
          {parsed.references.length > 0 && <span className="text-steel">{parsed.references.length} reference{parsed.references.length > 1 ? "s" : ""} detected</span>}
          {parsed.concept && mode === "blank_canvas" && text && <span className="text-steel">Your idea is mapped to fields for you to confirm.</span>}
          <select className="input ml-auto w-auto py-1 text-xs" value={override} onChange={(e) => setOverride(e.target.value as typeof override)} aria-label="Switch mode">
            <option value="auto">Auto-resolve mode</option>
            <option value="blank_canvas">Force Blank Canvas</option>
            <option value="reference_led">Force Reference-Led</option>
          </select>
        </div>
        {error && <p className="text-sm text-error">{error}</p>}
        <div className="flex flex-wrap gap-3">
          <button className="btn btn-primary" data-testid="start" disabled={busy || !text.trim()} onClick={() => start(false)}>Start session</button>
          <button className="btn" data-testid="start-blank" disabled={busy} onClick={() => start(true)}>Start blank</button>
        </div>
      </div>
      <div className="grid gap-3 text-sm sm:grid-cols-3">
        {[
          ["Blank Canvas", "No genre, mood, tempo or instrument assumed. The first question sets the direction."],
          ["Reference-Led", "Name an artist or song. Traits are analysed first; song beats artist; names never reach the prompt."],
          ["Verified output", "Counted on the exact text. Copy stays disabled above 1,000 characters."],
        ].map(([t, d]) => (
          <div key={t} className="panel p-4"><div className="font-medium">{t}</div><p className="mt-1 text-steel">{d}</p></div>
        ))}
      </div>
    </section>
  );
}
