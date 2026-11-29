"use client";
import Link from "next/link";
import { useI18n } from "@/lib/i18n";

export function NotFoundView() {
  const { t } = useI18n();
  return (
    <>
      <h1 className="text-lg font-semibold">{t("nf.title")}</h1>
      <p className="text-sm text-steel">{t("nf.body")}</p>
      <div className="flex gap-2"><Link href="/" className="btn btn-primary">{t("nav.newBeat")}</Link><Link href="/projects" className="btn">{t("nav.projects")}</Link></div>
    </>
  );
}
