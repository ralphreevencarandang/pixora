"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, type ReactNode } from "react";
import { NAV_LINKS } from "@/lib/site-config";

function isActiveLink(pathname: string, href: string) {
  return pathname === href || (href !== "/" && pathname.startsWith(`${href}/`));
}

type SiteHeaderProps = {
  profileMenu?: ReactNode;
};

export function SiteHeader({ profileMenu }: SiteHeaderProps) {
  const pathname = usePathname();
  const [menuPathname, setMenuPathname] = useState(pathname);
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  if (menuPathname !== pathname) {
    setMenuPathname(pathname);
    setIsMenuOpen(false);
  }

  return (
    <header className="safe-top border-b border-ink bg-paper">
      <div className="awning-stripes h-1" aria-hidden="true" />
      <div className="relative mx-auto flex w-full max-w-6xl items-center justify-between gap-2 px-4 py-2 sm:gap-3 sm:px-6">
        <Link
          href="/"
          aria-label="Pixora home"
          onClick={() => setIsMenuOpen(false)}
          className="inline-flex h-11 shrink-0 items-center gap-2 rounded-[2px] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
        >
          <span className="font-display text-xl font-black leading-none tracking-tighter sm:text-2xl">
            PIXORA
          </span>
          <span className="hidden font-mono text-xs uppercase tracking-widest text-muted lg:inline">
            Photo booth
          </span>
        </Link>
        <div className="flex min-w-0 items-center gap-1 sm:gap-2">
          <nav aria-label="Main menu" className="hidden items-center gap-1 md:flex">
            {NAV_LINKS.map((link) => {
              const isActive = isActiveLink(pathname, link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  aria-current={isActive ? "page" : undefined}
                  className={`inline-flex h-11 items-center rounded-[2px] px-3 text-sm font-semibold transition-colors duration-150 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink ${
                    isActive
                      ? "bg-mint text-ink underline decoration-accent decoration-2 underline-offset-4"
                      : "hover:bg-paper-warm hover:text-booth-green"
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>
          {profileMenu}
          <button
            type="button"
            aria-expanded={isMenuOpen}
            aria-controls="mobile-site-nav"
            onClick={() => setIsMenuOpen((open) => !open)}
            className="inline-flex h-11 shrink-0 items-center gap-1.5 rounded-[2px] border border-ink px-2.5 text-sm font-semibold transition-colors duration-150 hover:bg-mint focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink sm:gap-2 sm:px-3 md:hidden"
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
        </div>
      </div>
      {isMenuOpen && (
        <nav
          id="mobile-site-nav"
          aria-label="Mobile menu"
          className="border-t border-line bg-paper md:hidden"
        >
          <ul className="mx-auto flex w-full max-w-6xl flex-col gap-1 px-4 py-2 sm:px-6">
            {NAV_LINKS.map((link) => {
              const isActive = isActiveLink(pathname, link.href);
              return (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    aria-current={isActive ? "page" : undefined}
                    onClick={() => setIsMenuOpen(false)}
                    className={`flex h-11 items-center rounded-[2px] px-2 text-sm font-semibold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink ${
                      isActive
                        ? "bg-mint text-ink underline decoration-accent decoration-2 underline-offset-4"
                        : "hover:bg-paper-warm hover:text-booth-green"
                    }`}
                  >
                    {link.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      )}
    </header>
  );
}
