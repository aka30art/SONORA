import type { Metadata } from "next";
import { brand } from "@sonora/ui";
import { I18nProvider } from "@/lib/i18n";
import { LANG_BOOT_SCRIPT, LEGACY_REDIRECT_SCRIPT } from "@/lib/lang-boot";
import { SiteFooter, SiteHeader } from "@/components/SiteChrome";
import { AuthProvider } from "@/lib/auth-context";
import { AuthGate } from "@/components/AuthScreens";
import "./globals.css";

export const metadata: Metadata = {
  title: `${brand.name} — ${brand.product}`,
  description: `${brand.tagline} A prompt builder for SUNO Style of Music prompts.`,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    // `lang` is updated before hydration from the stored language choice (EN/CS/DE).
    <html lang="en-GB" suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: LANG_BOOT_SCRIPT }} /><script dangerouslySetInnerHTML={{ __html: LEGACY_REDIRECT_SCRIPT }} /></head>
      <body className="min-h-screen">
        <I18nProvider>
          <AuthProvider>
            <SiteHeader />
            <main className="mx-auto max-w-[1500px] px-5 py-6"><AuthGate>{children}</AuthGate></main>
            <SiteFooter />
          </AuthProvider>
        </I18nProvider>
      </body>
    </html>
  );
}
