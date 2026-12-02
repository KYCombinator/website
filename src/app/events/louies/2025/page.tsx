import type { Metadata } from "next";
import Image from "next/image";
import { awards } from "@/data/louies";
import { Container, PageHero, Eyebrow, SerifHeading, TextLink } from "@/app/components/fm";
import { louiesEvent2026 } from "@/data/louiesEvent2026";
import { winnersByAward } from "@/data/louiesWinners";
import ArchiveBanner from "../ArchiveBanner";

const TITLE = "The Louies 2025 archive | Louisville Startup Awards | KYX";
const DESCRIPTION =
  "The 2025 Louies: an extremely local celebration of the founders, operators, and enablers who keep Louisville's startup scene moving. Sponsored by JPMorganChase.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  authors: [{ name: "KYX Team", url: "https://kycombinator.com/about" }],
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    type: "website",
    images: ["https://cdn.kycombinator.com/TheLouies2025.gif"],
  },
  twitter: {
    card: "summary_large_image",
    title: TITLE,
    description: DESCRIPTION,
    images: ["https://cdn.kycombinator.com/TheLouies2025.gif"],
  },
};

// Re-render hourly so the archive banner switches once the 2026 event ends.
export const revalidate = 3600;

const PHOTOS: { src: string; alt: string }[] = [
  { src: "/event-photos/louies/IMG_6972.jpg", alt: "The Louies 2025 crowd at Solyco Capital" },
  { src: "/event-photos/louies/IMG_6981.jpg", alt: "The Louies 2025 awards on stage" },
  { src: "/event-photos/louies/louies1.jpg", alt: "The Louies 2025 guests networking" },
  { src: "/event-photos/louies/louies2.jpg", alt: "The Louies 2025 celebration" },
  { src: "/event-photos/louies/louies3.jpg", alt: "The Louies 2025 award winners" },
];

const SCHEDULE: [string, string][] = [
  ["5:00 PM", "Networking"],
  ["5:45 PM", "Velocity"],
  ["6:30 PM", "The LOUIES"],
];

