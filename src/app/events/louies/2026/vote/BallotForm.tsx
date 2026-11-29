"use client";
import { useState, type FormEvent } from "react";
import type { BallotCategory } from "@/data/louiesBallot2026";

export default function BallotForm({ categories, preview = false }: { categories: BallotCategory[]; preview?: boolean }) {
  const [choices, setChoices] = useState<Record<string, string>>({});
  const [status, setStatus] = useState<"ready" | "saving" | "done" | "duplicate">("ready");
  const [error, setError] = useState("");
  const voted = Object.values(choices).filter(Boolean).length;

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!voted || status !== "ready") return;
    if (preview) { setStatus("done"); return; }
    setStatus("saving");
    setError("");
    try {
      const response = await fetch("/api/louies/vote", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ choices: Object.entries(choices).filter(([, id]) => id).map(([awardId, candidateId]) => ({ awardId, candidateId })) }),
      });
      if (response.ok) { setStatus("done"); return; }
      if (response.status === 409) { setStatus("duplicate"); return; }
      const data = await response.json().catch(() => ({}));
      setError(data.error || "We couldn't save your ballot. Try again.");
    } catch {
      setError("We couldn't save your ballot. Check your connection and try again.");
    }
    setStatus("ready");
  }

  if (status === "done" || status === "duplicate") return <p tabIndex={0} role="status" className="text-xl">
    {status === "done" ? (preview ? "Preview complete. No vote was recorded." : "Your ballot is in. Thanks for voting!") : "You’ve already submitted a ballot."}
  </p>;

  return <form onSubmit={submit} className="space-y-6">
    <p>Pick one finalist per award. Skip any award you want. You can submit one ballot.</p>
    {categories.map(category => <div key={category.id}>
      <label className="mb-2 block font-medium" htmlFor={"vote-" + category.id}>{category.name}</label>
      <select id={"vote-" + category.id} className="min-h-12 w-full rounded-sm border border-[#817969] bg-white px-3 py-2 text-[#16130f]"
        value={choices[category.id] || ""} disabled={status === "saving"}
        onChange={event => { const value = event.target.value; setChoices(previous => ({ ...previous, [category.id]: value })); }}>
        <option value="">Skip this award</option>
        {category.candidates.map(candidate => <option key={candidate.id} value={candidate.id}>{candidate.name}</option>)}
      </select>
    </div>)}
    {error && <p role="alert" className="text-[#9f2318]">{error}</p>}
    <button type="submit" disabled={!voted || status === "saving"} className="min-h-12 bg-[#16130f] px-5 py-3 text-[#f4f1ea] disabled:opacity-50">
      {status === "saving" ? "Submitting…" : preview ? "Try submitting" : "Submit ballot"}
    </button>
  </form>;
}
