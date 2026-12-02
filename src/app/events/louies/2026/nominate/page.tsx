import type { Metadata } from "next";
import { Button, Container, PageHero, SerifHeading } from "@/app/components/fm";
import { nominationsOpen } from "@/data/louies2026";
import { louiesEvent2026 } from "@/data/louiesEvent2026";
import NominationForm from "../NominationForm";

export const metadata: Metadata = {
  title: "Nominations | The Louies 2026 | KYX",
  description: "Nominate the people and teams moving Kentucky's startup community forward.",
  robots: nominationsOpen ? { index: true, follow: true } : { index: false, follow: false },
};

export default function Louies2026Nominate() {
  return <>
    <PageHero eyebrow="Louisville Startup Awards · Nominations" title="The LOUIES 2026."
      intro="Who's doing the most for Kentucky? Nominate the people and teams moving our startup community forward." />
    <Container className="py-12 max-w-[820px]">
      {nominationsOpen ? <NominationForm /> : (
        <div className="flex flex-col items-start gap-5">
          <SerifHeading as="h2" className="text-[36px] leading-[1.05] md:text-[44px]">Nominations are closed.</SerifHeading>
          <p className="max-w-[620px] text-[18px] leading-[1.6] text-[#4a443a]">Thanks to everyone who nominated. The finalists are set.</p>
          <div className="mt-2 flex flex-col gap-3 sm:flex-row">
            <Button href={louiesEvent2026.votePath} variant="primary">Vote for the winners</Button>
            <Button href={louiesEvent2026.registerUrl} external variant="outline">Register for {louiesEvent2026.shortDate}</Button>
          </div>
        </div>
      )}
    </Container>
  </>;
}
