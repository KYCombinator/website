import Image from "next/image";

export const ballotTitle = "Who’s taking home a Louie?";

export default function BallotHero() {
  return <header className="px-5 pb-4 pt-10 text-center text-[#16130f] sm:pt-14">
    <div className="mx-auto max-w-[1060px]">
      <Image src="/louies/louies-trophy-cutout.webp" alt="The Louies gold laptop trophy" width={460} height={460}
        sizes="(min-width: 640px) 128px, 96px" className="mx-auto mb-5 h-24 w-24 object-contain sm:h-32 sm:w-32" />
      <p className="mb-3 font-[family-name:var(--font-ibm-plex-mono)] text-xs uppercase tracking-[0.20em] text-[var(--kyx-purple)]">The Louies · 2026</p>
      <h1 className="mx-auto max-w-[18ch] text-balance font-[family-name:var(--font-instrument-serif)] text-[clamp(3rem,8vw,5.5rem)] leading-[0.92] tracking-[-0.035em]">{ballotTitle}</h1>
      <p className="mx-auto mt-4 text-sm text-[#57503f] sm:text-base">Kentucky’s startup community picks the winners.</p>
    </div>
  </header>;
}
