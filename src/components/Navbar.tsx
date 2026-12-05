"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Menu, X, Feather } from "lucide-react";

const NAV_LINKS = [
  { href: "/events", label: "Events" },
  { href: "/competitions", label: "Competitions" },
  { href: "/workshops", label: "Workshops" },
  { href: "/hackathons", label: "Hackathons" },
  { href: "/sponsors", label: "Sponsors" },
  { href: "/contact", label: "Contact" },
];

export function Navbar() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  return (
    <header className="fixed top-0 left-0 right-0 z-50 px-4 sm:px-8 py-4 pointer-events-none">
      <div className="max-w-[1440px] mx-auto flex items-center justify-between gap-4">
        {/* Nevermore Crest Logo */}
        <Link href="/" className="pointer-events-auto flex items-center gap-3 group">
          <div className="w-9 h-9 rounded-full bg-gradient-to-br from-[#9333ea] to-[#e11d48] flex items-center justify-center shadow-[0_0_22px_rgba(147,51,234,0.5)] group-hover:scale-105 transition-transform border border-white/20">
            <Feather className="w-4 h-4 text-[#f4efe6]" />
          </div>
          <div className="leading-none">
            <div className="font-[family-name:var(--font-cinzel)] font-bold text-sm tracking-[0.2em] text-[#f4efe6]">
              IGNITIA&apos;27
            </div>
            <div className="font-[family-name:var(--font-jetbrains-mono)] text-[10px] tracking-[0.22em] text-[#a855f7] mt-0.5">
              NEVERMORE EDITION
            </div>
          </div>
        </Link>

        {/* Center Translucent Pill Nav */}
        <nav className="pointer-events-auto hidden lg:flex items-center gap-1 px-2 py-1.5 rounded-full bg-[#0b0912]/80 backdrop-blur-md border border-white/10 shadow-[0_8px_32px_rgba(0,0,0,0.7)]">
          {NAV_LINKS.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`px-4 py-1.5 rounded-full font-[family-name:var(--font-jetbrains-mono)] text-[11px] uppercase tracking-[0.16em] transition-all ${
                  active
                    ? "bg-[#9333ea]/25 text-[#e9d5ff] border border-[#a855f7]/45"
                    : "text-white/75 hover:text-[#f4efe6] hover:bg-white/5"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Right CTA + Mobile Toggle */}
        <div className="pointer-events-auto flex items-center gap-3">
          <Link
            href="/register"
            className="px-5 py-2 rounded-full bg-gradient-to-r from-[#9333ea] to-[#e11d48] text-white font-[family-name:var(--font-jetbrains-mono)] font-bold text-[11px] uppercase tracking-[0.18em] shadow-[0_0_24px_rgba(147,51,234,0.45)] hover:brightness-110 transition-all border border-white/15"
          >
            Claim Crest
          </Link>

          <button
            type="button"
            onClick={() => setOpen((prev) => !prev)}
            aria-label="Toggle Menu"
            className="lg:hidden p-2 rounded-full bg-[#0b0912]/80 border border-white/15 text-white"
          >
            {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown */}
      {open && (
        <div className="pointer-events-auto lg:hidden mt-3 mx-auto max-w-md rounded-2xl bg-[#0b0912]/95 backdrop-blur-xl border border-white/15 p-4 flex flex-col gap-2 shadow-2xl">
          {NAV_LINKS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setOpen(false)}
              className="px-4 py-2.5 rounded-xl font-[family-name:var(--font-jetbrains-mono)] text-xs uppercase tracking-[0.16em] text-white/80 hover:bg-white/10 hover:text-white transition"
            >
              {item.label}
            </Link>
          ))}
        </div>
      )}
    </header>
  );
}
