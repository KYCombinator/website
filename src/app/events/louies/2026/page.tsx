import type { Metadata } from "next";
import Image from "next/image";
import { Button, Container, Eyebrow, SerifHeading, TextLink } from "@/app/components/fm";
import LouiesCountdown from "@/app/components/louies/LouiesCountdown";
import { awards2026, awardSections2026, nominationsOpen } from "@/data/louies2026";
import { ballotCategories, votingOpen } from "@/data/louiesBallot2026";
import { louiesEvent2026, winners2026, winnersAnnounced2026 } from "@/data/louiesEvent2026";

const SHARE_IMAGE = {
  url: "https://kycombinator.com/louies/louies-2026-vote-share.jpg",
  width: 1200,
  height: 627,
  alt: "The Louies 2026",
};
const TITLE = "The Louies 2026 | Louisville Startup Awards | KYX";
const DESCRIPTION = "Vote for who takes home a Louie, then join us Dec 10 at Solyco Capital to find out who won.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  robots: { index: true, follow: true },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: `https://kycombinator.com${louiesEvent2026.hubPath}`,
    images: [SHARE_IMAGE],
  },
  twitter: {
    card: "summary_large_image",
    title: TITLE,
    description: DESCRIPTION,
    images: [SHARE_IMAGE.url],
  },
};

const MONO = "font-[family-name:var(--font-ibm-plex-mono)]";

