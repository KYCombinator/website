"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import {
  blankRoadmap,
  exampleRoadmap,
  makeOutcome,
  makeProblem,
  makeBet,
  makeIdea,
  removeOutcome,
  removeProblem,
  roadmapSchema,
  statusLabels,
  statuses,
  timelineGroups,
} from "@/lib/productRoadmap";
import type {
  Roadmap,
  Outcome,
  Problem,
  Bet,
  Idea,
} from "@/lib/productRoadmap";
import s from "./roadmap.module.css";

type Live = {
  id: string;
  editKey?: string;
  revision: number;
  updatedAt: string;
  canEdit: boolean;
};
type Mode = "overview" | "strategy" | "timeline" | "ideas" | "method";
const endpoint = "/api/product-roadmap";
const localKey = "kyx.product-roadmap.local.v1";
const validToken = (v: string | null): v is string =>
  !!v && /^[A-Za-z0-9_-]{43}$/.test(v);
function linkFrom(live: Live, editable: boolean) {
  const p = new URLSearchParams({ id: live.id });
  if (editable && live.editKey) p.set("edit", live.editKey);
  return `${window.location.origin}${window.location.pathname}#${p}`;
}
async function api<T>(input: unknown): Promise<T> {
  const r = await fetch(endpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
    cache: "no-store",
  });
  const result = await r.json();
  if (!r.ok)
    throw Object.assign(new Error(result.error || "Could not save."), {
      status: r.status,
    });
  return result;
}
function Btn({
  children,
  onClick,
  primary = false,
  danger = false,
  disabled = false,
}: {
  children: ReactNode;
  onClick: () => void;
  primary?: boolean;
  danger?: boolean;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      className={primary ? s.primary : danger ? s.danger : s.btn}
      onClick={onClick}
      disabled={disabled}
    >
      {children}
    </button>
  );
}
function Field({
  label,
  value,
  onChange,
  area = false,
  placeholder = "",
  type = "text",
  max = 300,
  readonly = false,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  area?: boolean;
  placeholder?: string;
  type?: string;
  max?: number;
  readonly?: boolean;
}) {
  return (
    <label className={s.field}>
      {label}
      {area ? (
        <textarea
          className={s.text}
          rows={3}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          maxLength={max}
          readOnly={readonly}
        />
      ) : (
        <input
          className={s.text}
          type={type}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          maxLength={max}
          readOnly={readonly}
        />
      )}
    </label>
  );
}
function Select({
  label,
  value,
  onChange,
  options,
  readonly = false,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  options: { value: string; label: string }[];
  readonly?: boolean;
}) {
  return (
    <label className={s.field}>
      {label}
      <select
        className={s.text}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        disabled={readonly}
      >
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </label>
  );
}
function Approval({ value }: { value: "draft" | "approved" }) {
  return (
    <span
      className={`${s.badge} ${value === "approved" ? s.approved : s.draft}`}
    >
      {value}
    </span>
  );
}
function ListField({ label, value }: { label: string; value?: string }) {
  return value ? (
    <>
      <dt>{label}</dt>
      <dd>{value}</dd>
    </>
  ) : null;
}
function PrintDoc({ doc }: { doc: Roadmap }) {
  return (
    <div className={`${s.printOnly} ${s.printDoc}`}>
      <div className={s.printHeader}>
        <div className={s.mono}>KYX / FIELD MANUAL · PRODUCT ROADMAP</div>
        <h1 className={s.title}>{doc.title || "Product roadmap"}</h1>
        {doc.context && <p className={s.printSub}>{doc.context}</p>}
        <small>
          {doc.outcomes.length} outcomes · {doc.problems.length} problems ·{" "}
          {doc.bets.length} bets · {doc.ideas.length} ideas
        </small>
      </div>
      {doc.outcomes.map((o, i) => (
        <section key={o.id}>
          <h2>
            {String(i + 1).padStart(2, "0")} / {o.title || "Untitled outcome"}
          </h2>
          <small>{o.approval === "approved" ? "Approved" : "Draft"}</small>
          <dl>
            <ListField label="What should change" value={o.description} />
            <ListField label="Metric" value={o.metric} />
            <ListField label="Baseline" value={o.baseline} />
            <ListField label="Target" value={o.target} />
          </dl>
          {doc.problems
            .filter((p) => p.outcomeId === o.id)
            .map((p) => (
              <article key={p.id}>
                <h3>Problem: {p.title || "Untitled"}</h3>
                <small>{p.status.replace("_", " ")}</small>
                <dl>
                  <ListField label="Context" value={p.context} />
                  <ListField label="Evidence" value={p.evidence} />
                  <ListField label="Next check" value={p.nextCheck} />
                </dl>
              </article>
            ))}
          {doc.bets
            .filter((b) => b.outcomeId === o.id)
            .map((b) => (
              <article key={b.id}>
                <h3>Bet: {b.title || "Untitled"}</h3>
                <small>
                  {statusLabels[b.status]} · {b.approval} ·{" "}
                  {b.confidence || "No"} confidence
                </small>
                <dl>
                  <ListField
                    label="Problem"
                    value={
                      doc.problems.find((p) => p.id === b.problemId)?.title
                    }
                  />
                  <ListField label="Hypothesis" value={b.hypothesis} />
                  <ListField label="Success signal" value={b.successSignal} />
                  <ListField label="AI scope" value={b.aiScope} />
                  <ListField label="Human decision" value={b.humanDecision} />
                  <ListField label="Owner" value={b.owner} />
                  <ListField label="Delivery target" value={b.targetDate} />
                  <ListField label="Review date" value={b.reviewDate} />
                  <ListField
                    label="Findings / next decision"
                    value={b.findings}
                  />
                </dl>
              </article>
            ))}
        </section>
      ))}
      {doc.ideas.length > 0 && (
        <section>
          <h2>Idea inbox</h2>
          {doc.ideas.map((i) => (
            <article key={i.id}>
              <h3>{i.title || "Untitled idea"}</h3>
              <small>
                {doc.outcomes.find((o) => o.id === i.outcomeId)?.title ||
                  "Unassigned"}
              </small>
              <p>{i.notes}</p>
            </article>
          ))}
        </section>
      )}
      <p className={s.printSub}>
        A living roadmap is a set of choices, not a ticket queue. Dates are
        targets, not promises. Drafts are not commitments.
      </p>
    </div>
  );
}

