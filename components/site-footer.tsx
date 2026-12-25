import { connection } from "next/server";
import { Suspense } from "react";
import { SocialIcon } from "@/components/social-icons";
import { CREDIT_LINE, SOCIAL_LINKS } from "@/lib/site-config";

async function CurrentYear() {
  await connection();
  return <>{new Date().getFullYear()}</>;
}

export function SiteFooter() {
  return (
    <footer className="mt-auto border-t border-ink bg-booth-green text-booth-green-ink">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-4 px-6 py-6 md:flex-row md:items-center md:justify-between">
        <div className="flex flex-col gap-1">
          <p className="font-display text-xl font-black leading-none tracking-tight">PIXORA</p>
          <p className="text-sm text-paper">
            Pixora ©{" "}
            <Suspense fallback="…">
              <CurrentYear />
            </Suspense>
            . All rights reserved.
          </p>
          <p className="font-mono text-xs uppercase tracking-widest text-paper/75">{CREDIT_LINE}</p>
        </div>
        <ul aria-label="Social links" className="flex items-center gap-1">
          {SOCIAL_LINKS.map((social) => (
            <li key={social.name}>
              {social.href ? (
                <a
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={social.name}
                  title={social.name}
                  className="inline-flex size-11 items-center justify-center rounded-[2px] text-paper transition-colors duration-150 hover:bg-paper/15 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-paper"
                >
                  <SocialIcon name={social.name} />
                </a>
              ) : (
                <span
                  role="img"
                  aria-label={`${social.name} icon placeholder`}
                  title={`${social.name} link not set yet`}
                  className="inline-flex size-11 items-center justify-center rounded-[2px] text-paper/60"
                >
                  <SocialIcon name={social.name} />
                </span>
              )}
            </li>
          ))}
        </ul>
      </div>
    </footer>
  );
}
