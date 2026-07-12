import type { Metadata } from "next";
import { Inter, Geist_Mono } from "next/font/google";
import Link from "next/link";
import { ButtonLink } from "@/components/Button";
import "./globals.css";

const inter = Inter({ variable: "--font-inter", subsets: ["latin"], weight: ["400"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"], weight: ["400"] });

export const metadata: Metadata = {
  title: "Provenance · ZK Model Cards on Midnight",
  description: "Prove your AI model passed safety evals without revealing the scores.",
};

const NAV = [
  { href: "/#how", label: "How it works" },
  { href: "/#trust", label: "Trust model" },
  { href: "/#use-cases", label: "Use cases" },
  { href: "/verify", label: "Verify" },
];

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${inter.variable} ${geistMono.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col bg-canvas text-body font-sans">
        <header className="sticky top-0 z-10 border-b border-hairline bg-canvas/90 backdrop-blur">
          <div className="mx-auto flex h-14 max-w-[1200px] items-center justify-between px-6">
            <Link
              href="/"
              className="mono flex items-center gap-2 text-sm uppercase tracking-[0.14em] text-ink"
            >
              <span className="h-2 w-2 rounded-full bg-breeze" aria-hidden />
              Provenance
            </Link>
            <nav className="flex items-center gap-6 text-sm">
              <div className="hidden items-center gap-6 md:flex">
                {NAV.map((l) => (
                  <Link
                    key={l.href}
                    href={l.href}
                    className="text-mute transition-colors hover:text-breeze"
                  >
                    {l.label}
                  </Link>
                ))}
              </div>
              <ButtonLink href="/vendor" variant="primary" className="px-3 py-1.5 text-xs">
                Launch app
              </ButtonLink>
            </nav>
          </div>
        </header>

        <main className="flex-1">{children}</main>

        <footer className="border-t border-hairline">
          <div className="mx-auto flex max-w-[1200px] flex-col gap-2 px-6 py-12 sm:flex-row sm:items-center sm:justify-between">
            <span className="mono text-xs uppercase tracking-[0.14em] text-mute">
              Provenance
            </span>
            <span className="text-sm text-mute">
              Zero-knowledge safety attestation for AI models
            </span>
          </div>
        </footer>
      </body>
    </html>
  );
}
