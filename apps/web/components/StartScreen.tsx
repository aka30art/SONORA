"use client";
import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { parseInput } from "@sonora/reference-analysis";
import { client, errorMessage } from "@/lib/client";
import { studioHref } from "@/lib/routes";
import { useI18n } from "@/lib/i18n";

/** NEW BEAT: one input. Mode is resolved from it; the user can switch before Q1. */
export function StartScreen() {
  const router = useRouter();
  const { t, tp, m, locale } = useI18n();
  const [text, setText] = useState("");
  const [override, setOverride] = useState<"auto" | "blank_canvas" | "reference_led">("auto");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const parsed = useMemo(() => parseInput(text), [text]);
  const auto = parsed.references.length > 0 ? "reference_led" : "blank_canvas";
  const mode = override === "auto" ? auto : override;

  async function start(blank = false) {
    setBusy(true); setError(null);
    try {
      const view = await client.startSession(blank ? { text: "", mode: "blank_canvas" } : { text, mode: override });
      router.push(studioHref(view.session.id));
    } catch (e) {
      setError(m(errorMessage(e)));
      setBusy(false);
    }
  }

  return (
    <section className="space-y-6">
      <div>
        <div className="eyebrow">{t("brand.product")}</div>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">{t("brand.tagline")}</h1>
        <p className="mt-3 max-w-2xl text-steel">{t("start.intro")}</p>
      </div>
      <div className="panel space-y-4 p-5">
        <label className="eyebrow" htmlFor="start-input">{t("start.inputLabel")}</label>
        <textarea id="start-input" data-testid="start-input" className="input min-h-28 text-base" placeholder={t("start.placeholder")} value={text} onChange={(e) => setText(e.target.value)} />
        {locale !== "en" && <p className="-mt-2 text-xs text-steel" data-testid="english-note">{t("start.englishNote")}</p>}
        <div className="flex flex-wrap items-center gap-3 text-sm">
          <span className="text-steel">{t("start.mode")}</span>
          <span data-testid="mode-preview" className="mono rounded border border-graphite-raised px-2 py-0.5">{t(mode === "reference_led" ? "mode.reference" : "mode.blank")}</span>
          {parsed.references.length > 0 && <span className="text-steel">{tp("start.refsDetected", parsed.references.length)}</span>}
          {parsed.concept && mode === "blank_canvas" && text && <span className="text-steel">{t("start.mapped")}</span>}
          <select className="input ml-auto w-auto py-1 text-xs" value={override} onChange={(e) => setOverride(e.target.value as typeof override)} aria-label={t("start.switchMode")}>
            <option value="auto">{t("start.auto")}</option>
            <option value="blank_canvas">{t("start.forceBlank")}</option>
            <option value="reference_led">{t("start.forceRef")}</option>
          </select>
        </div>
        {error && <p className="text-sm text-error">{error}</p>}
        <div className="flex flex-wrap gap-3">
          <button className="btn btn-primary" data-testid="start" disabled={busy || !text.trim()} onClick={() => start(false)}>{t("start.start")}</button>
          <button className="btn" data-testid="start-blank" disabled={busy} onClick={() => start(true)}>{t("start.blank")}</button>
        </div>
      </div>
      <div className="grid gap-3 text-sm sm:grid-cols-3">
        {[
          [t("start.card.blank.title"), t("start.card.blank.body")],
          [t("start.card.ref.title"), t("start.card.ref.body")],
          [t("start.card.verified.title"), t("start.card.verified.body")],
        ].map(([t, d]) => (
          <div key={t} className="panel p-4"><div className="font-medium">{t}</div><p className="mt-1 text-steel">{d}</p></div>
        ))}
      </div>
    </section>
  );
}
