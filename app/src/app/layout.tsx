import type { Metadata } from "next";
import { Inter, Geist_Mono } from "next/font/google";
import Link from "next/link";
import "./globals.css";

const inter = Inter({ variable: "--font-inter", subsets: ["latin"], weight: ["400"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"], weight: ["400"] });

export const metadata: Metadata = {
  title: "ProofCard · ZK Model Cards on Midnight",
  description: "Prove your AI model passed safety evals without revealing the scores.",
};

const NAV = [
  { href: "/vendor", label: "Vendor" },
  { href: "/auditor", label: "Auditor" },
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
              ProofCard
            </Link>
            <nav className="flex items-center gap-6 text-sm">
              {NAV.map((l) => (
                <Link
                  key={l.href}
                  href={l.href}
                  className="text-mute transition-colors hover:text-breeze"
                >
                  {l.label}
                </Link>
              ))}
            </nav>
          </div>
        </header>

        <main className="flex-1">{children}</main>

        <footer className="border-t border-hairline">
          <div className="mx-auto flex max-w-[1200px] flex-col gap-2 px-6 py-12 sm:flex-row sm:items-center sm:justify-between">
            <span className="mono text-xs uppercase tracking-[0.14em] text-mute">
              ProofCard
            </span>
            <span className="text-sm text-mute">
              Zero-knowledge model cards on Midnight · local devnet
            </span>
          </div>
        </footer>
      </body>
    </html>
  );
}
