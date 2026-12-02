"use client";

import { useEffect, useState } from "react";
import { louiesEvent2026, louiesHasEnded } from "@/data/louiesEvent2026";

const TIME_ZONE = "America/New_York";

// Calendar date (y, m, d) of an instant in Eastern time, as a UTC day number.
function easternDayNumber(date: Date): number {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: TIME_ZONE,
    year: "numeric",
    month: "numeric",
    day: "numeric",
  }).formatToParts(date);
  const get = (type: string) => Number(parts.find(p => p.type === type)?.value);
  return Date.UTC(get("year"), get("month") - 1, get("day")) / 86_400_000;
}

/** Countdown copy for a given instant, or null once the event has ended. */
export function louiesCountdownText(now: Date): string | null {
  if (louiesHasEnded(now)) return null;
  const days = easternDayNumber(new Date(louiesEvent2026.startsAt)) - easternDayNumber(now);
  if (days <= 0) return "Tonight. Doors at 6.";
  if (days === 1) return "Tomorrow night. Someone takes home a gold laptop.";
  return `${days} days until someone takes home a gold laptop.`;
}

export default function LouiesCountdown({
  className,
  tone = "light",
}: {
  className?: string;
  tone?: "dark" | "light";
}) {
  // Time-based copy renders only after mount so server and client markup match.
  const [text, setText] = useState<string | null>(null);
  useEffect(() => {
    const update = () => setText(louiesCountdownText(new Date()));
    update();
    const timer = window.setInterval(update, 60_000);
    return () => window.clearInterval(timer);
  }, []);

  if (!text) return null;
  const color = tone === "dark" ? "text-[#f4f1ea]" : "text-[#16130f]";
  return (
    <p
      className={[
        "inline-flex items-center gap-2 font-[family-name:var(--font-ibm-plex-mono)] text-[11px] uppercase tracking-[0.14em]",
        color,
        className,
      ].filter(Boolean).join(" ")}
    >
      <span aria-hidden="true" className="inline-block h-2 w-2 shrink-0 rounded-full bg-[#c9a227]" />
      <span>{text}</span>
    </p>
  );
}