export default function Louies2026Hub() {
  const ev = louiesEvent2026;
  const showVoting = votingOpen && !winnersAnnounced2026;
  const finalistCount = new Map(ballotCategories.map(category => [category.id, category.candidates.length]));
  // While voting is open, list the awards on the ballot; otherwise the full slate.
  const listedAwards = showVoting ? awards2026.filter(award => finalistCount.has(award.id)) : awards2026;
  const awardCount = showVoting ? ballotCategories.length : awards2026.length;
  const winners = awards2026.flatMap(award => {
    const winner = winners2026[award.id];
    return winner ? [{ id: award.id, name: award.name, winner }] : [];
  });

  return <>
    {/* Hero */}
    <section className="border-b border-[#16130f]">
      <Container className="grid items-center gap-10 py-16 lg:grid-cols-[1fr_auto] lg:py-24">
        <div className="flex flex-col gap-6">
          <Eyebrow>{ev.subtitle} · {ev.year}</Eyebrow>
          <SerifHeading as="h1" className="max-w-[900px] text-[44px] leading-[1.0] md:text-[60px] lg:text-[72px]">
            The LOUIES 2026.
          </SerifHeading>
          <div className="flex flex-col gap-2">
            <p className="text-[19px] leading-[1.5] text-[#16130f] md:text-[21px]">
              {ev.dateLabel} · {ev.timeLabel} · {ev.venue}
            </p>
            <p className={`${MONO} text-[11px] uppercase tracking-[0.14em] text-[#4a443a]`}>{ev.address}</p>
          </div>
          {winnersAnnounced2026 ? (
            <div className="mt-2 flex flex-col gap-3 sm:flex-row">
              <Button href="#winners" variant="primary">See the winners</Button>
            </div>
          ) : (
            <div className="mt-2 flex flex-col gap-3 sm:flex-row">
              {showVoting && <Button href={ev.votePath} variant="primary">Vote for the winners</Button>}
              <Button href={ev.registerUrl} external variant={showVoting ? "outline" : "primary"}>Register</Button>
            </div>
          )}
          <LouiesCountdown />
        </div>
        <div className="mx-auto w-[220px] md:w-[280px] lg:w-[340px]">
          <Image
            src="/louies/louies-trophy-cutout.webp"
            alt="The Louie trophy: a gold laptop"
            width={460}
            height={460}
            priority
            className="h-auto w-full"
          />
        </div>
      </Container>
    </section>

    {/* The ballot, or the winners once announced */}
    {winnersAnnounced2026 ? (
      <section id="winners" className="border-b border-[#16130f]">
        <Container className="flex flex-col gap-8 py-16 lg:py-20">
          <div className="flex flex-col gap-3">
            <Eyebrow>The winners</Eyebrow>
            <SerifHeading className="text-[36px] leading-[1.05] md:text-[48px]">And the Louie goes to…</SerifHeading>
          </div>
          <ul className="grid gap-px border border-[#16130f] bg-[#16130f] md:grid-cols-2">
            {winners.map(item => (
              <li key={item.id} className="flex flex-col gap-1 bg-[#f4f1ea] p-5">
                <p className={`${MONO} text-[11px] uppercase tracking-[0.14em] text-[#4a443a]`}>{item.name}</p>
                <p className="font-[family-name:var(--font-instrument-serif)] text-[28px] leading-[1.1]">{item.winner}</p>
              </li>
            ))}
          </ul>
        </Container>
      </section>
    ) : (
      <section id="ballot" className="border-b border-[#16130f]">
        <Container className="flex flex-col gap-10 py-16 lg:py-20">
          <div className="flex flex-col gap-3">
            <Eyebrow>The awards</Eyebrow>
            <SerifHeading className="text-[36px] leading-[1.05] md:text-[48px]">
              {showVoting ? `${awardCount} Louies. You pick the winners.` : `${awardCount} Louies.`}
            </SerifHeading>
          </div>
          {awardSections2026.map(section => {
            const sectionAwards = listedAwards.filter(award => award.section === section.id);
            if (sectionAwards.length === 0) return null;
            return (
              <div key={section.id} className="flex flex-col gap-4">
                <h3 className={`${MONO} border-b border-[#cec7b8] pb-2 text-[12px] uppercase tracking-[0.14em] text-[#16130f]`}>{section.name}</h3>
                <ul className="grid gap-x-10 gap-y-6 md:grid-cols-2">
                  {sectionAwards.map(award => {
                    const count = finalistCount.get(award.id);
                    return (
                      <li key={award.id} className="flex flex-col gap-1.5">
                        <p className="font-[family-name:var(--font-instrument-serif)] text-[24px] leading-[1.15]">{award.name}</p>
                        <p className="text-[15px] leading-[1.55] text-[#4a443a] [text-wrap:pretty]">{award.description}</p>
                        {showVoting && count ? (
                          <p className={`${MONO} text-[11px] uppercase tracking-[0.14em] text-[var(--kyx-purple)]`}>
                            {count} {count === 1 ? "finalist" : "finalists"}
                          </p>
                        ) : null}
                      </li>
                    );
                  })}
                </ul>
              </div>
            );
          })}
          {showVoting && (
            <div>
              <Button href={ev.votePath} variant="primary">Cast your ballot</Button>
            </div>
          )}
        </Container>
      </section>
    )}

    {/* The night */}
    <section className="border-b border-[#16130f] bg-[#16130f] text-[#f4f1ea]">
      <Container className="flex flex-col gap-6 py-14">
        <p className={`${MONO} text-[11px] uppercase tracking-[0.14em] text-[#c9a227]`}>The night</p>
        <dl className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {[
            ["Date", ev.dateLabel],
            ["Time", ev.timeLabel],
            ["Venue", ev.venue],
            ["Address", ev.address],
          ].map(([label, value]) => (
            <div key={label} className="flex flex-col gap-1">
              <dt className={`${MONO} text-[11px] uppercase tracking-[0.14em] text-[#f4f1ea]/60`}>{label}</dt>
              <dd className="text-[17px] leading-[1.4]">{value}</dd>
            </div>
          ))}
        </dl>
        {!winnersAnnounced2026 && (
          <p>
            <a
              href={ev.registerUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="border-b border-[#c9a227] pb-0.5 text-[15px] text-[#f4f1ea] transition-opacity duration-150 hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c9a227]"
            >
              Register on Luma
            </a>
          </p>
        )}
        <p className="text-[13px] leading-[1.5] text-[#f4f1ea]/70">
          Thank you JPMorganChase for sponsoring the Louies and Solyco Capital for the venue.
        </p>
      </Container>
    </section>

    {/* Past Louies */}
    <section>
      <Container className="flex flex-col gap-6 py-14">
        <Eyebrow>Past Louies</Eyebrow>
        <div className="flex flex-wrap gap-x-8 gap-y-3">
          <TextLink href="/events/louies/2025">2025 Louies</TextLink>
          <TextLink href="/events/louies/2024">2024 Louies</TextLink>
          <TextLink href={ev.pastWinnersPath}>Past winners</TextLink>
        </div>
        {nominationsOpen ? (
          <p className="text-[14px] leading-[1.6] text-[#4a443a]">
            <TextLink href={ev.nominatePath} className="text-[14px]">Nominations are open.</TextLink>
          </p>
        ) : (
          <p className="text-[14px] leading-[1.6] text-[#4a443a]">
            Nominations are closed. Finalists were picked from{" "}
            <TextLink href={ev.nominatePath} className="text-[14px]">community nominations</TextLink>.
          </p>
        )}
      </Container>
    </section>
  </>;
}
