"use client";

import * as React from "react";
import { ArrowRight, Check, Minus, X } from "lucide-react";
import { ActionPlate } from "@/components/pit/game-kit";
import { PokerCard } from "@/components/poker/poker-card";
import type { Mistake } from "@/components/game-review";
import { GROUP_HINT, answerText, grade, type Answer, type Coaching, type DecisionLeak, type LeakKind, type Part, type Question } from "@/lib/poker/coach";
import { cn } from "@/lib/utils";

const PARTS: Part[] = ["My hand", "Their hand", "Compare", "Decision"];
const fmt = (x: number) => (Number.isInteger(x) ? String(x) : x.toFixed(1));

/** The checklist before a decision: answer, check, read the working, then act. */
export function CoachQuiz({ coaching, onDone }: { coaching: Coaching; onDone: (points: number, max: number) => void }) {
  const { questions } = coaching;
  const [answers, setAnswers] = React.useState<Record<string, Answer>>({});
  const [checked, setChecked] = React.useState(false);
  const scores = checked ? questions.map((q) => grade(q, answers[q.id] ?? null)) : null;
  const points = scores?.reduce((a, b) => a + b, 0) ?? 0;

  return (
    <section aria-label="Coach" className="overflow-hidden rounded-2xl bg-surface shadow-(--shadow-card) ring-4 ring-gold">
      <div className="flex flex-wrap items-baseline justify-between gap-2 bg-[#0f131a] px-5 py-4 text-white">
        <span className="font-xx text-lg font-black uppercase">Before you act</span>
        <span className="text-sm text-white/70">
          {checked ? `Score ${fmt(points)} / ${questions.length}` : `${questions.length} questions · main opponent ${coaching.villainName}`}
        </span>
      </div>
      {PARTS.map((part) => {
        const qs = questions.filter((q) => q.part === part);
        if (!qs.length) return null;
        return (
          <div key={part} className="border-t border-border px-5 py-5">
            <h3 className="font-x mb-4 text-xs font-extrabold uppercase tracking-[0.1em] text-muted">{part}</h3>
            <ol className="space-y-6">
              {qs.map((q) => {
                const i = questions.indexOf(q);
                return (
                  <QuestionRow
                    key={q.id}
                    n={i + 1}
                    q={q}
                    value={answers[q.id] ?? null}
                    onChange={(a) => setAnswers((x) => ({ ...x, [q.id]: a }))}
                    score={scores ? scores[i] : null}
                  />
                );
              })}
            </ol>
          </div>
        );
      })}
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border bg-surface-2 px-5 py-4">
        {checked ? (
          <>
            <span className="font-x text-sm font-extrabold">
              Score {fmt(points)} / {questions.length}
            </span>
            <ActionPlate tone="jacket" onClick={() => onDone(points, questions.length)} label="Make your decision" icon={<ArrowRight className="h-5 w-5" />} className="min-w-56" />
          </>
        ) : (
          <>
            <button onClick={() => onDone(0, 0)} className="font-x text-xs font-extrabold uppercase tracking-[0.06em] text-muted hover:text-foreground">
              Skip this one
            </button>
            <ActionPlate tone="jacket" onClick={() => setChecked(true)} label="Check my answers" className="min-w-56" />
          </>
        )}
      </div>
    </section>
  );
}

/** After the hand: were your decisions +EV, whatever the result? */
export function HandReview({ question, onScore }: { question: Question; onScore: (points: number) => void }) {
  const [value, setValue] = React.useState<Answer>(null);
  const [score, setScore] = React.useState<number | null>(null);
  return (
    <section aria-label="Hand review" className="overflow-hidden rounded-2xl bg-surface shadow-(--shadow-card)">
      <div className="bg-[#0f131a] px-5 py-4 text-white">
        <span className="font-xx text-lg font-black uppercase">Hand review</span>
      </div>
      <ol className="px-5 py-5">
        <QuestionRow n={1} q={question} value={value} onChange={setValue} score={score} />
      </ol>
      {score === null && (
        <div className="flex justify-end border-t border-border bg-surface-2 px-5 py-4">
          <ActionPlate
            tone="jacket"
            disabled={value === null}
            onClick={() => {
              const s = grade(question, value);
              setScore(s);
              onScore(s);
            }}
            label="Check"
            className="min-w-40"
          />
        </div>
      )}
    </section>
  );
}