export default function Louies2025Page() {
  const categories = Array.from(new Set(awards.map((award) => award.category)));
  const winners = winnersByAward(2025);

  return (
    <>
      <ArchiveBanner year={2025} />

      {/* Hero */}
      <PageHero
        eyebrow="Louisville Startup Awards · Archive"
        title="The LOUIES 2025."
        intro="The 2025 Louies: an extremely local celebration of the founders, operators, and enablers who keep Louisville's startup scene moving."
      />

      {/* Schedule + location strip */}
      <section className="border-b border-[#16130f]">
        <Container className="pt-5">
          <p className="font-[family-name:var(--font-ibm-plex-mono)] text-[11px] uppercase tracking-[0.14em] text-[#16130f]">
            2025 run of show · Dec 4, 2025
          </p>
        </Container>
        <div className="grid grid-cols-1 font-[family-name:var(--font-ibm-plex-mono)] md:grid-cols-3">
          {SCHEDULE.map(([time, label], i) => (
            <div
              key={time}
              className={
                "flex items-baseline gap-3 px-5 py-[22px] md:px-7 lg:px-10 " +
                (i < SCHEDULE.length - 1
                  ? "border-b border-[#d8d2c5] md:border-b-0 md:border-r"
                  : "")
              }
            >
              <span className="text-[15px] uppercase tracking-[0.08em] text-[var(--kyx-purple)]">
                {time}
              </span>
              <span className="text-[11px] uppercase tracking-[0.1em] text-[#7d766a]">
                {label}
              </span>
            </div>
          ))}
        </div>
        <Container className="py-4">
          <p className="font-[family-name:var(--font-ibm-plex-mono)] text-[11px] uppercase tracking-[0.08em] text-[#7d766a]">
            Solyco Capital, 111 West Main Street, Louisville, KY
          </p>
        </Container>
      </section>

      {/* Awards by Category */}
      <section className="border-b border-[#16130f]">
        <Container className="py-16 lg:py-[72px]">
          <div className="flex flex-col gap-3">
            <Eyebrow>The slate</Eyebrow>
            <SerifHeading className="text-[32px] leading-none md:text-[40px]">
              The 2025 slate.
            </SerifHeading>
            <p className="max-w-[560px] text-[15px] leading-[1.65] text-[#57503f]">
              These were the 2025 Louies. Some serious, some chaotic, all very
              Louisville.
            </p>
          </div>

          <div className="mt-12 flex flex-col gap-12">
            {categories.map((category) => {
              const categoryAwards = awards.filter(
                (award) => award.category === category
              );
              return (
                <div key={category} className="flex flex-col gap-4">
                  <Eyebrow>{category}</Eyebrow>
                  <div className="flex flex-col">
                    {categoryAwards.map((award, index) => (
                      <div
                        key={award.name}
                        className={
                          "grid gap-x-8 gap-y-3 border-t border-[#d8d2c5] py-6 md:grid-cols-[minmax(0,1fr)_240px] " +
                          (index === categoryAwards.length - 1 ? "border-b" : "")
                        }
                      >
                        <div className="flex flex-col gap-2">
                          <h3 className="font-[family-name:var(--font-ibm-plex-sans)] text-[18px] font-medium text-[#16130f]">
                            {award.name}
                          </h3>
                          {award.description ? (
                            <p className="max-w-[560px] text-[15px] leading-[1.65] text-[#4a443a]">
                              {award.description}
                            </p>
                          ) : null}
                          {award.presentedBy ? (
                            <p className="font-[family-name:var(--font-ibm-plex-mono)] text-[11px] uppercase tracking-[0.08em] text-[#7d766a]">
                              Presented by {award.presentedBy}
                            </p>
                          ) : null}
                        </div>
                        <div className="flex flex-col gap-3">
                          {winners[award.name] ? (
                            <p className="text-[15px] font-medium leading-[1.5] text-[#16130f]">
                              <span aria-hidden="true">🏆 </span>
                              <span className="sr-only">Winner: </span>
                              {winners[award.name]}
                            </p>
                          ) : null}
                          {award.nominees && award.nominees.length > 0 ? (
                            <div className="flex flex-col gap-1.5">
                              <p className="font-[family-name:var(--font-ibm-plex-mono)] text-[11px] uppercase tracking-[0.08em] text-[#7d766a]">
                                Nominees
                              </p>
                              <ul className="flex flex-col gap-1.5">
                                {award.nominees.map((nominee, idx) => (
                                  <li
                                    key={idx}
                                    className="flex items-start gap-2 text-[14px] leading-[1.5] text-[#57503f]"
                                  >
                                    <span className="mt-0.5 text-[var(--kyx-purple)]">
                                      ·
                                    </span>
                                    <span>{nominee}</span>
                                  </li>
                                ))}
                              </ul>
                            </div>
                          ) : null}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </Container>
      </section>

      {/* Photos */}
      <section className="border-b border-[#16130f]">
        <Container className="flex flex-col gap-6 py-16 lg:py-[72px]">
          <Eyebrow>From the room</Eyebrow>
          <div className="grid grid-cols-2 gap-3 md:grid-cols-5">
            {PHOTOS.map((photo) => (
              <div
                key={photo.src}
                className="relative aspect-[4/3] overflow-hidden bg-[#eae5da] last:col-span-2 md:last:col-span-1"
              >
                <Image
                  src={photo.src}
                  alt={photo.alt}
                  fill
                  sizes="(min-width: 768px) 20vw, 50vw"
                  className="object-cover"
                />
              </div>
            ))}
          </div>
          <div>
            <TextLink href={louiesEvent2026.hallOfFamePath}>
              See every past winner in the Hall of Fame →
            </TextLink>
          </div>
        </Container>
      </section>
    </>
  );
}
