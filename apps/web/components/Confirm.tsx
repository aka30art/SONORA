"use client";
import { useState } from "react";
import { useI18n } from "@/lib/i18n";

/** A small inline "are you sure?" step in the SONORA style (no browser dialog). */
export function ConfirmButton({ label, question, confirmLabel, onConfirm, testId, disabled }: {
  label: string; question: string; confirmLabel: string; onConfirm: () => Promise<void> | void; testId: string; disabled?: boolean;
}) {
  const { t } = useI18n();
  const [asking, setAsking] = useState(false);
  const [busy, setBusy] = useState(false);
  if (!asking) {
    return <button type="button" className="btn btn-ghost py-1 text-xs text-error" disabled={disabled} onClick={() => setAsking(true)} data-testid={testId}>{label}</button>;
  }
  return (
    <div className="w-full space-y-2 rounded-lg border border-error/60 p-3 text-sm" role="alertdialog" data-testid={`${testId}-confirm`}>
      <p>{question}</p>
      <div className="flex flex-wrap gap-2">
        <button type="button" className="btn border-error py-1 text-xs text-error" disabled={busy}
          onClick={async () => { setBusy(true); try { await onConfirm(); } finally { setBusy(false); setAsking(false); } }} data-testid={`${testId}-yes`}>{confirmLabel}</button>
        <button type="button" className="btn btn-ghost py-1 text-xs" disabled={busy} onClick={() => setAsking(false)} data-testid={`${testId}-no`}>{t("common.cancel")}</button>
      </div>
    </div>
  );
}
