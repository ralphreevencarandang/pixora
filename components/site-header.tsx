"use client";

import Link from "next/link";
import { useState } from "react";
import { NAV_LINKS } from "@/lib/site-config";

export function SiteHeader() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  return (
    <header className="border-b border-line bg-paper">
      <div className="mx-auto flex w-full max-w-5xl items-center justify-between gap-4 px-6 py-2">
        <Link
          href="/"
          aria-label="Pixora home"
          className="inline-flex h-11 items-center font-display text-2xl font-black tracking-tighter focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
        >
          PIXORA
        </Link>
        <button
          type="button"
          aria-expanded={isMenuOpen}
          aria-controls="mobile-site-nav"
          onClick={() => setIsMenuOpen((open) => !open)}
          className="inline-flex h-11 items-center gap-2 rounded-[2px] px-3 text-sm font-semibold transition-colors duration-150 hover:bg-paper-warm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink md:hidden"
        >
          <span>{isMenuOpen ? "Close" : "Menu"}</span>
          <svg viewBox="0 0 16 16" aria-hidden="true" className="size-4">
            {isMenuOpen ? (
              <path
                d="M3 3 L13 13 M13 3 L3 13"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
              />
            ) : (
              <path
                d="M2 4 H14 M2 8 H14 M2 12 H14"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
              />
            )}
          </svg>
        </button>
        <nav aria-label="Main menu" className="hidden items-center gap-1 md:flex">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="inline-flex h-11 items-center rounded-[2px] px-3 text-sm font-semibold transition-colors duration-150 hover:bg-paper-warm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
            >
              {link.label}
            </Link>
          ))}
        </nav>
      </div>
      {isMenuOpen && (
        <nav id="mobile-site-nav" aria-label="Mobile menu" className="border-t border-line md:hidden">
          <ul className="mx-auto flex w-full max-w-5xl flex-col px-6 py-2">
            {NAV_LINKS.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  onClick={() => setIsMenuOpen(false)}
                  className="flex h-11 items-center text-sm font-semibold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </header>
  );
}
