"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

const navLinks = [
  { href: "/dashboard", label: "Dashboard" },
  { href: "/clubs", label: "Clubs" },
  { href: "/competitions", label: "Competitions" },
  { href: "/runners", label: "Runners" },
  { href: "/admin", label: "Admin" },
];

function isActive(path: string, current: string) {
  return current === path || current.startsWith(`${path}/`);
}

export default function SiteShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <header className="sticky top-0 z-20 border-b border-slate-800 bg-slate-900/80 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-4">
          <Link href="/" className="inline-flex items-center gap-3" aria-label="Run Club Home">
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-cyan-400 text-slate-950 font-black">
              RC
            </span>
            <div>
              <p className="text-sm uppercase tracking-[0.22em] text-cyan-300">Run Club</p>
              <p className="font-semibold leading-tight">IRL Run Club Competitions</p>
            </div>
          </Link>
          <nav className="flex flex-wrap gap-2 text-sm">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={`rounded-full px-3 py-2 transition ${isActive(link.href, pathname) ? "bg-cyan-300 text-slate-900" : "hover:bg-slate-800"}`}
              >
                {link.label}
              </Link>
            ))}
          </nav>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-5 py-6">{children}</main>
      <footer className="mx-auto max-w-6xl px-5 py-10 text-sm text-slate-400">
        <p>IRL Run Club Competitions • Built from Ideabrowser brief: social-running project, anti-isolation design.</p>
      </footer>
    </div>
  );
}
