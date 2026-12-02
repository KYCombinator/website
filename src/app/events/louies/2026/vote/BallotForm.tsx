"use client";
import Image from "next/image";
import { useEffect, useState, type FormEvent } from "react";
import type { BallotCandidate, BallotCategory } from "@/data/louiesBallot2026";
import BallotSuccess from "./BallotSuccess";

function shuffled<T>(items: readonly T[]): T[] {
  const copy = items.slice();
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function ProgressMeter({ voted, total, className }: { voted: number; total: number; className: string }) {
  const done = total > 0 && voted >= total;
  return <div className={className}>
    <div className="flex items-center gap-3 border border-[#cec7b8] bg-[#f4f1ea]/95 px-3 py-2 shadow-sm backdrop-blur">
      <Image src="/louies/louies-trophy-cutout.webp" alt="" width={460} height={460} sizes="24px" className="h-6 w-6 shrink-0 object-contain" />
      <div className="min-w-0 flex-1">
        <p aria-live="polite" className="text-sm">{done ? "Every Louie decided. Nice." : `${voted} of ${total} Louies decided`}</p>
        <div aria-hidden="true" className="mt-1 h-1.5 w-full bg-[#eae5da]">
          <div className="h-full bg-[#c9a227] transition-[width] duration-300 motion-reduce:transition-none" style={{ width: `${total ? (voted / total) * 100 : 0}%` }} />
        </div>
      </div>
    </div>
  </div>;
}

export default function BallotForm({ categories, preview = false }: { categories: BallotCategory[]; preview?: boolean }) {
  const [choices, setChoices] = useState<Record<string, string>>({});
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"ready" | "saving" | "done">("ready");
  const [error, setError] = useState("");
  // Finalist order is shuffled per visitor after mount, so the server render keeps the original order.
  const [order, setOrder] = useState<Record<string, readonly BallotCandidate[]> | null>(null);
  const voted = Object.values(choices).filter(Boolean).length;
  const saving = status === "saving";

  useEffect(() => {
    setOrder(Object.fromEntries(categories.map(category => [category.id, shuffled(category.candidates)])));
  }, [categories]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!voted || !name.trim() || !email.trim() || status !== "ready") return;
    if (preview) { setStatus("done"); return; }
    setStatus("saving");
    setError("");
    try {
      const response = await fetch("/api/louies/vote", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: name.trim(), email: email.trim(), choices: Object.entries(choices).filter(([, id]) => id).map(([awardId, candidateId]) => ({ awardId, candidateId })) }),
      });
      if (response.ok) { setStatus("done"); return; }
      const data = await response.json().catch(() => ({}));
      setError(data.error || "We couldn't save your ballot. Try again.");
    } catch {
      setError("We couldn't save your ballot. Check your connection and try again.");
    }
    setStatus("ready");
  }

  if (status === "done") return <BallotSuccess preview={preview} />;

  const choose = (awardId: string, candidateId: string) => setChoices(previous => ({ ...previous, [awardId]: candidateId }));
  const total = categories.length;
  const groups = [
    { id: "people", label: "People awards" },
    { id: "company", label: "Company awards" },
    { id: "unserious", label: "Totally unserious awards" },
    { id: "other", label: "Awards" },
  ].map(group => ({ ...group, entries: categories.filter(c => (c.section ?? "other") === group.id) }))
    .filter(group => group.entries.length);
  return <form onSubmit={submit} className="space-y-8">
    <p>Pick one finalist per award. Skip any award you want. Please submit only one ballot.</p>
    <ProgressMeter voted={voted} total={total} className="sticky top-[92px] z-20 hidden sm:block" />
    {groups.map((group, index) => <section key={group.id} className="overflow-hidden border border-[#cec7b8]">
      <div className="flex items-baseline gap-3 bg-[#16130f] px-4 py-3 text-[#f4f1ea] sm:px-5">
        <span aria-hidden="true" className="font-[family-name:var(--font-ibm-plex-mono)] text-xs">0{index + 1}</span>
        <h2 className="font-[family-name:var(--font-instrument-serif)] text-2xl">{group.label}</h2>
      </div>
      <div className="divide-y divide-[#cec7b8]">
    {group.entries.map(category => {
      const selected = choices[category.id] || "";
      const candidates = order?.[category.id] ?? category.candidates;
      const descriptionId = category.description ? `vote-${category.id}-description` : undefined;
      return <fieldset key={category.id} className="min-w-0 p-4 sm:px-5" aria-describedby={descriptionId}>
        <legend className="float-left font-medium">{category.name}</legend>
        {selected && <button type="button" disabled={saving}
          onClick={event => {
            const first = event.currentTarget.closest("fieldset")?.querySelector<HTMLInputElement>("input[type=radio]");
            choose(category.id, "");
            first?.focus();
          }}
          className="float-right -my-1 ml-3 min-h-8 px-1 text-sm underline underline-offset-2 hover:opacity-70 focus-visible:outline-2 focus-visible:outline-[var(--kyx-purple)]">
          Clear<span className="sr-only"> {category.name} choice</span>
        </button>}
        {category.description && <p id={descriptionId} className="clear-both pt-1 text-[15px] text-[#5c5547]">{category.description}</p>}
        <div className="clear-both grid pt-3 grid-cols-1 gap-2 sm:grid-cols-2">
          {candidates.map(candidate => {
            const checked = selected === candidate.id;
            return <label key={candidate.id}
              className={"relative flex min-h-12 cursor-pointer items-center gap-3 border px-3 py-2 transition-colors has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-[var(--kyx-purple)] " +
                (checked ? "border-[#16130f] bg-[#16130f] text-[#f4f1ea]" : "border-[#cec7b8] bg-[#f4f1ea] hover:border-[#16130f]")}>
              <input type="radio" className="sr-only" disabled={saving} name={`vote-${category.id}`} value={candidate.id} checked={checked}
                onChange={() => choose(category.id, candidate.id)} />
              <span aria-hidden="true" className={"flex h-5 w-5 shrink-0 items-center justify-center rounded-full border " + (checked ? "border-[#c9a227] bg-[#c9a227] text-[#16130f]" : "border-[#817969]")}>
                {checked && <svg viewBox="0 0 16 16" className="h-3 w-3" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M3.5 8.5l3 3 6-7" /></svg>}
              </span>
              <span>{candidate.name}</span>
            </label>;
          })}
        </div>
      </fieldset>;
    })}
      </div>
    </section>)}
    <ProgressMeter voted={voted} total={total} className="sticky bottom-3 z-20 sm:hidden" />
    <fieldset className="space-y-4" disabled={status === "saving"}>
      <legend className="mb-2 font-medium">Your details</legend>
      <p className="text-sm">Your name and email are required. Only the Louies organizers can see them, and they’re used to review duplicate ballots.</p>
      <label className="block">Name
        <input className="mt-2 block min-h-12 w-full rounded-sm border border-[#817969] bg-[#f4f1ea] px-3" name="name" autoComplete="name" required maxLength={120} value={name} onChange={event => setName(event.target.value)} />
      </label>
      <label className="block">Email
        <input className="mt-2 block min-h-12 w-full rounded-sm border border-[#817969] bg-[#f4f1ea] px-3" name="email" type="email" autoComplete="email" required maxLength={254} value={email} onChange={event => setEmail(event.target.value)} />
      </label>
    </fieldset>
    {error && <p role="alert" className="text-[#9f2318]">{error}</p>}
    <button type="submit" disabled={!voted || !name.trim() || !email.trim() || status === "saving"} className="min-h-12 bg-[var(--kyx-purple)] px-5 py-3 text-[#f4f1ea] disabled:opacity-50">
      {status === "saving" ? "Submitting…" : preview ? "Try submitting" : "Submit ballot"}
    </button>
  </form>;
}
