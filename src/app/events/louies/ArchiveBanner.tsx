import Link from "next/link";
import { louiesEvent2026, louiesHasEnded } from "@/data/louiesEvent2026";

const LINK =
  "border-b border-[#16130f] pb-0.5 text-[#16130f] transition-opacity duration-150 hover:opacity-70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--kyx-purple)]";

/** Strip at the top of past-year Louies pages pointing people to 2026. */
export default function ArchiveBanner({ year }: { year: number }) {
  const ended = louiesHasEnded();
  return (
    <aside
      aria-label={`The ${year} Louies archive`}
      className="border-b border-[#16130f] border-l-4 border-l-[#c9a227] bg-[#c9a227]/10"
    >
      <div className="mx-auto flex max-w-[1120px] flex-col gap-2 px-5 py-4 text-[14px] leading-[1.5] text-[#16130f] md:flex-row md:items-center md:justify-between md:gap-6 md:px-7 lg:px-10">
        {ended ? (
          <>
            <p>This is the {year} Louies archive.</p>
            <p className="flex flex-wrap gap-x-5 gap-y-2 font-[family-name:var(--font-ibm-plex-mono)] text-[12px] uppercase tracking-[0.08em]">
              <Link href={louiesEvent2026.hubPath} className={LINK}>
                See the 2026 Louies →
              </Link>
            </p>
          </>
        ) : (
          <>
            <p>
              This is the {year} Louies archive. The 2026 Louies are{" "}
              {louiesEvent2026.dateLabel} at {louiesEvent2026.venue}.
            </p>
            <p className="flex shrink-0 flex-wrap gap-x-5 gap-y-2 font-[family-name:var(--font-ibm-plex-mono)] text-[12px] uppercase tracking-[0.08em]">
              <Link href={louiesEvent2026.votePath} className={LINK}>
                Vote for the 2026 winners →
              </Link>
              <a
                href={louiesEvent2026.registerUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={LINK}
              >
                Register
              </a>
            </p>
          </>
        )}
      </div>
    </aside>
  );
}
