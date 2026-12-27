"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { Avatar } from "@/components/avatar";
import { Spinner } from "@/components/spinner";
import { signOutClient } from "@/lib/auth/sign-out";

type HeaderProfileMenuProps = {
  displayName: string;
  email: string;
  initials: string;
  avatarUrl: string | null;
};

const MENU_ITEM_CLASSES =
  "flex h-11 w-full items-center gap-2 rounded-[2px] px-3 text-left text-sm font-semibold text-ink transition-colors duration-150 hover:bg-mint focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-ink disabled:cursor-not-allowed disabled:opacity-60";

export function HeaderProfileMenu({
  displayName,
  email,
  initials,
  avatarUrl,
}: HeaderProfileMenuProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [logoutError, setLogoutError] = useState<string | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuId = useId();
  const isAccountActive = pathname === "/my-account" || pathname.startsWith("/my-account/");

  // Close the menu when Next.js hides this route with Activity.
  useLayoutEffect(() => {
    return () => setIsOpen(false);
  }, []);

  useEffect(() => {
    if (!isOpen) return;

    function handlePointerDown(event: PointerEvent) {
      if (!containerRef.current?.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key !== "Escape") return;
      event.preventDefault();
      setIsOpen(false);
      setLogoutError(null);
      triggerRef.current?.focus();
    }

    function handlePopState() {
      setIsOpen(false);
      setLogoutError(null);
    }

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    window.addEventListener("popstate", handlePopState);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("popstate", handlePopState);
    };
  }, [isOpen]);

  async function handleLogout() {
    if (isLoggingOut) return;
    setIsLoggingOut(true);
    setLogoutError(null);

    try {
      await signOutClient();
      setIsOpen(false);
      router.push("/");
      router.refresh();
    } catch (error) {
      console.error("Could not log out.", error);
      setLogoutError("We could not log you out. Please try again.");
    } finally {
      setIsLoggingOut(false);
    }
  }

  return (
    <div ref={containerRef} className="sm:relative">
      <button
        ref={triggerRef}
        type="button"
        aria-haspopup="menu"
        aria-expanded={isOpen}
        aria-controls={menuId}
        aria-label={`Account menu for ${displayName}`}
        title={displayName}
        onClick={() => {
          setIsOpen((open) => !open);
          setLogoutError(null);
        }}
        className={`inline-flex h-11 items-center gap-1.5 rounded-[2px] border px-1 text-sm font-semibold text-ink transition-colors duration-150 hover:bg-paper-warm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink sm:gap-2 sm:px-2 ${
          isOpen ? "border-ink bg-mint" : "border-transparent"
        }`}
      >
        <Avatar imageUrl={avatarUrl} initials={initials} size="sm" />
        <span className="max-w-[3.25rem] truncate min-[360px]:max-w-[5rem] sm:max-w-[10rem] lg:max-w-[14rem]">
          {displayName}
        </span>
        <svg viewBox="0 0 16 16" aria-hidden="true" className="size-3 shrink-0">
          <path
            d={isOpen ? "M3 10 L8 5 L13 10" : "M3 6 L8 11 L13 6"}
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </button>

      {isOpen && (
        <div
          id={menuId}
          role="menu"
          aria-label="Account menu"
          className="absolute left-4 right-4 top-full z-50 mt-1 max-h-[calc(100dvh-5rem)] w-auto overflow-y-auto rounded-[2px] border border-ink bg-paper p-1 shadow-[4px_4px_0_var(--mint)] sm:left-auto sm:right-0 sm:mt-2 sm:w-60"
        >
          <div className="border-b border-line px-3 pb-2 pt-1">
            <p className="truncate text-sm font-semibold">{displayName}</p>
            {email && email !== displayName && (
              <p className="truncate text-xs text-muted">{email}</p>
            )}
          </div>
          <Link
            href="/my-account"
            role="menuitem"
            aria-current={isAccountActive ? "page" : undefined}
            onClick={() => setIsOpen(false)}
            className={`${MENU_ITEM_CLASSES} ${isAccountActive ? "bg-mint" : ""}`}
          >
            My Account
          </Link>
          <div className="my-1 h-px bg-line" aria-hidden="true" />
          <button
            type="button"
            role="menuitem"
            onClick={() => void handleLogout()}
            disabled={isLoggingOut}
            className={MENU_ITEM_CLASSES}
          >
            {isLoggingOut && <Spinner />}
            <span>{isLoggingOut ? "Logging out…" : "Logout"}</span>
          </button>
          {logoutError && (
            <p role="alert" className="px-3 pb-1 text-xs text-accent">
              {logoutError}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
