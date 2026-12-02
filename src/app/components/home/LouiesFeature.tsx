import Image from "next/image";
import Link from "next/link";
import LouiesCountdown from "../louies/LouiesCountdown";
import { louiesEvent2026, louiesHasEnded } from "@/data/louiesEvent2026";

// Homepage band for The Louies 2026. Server component: the homepage is ISR
// (revalidate = 60), so the "has it ended" check runs at render time and the
// band drops off within a minute of the event ending.
export default function LouiesFeature() {
  if (louiesHasEnded()) return null;
  const e = louiesEvent2026;

  return (
    <section className="px-5 pb-11 md:px-7 lg:px-10" aria-labelledby="louies-feature-heading">
      <div className="grid grid-cols-1 overflow-hidden bg-[#16130f] text-[#f4f1ea] md:grid-cols-[minmax(0,1fr)_minmax(0,0.8fr)]">
        <div className="flex flex-col gap-5 p-6 md:p-9 lg:p-11">
          <Image
            src="/louies/louies-trophy-cutout.webp"
            alt=""
            width={120}
            height={120}
            className="h-[96px] w-[96px] md:h-[120px] md:w-[120px]"
          />
          <p className="font-[family-name:var(--font-ibm-plex-mono)] text-[11px] uppercase tracking-[0.14em] text-[#c9a227]">
            {e.name} · {e.subtitle}
          </p>
          <h2
            id="louies-feature-heading"
            className="font-[family-name:var(--font-instrument-serif)] text-[38px] leading-[1] tracking-[-0.02em] md:text-[52px]"
          >
            Who&apos;s taking home a Louie?
          </h2>
          <p className="font-[family-name:var(--font-ibm-plex-mono)] text-[12px] uppercase tracking-[0.08em] text-[#d8d2c5]">
            {e.dateLabel} · {e.timeLabel} · {e.venue}
          </p>
          <p className="max-w-[460px] text-[17px] leading-[1.6] text-[#d8d2c5] [text-wrap:pretty]">
            Vote for the 2026 winners, then come see who takes one home.
          </p>
          <div className="flex flex-col gap-3 sm:flex-row">
            <Link
              href={e.votePath}
              className="inline-flex items-center justify-center bg-[#c9a227] px-6 py-4 font-[family-name:var(--font-ibm-plex-mono)] text-[12px] uppercase tracking-[0.08em] text-[#16130f] transition-colors duration-150 hover:bg-[#ddb941] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--kyx-purple)]"
            >
              Vote for the winners
            </Link>
            <a
              href={e.registerUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center border border-[#f4f1ea]/40 px-6 py-4 font-[family-name:var(--font-ibm-plex-mono)] text-[12px] uppercase tracking-[0.08em] text-[#f4f1ea] transition-colors duration-150 hover:border-[#f4f1ea] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--kyx-purple)]"
            >
              Register
              <span className="sr-only"> (opens Luma in a new tab)</span>
            </a>
          </div>
          {/* tone names the background: "dark" renders paper text for this ink band. */}
          <LouiesCountdown tone="dark" />
        </div>
        <div className="relative hidden min-h-[360px] md:block">
          <Image
            src="/event-photos/louies/louies1.jpg"
            alt="The Louies awards night"
            fill
            sizes="(min-width: 1120px) 460px, 40vw"
            className="object-cover"
          />
        </div>
      </div>
    </section>
  );
}
