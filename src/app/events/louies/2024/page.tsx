import type { Metadata } from "next";
import Image from "next/image";
import { Container, PageHero, Eyebrow, SerifHeading, Button } from "@/app/components/fm";
import { louiesEvent2026 } from "@/data/louiesEvent2026";
import { winnersByAward } from "@/data/louiesWinners";
import ArchiveBanner from "../ArchiveBanner";

// Re-render hourly so the archive banner switches once the 2026 event ends.
export const revalidate = 3600;

export const metadata: Metadata = {
  title: "The Louies 2024 archive | Louisville Startup Awards | KYX",
  description: "The 2024 Louies winners: Louisville's founders, operators, and enablers.",
};

const PHOTOS: { src: string; alt: string }[] = [
  { src: "/event-photos/louies/louies1.jpg", alt: "The Louies event" },
  { src: "/event-photos/louies/louies2.jpg", alt: "The Louies celebration" },
  { src: "/event-photos/louies/louies3.jpg", alt: "The Louies awards" },
];

type Award = {
  name: string;
  presentedBy?: string;
  nominees: string[];
};

type AwardGroup = {
  eyebrow: string;
  heading: string;
  awards: Award[];
};

const GROUPS: AwardGroup[] = [
  {
    eyebrow: "Founder Awards",
    heading: "The founders.",
    awards: [
      {
        name: "Louisville's Favorite Founder",
        presentedBy: "Dan Ross-Li of KYCombinator",
        nominees: [
          "Steven Plappert",
          "Rachel Edenfield (2x)",
          "Ace McGill",
          "Garrett French (2x)",
          "JK McKnight",
          "Jocari Beattie",
        ],
      },
      {
        name: "Louisville's Favorite Co-Founder",
        presentedBy: "Kevin Gibson of Rise Marketing",
        nominees: [
          "Cherena Fox",
          "Hannah Estes",
          "Logan Burchett",
          "Dan Robbins",
          "Jim Higdon",
        ],
      },
      {
        name: "Louisville's Favorite Community Supporter",
        presentedBy: "Justin Hogan of the Community Foundation",
        nominees: [
          "Keionna Baker",
          "Garrett French",
          "Greg Langdon",
          "Kevin Gibson (2x)",
          "Gill Holland",
          "Natalia Bishop",
          "Steve Huey",
        ],
      },
      {
        name: "Most Improved Founder",
        presentedBy: "Zeeshan Bhatti of Keyhorse",
        nominees: [
          "Steven Bonhomme",
          "Aaron Peabody",
          "Charley Miller",
          "Dan Ross-Li",
          "Anora Morton",
        ],
      },
    ],
  },
  {
    eyebrow: "Money Awards",
    heading: "The money.",
    awards: [
      {
        name: "Louisville's Favorite Angel Investor",
        presentedBy: "Rachel Edenfield of Swell",
        nominees: ["Garrett French", "Brook Smith", "Greg Langdon", "Gill Holland"],
      },
      {
        name: "Best Fundraise",
        presentedBy: "Kelby Price",
        nominees: [
          "SoFab",
          "Swell",
          "Brandjam",
          "Forecastr (2x)",
          "LullaFeed",
          "ValuBuddy",
        ],
      },
    ],
  },
  {
    eyebrow: "Company Awards",
    heading: "The companies.",
    awards: [
      {
        name: "Best Startup Award",
        presentedBy: "Natalia Bishop of Story",
        nominees: [
          "Swell",
          "ValuBuddy",
          "RxLightning",
          "Forecastr",
          "Elixir Kombucha",
        ],
      },
      {
        name: "MVP Award - Best MVP",
        presentedBy: "Presenter TBA",
        nominees: ["Untitled Firm", "Scrub Step", "The Nori Project"],
      },
      {
        name: "SPAM Award - Best E-mail Marketing",
        presentedBy: "Garrett French of Citation Labs",
        nominees: ["Xena Intelligence", "KYCombinator", "FeedCoyote"],
      },
    ],
  },
  {
    eyebrow: "Closing Awards",
    heading: "The rest.",
    awards: [
      {
        name: "Startups that died in 2024",
        nominees: ["Affinna", "GoWild / Holler Commerce", "WonderPet"],
      },
      {
        name: "Spouse of the Year",
        nominees: [
          "Zach Sensing",
          "Sana Nair",
          "Erik Pina",
          "Ameena Ruffin",
          "Emily Plappert",
          "Moriah Glady",
        ],
      },
    ],
  },
];

