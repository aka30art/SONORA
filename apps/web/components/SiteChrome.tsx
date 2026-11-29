"use client";
import Link from "next/link";
import { LOCALES, LOCALE_NAMES } from "@sonora/i18n";
import { useI18n } from "@/lib/i18n";

const STATIC = process.env.NEXT_PUBLIC_SONORA_RUNTIME === "static";

export function SiteHeader() {
  const { t, locale, setLocale } = useI18n();
  return (
    <header className="border-b border-graphite-raised">
      <div className="mx-auto flex max-w-[1500px] flex-wrap items-center justify-between gap-3 px-5 py-3">
        <Link href="/" className="flex items-baseline gap-3">
          <span className="text-lg font-semibold tracking-[0.35em]">SONORA</span>
          <span className="hidden text-xs text-steel sm:inline">{t("brand.tagline")}</span>
        </Link>
        <div className="flex items-center gap-4">
          <nav className="flex items-center gap-4 text-sm text-steel">
            <Link href="/" className="hover:text-bone" data-testid="nav-new-beat">{t("nav.newBeat")}</Link>
            <Link href="/projects" className="hover:text-bone" data-testid="nav-projects">{t("nav.projects")}</Link>
          </nav>
          <div role="group" aria-label={t("lang.label")} className="flex overflow-hidden rounded border border-graphite-raised" data-testid="lang-switch">
            {LOCALES.map((l) => (
              <button key={l} type="button" lang={l === "en" ? "en-GB" : l} title={LOCALE_NAMES[l]} aria-label={LOCALE_NAMES[l]} aria-pressed={locale === l}
                data-testid={`lang-${l}`} onClick={() => setLocale(l)}
                className={`mono px-2 py-0.5 text-[11px] uppercase tracking-wider transition ${locale === l ? "bg-graphite-raised text-cyan" : "text-steel hover:text-bone"}`}>
                {l}
              </button>
            ))}
          </div>
        </div>
      </div>
    </header>
  );
}

export function SiteFooter() {
  const { t } = useI18n();
  return (
    <footer className="mx-auto max-w-[1500px] px-5 pb-8 text-xs text-steel">
      {t("footer.disclaimer")}
      <span className="mt-1 block">{t("footer.promptEnglish")}</span>
      {STATIC && <span data-testid="storage-note" className="mt-1 block">{t("footer.storage")}</span>}
    </footer>
  );
}
