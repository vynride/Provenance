import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import Link from "next/link";
import "./globals.css";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "ProofCard — ZK Model Cards on Midnight",
  description: "Prove your AI model passed safety evals without revealing the scores.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col">
        <header className="border-b border-border/60 backdrop-blur sticky top-0 z-10">
          <div className="max-w-5xl mx-auto px-6 h-14 flex items-center justify-between">
            <Link href="/" className="flex items-center gap-2 font-semibold tracking-tight">
              <span className="inline-block w-2.5 h-2.5 rounded-full bg-accent shadow-[0_0_12px] shadow-accent" />
              ProofCard
            </Link>
            <nav className="flex items-center gap-1 text-sm">
              <Link href="/vendor" className="px-3 py-1.5 rounded-md hover:bg-card text-muted hover:text-foreground transition">Vendor</Link>
              <Link href="/auditor" className="px-3 py-1.5 rounded-md hover:bg-card text-muted hover:text-foreground transition">Auditor</Link>
              <Link href="/verify" className="px-3 py-1.5 rounded-md hover:bg-card text-muted hover:text-foreground transition">Verify</Link>
            </nav>
          </div>
        </header>
        <main className="flex-1">{children}</main>
        <footer className="border-t border-border/60 py-6 text-center text-xs text-muted">
          ProofCard · zero-knowledge model cards on Midnight · local devnet
        </footer>
      </body>
    </html>
  );
}
