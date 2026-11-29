export const ballotTitle = "Who’s taking home a Louie?";

export default function BallotHero() {
  return <header className="relative isolate overflow-hidden bg-[#16130f] px-5 py-12 text-center text-[#f4f1ea] sm:py-16">
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10"
      style={{ background: "radial-gradient(ellipse at 50% 0%, var(--kyx-purple), transparent 72%)" }} />
    <div className="mx-auto max-w-[850px] border border-[#cec7b8]/60 px-5 py-10 sm:px-10 sm:py-12">
      <svg aria-hidden="true" viewBox="0 0 64 44" fill="none" className="mx-auto mb-5 h-10 w-14 text-[#f4f1ea]">
        <path d="M6 9h52v30H6zM6 9l26 18L58 9M6 39l18-16m34 16L40 23" stroke="currentColor" strokeWidth="1.5" />
        <path d="M32 1v10m-5-5h10" stroke="currentColor" strokeWidth="1.5" />
      </svg>
      <p className="mb-4 font-[family-name:var(--font-ibm-plex-mono)] text-xs uppercase tracking-[0.23em]">The Louies · 2026</p>
      <h1 className="font-[family-name:var(--font-instrument-serif)] text-[clamp(3rem,9vw,6.25rem)] leading-[0.91] tracking-[-0.035em]">{ballotTitle}</h1>
      <p className="mt-5 text-sm sm:text-base">Kentucky’s startup community picks the winners.</p>
    </div>
  </header>;
}