function QuestionRow({ n, q, value, onChange, score }: { n: number; q: Question; value: Answer; onChange: (a: Answer) => void; score: number | null }) {
  const done = score !== null;
  return (
    <li className="grid grid-cols-[2rem_minmax(0,1fr)] gap-3">
      <span className="font-xx grid h-8 w-8 place-items-center rounded-[4px] bg-surface-2 text-sm font-black tabular-nums">{n}</span>
      <div className="min-w-0 space-y-3">
        <div>
          <p className="font-x font-extrabold">{q.title}</p>
          <p className="text-sm text-muted">{q.prompt}</p>
        </div>
        <Input q={q} value={value} onChange={onChange} done={done} />
        {done && <Feedback q={q} score={score} />}
      </div>
    </li>
  );
}

function Plate({ on, right, disabled, onClick, children }: { on: boolean; right?: boolean; disabled: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      aria-pressed={on}
      disabled={disabled}
      onClick={onClick}
      className={cn(
        "font-x min-h-10 rounded-[4px] px-3 py-2 text-left text-sm font-bold transition-colors disabled:cursor-default",
        on ? "bg-jacket text-jacket-ink" : "bg-surface-2 hover:bg-border",
        right && "ring-2 ring-positive",
      )}
    >
      {children}
    </button>
  );
}

function Input({ q, value, onChange, done }: { q: Question; value: Answer; onChange: (a: Answer) => void; done: boolean }) {
  if (q.kind === "number") {
    return (
      <label className="flex items-center gap-2">
        <input
          inputMode="decimal"
          disabled={done}
          value={typeof value === "number" ? String(value) : typeof value === "string" ? value : ""}
          onChange={(e) => {
            const t = e.target.value.replace(/[^0-9.]/g, "");
            onChange(t === "" ? null : t.endsWith(".") ? t : Number(t));
          }}
          aria-label={q.title}
          className="font-xx h-11 w-28 rounded-[6px] border-[1.5px] border-foreground bg-surface px-3 text-lg font-black tabular-nums outline-none focus:ring-2 focus:ring-ring disabled:opacity-70"
        />
        {q.unit && <span className="font-x font-extrabold text-muted">{q.unit}</span>}
      </label>
    );
  }
  if (q.kind === "grid") {
    const given = Array.isArray(value) ? value : [];
    return (
      <div className="space-y-2">
        {q.rows.map((row, i) => (
          <div key={row} className="flex flex-wrap items-center gap-2">
            <span className="w-32 shrink-0 text-sm font-bold">{row}</span>
            {q.options.map((o) => (
              <Plate
                key={o}
                on={given[i] === o}
                right={done && q.answer[i] === o}
                disabled={done}
                onClick={() => {
                  const next = [...given];
                  next[i] = o;
                  onChange(next);
                }}
              >
                {o}
              </Plate>
            ))}
          </div>
        ))}
      </div>
    );
  }
  const multi = q.kind === "multi";
  const chosen = multi ? (Array.isArray(value) ? value : []) : [value];
  const right = q.kind === "choice" ? q.accept : q.answer;
  return (
    <div className="flex flex-wrap gap-2">
      {q.options.map((o) => (
        <Plate
          key={o}
          on={chosen.includes(o)}
          right={done && right.includes(o)}
          disabled={done}
          onClick={() => onChange(multi ? (chosen.includes(o) ? chosen.filter((x) => x !== o) : [...chosen, o]) as string[] : o)}
        >
          {o}
          {o in GROUP_HINT && <span className="ml-1.5 text-xs font-semibold opacity-70">{GROUP_HINT[o as keyof typeof GROUP_HINT]}</span>}
        </Plate>
      ))}
    </div>
  );
}

