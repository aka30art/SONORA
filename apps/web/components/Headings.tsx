"use client";
import Link from "next/link";
import type { UiKey } from "@sonora/i18n";
import { useI18n } from "@/lib/i18n";

/** Small translated text for server pages. */
export function T({ k }: { k: UiKey }) {
  return <>{useI18n().t(k)}</>;
}

export function ProjectsHeading() {
  const { t } = useI18n();
  return <div className="flex items-center justify-between"><h1 className="text-2xl font-semibold tracking-tight">{t("projects.title")}</h1><Link href="/" className="btn btn-primary">{t("nav.newBeat")}</Link></div>;
}
