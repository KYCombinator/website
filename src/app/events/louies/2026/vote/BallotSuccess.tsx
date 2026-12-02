"use client";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { louiesEvent2026 } from "@/data/louiesEvent2026";
import Confetti from "./Confetti";

const SHARE_TEXT = "I voted in the Louies. Who's taking one home? Cast your ballot:";
const buttonBase = "inline-flex min-h-12 items-center justify-center px-5 py-3 font-[family-name:var(--font-ibm-plex-mono)] text-xs uppercase tracking-[0.12em] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--kyx-purple)]";

export default function BallotSuccess({ preview = false }: { preview?: boolean }) {
  const { dateLabel, shortDate, timeLabel, venue, registerUrl, shareUrl, hubPath } = louiesEvent2026;
  const ref = useRef<HTMLDivElement>(null);
  const [shareNote, setShareNote] = useState("");

  useEffect(() => { ref.current?.focus(); }, []);

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(`${SHARE_TEXT} ${shareUrl}`);
      setShareNote("Link copied.");
    } catch {
      setShareNote(`Copy this link: ${shareUrl}`);
    }
  }

  async function share() {
    setShareNote("");
    if (typeof navigator !== "undefined" && typeof navigator.share === "function") {
      try {
        await navigator.share({ title: "The Louies 2026", text: SHARE_TEXT, url: shareUrl });
        return;
      } catch (error) {
        if (error instanceof DOMException && error.name === "AbortError") return;
      }
    }
    await copyLink();
  }

  return <div ref={ref} tabIndex={-1} role="status"
    className="relative border border-[#cec7b8] bg-[#eae5da] px-5 py-10 text-center text-[#16130f] focus:outline-none focus-visible:outline-2 focus-visible:outline-[var(--kyx-purple)] sm:px-10">
    <style>{`@keyframes louies-trophy-pop{0%{transform:scale(.6) rotate(-180deg);opacity:0}60%{transform:scale(1.12) rotate(12deg);opacity:1}80%{transform:scale(.96) rotate(-4deg)}100%{transform:scale(1) rotate(0)}}
.louies-trophy-pop{animation:louies-trophy-pop 900ms cubic-bezier(.2,.8,.3,1) both}
@media (prefers-reduced-motion: reduce){.louies-trophy-pop{animation:none}}`}</style>
    <Confetti />
    <Image src="/louies/louies-trophy-cutout.webp" alt="" width={460} height={460} sizes="112px"
      className="louies-trophy-pop mx-auto mb-5 h-28 w-28 object-contain" />
    <h2 className="font-[family-name:var(--font-instrument-serif)] text-4xl leading-tight sm:text-5xl">
      {preview ? "Preview complete. No vote was recorded." : "Your ballot is in."}
    </h2>
    <p className="mx-auto mt-4 max-w-[44ch] text-lg">Now come see who wins. The Louies are {dateLabel}, {timeLabel}, at {venue}.</p>
    <div className="mt-8 flex flex-col items-stretch justify-center gap-3 sm:flex-row sm:items-center">
      <a href={registerUrl} target="_blank" rel="noopener noreferrer" className={`${buttonBase} bg-[var(--kyx-purple)] text-[#f9f7f2] hover:bg-[#4f29a6]`}>
        Register for {shortDate}<span className="sr-only"> (opens in a new tab)</span>
      </a>
      {!preview && <button type="button" onClick={share} className={`${buttonBase} border border-[#16130f] text-[#16130f] hover:bg-[#16130f] hover:text-[#f4f1ea]`}>
        Tell a friend to vote
      </button>}
    </div>
    <p aria-live="polite" className="mt-3 min-h-6 break-words text-sm">{shareNote}</p>
    <Link href={hubPath} className="mt-4 inline-block border-b border-[var(--kyx-purple)] pb-0.5 text-[15px] hover:opacity-70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--kyx-purple)]">
      Back to the Louies
    </Link>
  </div>;
}
