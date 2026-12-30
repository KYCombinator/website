"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import {
  blankRoadmap,
  exampleRoadmap,
  makeGoal,
  makeOutcome,
  makeBet,
  removeGoal,
  removeOutcome,
  roadmapSchema,
  statusLabels,
  goalGap,
  customerGap,
  driverNeed,
  numberValue,
  getGoal,
  getDriver,
  impact,
  decisionReady,
  keptBets,
  timelineGroups,
  weekOf,
  nextWeek,
  agentBrief,
} from "@/lib/productRoadmap";
import type { Roadmap, Goal, Outcome, Bet } from "@/lib/productRoadmap";
import s from "./roadmap.module.css";

type Live = {
  id: string;
  editKey?: string;
  revision: number;
  updatedAt: string;
  canEdit: boolean;
};
type Mode = "overview" | "strategy" | "timeline" | "method";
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
    <div className={s.printPair}>
      <dt>{label}</dt>
      <dd>{value}</dd>
    </div>
  ) : null;
}
function formatNumber(n: number) {
  return n.toLocaleString("en-US", { maximumFractionDigits: 2 });
}
function goalAmount(g: Goal, n: number) {
  return g.kind === "revenue" && /\$|usd/i.test(g.metric)
    ? `$${formatNumber(n)}`
    : formatNumber(n);
}
function displayImpact(doc: Roadmap, b: Bet) {
  const g = getGoal(doc, b),
    estimate = impact(doc, b);
  return g && estimate !== null
    ? `${goalAmount(g, estimate)} estimated ${g.metric || "goal contribution"}`
    : "Goal contribution not quantified";
}
function liftLabel(doc: Roadmap, b: Bet) {
  const d = getDriver(doc, b);
  return d && b.estimatedLift
    ? `${d.direction === "decrease" ? "Reduce by" : "Increase by"} ${b.estimatedLift} ${d.unit}`
    : "Estimate not set";
}
function GoalMath({ goal }: { goal: Goal }) {
  const gap = goalGap(goal),
    customers = customerGap(goal);
  return gap === null ? null : (
    <div className={s.math}>
      <span className={s.mono}>Gap to target</span>
      <strong>
        {gap > 0 ? goalAmount(goal, gap) : "Target reached in baseline"}
      </strong>
      {customers !== null && gap > 0 && (
        <p>
          {formatNumber(customers)} additional active customers at the entered
          revenue per customer. Same metric and period; not a revenue forecast.
        </p>
      )}
    </div>
  );
}
function PrintDoc({ doc }: { doc: Roadmap }) {
  const kept = keptBets(doc);
  return (
    <div className={`${s.printOnly} ${s.printDoc}`}>
      <div className={s.printHeader}>
        <div className={s.mono}>KYX / FIELD MANUAL · PRODUCT ROADMAP</div>
        <h1 className={s.title}>{doc.title || "Product roadmap"}</h1>
        {doc.context && <p className={s.printSub}>{doc.context}</p>}
        <small>
          Company goals · revenue/customer drivers · current selected feature
          bets
        </small>
      </div>
      {doc.goals.map((g) => (
        <section key={g.id}>
          <div className={s.printGoalHeader}>
            <h2>{g.title || "Untitled goal"}</h2>
            <small>
              {g.framework} · {g.metric} {g.deadline ? `by ${g.deadline}` : ""}
            </small>
            <dl>
              <ListField
                label="Baseline / forecast"
                value={
                  numberValue(g.baseline) !== null
                    ? goalAmount(g, numberValue(g.baseline)!)
                    : g.baseline
                }
              />
              <ListField
                label="Target"
                value={
                  numberValue(g.target) !== null
                    ? goalAmount(g, numberValue(g.target)!)
                    : g.target
                }
              />
              <ListField label="Revenue logic" value={g.why} />
            </dl>
          </div>
          {doc.outcomes
            .filter((d) => d.goalId === g.id)
            .map((d) => (
              <div key={d.id} className={s.printDriver}>
                <div className={s.printDriverHeader}>
                  <h3>{d.title || "Untitled driver"}</h3>
                  <dl>
                    <ListField label="Measure" value={d.metric} />
                    <ListField
                      label="Baseline → target"
                      value={`${d.baseline || "Not set"} → ${d.target || "Not set"} ${d.unit}`}
                    />
                    <ListField
                      label="Goal contribution"
                      value={
                        d.valuePerUnit
                          ? `${numberValue(d.valuePerUnit) !== null ? goalAmount(g, numberValue(d.valuePerUnit)!) : d.valuePerUnit} per unit; ${d.mathNote}`
                          : d.mathNote
                      }
                    />
                  </dl>
                </div>
                {kept
                  .filter((b) => b.outcomeId === d.id)
                  .map((b) => (
                    <article key={b.id} className={s.printBet}>
                      <h3>{b.title}</h3>
                      <small>
                        {statusLabels[b.status]} ·{" "}
                        {b.targetDate
                          ? `Week of ${b.targetDate}`
                          : "Week not assigned"}{" "}
                        · {b.confidence} confidence
                      </small>
                      <dl>
                        <ListField
                          label="Estimated lift"
                          value={liftLabel(doc, b)}
                        />
                        <ListField
                          label="Goal impact"
                          value={displayImpact(doc, b)}
                        />
                        <ListField
                          label="Why it matters"
                          value={b.hypothesis}
                        />
                        <ListField
                          label="Success signal"
                          value={b.successSignal}
                        />
                      </dl>
                    </article>
                  ))}
              </div>
            ))}
        </section>
      ))}
      {!kept.length && <p>No feature bets have been selected yet.</p>}
      <p className={s.printSub}>
        Estimates are hypotheses, not guarantees. Do not add overlapping feature
        estimates together. The company goal persists while the execution
        roadmap changes week to week.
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
        docRef.current.goals.length ||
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
    setExpandedFeature(null);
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
  const [bulk, setBulk] = useState(""),
    [filter, setFilter] = useState<"all" | "candidate" | "kept" | "cut">("all"),
    [week, setWeek] = useState(() => weekOf()),
    [notice, setNotice] = useState(""),
    [expandedFeature, setExpandedFeature] = useState<string | null>(null);
  useEffect(() => {
    if (doc.bets.some((b) => b.targetDate === nextWeek())) setWeek(nextWeek());
  }, [doc.title]);
  const upGoal = (id: string, patch: Partial<Goal>) =>
    change((d) => ({
      ...d,
      goals: d.goals.map((g) => (g.id === id ? { ...g, ...patch } : g)),
    }));
  const upDriver = (id: string, patch: Partial<Outcome>) =>
    change((d) => ({
      ...d,
      outcomes: d.outcomes.map((o) => (o.id === id ? { ...o, ...patch } : o)),
    }));
  const upBet = (id: string, patch: Partial<Bet>) =>
    change((d) => ({
      ...d,
      bets: d.bets.map((b) => {
        if (b.id !== id) return b;
        const decisionChanged = [
          "title",
          "hypothesis",
          "estimatedLift",
          "confidence",
          "successSignal",
        ].some((key) => Object.prototype.hasOwnProperty.call(patch, key));
        return {
          ...b,
          ...(decisionChanged &&
          b.approval === "approved" &&
          patch.approval === undefined
            ? { approval: "draft" as const, status: "considering" as const }
            : {}),
          ...patch,
        };
      }),
    }));
  const addGoal = () =>
    change((d) => ({
      ...d,
      goals: [...d.goals, makeGoal(crypto.randomUUID())],
    }));
  const addDriver = (goalId: string) =>
    change((d) => ({
      ...d,
      outcomes: [...d.outcomes, makeOutcome(crypto.randomUUID(), goalId)],
    }));
  const addBet = () => {
    const id = crypto.randomUUID();
    change((d) => ({ ...d, bets: [...d.bets, makeBet(id)] }));
    setFilter("all");
    setExpandedFeature(id);
  };
  function bulkAdd() {
    const titles = bulk
      .split(/\r?\n/)
      .map((v) => v.trim().replace(/^[-•]\s*/, ""))
      .filter(Boolean)
      .slice(0, 150 - doc.bets.length);
    if (!titles.length) return;
    change((d) => ({
      ...d,
      bets: [
        ...d.bets,
        ...titles.map((title) => ({
          ...makeBet(crypto.randomUUID()),
          title: title.slice(0, 300),
        })),
      ],
    }));
    setBulk("");
    setFilter("all");
  }
  function keep(b: Bet, status: "active" | "testing" = "active") {
    if (!decisionReady(doc, b)) {
      setNotice(
        "Before keeping a feature, connect it to a measurable company goal and driver with targets and revenue logic. Add the causal hypothesis, a positive estimated lift, confidence, and a success signal.",
      );
      return;
    }
    upBet(b.id, { approval: "approved", status, cutReason: "" });
    setExpandedFeature(null);
    setNotice("");
  }
  function cut(b: Bet) {
    upBet(b.id, { status: "cut", approval: "draft", targetDate: "" });
    setExpandedFeature(b.id);
    setNotice(
      "Cut from the roadmap. Retain the reason so you can revisit the decision if the goal changes.",
    );
  }
  function setDriver(b: Bet, value: string) {
    upBet(b.id, {
      outcomeId: value,
      problemId: "",
      approval: "draft",
      status: b.status === "cut" ? "cut" : "considering",
    });
  }
  function exportAgent() {
    const text = agentBrief(doc, week);
    const blob = new Blob([text], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `KYX-execution-${week}.md`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  async function copyAgent() {
    try {
      await navigator.clipboard.writeText(agentBrief(doc, week));
      setNotice("Agent execution brief copied.");
    } catch {
      setNotice("Copy is unavailable here. Use Download brief instead.");
    }
  }
  const kept = keptBets(doc),
    pending = doc.bets.filter(
      (b) => b.status !== "cut" && !kept.some((k) => k.id === b.id),
    ),
    cuts = doc.bets.filter((b) => b.status === "cut"),
    weekly = kept.filter(
      (b) => b.targetDate === week && b.status !== "complete",
    ),
    unscheduled = kept.filter((b) => !b.targetDate && b.status !== "complete");
  const driverOptions = [
    { value: "", label: "No credible driver yet" },
    ...doc.outcomes
      .filter((o) => o.goalId && doc.goals.some((g) => g.id === o.goalId))
      .map((o) => ({
        value: o.id,
        label: `${o.title || "Untitled driver"} (${doc.goals.find((g) => g.id === o.goalId)?.title || "Goal"})`,
      })),
  ];
  function featureRow(b: Bet) {
    const d = getDriver(doc, b),
      g = getGoal(doc, b),
      estimate = impact(doc, b),
      isKept = kept.some((k) => k.id === b.id);
    if (expandedFeature !== b.id)
      return (
        <article key={b.id} className={s.compactFeature}>
          <div>
            <span
              className={`${s.badge} ${isKept ? s.approved : b.status === "cut" ? s.cutBadge : s.draft}`}
            >
              {b.status === "cut"
                ? "Cut"
                : isKept
                  ? statusLabels[b.status]
                  : "Needs decision"}
            </span>
            <h3>{b.title || "Untitled feature"}</h3>
            <p className={s.sub}>
              {d?.title || "No business driver linked"}
              {b.status === "cut" && b.cutReason ? ` · ${b.cutReason}` : ""}
            </p>
          </div>
          <div>
            <p className={s.estimate}>
              {estimate !== null && g
                ? `${goalAmount(g, estimate)} estimated impact`
                : "Impact not quantified"}
            </p>
            {d && b.estimatedLift && (
              <p className={s.sub}>
                {liftLabel(doc, b)} · {b.confidence || "Confidence not set"}
              </p>
            )}
          </div>
          <div className={s.buttons}>
            <Btn onClick={() => setExpandedFeature(b.id)}>
              {isKept || b.status === "cut" ? "Edit" : "Review"}
            </Btn>
            {b.status !== "cut" && !isKept && (
              <Btn danger onClick={() => cut(b)}>
                Cut
              </Btn>
            )}
          </div>
        </article>
      );
    return (
      <article key={b.id} className={s.card}>
        <div className={s.row}>
          <div className={s.buttons}>
            <span
              className={`${s.badge} ${isKept ? s.approved : b.status === "cut" ? s.cutBadge : s.draft}`}
            >
              {b.status === "cut"
                ? "Cut"
                : isKept
                  ? statusLabels[b.status]
                  : "Needs decision"}
            </span>
            {estimate !== null && g && (
              <span className={s.estimate}>
                {goalAmount(g, estimate)} estimated impact
              </span>
            )}
          </div>
          <div className={s.buttons}>
            <Btn onClick={() => setExpandedFeature(null)}>Collapse</Btn>
            <Btn
              danger
              onClick={() => {
                if (confirm("Remove this feature entirely?"))
                  change((v) => ({
                    ...v,
                    bets: v.bets.filter((x) => x.id !== b.id),
                  }));
              }}
            >
              Remove
            </Btn>
          </div>
        </div>
        <div className={s.stack}>
          <Field
            label="Feature or experiment"
            value={b.title}
            onChange={(v) => upBet(b.id, { title: v })}
            placeholder="What would you build?"
          />
          <Select
            label="Which business driver would this move?"
            value={b.outcomeId}
            options={driverOptions}
            onChange={(v) => setDriver(b, v)}
          />
          {b.status === "cut" ? (
            <Field
              label="Why are we cutting this?"
              area
              max={3000}
              value={b.cutReason}
              onChange={(v) => upBet(b.id, { cutReason: v })}
              placeholder="No credible revenue or customer impact…"
            />
          ) : (
            <>
              <Field
                label="What is the causal link?"
                value={b.hypothesis}
                onChange={(v) => upBet(b.id, { hypothesis: v })}
                area
                max={3000}
                placeholder="If we build this, then this driver will move because…"
              />
              <div className={s.grid2}>
                <Field
                  label={`Expected lift${d?.unit ? ` (${d.direction === "decrease" ? "reduce" : "increase"} by ${d.unit})` : ""}`}
                  value={b.estimatedLift}
                  onChange={(v) => upBet(b.id, { estimatedLift: v })}
                  placeholder="e.g. 150"
                />
                <Select
                  label="How confident are you?"
                  value={b.confidence}
                  options={["", "low", "medium", "high"].map((v) => ({
                    value: v,
                    label: v || "Not estimated",
                  }))}
                  onChange={(v) =>
                    upBet(b.id, { confidence: v as Bet["confidence"] })
                  }
                />
              </div>
              <Field
                label="How will we know?"
                area
                max={3000}
                value={b.successSignal}
                onChange={(v) => upBet(b.id, { successSignal: v })}
                placeholder="A measurable success signal, not a completed ticket."
              />
              {d && g && (
                <p className={s.sub}>
                  {displayImpact(doc, b)} · {g.title || "Company goal"}. One-bet
                  estimate; do not sum overlapping effects.
                </p>
              )}
            </>
          )}
        </div>
        {b.status !== "cut" && (
          <details className={s.details}>
            <summary>
              Agent execution details (optional until you schedule it)
            </summary>
            <div className={s.stack}>
              <Field
                label="What can an agent do?"
                value={b.aiScope}
                onChange={(v) => upBet(b.id, { aiScope: v })}
                area
                max={3000}
                placeholder="Research, implement, instrument, test…"
              />
              <Field
                label="What still needs human review?"
                value={b.humanDecision}
                onChange={(v) => upBet(b.id, { humanDecision: v })}
                area
                max={3000}
              />
              <div className={s.grid3}>
                <Field
                  label="Assigned agent / owner"
                  value={b.owner}
                  onChange={(v) => upBet(b.id, { owner: v })}
                />
                <Field
                  label="Execution week (Monday)"
                  type="date"
                  value={b.targetDate}
                  onChange={(v) =>
                    upBet(b.id, {
                      targetDate: v ? weekOf(new Date(v + "T12:00:00")) : "",
                    })
                  }
                />
                <Field
                  label="Evidence review date"
                  type="date"
                  value={b.reviewDate}
                  onChange={(v) => upBet(b.id, { reviewDate: v })}
                />
              </div>
              <Field
                label="Findings / next decision"
                area
                max={3000}
                value={b.findings}
                onChange={(v) => upBet(b.id, { findings: v })}
              />
            </div>
          </details>
        )}
        <div className={s.buttons}>
          {b.status === "cut" ? (
            <Btn
              onClick={() =>
                upBet(b.id, { status: "considering", approval: "draft" })
              }
            >
              Reconsider
            </Btn>
          ) : (
            <>
              {!isKept ? (
                <Btn primary onClick={() => keep(b)}>
                  Keep this bet
                </Btn>
              ) : (
                <>
                  <Btn
                    onClick={() =>
                      keep(b, b.status === "testing" ? "active" : "testing")
                    }
                  >
                    {b.status === "testing" ? "Back to build" : "Mark testing"}
                  </Btn>
                  <Btn onClick={() => upBet(b.id, { status: "complete" })}>
                    Complete
                  </Btn>
                  <Btn
                    onClick={() =>
                      upBet(b.id, {
                        status: "considering",
                        approval: "draft",
                        targetDate: "",
                      })
                    }
                  >
                    Reconsider
                  </Btn>
                </>
              )}
              <Btn danger onClick={() => cut(b)}>
                Cut
              </Btn>
            </>
          )}
        </div>
      </article>
    );
  }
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
        <h1 className={s.title}>Build what moves the business.</h1>
        <p className={s.lede}>
          A startup roadmap for an agentic team. Set the company goal, decide
          which features can move it, and turn selected bets into a weekly
          execution plan.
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
              accounts. Anyone holding a view link can read the selected roadmap
              (not cut ideas or internal execution notes). Anyone holding an
              edit link can change or delete it. Don’t store secrets or share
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
                Try Swell example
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
            {doc.context && readonly ? (
              <p className={s.readText}>{doc.context}</p>
            ) : (
              <Field
                label="Context (optional)"
                value={doc.context}
                area
                max={3000}
                onChange={(v) => change((d) => ({ ...d, context: v }))}
                readonly={readonly}
              />
            )}
          </div>
          <div className={s.stats}>
            {doc.goals.length} goals · {doc.outcomes.length} drivers ·{" "}
            {kept.length} selected bets
            {!readonly && ` · ${pending.length} to decide · ${cuts.length} cut`}
          </div>
        </div>
        <nav className={s.tabs} aria-label="Roadmap views">
          {(["strategy", "overview", "timeline", "method"] as Mode[])
            .filter((m) => !readonly || m !== "strategy")
            .map((m) => (
              <button
                type="button"
                className={`${s.tab} ${mode === m ? s.selected : ""}`}
                key={m}
                aria-pressed={mode === m}
                onClick={() => {
                  setMode(m);
                  setNotice("");
                }}
              >
                {
                  {
                    strategy: "Planning · Founder decisions",
                    overview: "Roadmap",
                    timeline: "Weekly execution",
                    method: "How it works",
                  }[m]
                }
              </button>
            ))}
        </nav>
        {notice && (
          <div role="status" className={s.notice}>
            {notice}
          </div>
        )}
        {mode === "strategy" && !readonly && (
          <>
            <section className={s.section}>
              <div className={s.sectionhead}>
                <div>
                  <span className={s.mono}>01 / Company goals</span>
                  <h2>Work backwards from growth.</h2>
                  <p>
                    Use your existing OKRs, EOS rocks, or another framework.
                    Make them revenue- or customer-related, with a target and
                    time horizon.
                  </p>
                </div>
                <Btn
                  primary
                  disabled={doc.goals.length >= 15}
                  onClick={addGoal}
                >
                  + Goal
                </Btn>
              </div>
              {!doc.goals.length && (
                <div className={s.empty}>
                  What must the business achieve? Add the first company goal
                  before deciding what to build.
                </div>
              )}
              {doc.goals.map((g, i) => (
                <article className={s.card} key={g.id}>
                  <div className={s.row}>
                    <span className={s.mono}>
                      Goal {String(i + 1).padStart(2, "0")}
                    </span>
                    <Btn
                      danger
                      onClick={() => {
                        if (
                          confirm(
                            "Remove this goal and its drivers? Features return to the decision list.",
                          )
                        )
                          change((d) => removeGoal(d, g.id));
                      }}
                    >
                      Remove goal
                    </Btn>
                  </div>
                  <div className={s.stack}>
                    <Field
                      label="Company goal"
                      value={g.title}
                      onChange={(v) => upGoal(g.id, { title: v })}
                      placeholder="Reach $1M in annual recurring revenue"
                    />
                    <div className={s.grid3}>
                      <Select
                        label="Framework"
                        value={g.framework}
                        options={["OKR", "EOS", "Other"].map((v) => ({
                          value: v,
                          label: v,
                        }))}
                        onChange={(v) =>
                          upGoal(g.id, { framework: v as Goal["framework"] })
                        }
                      />
                      <Select
                        label="Goal type"
                        value={g.kind}
                        options={[
                          { value: "revenue", label: "Revenue" },
                          { value: "customers", label: "Customers" },
                        ]}
                        onChange={(v) =>
                          upGoal(g.id, { kind: v as Goal["kind"] })
                        }
                      />
                      <Field
                        label="Goal deadline"
                        type="date"
                        value={g.deadline}
                        onChange={(v) => upGoal(g.id, { deadline: v })}
                      />
                    </div>
                    <div className={s.grid3}>
                      <Field
                        label="Goal metric / unit"
                        value={g.metric}
                        onChange={(v) => upGoal(g.id, { metric: v })}
                        placeholder="ARR ($), paid customers…"
                      />
                      <Field
                        label="Baseline or forecast without new bets"
                        value={g.baseline}
                        onChange={(v) => upGoal(g.id, { baseline: v })}
                        placeholder="720000"
                      />
                      <Field
                        label="Target (same metric)"
                        value={g.target}
                        onChange={(v) => upGoal(g.id, { target: v })}
                        placeholder="1000000"
                      />
                    </div>
                    {g.kind === "revenue" && (
                      <Field
                        label="Revenue per additional customer in same period (optional)"
                        value={g.revenuePerCustomer}
                        onChange={(v) =>
                          upGoal(g.id, { revenuePerCustomer: v })
                        }
                        placeholder="120"
                      />
                    )}
                    <GoalMath goal={g} />
                    <details className={s.details}>
                      <summary>Show your revenue / customer math</summary>
                      <Field
                        label="Baseline assumptions and why the goal matters"
                        value={g.why}
                        onChange={(v) => upGoal(g.id, { why: v })}
                        area
                        max={3000}
                        placeholder="Explain the forecast, customer mix, and revenue relationship."
                      />
                    </details>
                  </div>
                  <div className={s.details}>
                    <div className={s.row}>
                      <div>
                        <span className={s.mono}>02 / Drivers</span>
                        <h3>What must move to get there?</h3>
                        <p className={s.sub}>
                          Examples: new paid customers, conversion or retention.
                          Use a business metric, not a feature.
                        </p>
                      </div>
                      <Btn
                        disabled={doc.outcomes.length >= 40}
                        onClick={() => addDriver(g.id)}
                      >
                        + Driver
                      </Btn>
                    </div>
                    {doc.outcomes
                      .filter((d) => d.goalId === g.id)
                      .map((d) => (
                        <article key={d.id} className={s.nested}>
                          <div className={s.row}>
                            <span className={s.mono}>Driver</span>
                            <Btn
                              danger
                              onClick={() => {
                                if (
                                  confirm(
                                    "Remove this driver? Its features return to the decision list.",
                                  )
                                )
                                  change((v) => removeOutcome(v, d.id));
                              }}
                            >
                              Remove
                            </Btn>
                          </div>
                          <div className={s.stack}>
                            <Field
                              label="Driver name"
                              value={d.title}
                              onChange={(v) => upDriver(d.id, { title: v })}
                              placeholder="Acquire more new paying customers"
                            />
                            <Field
                              label="Metric that must move"
                              value={d.metric}
                              onChange={(v) => upDriver(d.id, { metric: v })}
                              placeholder="New paid customers still active at year-end"
                            />
                            <div className={s.grid3}>
                              <Field
                                label="Baseline forecast"
                                value={d.baseline}
                                onChange={(v) =>
                                  upDriver(d.id, { baseline: v })
                                }
                              />
                              <Field
                                label="Target"
                                value={d.target}
                                onChange={(v) => upDriver(d.id, { target: v })}
                              />
                              <Field
                                label="Impact unit"
                                value={d.unit}
                                onChange={(v) => upDriver(d.id, { unit: v })}
                                placeholder="customers, percentage points"
                              />
                            </div>
                            <div className={s.grid2}>
                              <Select
                                label="Desired direction"
                                value={d.direction}
                                options={[
                                  { value: "increase", label: "Increase" },
                                  {
                                    value: "decrease",
                                    label: "Decrease / reduce",
                                  },
                                ]}
                                onChange={(v) =>
                                  upDriver(d.id, {
                                    direction: v as Outcome["direction"],
                                  })
                                }
                              />
                              <Field
                                label={`Goal metric value per unit (optional)`}
                                value={d.valuePerUnit}
                                onChange={(v) =>
                                  upDriver(d.id, { valuePerUnit: v })
                                }
                                placeholder="e.g. 120 ARR dollars per customer"
                              />
                            </div>
                            {driverNeed(d) !== null && (
                              <p className={s.sub}>
                                Movement needed: {formatNumber(driverNeed(d)!)}{" "}
                                {d.unit || "units"} in the desired direction.
                                {numberValue(d.valuePerUnit)! > 0 &&
                                driverNeed(d)! > 0
                                  ? ` Implied contribution: ${goalAmount(g, driverNeed(d)! * numberValue(d.valuePerUnit)!)}. `
                                  : ""}
                                {goalGap(g)! > 0 &&
                                numberValue(d.valuePerUnit)! > 0
                                  ? ` If this driver alone closed the gap, it would need ${formatNumber(Math.ceil(goalGap(g)! / numberValue(d.valuePerUnit)!))} incremental ${d.unit || "units"}.`
                                  : ""}{" "}
                                Use consistent periods.
                              </p>
                            )}
                            <details className={s.details}>
                              <summary>
                                Assumptions / supporting evidence
                              </summary>
                              <Field
                                label="How does one unit of this driver contribute to the goal?"
                                value={d.mathNote}
                                onChange={(v) =>
                                  upDriver(d.id, { mathNote: v })
                                }
                                area
                                max={3000}
                              />
                              <Field
                                label="Optional problem / evidence notes"
                                value={d.description}
                                onChange={(v) =>
                                  upDriver(d.id, { description: v })
                                }
                                area
                                max={3000}
                              />
                            </details>
                          </div>
                        </article>
                      ))}
                  </div>
                </article>
              ))}
            </section>
            <section className={s.section}>
              <div className={s.sectionhead}>
                <div>
                  <span className={s.mono}>03 / Feature decisions</span>
                  <h2>What actually moves the goal?</h2>
                  <p>
                    Go idea by idea. Keep only features with a credible driver,
                    an estimated lift and a way to test it. Cut anything that
                    cannot be linked to growth.
                  </p>
                </div>
                <Btn primary disabled={doc.bets.length >= 150} onClick={addBet}>
                  + Feature
                </Btn>
              </div>
              <details className={s.details}>
                <summary>Paste a list of product ideas to evaluate</summary>
                <label className={s.field}>
                  One feature per line
                  <textarea
                    className={s.text}
                    rows={5}
                    value={bulk}
                    onChange={(e) => setBulk(e.target.value)}
                    placeholder={
                      "Share connection insights\nImprove onboarding\nRedesign badge animation"
                    }
                  />
                </label>
                <Btn
                  disabled={!bulk.trim() || doc.bets.length >= 150}
                  onClick={bulkAdd}
                >
                  Add to decision list
                </Btn>
              </details>
              {doc.ideas.length > 0 && (
                <div className={s.notice}>
                  This draft contains {doc.ideas.length} older inbox ideas. Move
                  them into feature decisions to evaluate them on the same
                  basis.
                  <Btn
                    onClick={() =>
                      change((v) => ({
                        ...v,
                        bets: [
                          ...v.bets,
                          ...v.ideas.map((i) => ({
                            ...makeBet(i.id, i.outcomeId),
                            title: i.title,
                            hypothesis: i.notes,
                          })),
                        ],
                        ideas: [],
                      }))
                    }
                  >
                    Move ideas to decisions
                  </Btn>
                </div>
              )}
              <div className={s.buttons}>
                {(["all", "candidate", "kept", "cut"] as const).map((v) => (
                  <button
                    className={`${s.tab} ${filter === v ? s.selected : ""}`}
                    type="button"
                    key={v}
                    onClick={() => setFilter(v)}
                    aria-pressed={filter === v}
                  >
                    {
                      {
                        all: `All (${doc.bets.length})`,
                        candidate: `To decide (${pending.length})`,
                        kept: `Kept (${kept.length})`,
                        cut: `Cut (${cuts.length})`,
                      }[v]
                    }
                  </button>
                ))}
              </div>
              {(filter === "all"
                ? doc.bets
                : filter === "candidate"
                  ? pending
                  : filter === "kept"
                    ? kept
                    : cuts
              ).map(featureRow)}
              {!doc.bets.length && (
                <div className={s.empty}>
                  Start with your whole feature list, then make the decision one
                  by one.
                </div>
              )}
            </section>
          </>
        )}
        {mode === "overview" && (
          <section className={s.section}>
            <div className={s.sectionhead}>
              <div>
                <span className={s.mono}>Shareable roadmap</span>
                <h2>Stable goals. Dynamic bets.</h2>
                <p>
                  Only deliberate, credible feature bets appear here. Estimates
                  are separate hypotheses, not additive forecasts.
                </p>
              </div>
              {!readonly && (
                <Btn primary onClick={() => setMode("strategy")}>
                  Edit planning
                </Btn>
              )}
            </div>
            {!doc.goals.length && (
              <div className={s.empty}>Add a company goal in Planning.</div>
            )}
            {doc.goals.map((g) => (
              <article key={g.id} className={s.card}>
                <div className={s.mono}>
                  {g.framework} · {g.deadline || "No deadline"}
                </div>
                <h3 className={s.overviewTitle}>
                  {g.title || "Untitled goal"}
                </h3>
                <div className={s.metrics}>
                  {[
                    ["Measure", g.metric],
                    [
                      "Baseline forecast",
                      numberValue(g.baseline) !== null
                        ? goalAmount(g, numberValue(g.baseline)!)
                        : g.baseline,
                    ],
                    [
                      "Target",
                      numberValue(g.target) !== null
                        ? goalAmount(g, numberValue(g.target)!)
                        : g.target,
                    ],
                  ].map(([l, v]) => (
                    <div key={l}>
                      <span className={s.mono}>{l}</span>
                      <p>{v || "Not set"}</p>
                    </div>
                  ))}
                </div>
                <GoalMath goal={g} />
                {g.why && <p className={s.readText}>{g.why}</p>}
                {doc.outcomes
                  .filter((d) => d.goalId === g.id)
                  .map((d) => (
                    <div className={s.details} key={d.id}>
                      <div className={s.mono}>Business driver</div>
                      <h3>{d.title || "Untitled driver"}</h3>
                      <p className={s.sub}>
                        {d.metric} · {d.baseline || "Not set"} →{" "}
                        {d.target || "Not set"} {d.unit}
                      </p>
                      {kept
                        .filter((b) => b.outcomeId === d.id)
                        .map((b) => (
                          <div className={s.overviewRow} key={b.id}>
                            <div className={s.row}>
                              <strong>{b.title}</strong>
                              <span className={s.badge}>
                                {statusLabels[b.status]} · {b.confidence}{" "}
                                confidence
                              </span>
                            </div>
                            <p className={s.readText}>{b.hypothesis}</p>
                            <div className={s.estimate}>
                              {liftLabel(doc, b)} · {displayImpact(doc, b)}
                            </div>
                            <p className={s.sub}>
                              {b.targetDate
                                ? `Week of ${b.targetDate}`
                                : "Week not assigned"}{" "}
                              · {b.successSignal}
                            </p>
                          </div>
                        ))}
                      {!kept.some((b) => b.outcomeId === d.id) && (
                        <p className={s.sub}>No selected feature bets yet.</p>
                      )}
                    </div>
                  ))}
              </article>
            ))}
            <p className={s.sub}>
              The goal horizon is stable. The selected work can change every
              week as we learn.
            </p>
          </section>
        )}
        {mode === "timeline" && (
          <section className={s.section}>
            <div className={s.sectionhead}>
              <div>
                <span className={s.mono}>Weekly execution</span>
                <h2>What should agents do this week?</h2>
                <p>
                  Assign a week to selected bets only. Export the current
                  execution brief instead of committing to a feature calendar
                  for the year.
                </p>
              </div>
            </div>
            <div className={s.row}>
              <Field
                label="Execution week (Monday)"
                type="date"
                value={week}
                onChange={(v) => {
                  if (v) setWeek(weekOf(new Date(v + "T12:00:00")));
                }}
              />
              <div className={s.buttons}>
                <Btn onClick={() => setWeek(weekOf())}>This week</Btn>
                <Btn onClick={() => setWeek(nextWeek())}>Next week</Btn>
                {!readonly && (
                  <>
                    <Btn
                      primary
                      disabled={!weekly.length}
                      onClick={() => void copyAgent()}
                    >
                      Copy agent brief
                    </Btn>
                    <Btn disabled={!weekly.length} onClick={exportAgent}>
                      Download agent brief
                    </Btn>
                  </>
                )}
              </div>
            </div>
            {weekly.map((b) => (
              <article key={b.id} className={s.card}>
                <div className={s.row}>
                  <span className={s.badge}>{statusLabels[b.status]}</span>
                  <span className={s.mono}>{getGoal(doc, b)?.title}</span>
                </div>
                <h3 className={s.overviewTitle}>{b.title}</h3>
                <p className={s.sub}>
                  {getDriver(doc, b)?.title} · {liftLabel(doc, b)} ·{" "}
                  {displayImpact(doc, b)}
                </p>
                <p className={s.readText}>{b.successSignal}</p>
                {!readonly && (
                  <div className={s.stack}>
                    <div className={s.grid2}>
                      <Field
                        label="Assigned agent / owner"
                        value={b.owner}
                        onChange={(v) => upBet(b.id, { owner: v })}
                      />
                      <Field
                        label="Evidence review date"
                        type="date"
                        value={b.reviewDate}
                        onChange={(v) => upBet(b.id, { reviewDate: v })}
                      />
                    </div>
                    <Field
                      label="Agent execution scope"
                      area
                      max={3000}
                      value={b.aiScope}
                      onChange={(v) => upBet(b.id, { aiScope: v })}
                    />
                    <Field
                      label="Human review boundaries"
                      area
                      max={3000}
                      value={b.humanDecision}
                      onChange={(v) => upBet(b.id, { humanDecision: v })}
                    />
                    <Field
                      label="Findings / next decision"
                      area
                      max={3000}
                      value={b.findings}
                      onChange={(v) => upBet(b.id, { findings: v })}
                    />
                    <div className={s.buttons}>
                      <Btn onClick={() => upBet(b.id, { targetDate: "" })}>
                        Unassign week
                      </Btn>
                      <Btn onClick={() => upBet(b.id, { status: "complete" })}>
                        Mark complete
                      </Btn>
                    </div>
                  </div>
                )}
              </article>
            ))}
            {!weekly.length && (
              <div className={s.empty}>
                No selected bets scheduled for this week.
              </div>
            )}
            {!readonly && (
              <div className={s.details}>
                <h3>Selected bets waiting for a week</h3>
                {unscheduled.map((b) => (
                  <div className={s.overviewRow} key={b.id}>
                    <div className={s.row}>
                      <strong>{b.title}</strong>
                      <Btn onClick={() => upBet(b.id, { targetDate: week })}>
                        Assign to this week
                      </Btn>
                    </div>
                    <p className={s.sub}>
                      {liftLabel(doc, b)} · {displayImpact(doc, b)}
                    </p>
                  </div>
                ))}
                {!unscheduled.length && (
                  <p className={s.sub}>Nothing waiting for a week.</p>
                )}
              </div>
            )}
            <div className={s.details}>
              <h3>Other planned weeks</h3>
              {Object.entries(timelineGroups(doc).groups)
                .filter(([date]) => date !== week)
                .map(([date, bets]) => (
                  <div className={s.month} key={date}>
                    <div className={s.mono}>Week of {date}</div>
                    <div>
                      {bets.map((b) => (
                        <div className={s.timelineItem} key={b.id}>
                          {b.title} · {statusLabels[b.status]}
                        </div>
                      ))}
                      <Btn onClick={() => setWeek(date)}>Open week</Btn>
                    </div>
                  </div>
                ))}
            </div>
          </section>
        )}
        {mode === "method" && (
          <section className={s.section}>
            <h2>A roadmap for an agentic startup.</h2>
            <p className={s.lede}>
              A company goal can be annual. The work we choose to pursue should
              be much more dynamic.
            </p>
            <div className={s.guide}>
              {[
                [
                  "01",
                  "Choose a business goal",
                  "Use OKRs, EOS or your own system. Choose a revenue or customer metric and a clear target.",
                ],
                [
                  "02",
                  "Do the math backwards",
                  "Identify the acquisition, conversion, retention or monetization drivers that must move. Enter the baseline and target in consistent units.",
                ],
                [
                  "03",
                  "Challenge every idea",
                  "Which driver moves? How much? Why? How confident are you? If a credible answer does not exist, cut the feature.",
                ],
                [
                  "04",
                  "Select weekly bets",
                  "Keep only the most promising choices. Replan the execution work every week, not the company goal.",
                ],
                [
                  "05",
                  "Give agents actionable work",
                  "Record the expected behavior, success signal, execution scope, and remaining human decisions. Export the weekly brief to the tools your team uses.",
                ],
                [
                  "06",
                  "Measure and change direction",
                  "Review evidence and confidence. Keep, test, cut or revise a bet. Do not add overlapping estimates together or mistake shipping for impact.",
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
              Designed for startups where the biggest risk is building the wrong
              thing. The tool prepares a handoff for agents; it does not
              autonomously authorize external actions, production releases, or
              spending.
            </div>
          </section>
        )}
      </div>
      <PrintDoc doc={doc} />
    </main>
  );
}
