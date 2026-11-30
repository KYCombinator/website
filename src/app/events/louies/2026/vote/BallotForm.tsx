"use client";
import { useState, type FormEvent } from "react";
import type { BallotCategory } from "@/data/louiesBallot2026";

export default function BallotForm({ categories, preview = false }: { categories: BallotCategory[]; preview?: boolean }) {
  const [choices, setChoices] = useState<Record<string, string>>({});
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"ready" | "saving" | "done">("ready");
  const [error, setError] = useState("");
  const voted = Object.values(choices).filter(Boolean).length;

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

  if (status === "done") return <p tabIndex={0} role="status" className="text-xl">
    {preview ? "Preview complete. No vote was recorded." : "Your ballot is in. Thanks for voting!"}
  </p>;

  const groups = [
    { id: "people", label: "People awards" },
    { id: "company", label: "Company awards" },
    { id: "unserious", label: "Totally unserious awards" },
    { id: "other", label: "Awards" },
  ].map(group => ({ ...group, entries: categories.filter(c => (c.section ?? "other") === group.id) }))
    .filter(group => group.entries.length);
  return <form onSubmit={submit} className="space-y-8">
    <p>Pick one finalist per award. Skip any award you want. Please submit only one ballot.</p>
    {groups.map((group, index) => <section key={group.id} className="overflow-hidden border border-[#cec7b8]">
      <div className="flex items-baseline gap-3 bg-[#16130f] px-4 py-3 text-[#f4f1ea] sm:px-5">
        <span aria-hidden="true" className="font-[family-name:var(--font-ibm-plex-mono)] text-xs">0{index + 1}</span>
        <h2 className="font-[family-name:var(--font-instrument-serif)] text-2xl">{group.label}</h2>
      </div>
      <div className="divide-y divide-[#cec7b8]">
    {group.entries.map(category => <div key={category.id} className="p-4 sm:px-5">
      <label className="mb-2 block font-medium" htmlFor={"vote-" + category.id}>{category.name}</label>
      <select id={"vote-" + category.id} className="min-h-12 w-full rounded-sm border border-[#817969] bg-[#f4f1ea] px-3 py-2 text-[#16130f] focus-visible:outline-2 focus-visible:outline-[var(--kyx-purple)]"
        value={choices[category.id] || ""} disabled={status === "saving"}
        onChange={event => { const value = event.target.value; setChoices(previous => ({ ...previous, [category.id]: value })); }}>
        <option value="">Skip this award</option>
        {category.candidates.map(candidate => <option key={candidate.id} value={candidate.id}>{candidate.name}</option>)}
      </select>
    </div>)}
      </div>
    </section>)}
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
