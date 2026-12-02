"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { louiesEvent2026, louiesHasEnded } from "@/data/louiesEvent2026";

const STORAGE_KEY = "kyx-louies-2026-banner-dismissed";

const LINK =
  "underline-offset-4 transition-opacity duration-150 hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c9a227]";

/** Slim sitewide bar pushing the Louies vote and Luma registration. */
export default function LouiesBanner() {
  const pathname = usePathname() ?? "";
  // Render nothing until mounted: dismissal and event timing are client-only.
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    let dismissed = false;
    try {
      dismissed = window.localStorage.getItem(STORAGE_KEY) === "1";
    } catch {
      dismissed = false;
    }
    setVisible(!dismissed && !louiesHasEnded());
  }, []);

  if (!visible) return null;
  // The hub, ballot, nomination form and archives carry their own CTAs.
  if (pathname === "/events/louies" || pathname.startsWith("/events/louies/") || pathname.startsWith(louiesEvent2026.hubPath) || pathname.startsWith("/admin")) return null;

  const dismiss = () => {
    setVisible(false);
    try {
      window.localStorage.setItem(STORAGE_KEY, "1");
    } catch {
      // Storage blocked: the banner stays hidden for this page view only.
    }
  };

  const { shortDate, venue, votePath, registerUrl } = louiesEvent2026;

  return (
    <div
      role="region"
      aria-label="The Louies"
      className="w-full bg-[#16130f] text-[#f4f1ea]"
    >
      <div className="mx-auto flex max-w-[1120px] items-center gap-3 px-5 py-2 font-[family-name:var(--font-ibm-plex-mono)] text-[11px] uppercase tracking-[0.1em] md:px-7 lg:px-10">
        <span aria-hidden="true" className="inline-block h-2 w-2 shrink-0 rounded-full bg-[#c9a227]" />
        <p className="min-w-0 flex-1 truncate whitespace-nowrap">
          <span className="hidden md:inline">The Louies are {shortDate} at {venue}.</span>
          <span className="md:hidden">The Louies · {shortDate}</span>
        </p>
        <Link href={votePath} className={`${LINK} shrink-0 whitespace-nowrap text-[#c9a227] underline`}>
          <span className="hidden md:inline">Vote for the winners →</span>
          <span className="md:hidden">Vote →</span>
        </Link>
        <a
          href={registerUrl}
          target="_blank"
          rel="noopener noreferrer"
          className={`${LINK} shrink-0 whitespace-nowrap underline`}
        >
          Register
        </a>
        <button
          type="button"
          onClick={dismiss}
          aria-label="Hide the Louies banner"
          className="-my-3 -mr-3 flex h-11 w-11 shrink-0 items-center justify-center text-[16px] leading-none text-[#f4f1ea]/70 transition-colors hover:text-[#f4f1ea] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c9a227]"
        >
          ×
        </button>
      </div>
    </div>
  );
}