function Feedback({ q, score }: { q: Question; score: number }) {
  const Icon = score === 1 ? Check : score > 0 ? Minus : X;
  return (
    <div className={cn("space-y-1.5 rounded-[8px] px-4 py-3 text-sm", score === 1 ? "bg-positive/12" : score > 0 ? "bg-(--hint-bg)" : "bg-negative/12")}>
      <p className="flex flex-wrap items-center gap-x-2 font-bold">
        <Icon className={cn("h-4 w-4", score === 1 ? "text-positive" : score > 0 ? "" : "text-negative")} strokeWidth={3} />
        {score === 1 ? "Right" : score > 0 ? "Close" : "Not quite"}
        {score < 1 && (
          <span className="font-normal">
            · answer: <strong>{answerText(q)}</strong>
          </span>
        )}
      </p>
      {q.why.map((w, i) => (
        <p key={i}>{w}</p>
      ))}
      {q.table && (
        <div className="overflow-x-auto pt-1">
          <table className="w-full text-xs tabular-nums">
            <thead>
              <tr className="text-left text-muted">
                {q.table.head.map((h, i) => (
                  <th key={h} className={cn("pb-1 font-bold", i > 0 && "text-right")}>
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {q.table.rows.map((r) => (
                <tr key={r[0]} className="border-t border-border/60">
                  {r.map((c, i) => (
                    <td key={i} className={cn("py-1", i > 0 && "text-right")}>
                      {c}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

/* -------------------------------------------------------- game-over review */

const KIND_ACTION: Record<LeakKind, string> = { "bad-fold": "Folded", "bad-call": "Called", "bad-raise": "Raised" };
const STREET_WORD: Record<string, string> = { flop: "flop", turn: "turn", river: "river" };

function OddsBar({ label, value, tone }: { label: string; value: number; tone: "good" | "bad" | "neutral" }) {
  return (
    <div className="grid grid-cols-[6.5rem_minmax(0,1fr)_3.5rem] items-center gap-x-3 sm:grid-cols-[9rem_minmax(0,1fr)_4rem]">
      <span className="text-sm font-bold leading-tight">{label}</span>
      <span aria-hidden className="block h-4 overflow-hidden rounded-[3px] bg-surface-2">
        <span
          className={cn("block h-full rounded-[3px]", tone === "good" ? "bg-positive" : tone === "bad" ? "bg-negative" : "bg-foreground/40")}
          style={{ width: `${Math.max(2, Math.min(100, Math.round(value * 100)))}%` }}
        />
      </span>
      <span className="font-xx text-right text-xl font-black tabular-nums">{Math.round(value * 100)}%</span>
    </div>
  );
}

const actionText = (l: DecisionLeak) => (l.action.type === "fold" ? "Folded" : l.action.type === "call" ? `Called ${l.toCall}` : `Raised to ${l.action.to ?? "?"}`);

/** One clear decision error as a card: your cards and the board, the price, equity against it, and what the coach would do. */
export function leakMistake(l: DecisionLeak, i: number): Mistake {
  const good = l.kind === "bad-fold";
  const ev = Math.round(l.evLost);
  const title =
    l.kind === "bad-fold"
      ? `Folded on the ${STREET_WORD[l.street]} with the price to call`
      : l.kind === "bad-call"
        ? `Called on the ${STREET_WORD[l.street]} without the equity`
        : `Raised on the ${STREET_WORD[l.street]} with far too little equity`;
  return {
    id: `${l.hand}-${l.street}-${i}`,
    title: `Hand ${l.hand}: ${title}`,
    severity: l.evLost,
    costText: `${l.kind === "bad-raise" ? "≥ " : ""}−${ev}`,
    costNote: "chips (est. EV)",
    visual: (
      <div className="space-y-4">
        <div className="flex flex-wrap items-end gap-x-6 gap-y-3">
          <div>
            <p className="mb-1 text-sm font-bold text-muted">Your hand</p>
            <div className="flex gap-1">
              {l.hole.map((c) => (
                <PokerCard key={c} card={c} size="md" className="ring-1 ring-border shadow-(--shadow-raised)" />
              ))}
            </div>
          </div>
          <div>
            <p className="mb-1 text-sm font-bold text-muted">Board ({l.street})</p>
            <div className="flex gap-1">
              {l.board.map((c) => (
                <PokerCard key={c} card={c} size="md" className="ring-1 ring-border shadow-(--shadow-raised)" />
              ))}
            </div>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-2">
          <div className="rounded-[8px] bg-surface-2 px-4 py-2">
            <p className="text-sm text-muted">Pot</p>
            <p className="font-xx text-2xl font-black tabular-nums">{l.pot}</p>
          </div>
          <div className="rounded-[8px] bg-surface-2 px-4 py-2">
            <p className="text-sm text-muted">To call</p>
            <p className="font-xx text-2xl font-black tabular-nums">{l.toCall}</p>
          </div>
        </div>
        <div className="space-y-2" role="group" aria-label={`Your equity ${Math.round(l.equity * 100)} percent, needed ${Math.round(l.need * 100)} percent`}>
          <OddsBar label="Your equity" value={l.equity} tone={good ? "good" : "bad"} />
          <OddsBar label="Needed to call" value={l.need} tone="neutral" />
          <p className="text-sm text-muted">
            Needed = {l.toCall} ÷ ({l.pot} + {l.toCall}). Equity is an estimate against the hands their betting suggests.
          </p>
        </div>
      </div>
    ),
    did: actionText(l),
    right:
      l.kind === "bad-fold"
        ? `${l.equity >= 0.65 ? "Call or raise" : "Call"}: about +${ev} chips on average`
        : l.kind === "bad-call"
          ? `Fold: calling loses about ${ev} chips on average`
          : `Fold: even calling loses about ${ev} chips; raising risks more`,
    didLabel: KIND_ACTION[l.kind] === "Folded" ? "You folded" : "You did",
    rightLabel: "Coach's move",
  };
}

export function leakHeadline(leaks: DecisionLeak[], reviewed: number): { text: string; detail: string; clean?: boolean } {
  if (!leaks.length)
    return reviewed
      ? { clean: true, text: `No clear mistakes in ${reviewed} decision${reviewed === 1 ? "" : "s"} facing a bet.`, detail: "Judged on pot odds against your equity at the time, not on how the hands ended." }
      : { clean: true, text: "No post-flop bets to judge this game.", detail: "The review checks your calls, folds and raises against a bet from the flop on." };
  const by = new Map<LeakKind, { n: number; ev: number }>();
  for (const l of leaks) {
    const e = by.get(l.kind) ?? { n: 0, ev: 0 };
    e.n++;
    e.ev += l.evLost;
    by.set(l.kind, e);
  }
  const [kind, top] = [...by.entries()].sort((a, b) => b[1].ev - a[1].ev)[0];
  const plural = top.n === 1 ? "" : "s";
  const text =
    kind === "bad-fold"
      ? `You folded ${top.n} hand${plural} that ${top.n === 1 ? "was" : "were"} good enough to call.`
      : kind === "bad-call"
        ? `You called ${top.n} time${plural} when the pot odds said fold.`
        : `You raised ${top.n} time${plural} with far too little equity.`;
  const total = Math.round(leaks.reduce((a, l) => a + l.evLost, 0));
  return {
    text,
    detail: `${leaks.length} clear error${leaks.length === 1 ? "" : "s"} in ${reviewed} decisions facing a bet, about ${total} chips of expected value. Judged on the numbers at the time, never on whether the hand won.`,
  };
}