export default function Louies2024Page() {
  const winners = winnersByAward(2024);
  return (
    <>
      <ArchiveBanner year={2024} />

      <PageHero
        eyebrow="Louisville Startup Awards · Archive"
        title="The Louies 2024."
        intro="The 2024 Louies celebrated Louisville's most innovative founders and startups."
      />

      {/* Photo band */}
      <section className="border-b border-[#16130f]">
        <div className="grid grid-cols-1 sm:grid-cols-3">
          {PHOTOS.map((photo) => (
            <div
              key={photo.src}
              className="relative h-[240px] w-full bg-[#eae5da] md:h-[300px]"
            >
              <Image
                src={photo.src}
                alt={photo.alt}
                fill
                priority
                sizes="(min-width: 640px) 33vw, 100vw"
                className="object-cover"
              />
            </div>
          ))}
        </div>
      </section>

      {GROUPS.map((group, gi) => (
        <section
          key={group.heading}
          className={"border-b border-[#16130f]" + (gi % 2 === 1 ? " bg-[#eae5da]" : "")}
        >
          <Container className="grid grid-cols-1 gap-8 py-16 lg:grid-cols-[300px_minmax(0,1fr)] lg:gap-14 lg:py-[72px]">
            <div className="flex flex-col gap-3">
              <Eyebrow>{group.eyebrow}</Eyebrow>
              <SerifHeading className="text-[32px] leading-none md:text-[40px]">
                {group.heading}
              </SerifHeading>
            </div>
            <div className="flex flex-col">
              {group.awards.map((award, i) => (
                <div
                  key={award.name}
                  className={
                    "grid gap-x-8 gap-y-3 border-t border-[#d8d2c5] py-6 md:grid-cols-[minmax(0,1fr)_240px] " +
                    (i === group.awards.length - 1 ? "border-b" : "")
                  }
                >
                  <div className="flex flex-col gap-2">
                    <h3 className="font-[family-name:var(--font-ibm-plex-sans)] text-[18px] font-medium text-[#16130f]">
                      {award.name}
                    </h3>
                    {award.presentedBy && (
                      <p className="font-[family-name:var(--font-ibm-plex-mono)] text-[11px] uppercase tracking-[0.08em] text-[#7d766a]">
                        Presented by {award.presentedBy}
                      </p>
                    )}
                    {winners[award.name] && (
                      <p className="font-[family-name:var(--font-ibm-plex-mono)] text-[11px] uppercase tracking-[0.08em] text-[var(--kyx-purple)]">
                        Winner · {winners[award.name]} 🏆
                      </p>
                    )}
                  </div>
                  <ul className="flex flex-col gap-1.5">
                    {award.nominees.map((nominee) => (
                      <li
                        key={nominee}
                        className="flex items-start gap-2 text-[14px] leading-[1.5] text-[#57503f]"
                      >
                        <span className="mt-0.5 text-[var(--kyx-purple)]">·</span>
                        <span>{nominee}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </Container>
        </section>
      ))}

      {/* Where to next */}
      <section>
        <Container className="flex flex-col items-start gap-6 py-16 lg:py-20">
          <Eyebrow>That was 2024</Eyebrow>
          <SerifHeading className="text-[32px] leading-none md:text-[40px]">
            Every past winner, in one place.
          </SerifHeading>
          <div className="flex flex-col gap-3 sm:flex-row">
            <Button href={louiesEvent2026.hallOfFamePath} variant="primary">
              See the Hall of Fame
            </Button>
            <Button href={louiesEvent2026.hubPath} variant="outline">
              See the 2026 Louies
            </Button>
          </div>
        </Container>
      </section>
    </>
  );
}
