import Image from "next/image";
import { louiesEvent2026 } from "@/data/louiesEvent2026";

export const ballotTitle = "Who’s taking home a Louie?";

export default function BallotHero() {
  const { dateLabel, timeLabel, venue, registerUrl } = louiesEvent2026;
  return <header className="px-5 pb-4 pt-10 text-center text-[#16130f] sm:pt-14">
    <div className="mx-auto max-w-[1060px]">
      <Image src="/louies/louies-trophy-cutout.webp" alt="The Louies gold laptop trophy" width={460} height={460}
        sizes="(min-width: 640px) 128px, 96px" className="mx-auto mb-5 h-24 w-24 object-contain sm:h-32 sm:w-32" />
      <p className="mb-3 font-[family-name:var(--font-ibm-plex-mono)] text-xs uppercase tracking-[0.20em] text-[var(--kyx-purple)]">The Louies · Louisville Startup Awards · 2026</p>
      <h1 className="mx-auto max-w-[18ch] text-balance font-[family-name:var(--font-instrument-serif)] text-[clamp(3rem,8vw,5.5rem)] leading-[0.92] tracking-[-0.035em]">{ballotTitle}</h1>
      <p className="mx-auto mt-5 max-w-[46ch] text-lg text-[#3b362e]">Pick the winners, then come see who takes one home.</p>
      <p className="mx-auto mt-4 flex max-w-max flex-wrap items-center justify-center gap-x-3 gap-y-1 border-y border-[#cec7b8] px-2 py-2 font-[family-name:var(--font-ibm-plex-mono)] text-xs uppercase tracking-[0.12em] text-[#3b362e]">
        <span>{dateLabel} · {timeLabel} · {venue}</span>
        <a href={registerUrl} target="_blank" rel="noopener noreferrer"
          className="border-b border-[var(--kyx-purple)] text-[var(--kyx-purple)] hover:opacity-70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--kyx-purple)]">
          Register<span className="sr-only"> for the Louies (opens in a new tab)</span>
        </a>
      </p>
    </div>
  </header>;
}
