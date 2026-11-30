import type { Metadata } from "next";
import { Caveat, Fraunces } from "next/font/google";
import Link from "next/link";
import "./globals.css";

const caveat = Caveat({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-handwriting",
});

const fraunces = Fraunces({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-display",
});

export const metadata: Metadata = {
  title: "Postmark 404 — The Pocket Post Office",
  description:
    "The Pocket Post Office: a Dead Letter Sorter 404 experience in Next.js App Router.",
  icons: {
    icon: "/stamp.svg",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${caveat.variable} ${fraunces.variable}`}>
      <body>
        <div className="shell">
          <header className="site-header">
            <Link href="/" className="brand">
              Postmark 404
            </Link>
            <nav aria-label="Primary" className="nav-links">
              <Link href="/about">About</Link>
              <Link href="/projects">Projects</Link>
              <Link href="/contact">Contact</Link>
            </nav>
          </header>
          <main className="main-content">{children}</main>
        </div>
      </body>
    </html>
  );
}
