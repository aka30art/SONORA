import type { Metadata } from "next";
import Link from "next/link";
import { brand } from "@sonora/ui";
import "./globals.css";

const STATIC = process.env.NEXT_PUBLIC_SONORA_RUNTIME === "static";

export const metadata: Metadata = {
  title: `${brand.name} — ${brand.product}`,
  description: `${brand.tagline} A prompt builder for SUNO Style of Music prompts.`,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-GB">
      <body className="min-h-screen">
        <header className="border-b border-graphite-raised">
          <div className="mx-auto flex max-w-[1500px] items-center justify-between px-5 py-3">
            <Link href="/" className="flex items-baseline gap-3">
              <span className="text-lg font-semibold tracking-[0.35em]">SONORA</span>
              <span className="hidden text-xs text-steel sm:inline">{brand.tagline}</span>
            </Link>
            <nav className="flex items-center gap-4 text-sm text-steel">
              <Link href="/" className="hover:text-bone">New Beat</Link>
              <Link href="/projects" className="hover:text-bone">Projects</Link>
            </nav>
          </div>
        </header>
        <main className="mx-auto max-w-[1500px] px-5 py-6">{children}</main>
        <footer className="mx-auto max-w-[1500px] px-5 pb-8 text-xs text-steel">
          SONORA is a prompt builder only. It does not connect to SUNO, generate audio or automate any service. SUNO is a separate subscription you hold with Suno.
          {STATIC && <span data-testid="storage-note" className="mt-1 block">Your projects are saved in this browser on this device only — no account, nothing sent to a server.</span>}
        </footer>
      </body>
    </html>
  );
}
