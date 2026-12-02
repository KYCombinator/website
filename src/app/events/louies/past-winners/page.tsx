import type { Metadata } from "next";
import Image from "next/image";
import { Container, PageHero, Eyebrow, SerifHeading, Button, TextLink } from "@/app/components/fm";
import { louiesEvent2026, louiesHasEnded } from "@/data/louiesEvent2026";
import { louiesWinners } from "@/data/louiesWinners";

const TITLE = "Louies Past Winners | Louisville Startup Awards | KYX";
const DESCRIPTION =
  "Every founder, team, and friend of the scene who's taken home a Louie.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  openGraph: { title: TITLE, description: DESCRIPTION, type: "website" },
  twitter: { card: "summary_large_image", title: TITLE, description: DESCRIPTION },
};

// Re-render hourly so the 2026 buttons drop once the event ends.
export const revalidate = 3600;

const PHOTOS: { src: string; alt: string }[] = [
  { src: "/event-photos/louies/IMG_6972.jpg", alt: "The Louies crowd at Solyco Capital" },
  { src: "/event-photos/louies/IMG_6981.jpg", alt: "The Louies awards on stage" },
  { src: "/event-photos/louies/louies1.jpg", alt: "The Louies guests networking" },
  { src: "/event-photos/louies/louies2.jpg", alt: "The Louies celebration" },
  { src: "/event-photos/louies/louies3.jpg", alt: "The Louies award winners" },
];

export default function LouiesPastWinnersPage() {
  const ended = louiesHasEnded();
  const years = louiesWinners
    .filter((y) => y.winners.length > 0)
    .sort((a, b) => b.year - a.year);

  return (
    <>
      <PageHero
        eyebrow="The Louies"
        title="Past winners."
        intro="Every founder, team, and friend of the scene who's taken home a Louie."
      >
        {!ended ? (
          <>
            <Button href={louiesEvent2026.votePath} variant="primary">
              Vote for the 2026 winners
            </Button>
            <Button href={louiesEvent2026.registerUrl} external variant="outline">
              Register
            </Button>
          </>
        ) : null}
      </PageHero>

      {years.map((entry, i) => (
        <section
          key={entry.year}
          className={"border-b border-[#16130f]" + (i % 2 === 1 ? " bg-[#eae5da]" : "")}
        >
          <Container className="grid grid-cols-1 gap-8 py-16 lg:grid-cols-[300px_minmax(0,1fr)] lg:gap-14 lg:py-[72px]">
            <div className="flex flex-col items-start gap-3">
              <Eyebrow>The Louies {entry.year}</Eyebrow>
              <SerifHeading className="text-[32px] leading-none md:text-[40px]">
                {entry.year} winners.
              </SerifHeading>
              <TextLink href={`/events/louies/${entry.year}`} className="mt-2">
                See the {entry.year} archive →
              </TextLink>
            </div>
            <ul className="flex flex-col">
              {entry.winners.map((w, wi) => (
                <li
                  key={w.award}
                  className={
                    "grid gap-x-8 gap-y-1 border-t border-[#d8d2c5] py-5 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] " +
                    (wi === entry.winners.length - 1 ? "border-b" : "")
                  }
                >
                  <span className="font-[family-name:var(--font-ibm-plex-mono)] text-[11px] uppercase leading-[1.6] tracking-[0.08em] text-[#7d766a]">
                    {w.award}
                  </span>
                  <span className="text-[17px] font-medium leading-[1.4] text-[#16130f]">
                    <span aria-hidden="true" className="text-[#c9a227]">🏆 </span>
                    <span className="sr-only">Winner: </span>
                    {w.winner}
                  </span>
                </li>
              ))}
            </ul>
          </Container>
        </section>
      ))}

      {/* Photos */}
      <section className="border-b border-[#16130f]">
        <div className="grid grid-cols-2 md:grid-cols-5">
          {PHOTOS.map((photo) => (
            <div key={photo.src} className="relative aspect-[4/3] bg-[#eae5da] last:col-span-2 md:last:col-span-1">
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
      </section>
    </>
  );
}