export default function RoadmapEditor() {
  const [doc, setDoc] = useState<Roadmap>(blankRoadmap),
    [live, setLive] = useState<Live | null>(null),
    [mode, setMode] = useState<Mode>("strategy");
  const [ready, setReady] = useState(false),
    [error, setError] = useState(""),
    [saving, setSaving] = useState(false),
    [dirty, setDirty] = useState(false),
    [conflict, setConflict] = useState(false),
    [share, setShare] = useState(false),
    [copyMessage, setCopyMessage] = useState("");
  const docRef = useRef(doc),
    liveRef = useRef(live),
    dirtyRef = useRef(false),
    busy = useRef(false),
    conflictRef = useRef(false),
    generation = useRef(0),
    mounted = useRef(true);
  const setLiveState = (v: Live | null) => {
    liveRef.current = v;
    setLive(v);
  };
  const install = (v: Roadmap, l: Live | null) => {
    generation.current++;
    docRef.current = v;
    setDoc(v);
    setLiveState(l);
    dirtyRef.current = false;
    setDirty(false);
    conflictRef.current = false;
    setConflict(false);
    setError("");
  };
  const readonly = !!live && !live.canEdit;
  const change = useCallback((fn: (prev: Roadmap) => Roadmap) => {
    if (liveRef.current && !liveRef.current.canEdit) return;
    const next = fn(docRef.current);
    generation.current++;
    docRef.current = next;
    setDoc(next);
    if (liveRef.current) {
      dirtyRef.current = true;
      setDirty(true);
    } else {
      try {
        localStorage.setItem(localKey, JSON.stringify(next));
      } catch {}
    }
  }, []);
  useEffect(() => {
    mounted.current = true;
    const params = new URLSearchParams(window.location.hash.slice(1));
    const id = params.get("id"),
      edit = params.get("edit");
    if (id) {
      if (!validToken(id)) {
        setError("This link is incomplete or invalid.");
        setReady(true);
        return;
      }
      api<{
        roadmap: Roadmap;
        revision: number;
        updatedAt: string;
        canEdit: boolean;
      }>({ action: "read", id, editKey: validToken(edit) ? edit : undefined })
        .then((r) => {
          if (!mounted.current) return;
          install(r.roadmap, {
            id,
            editKey: r.canEdit && validToken(edit) ? edit : undefined,
            revision: r.revision,
            updatedAt: r.updatedAt,
            canEdit: r.canEdit,
          });
          if (!r.canEdit) setMode("overview");
        })
        .catch((e) => {
          if (mounted.current) setError(e.message);
        })
        .finally(() => {
          if (mounted.current) setReady(true);
        });
    } else {
      try {
        const raw = localStorage.getItem(localKey);
        if (raw) {
          const parsed = roadmapSchema.safeParse(JSON.parse(raw));
          if (parsed.success) install(parsed.data, null);
        }
      } catch {}
      setReady(true);
    }
    return () => {
      mounted.current = false;
    };
  }, []);
  async function save() {
    const l = liveRef.current;
    if (
      !l?.canEdit ||
      !l.editKey ||
      !dirtyRef.current ||
      busy.current ||
      conflictRef.current
    )
      return;
    const g = generation.current;
    const draft = docRef.current;
    busy.current = true;
    setSaving(true);
    setError("");
    try {
      const r = await api<{ revision: number; updatedAt: string }>({
        action: "save",
        id: l.id,
        editKey: l.editKey,
        revision: l.revision,
        roadmap: draft,
      });
      if (!mounted.current || liveRef.current?.id !== l.id) return;
      setLiveState({ ...l, ...r });
      if (g === generation.current) {
        dirtyRef.current = false;
        setDirty(false);
      }
    } catch (e) {
      if (!mounted.current) return;
      setError((e as Error).message);
      if ((e as { status?: number }).status === 409) {
        conflictRef.current = true;
        setConflict(true);
      }
    } finally {
      busy.current = false;
      if (mounted.current) setSaving(false);
    }
  }
  // Debounced saves; a revision protects against two collaborators silently
  // overwriting one another. Updates typed during a request are saved next.
  useEffect(() => {
    if (!dirty || saving || conflict || error || !live?.canEdit) return;
    const t = setTimeout(() => void save(), 1100);
    return () => clearTimeout(t);
  }, [doc, dirty, live?.revision, saving, conflict, error, live?.canEdit]);
  useEffect(() => {
    if (!live) return;
    const timer = setInterval(async () => {
      const l = liveRef.current;
      if (!l || dirtyRef.current || busy.current || conflictRef.current) return;
      try {
        const r = await api<{
          roadmap: Roadmap;
          revision: number;
          updatedAt: string;
          canEdit: boolean;
        }>({ action: "read", id: l.id, editKey: l.editKey });
        if (
          mounted.current &&
          !dirtyRef.current &&
          !busy.current &&
          liveRef.current?.id === l.id &&
          r.revision > liveRef.current.revision
        )
          install(r.roadmap, {
            ...l,
            revision: r.revision,
            updatedAt: r.updatedAt,
            canEdit: r.canEdit,
          });
      } catch {
        /* Poll failure does not erase the current copy. */
      }
    }, 8000);
    return () => clearInterval(timer);
  }, [live?.id]);
  useEffect(() => {
    const handler = (e: BeforeUnloadEvent) => {
      if (dirtyRef.current || busy.current) {
        e.preventDefault();
        e.returnValue = "";
      }
    };
    window.addEventListener("beforeunload", handler);
    return () => window.removeEventListener("beforeunload", handler);
  }, []);
  async function saveCopy() {
    if (busy.current) return;
    busy.current = true;
    setSaving(true);
    setError("");
    const snapshot = docRef.current,
      g = generation.current;
    try {
      const r = await api<{
        id: string;
        editKey: string;
        revision: number;
        updatedAt: string;
      }>({ action: "create", roadmap: snapshot });
      const l = { ...r, canEdit: true };
      setLiveState(l);
      history.replaceState(null, "", linkFrom(l, true));
      const pending = g !== generation.current;
      dirtyRef.current = pending;
      setDirty(pending);
      conflictRef.current = false;
      setConflict(false);
      setShare(true);
      try {
        localStorage.removeItem(localKey);
      } catch {}
    } catch (e) {
      setError((e as Error).message);
    } finally {
      busy.current = false;
      setSaving(false);
    }
  }
  async function loadLatest() {
    const l = liveRef.current;
    if (!l || busy.current) return;
    if (
      dirtyRef.current &&
      !confirm("Discard your unsaved edits and load the latest saved revision?")
    )
      return;
    busy.current = true;
    setSaving(true);
    try {
      const r = await api<{
        roadmap: Roadmap;
        revision: number;
        updatedAt: string;
        canEdit: boolean;
      }>({ action: "read", id: l.id, editKey: l.editKey });
      install(r.roadmap, {
        ...l,
        revision: r.revision,
        updatedAt: r.updatedAt,
        canEdit: r.canEdit,
      });
    } catch (e) {
      setError((e as Error).message);
    } finally {
      busy.current = false;
      setSaving(false);
    }
  }
  async function deleteCopy() {
    const l = liveRef.current;
    if (
      !l?.editKey ||
      busy.current ||
      !confirm(
        "Delete this living roadmap? The links will stop working for everyone. Export a PDF first if you want to keep a record.",
      )
    )
      return;
    busy.current = true;
    setSaving(true);
    try {
      await api({
        action: "delete",
        id: l.id,
        editKey: l.editKey,
        revision: l.revision,
      });
      history.replaceState(null, "", window.location.pathname);
      install(blankRoadmap(), null);
      setShare(false);
      try {
        localStorage.removeItem(localKey);
      } catch {}
    } catch (e) {
      setError((e as Error).message);
    } finally {
      busy.current = false;
      setSaving(false);
    }
  }
  function startLocal(example = false) {
    if (busy.current) return;
    if (
      (dirtyRef.current ||
        docRef.current.title !== "Untitled product roadmap" ||
        docRef.current.outcomes.length ||
        docRef.current.bets.length ||
        docRef.current.ideas.length ||
        docRef.current.context) &&
      !confirm(
        live
          ? "Start a new draft? The saved living copy will remain available at its link."
          : "Replace this local draft? Export a PDF first if you want to keep it.",
      )
    )
      return;
    history.replaceState(null, "", window.location.pathname);
    const next = example ? exampleRoadmap() : blankRoadmap();
    install(next, null);
    setShare(false);
    setMode("strategy");
    try {
      localStorage.setItem(localKey, JSON.stringify(next));
    } catch {}
  }
  async function copy(editable: boolean) {
    if (!live) return;
    const link = linkFrom(live, editable);
    try {
      await navigator.clipboard.writeText(link);
      setCopyMessage(
        editable
          ? "Edit link copied. Anyone with it can edit."
          : "View link copied. Anyone with it can read.",
      );
    } catch {
      setCopyMessage("Select and copy the link from the field below.");
    }
  }
  const updOutcome = (id: string, patch: Partial<Outcome>) =>
    change((d) => ({
      ...d,
      outcomes: d.outcomes.map((x) => (x.id === id ? { ...x, ...patch } : x)),
    }));
  const updProblem = (id: string, patch: Partial<Problem>) =>
    change((d) => ({
      ...d,
      problems: d.problems.map((x) => (x.id === id ? { ...x, ...patch } : x)),
    }));
  const updBet = (id: string, patch: Partial<Bet>) =>
    change((d) => ({
      ...d,
      bets: d.bets.map((x) => (x.id === id ? { ...x, ...patch } : x)),
    }));
  const updIdea = (id: string, patch: Partial<Idea>) =>
    change((d) => ({
      ...d,
      ideas: d.ideas.map((x) => (x.id === id ? { ...x, ...patch } : x)),
    }));
  const addOutcome = () =>
    change((d) => ({
      ...d,
      outcomes: [...d.outcomes, makeOutcome(crypto.randomUUID())],
    }));
  const addProblem = (o: string) =>
    change((d) => ({
      ...d,
      problems: [...d.problems, makeProblem(crypto.randomUUID(), o)],
    }));
  const addBet = (o: string, p = "") =>
    change((d) => ({
      ...d,
      bets: [...d.bets, makeBet(crypto.randomUUID(), o, p)],
    }));
  function promote(i: Idea) {
    if (!i.outcomeId) {
      setError("Choose an outcome for this idea before promoting it.");
      return;
    }
    if (
      !confirm(
        "Promote this idea to a draft bet? It will not be an approved commitment.",
      )
    )
      return;
    change((d) => ({
      ...d,
      ideas: d.ideas.filter((x) => x.id !== i.id),
      bets: [
        ...d.bets,
        {
          ...makeBet(crypto.randomUUID(), i.outcomeId),
          title: i.title,
          hypothesis: i.notes,
        },
      ],
    }));
    setMode("strategy");
    setError("");
  }
  function betEditor(b: Bet) {
    return (
      <article key={b.id} className={s.nested}>
        <div className={s.row}>
          <div className={s.buttons}>
            <span className={s.mono}>Bet</span>
            <Approval value={b.approval} />
            <span className={s.badge}>{statusLabels[b.status]}</span>
          </div>
          {!readonly && (
            <Btn
              danger
              onClick={() => {
                if (confirm("Remove this bet?"))
                  change((d) => ({
                    ...d,
                    bets: d.bets.filter((x) => x.id !== b.id),
                  }));
              }}
            >
              Remove
            </Btn>
          )}
        </div>
        <div className={s.stack}>
          <Field
            label="Bet name"
            value={b.title}
            onChange={(v) => updBet(b.id, { title: v })}
            readonly={readonly}
            placeholder="What might move this outcome?"
          />
          <Field
            label="Hypothesis · why this could work"
            area
            max={3000}
            value={b.hypothesis}
            onChange={(v) => updBet(b.id, { hypothesis: v })}
            readonly={readonly}
          />
          <Field
            label="Success signal · what evidence would change our mind?"
            area
            max={3000}
            value={b.successSignal}
            onChange={(v) => updBet(b.id, { successSignal: v })}
            readonly={readonly}
          />
          <div className={s.grid3}>
            <Select
              label="Work status"
              value={b.status}
              options={statuses.map((v) => ({
                value: v,
                label: statusLabels[v],
              }))}
              onChange={(v) => updBet(b.id, { status: v as Bet["status"] })}
              readonly={readonly}
            />
            <Select
              label="Approval"
              value={b.approval}
              options={[
                { value: "draft", label: "Draft proposal" },
                { value: "approved", label: "Approved by a human" },
              ]}
              onChange={(v) => updBet(b.id, { approval: v as Bet["approval"] })}
              readonly={readonly}
            />
            <Select
              label="Confidence"
              value={b.confidence}
              options={["", "low", "medium", "high"].map((v) => ({
                value: v,
                label: v || "Not set",
              }))}
              onChange={(v) =>
                updBet(b.id, { confidence: v as Bet["confidence"] })
              }
              readonly={readonly}
            />
          </div>
          <div className={s.grid3}>
            <Field
              label="Owner"
              value={b.owner}
              onChange={(v) => updBet(b.id, { owner: v })}
              readonly={readonly}
            />
            <Field
              label="Delivery target"
              type="date"
              value={b.targetDate}
              onChange={(v) => updBet(b.id, { targetDate: v })}
              readonly={readonly}
            />
            <Field
              label="Evidence review date"
              type="date"
              value={b.reviewDate}
              onChange={(v) => updBet(b.id, { reviewDate: v })}
              readonly={readonly}
            />
          </div>
          <Select
            label="Related problem (optional)"
            value={b.problemId}
            options={[
              { value: "", label: "No problem linked" },
              ...doc.problems
                .filter((p) => p.outcomeId === b.outcomeId)
                .map((p) => ({
                  value: p.id,
                  label: p.title || "Untitled problem",
                })),
            ]}
            onChange={(v) => updBet(b.id, { problemId: v })}
            readonly={readonly}
          />
        </div>
        <details className={s.details}>
          <summary>AI execution & learning</summary>
          <div className={s.grid2}>
            <Field
              label="How far can AI take this?"
              area
              max={3000}
              value={b.aiScope}
              onChange={(v) => updBet(b.id, { aiScope: v })}
              readonly={readonly}
              placeholder="Research, implementation, instrumentation, testing, analysis…"
            />
            <Field
              label="What still needs human judgment?"
              area
              max={3000}
              value={b.humanDecision}
              onChange={(v) => updBet(b.id, { humanDecision: v })}
              readonly={readonly}
              placeholder="Decisions, customer context, approved copy, review…"
            />
          </div>
          <Field
            label="Findings and next decision"
            area
            max={3000}
            value={b.findings}
            onChange={(v) => updBet(b.id, { findings: v })}
            readonly={readonly}
          />
        </details>
      </article>
    );
  }
  const timeline = timelineGroups(doc);
  if (!ready)
    return (
      <main className={s.root}>
        <div className={s.kicker}>KYX / FIELD MANUAL</div>
        <h1 className={s.title}>Product roadmap.</h1>
        <p role="status">Opening your workspace…</p>
      </main>
    );
  return (
    <main className={s.root}>
      <div className={s.screenOnly}>
        <div className={s.kicker}>KYX / FIELD MANUAL / TOOL 01</div>
        <h1 className={s.title}>Build what matters.</h1>
        <p className={s.lede}>
          An outcome-led roadmap for teams building in the age of AI. Start with
          the change you want to see, investigate what’s in the way, and make
          deliberate bets about how to get there.
        </p>
        <div className={s.toolbar}>
          <div>
            <div className={s.mono}>
              {live
                ? readonly
                  ? "View-only living copy"
                  : "Living copy"
                : "Local draft"}
            </div>
            <p className={s.saveStatus} role="status">
              {saving
                ? "Saving…"
                : conflict
                  ? "Unsaved changes · newer revision exists"
                  : dirty
                    ? "Unsaved changes"
                    : live
                      ? `Saved revision ${live.revision}`
                      : "Edit here, or save to KYX for an unlisted link."}
            </p>
          </div>
          <div className={s.buttons}>
            <Btn onClick={() => window.print()}>Export PDF</Btn>
            {live ? (
              <>
                <Btn onClick={() => setShare(!share)}>Share links</Btn>
                {live.canEdit && (
                  <Btn
                    primary
                    disabled={!dirty || saving || conflict}
                    onClick={() => {
                      setError("");
                      void save();
                    }}
                  >
                    Save changes
                  </Btn>
                )}
              </>
            ) : (
              <Btn primary disabled={saving} onClick={() => void saveCopy()}>
                Save living copy
              </Btn>
            )}
          </div>
        </div>
        {!live && (
          <p className={s.sub}>
            A local draft stays in this browser. Saving a living copy stores
            your roadmap on KYX; anyone holding its read link can view it, and
            anyone with the edit link can change or delete it. Avoid including
            secrets.{" "}
            <a
              href="/privacy"
              target="_blank"
              rel="noreferrer"
              style={{ textDecoration: "underline" }}
            >
              Privacy policy
            </a>
            .
          </p>
        )}
        {error && (
          <div role="alert" className={`${s.notice} ${s.error}`}>
            {error}
            {dirty && !conflict && (
              <div className={s.buttons}>
                <Btn
                  disabled={saving}
                  onClick={() => {
                    setError("");
                    void save();
                  }}
                >
                  Retry save
                </Btn>
              </div>
            )}
          </div>
        )}
        {conflict && (
          <div className={`${s.notice} ${s.error}`}>
            <strong>Another editor saved a newer version.</strong>
            <p>
              Your edits are still here. Export them, save them as a separate
              copy, or discard your local edits and load the latest revision.
              Nothing has been overwritten.
            </p>
            <div className={s.buttons}>
              <Btn disabled={saving} onClick={() => void saveCopy()}>
                Save as new copy
              </Btn>
              <Btn disabled={saving} onClick={() => void loadLatest()}>
                Load latest
              </Btn>
            </div>
          </div>
        )}
        {share && live && (
          <div className={s.share}>
            <div className={s.row}>
              <h3>Share your roadmap</h3>
              <Btn onClick={() => setShare(false)}>Close</Btn>
            </div>
            <p className={s.sub}>
              These are unlisted capability links, not password-protected
              accounts. Anyone holding a view link can read it. Anyone holding
              an edit link can change or delete it. Don’t store secrets or share
              the edit link publicly.
            </p>
            <label className={s.field}>
              View-only link
              <input
                className={s.text}
                value={linkFrom(live, false)}
                readOnly
                onFocus={(e) => e.target.select()}
              />
            </label>
            <Btn onClick={() => void copy(false)}>Copy view link</Btn>
            {live.canEdit && (
              <>
                <label className={s.field}>
                  Private edit link
                  <input
                    className={s.text}
                    value={linkFrom(live, true)}
                    readOnly
                    onFocus={(e) => e.target.select()}
                  />
                </label>
                <Btn onClick={() => void copy(true)}>Copy edit link</Btn>
                <Btn danger disabled={saving} onClick={() => void deleteCopy()}>
                  Delete living copy
                </Btn>
              </>
            )}
            {copyMessage && (
              <p role="status" className={s.sub}>
                {copyMessage}
              </p>
            )}
          </div>
        )}
        <div className={s.summary}>
          <div className={s.row}>
            <span className={s.mono}>Your workspace</span>
            <div className={s.buttons}>
              <Btn disabled={saving} onClick={() => startLocal()}>
                New blank
              </Btn>
              <Btn disabled={saving} onClick={() => startLocal(true)}>
                Try example
              </Btn>
            </div>
          </div>
          <div className={s.stack}>
            <Field
              label="Roadmap / company name"
              value={doc.title}
              onChange={(v) => change((d) => ({ ...d, title: v }))}
              readonly={readonly}
            />
            <Field
              label="Product context (optional)"
              value={doc.context}
              onChange={(v) => change((d) => ({ ...d, context: v }))}
              readonly={readonly}
              area
              max={3000}
              placeholder="Who are you serving? What constraints should inform the roadmap?"
            />
          </div>
          <div className={s.stats}>
            {doc.outcomes.length} outcomes · {doc.problems.length} problems ·{" "}
            {doc.bets.length} bets · {doc.ideas.length} ideas
          </div>
        </div>
        <nav className={s.tabs} aria-label="Roadmap views">
          {(
            ["overview", "strategy", "timeline", "ideas", "method"] as Mode[]
          ).map((m) => (
            <button
              type="button"
              key={m}
              className={`${s.tab} ${mode === m ? s.selected : ""}`}
              aria-pressed={mode === m}
              onClick={() => setMode(m)}
            >
              {
                {
                  overview: "Strategy overview",
                  strategy: "Planning",
                  timeline: "Timeline",
                  ideas: "Idea inbox",
                  method: "How to use it",
                }[m]
              }
            </button>
          ))}
        </nav>
        {mode === "overview" && (
          <section className={s.section}>
            <div className={s.sectionhead}>
              <div>
                <h2>Where we're taking the product</h2>
                <p>
                  Strategy, problems and bets in one view. Draft proposals
                  remain visibly separate from approved commitments.
                </p>
              </div>
              {!readonly && (
                <Btn primary onClick={() => setMode("strategy")}>
                  Edit plan
                </Btn>
              )}
            </div>
            {!doc.outcomes.length && (
              <div className={s.empty}>
                Add the first measurable outcome in Planning.
              </div>
            )}
            {doc.outcomes.map((o, index) => (
              <article className={s.card} key={o.id}>
                <div className={s.row}>
                  <span className={s.mono}>
                    Outcome {String(index + 1).padStart(2, "0")}
                  </span>
                  <Approval value={o.approval} />
                </div>
                <h3 className={s.overviewTitle}>
                  {o.title || "Untitled outcome"}
                </h3>
                {o.description && <p className={s.readText}>{o.description}</p>}
                <div className={s.metrics}>
                  {[
                    ["Measure", o.metric],
                    ["Baseline", o.baseline],
                    ["Target", o.target],
                  ].map(([label, value]) => (
                    <div key={label}>
                      <span className={s.mono}>{label}</span>
                      <p>{value || "Not set"}</p>
                    </div>
                  ))}
                </div>
                <div className={s.details}>
                  <h3>Problems</h3>
                  {doc.problems
                    .filter((p) => p.outcomeId === o.id)
                    .map((p) => (
                      <div className={s.overviewRow} key={p.id}>
                        <div className={s.row}>
                          <strong>{p.title || "Untitled problem"}</strong>
                          <span className={s.badge}>{p.status}</span>
                        </div>
                        {p.context && <p className={s.readText}>{p.context}</p>}
                        {p.evidence && (
                          <p className={s.sub}>Evidence: {p.evidence}</p>
                        )}
                        {p.nextCheck && (
                          <p className={s.sub}>Next check: {p.nextCheck}</p>
                        )}
                      </div>
                    ))}
                  {!doc.problems.some((p) => p.outcomeId === o.id) && (
                    <p className={s.sub}>No problems recorded.</p>
                  )}
                </div>
                <div className={s.details}>
                  <h3>Bets</h3>
                  {doc.bets
                    .filter((b) => b.outcomeId === o.id)
                    .map((b) => (
                      <div className={s.overviewRow} key={b.id}>
                        <div className={s.row}>
                          <strong>{b.title || "Untitled bet"}</strong>
                          <div className={s.buttons}>
                            <span className={s.badge}>
                              {statusLabels[b.status]}
                            </span>
                            <Approval value={b.approval} />
                          </div>
                        </div>
                        {b.hypothesis && (
                          <p className={s.readText}>{b.hypothesis}</p>
                        )}
                        {b.successSignal && (
                          <p className={s.sub}>
                            Success signal: {b.successSignal}
                          </p>
                        )}
                        <p className={s.sub}>
                          {b.targetDate
                            ? `Delivery ${b.targetDate}`
                            : "Unscheduled"}
                          {b.reviewDate ? ` · Review ${b.reviewDate}` : ""}
                          {b.owner ? ` · ${b.owner}` : ""}
                        </p>
                        {(b.aiScope || b.humanDecision || b.findings) && (
                          <details className={s.details}>
                            <summary>Execution and evidence</summary>
                            {b.aiScope && (
                              <p className={s.readText}>
                                <strong>AI scope:</strong> {b.aiScope}
                              </p>
                            )}
                            {b.humanDecision && (
                              <p className={s.readText}>
                                <strong>Human decision:</strong>{" "}
                                {b.humanDecision}
                              </p>
                            )}
                            {b.findings && (
                              <p className={s.readText}>
                                <strong>Findings:</strong> {b.findings}
                              </p>
                            )}
                          </details>
                        )}
                      </div>
                    ))}
                  {!doc.bets.some((b) => b.outcomeId === o.id) && (
                    <p className={s.sub}>No bets yet.</p>
                  )}
                </div>
              </article>
            ))}
          </section>
        )}
        {mode === "strategy" && (
          <section className={s.section}>
            <div className={s.sectionhead}>
              <div>
                <h2>Outcomes</h2>
                <p>
                  Start with a measurable change in customer or business
                  behavior, not a feature list.
                </p>
              </div>
              {!readonly && (
                <Btn
                  primary
                  disabled={doc.outcomes.length >= 25}
                  onClick={addOutcome}
                >
                  + Outcome
                </Btn>
              )}
            </div>
            {!doc.outcomes.length && (
              <div className={s.empty}>
                <p>
                  No outcomes yet. Define one important change you want to see.
                </p>
                {!readonly && (
                  <Btn primary onClick={addOutcome}>
                    Add first outcome
                  </Btn>
                )}
              </div>
            )}
            {doc.outcomes.map((o, index) => (
              <article key={o.id} className={s.card}>
                <div className={s.cardTop}>
                  <div className={s.row}>
                    <div className={s.buttons}>
                      <span className={s.mono}>
                        Outcome {String(index + 1).padStart(2, "0")}
                      </span>
                      <Approval value={o.approval} />
                    </div>
                    {!readonly && (
                      <Btn
                        danger
                        onClick={() => {
                          if (
                            confirm(
                              "Remove this outcome and all of its problems and bets? Ideas will become unassigned.",
                            )
                          )
                            change((d) => removeOutcome(d, o.id));
                        }}
                      >
                        Remove
                      </Btn>
                    )}
                  </div>
                  <h3>{o.title || "Untitled outcome"}</h3>
                </div>
                <div className={s.stack}>
                  <Field
                    label="Outcome name"
                    value={o.title}
                    onChange={(v) => updOutcome(o.id, { title: v })}
                    readonly={readonly}
                    placeholder="What do we want more or less of?"
                  />
                  <Field
                    label="What should change?"
                    value={o.description}
                    onChange={(v) => updOutcome(o.id, { description: v })}
                    readonly={readonly}
                    area
                    max={3000}
                  />
                  <div className={s.grid3}>
                    <Field
                      label="Success metric"
                      value={o.metric}
                      onChange={(v) => updOutcome(o.id, { metric: v })}
                      readonly={readonly}
                    />
                    <Field
                      label="Baseline (include counts)"
                      value={o.baseline}
                      onChange={(v) => updOutcome(o.id, { baseline: v })}
                      readonly={readonly}
                    />
                    <Field
                      label="Target"
                      value={o.target}
                      onChange={(v) => updOutcome(o.id, { target: v })}
                      readonly={readonly}
                    />
                  </div>
                  <Select
                    label="Approval"
                    value={o.approval}
                    options={[
                      { value: "draft", label: "Draft proposal" },
                      { value: "approved", label: "Approved by a human" },
                    ]}
                    onChange={(v) =>
                      updOutcome(o.id, { approval: v as Outcome["approval"] })
                    }
                    readonly={readonly}
                  />
                </div>
                <div className={s.details}>
                  <div className={s.row}>
                    <div>
                      <h3>Problems to investigate</h3>
                      <p className={s.sub}>
                        Identify the barrier before committing to a solution.
                      </p>
                    </div>
                    {!readonly && (
                      <Btn
                        disabled={doc.problems.length >= 75}
                        onClick={() => addProblem(o.id)}
                      >
                        + Problem
                      </Btn>
                    )}
                  </div>
                  {doc.problems
                    .filter((p) => p.outcomeId === o.id)
                    .map((p) => (
                      <article className={s.nested} key={p.id}>
                        <div className={s.row}>
                          <span className={s.mono}>Problem</span>
                          {!readonly && (
                            <Btn
                              danger
                              onClick={() => {
                                if (
                                  confirm(
                                    "Remove this problem? Its bets will remain under the outcome.",
                                  )
                                )
                                  change((d) => removeProblem(d, p.id));
                              }}
                            >
                              Remove
                            </Btn>
                          )}
                        </div>
                        <div className={s.stack}>
                          <Field
                            label="What is getting in the way?"
                            value={p.title}
                            onChange={(v) => updProblem(p.id, { title: v })}
                            readonly={readonly}
                          />
                          <div className={s.grid2}>
                            <Field
                              label="What do we know?"
                              area
                              max={3000}
                              value={p.context}
                              onChange={(v) => updProblem(p.id, { context: v })}
                              readonly={readonly}
                            />
                            <Field
                              label="Evidence and investigation findings"
                              area
                              max={3000}
                              value={p.evidence}
                              onChange={(v) =>
                                updProblem(p.id, { evidence: v })
                              }
                              readonly={readonly}
                            />
                          </div>
                          <div className={s.grid2}>
                            <Select
                              label="Problem status"
                              value={p.status}
                              options={[
                                "open",
                                "investigating",
                                "waiting",
                                "resolved",
                                "parked",
                              ].map((v) => ({
                                value: v,
                                label:
                                  v === "waiting"
                                    ? "Waiting for evidence"
                                    : v[0].toUpperCase() + v.slice(1),
                              }))}
                              onChange={(v) =>
                                updProblem(p.id, {
                                  status: v as Problem["status"],
                                })
                              }
                              readonly={readonly}
                            />
                            <Field
                              label="Next useful check"
                              type="date"
                              value={p.nextCheck}
                              onChange={(v) =>
                                updProblem(p.id, { nextCheck: v })
                              }
                              readonly={readonly}
                            />
                          </div>
                          {!readonly && (
                            <div>
                              <Btn
                                disabled={doc.bets.length >= 100}
                                onClick={() => addBet(o.id, p.id)}
                              >
                                Propose bet for this problem
                              </Btn>
                            </div>
                          )}
                        </div>
                      </article>
                    ))}
                </div>
                <div className={s.details}>
                  <div className={s.row}>
                    <div>
                      <h3>Bets</h3>
                      <p className={s.sub}>
                        Hypotheses with evidence, not an inventory of
                        engineering tasks.
                      </p>
                    </div>
                    {!readonly && (
                      <Btn
                        disabled={doc.bets.length >= 100}
                        onClick={() => addBet(o.id)}
                      >
                        + Bet
                      </Btn>
                    )}
                  </div>
                  {doc.bets.filter((b) => b.outcomeId === o.id).map(betEditor)}
                  {!doc.bets.some((b) => b.outcomeId === o.id) && (
                    <p className={s.sub}>
                      No bets yet. Investigation can come first.
                    </p>
                  )}
                </div>
              </article>
            ))}
          </section>
        )}
        {mode === "timeline" && (
          <section className={s.section}>
            <h2>What’s coming, and when</h2>
            <p className={s.sub}>
              Delivery targets are optional and separate from evidence review
              dates. Parked and complete bets are excluded from the upcoming
              timeline.
            </p>
            {Object.entries(timeline.groups).map(([month, bets]) => (
              <div key={month} className={s.month}>
                <div className={s.mono}>
                  {new Date(`${month}-01T12:00:00`).toLocaleDateString(
                    "en-US",
                    { month: "long", year: "numeric" },
                  )}
                </div>
                <div>
                  {bets.map((b) => (
                    <div className={s.timelineItem} key={b.id}>
                      <strong>{b.title || "Untitled bet"}</strong>
                      <p className={s.sub}>
                        {b.targetDate} · {statusLabels[b.status]} · {b.approval}{" "}
                        ·{" "}
                        {doc.outcomes.find((o) => o.id === b.outcomeId)
                          ?.title || "Untitled outcome"}
                        {b.reviewDate ? ` · Review ${b.reviewDate}` : ""}
                      </p>
                      {!readonly && (
                        <Field
                          label="Delivery target"
                          type="date"
                          value={b.targetDate}
                          onChange={(v) => updBet(b.id, { targetDate: v })}
                        />
                      )}
                    </div>
                  ))}
                </div>
              </div>
            ))}
            <div className={s.month}>
              <div className={s.mono}>Unscheduled</div>
              <div>
                {timeline.unscheduled.length ? (
                  timeline.unscheduled.map((b) => (
                    <div className={s.timelineItem} key={b.id}>
                      <strong>{b.title || "Untitled bet"}</strong>
                      <p className={s.sub}>
                        {statusLabels[b.status]} · {b.approval} ·{" "}
                        {doc.outcomes.find((o) => o.id === b.outcomeId)
                          ?.title || "Untitled outcome"}
                      </p>
                      {!readonly && (
                        <Field
                          label="Delivery target"
                          type="date"
                          value={b.targetDate}
                          onChange={(v) => updBet(b.id, { targetDate: v })}
                        />
                      )}
                    </div>
                  ))
                ) : (
                  <p className={s.sub}>Nothing waiting for a delivery date.</p>
                )}
              </div>
            </div>
          </section>
        )}
        {mode === "ideas" && (
          <section className={s.section}>
            <div className={s.sectionhead}>
              <div>
                <h2>Idea inbox</h2>
                <p>
                  Capture freely. An idea is not a commitment. Connect it to an
                  outcome before turning it into a bet.
                </p>
              </div>
              {!readonly && (
                <Btn
                  primary
                  disabled={doc.ideas.length >= 100}
                  onClick={() =>
                    change((d) => ({
                      ...d,
                      ideas: [...d.ideas, makeIdea(crypto.randomUUID())],
                    }))
                  }
                >
                  + Idea
                </Btn>
              )}
            </div>
            {doc.ideas.map((i) => (
              <article className={s.card} key={i.id}>
                <div className={s.row}>
                  <span className={s.mono}>Idea</span>
                  {!readonly && (
                    <Btn
                      danger
                      onClick={() => {
                        if (confirm("Remove this idea?"))
                          change((d) => ({
                            ...d,
                            ideas: d.ideas.filter((x) => x.id !== i.id),
                          }));
                      }}
                    >
                      Remove
                    </Btn>
                  )}
                </div>
                <div className={s.stack}>
                  <Field
                    label="Idea"
                    value={i.title}
                    onChange={(v) => updIdea(i.id, { title: v })}
                    readonly={readonly}
                  />
                  <Field
                    label="Notes"
                    area
                    max={3000}
                    value={i.notes}
                    onChange={(v) => updIdea(i.id, { notes: v })}
                    readonly={readonly}
                  />
                  <Select
                    label="Related outcome"
                    value={i.outcomeId}
                    options={[
                      { value: "", label: "Unassigned" },
                      ...doc.outcomes.map((o) => ({
                        value: o.id,
                        label: o.title || "Untitled outcome",
                      })),
                    ]}
                    onChange={(v) => updIdea(i.id, { outcomeId: v })}
                    readonly={readonly}
                  />
                  {!readonly && (
                    <div>
                      <Btn
                        disabled={!i.outcomeId || doc.bets.length >= 100}
                        onClick={() => promote(i)}
                      >
                        Promote to draft bet
                      </Btn>
                    </div>
                  )}
                </div>
              </article>
            ))}
            {doc.ideas.length === 0 && (
              <div className={s.empty}>
                No ideas waiting. Capture thoughts without having to commit to
                them.
              </div>
            )}
          </section>
        )}
        {mode === "method" && (
          <section className={s.section}>
            <h2>A roadmap for a post-AI world.</h2>
            <p className={s.lede}>
              The constraint isn't simply how many people can build. It is
              identifying the right problem, making a defensible product
              decision, and collecting enough evidence to know whether it
              worked.
            </p>
            <div className={s.guide}>
              {[
                [
                  "01",
                  "Define an outcome",
                  "What behavior do we want to change? Establish a baseline, measure and target before choosing features.",
                ],
                [
                  "02",
                  "Investigate problems",
                  "Name what is in the way. Gather actual evidence and pick the earliest useful time for another check.",
                ],
                [
                  "03",
                  "Make a bet",
                  "Write a hypothesis, evidence of success and the conditions that would make you stop or change course.",
                ],
                [
                  "04",
                  "Plan for AI execution",
                  "Consider outcome potential, work AI can complete (including research, code, instrumentation and testing), and dependencies on human judgment or new content.",
                ],
                [
                  "05",
                  "Approve deliberately",
                  "AI suggestions are drafts. Humans decide which bets to pursue. Active and Testing are not synonymous with Approved.",
                ],
                [
                  "06",
                  "Learn and revise",
                  "Delivery targets are not promises. Review evidence, report counts and uncertainty, and avoid experiments that compete for the same small cohort.",
                ],
              ].map(([n, h, p]) => (
                <article key={n}>
                  <span className={s.mono}>{n}</span>
                  <h3>{h}</h3>
                  <p>{p}</p>
                </article>
              ))}
            </div>
            <div className={s.notice}>
              <strong>Keep the roadmap small.</strong> Tickets and builds are
              execution under a bet. Capture ideas separately. A small team can
              take on ambitious work without turning every plausible idea into
              an active commitment. This tool records AI scope and human review;
              it does not run AI jobs or push code.
            </div>
          </section>
        )}
      </div>
      <PrintDoc doc={doc} />
    </main>
  );
}
