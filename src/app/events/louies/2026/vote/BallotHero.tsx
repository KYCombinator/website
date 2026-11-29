import Image from "next/image";

export const ballotTitle = "Who’s taking home a Louie?";

export default function BallotHero() {
  return <header className="relative isolate overflow-hidden bg-[#16130f] px-5 py-12 text-center text-[#f4f1ea] sm:py-16">
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10"
      style={{ background: "radial-gradient(ellipse at 50% 0%, var(--kyx-purple), transparent 72%)" }} />
    <div className="mx-auto max-w-[850px] border border-[#cec7b8]/60 px-5 py-10 sm:px-10 sm:py-12">
      <div className="isolate mx-auto mb-5 flex h-24 w-24 items-center justify-center rounded-full bg-[#f4f1ea] p-3 ring-1 ring-[#cec7b8] sm:h-28 sm:w-28">
        <Image src="/louies/gold-laptop-trophy.jpg" alt="The Louies gold laptop trophy" width={400} height={399}
          sizes="(min-width: 640px) 88px, 72px" className="h-auto w-full mix-blend-multiply" />
      </div>
      <p className="mb-4 font-[family-name:var(--font-ibm-plex-mono)] text-xs uppercase tracking-[0.23em]">The Louies · 2026</p>
      <h1 className="font-[family-name:var(--font-instrument-serif)] text-[clamp(3rem,9vw,6.25rem)] leading-[0.91] tracking-[-0.035em]">{ballotTitle}</h1>
      <p className="mt-5 text-sm sm:text-base">Kentucky’s startup community picks the winners.</p>
    </div>
  </header>;
}
