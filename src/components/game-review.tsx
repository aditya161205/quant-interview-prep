"use client";

import * as React from "react";
import { CheckCircle2, ChevronDown, ExternalLink, TriangleAlert } from "lucide-react";
import { guideOf } from "@/lib/guides";
import { metaOf, type Resource } from "@/lib/game-meta";
import { cn } from "@/lib/utils";

/* ------------------------------------------------------------------ types */

export type Tone = "good" | "bad" | "neutral" | "gold";

/** One thing the player got wrong. Games build these; GameReview sorts (worst first), caps and renders them. */
export interface Mistake {
  id: string;
  /** Plain-language title, e.g. "Won Oil lease at a loss". */
  title: string;
  /** Ranking weight, in whatever unit the game uses (dollars, points). Bigger = worse. */
  severity: number;
  /** Big cost figure shown top right, e.g. "−$42". */
  costText?: string;
  /** Small caption under the cost, e.g. "lost" or "expected overpay". */
  costNote?: string;
  /** The situation as the player saw it (PriceLine, grid, ...). */
  visual: React.ReactNode;
  /** What the player did / the right move. Both given: rendered as a DidRight pair under the visual. */
  did?: React.ReactNode;
  right?: React.ReactNode;
  didLabel?: string;
  rightLabel?: string;
}

export interface ReviewHeadline {
  text: string;
  detail?: string;
  /** No mistakes: celebrate. */
  clean?: boolean;
}

/* ------------------------------------------------------- visual helpers */

const DOT: Record<Tone, string> = { good: "bg-positive", bad: "bg-negative", neutral: "bg-foreground", gold: "bg-gold" };
const BAR: Record<Tone, string> = { good: "bg-positive/35", bad: "bg-negative/35", neutral: "bg-foreground/20", gold: "bg-gold/40" };
const TEXT: Record<Tone, string> = { good: "text-positive", bad: "text-negative", neutral: "text-foreground", gold: "text-foreground" };

export interface PriceMark {
  label: string;
  value: number;
  tone?: Tone;
  /** Draw a shaded bar from this value to `value` (e.g. the overpay). */
  from?: number;
  /** Replaces the formatted value in the right-hand column. */
  valueText?: string;
}

/**
 * Labelled number line: one row per mark, all on the same scale, so labels never collide and it works at 375px.
 * The label and number are real text, so it reads without the picture.
 */
export function PriceLine({
  marks,
  format = (x) => `$${Math.round(x)}`,
  ariaLabel,
}: {
  marks: PriceMark[];
  format?: (x: number) => string;
  ariaLabel: string;
}) {
  const all = marks.flatMap((m) => (m.from === undefined ? [m.value] : [m.value, m.from]));
  const min = Math.min(...all);
  const max = Math.max(...all);
  const span = max - min || Math.max(1, Math.abs(max) * 0.02);
  const lo = min - span * 0.1;
  const hi = max + span * 0.1;
  const pos = (v: number) => ((v - lo) / (hi - lo)) * 100;
  return (
    <ul aria-label={ariaLabel} className="space-y-1">
      {marks.map((m) => {
        const tone = m.tone ?? "neutral";
        const a = m.from === undefined ? null : Math.min(pos(m.from), pos(m.value));
        const b = m.from === undefined ? null : Math.max(pos(m.from), pos(m.value));
        return (
          <li key={m.label} className="grid grid-cols-[5.25rem_minmax(0,1fr)_auto] items-center gap-x-3 sm:grid-cols-[7rem_minmax(0,1fr)_auto]">
            <span className="text-sm font-bold leading-tight">{m.label}</span>
            <span aria-hidden className="relative block h-9">
              <span className="absolute inset-x-0 top-1/2 h-0.5 -translate-y-1/2 rounded bg-border" />
              {a !== null && b !== null && <span className={cn("absolute top-1/2 h-3 -translate-y-1/2 rounded-[3px]", BAR[tone])} style={{ left: `${a}%`, width: `${b - a}%` }} />}
              <span
                className={cn("absolute top-1/2 h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full ring-2 ring-surface", DOT[tone])}
                style={{ left: `${pos(m.value)}%` }}
              />
            </span>
            <span className={cn("font-xx min-w-[3.5rem] text-right text-xl font-black tabular-nums", TEXT[tone])}>{m.valueText ?? format(m.value)}</span>
          </li>
        );
      })}
    </ul>
  );
}

/** "What you did" next to "what was right": two plates, stacked on a phone. */
export function DidRight({
  did,
  right,
  didLabel = "You did",
  rightLabel = "Right move",
}: {
  did: React.ReactNode;
  right: React.ReactNode;
  didLabel?: string;
  rightLabel?: string;
}) {
  return (
    <div className="grid gap-2 sm:grid-cols-2">
      <div className="rounded-[8px] bg-negative/12 px-4 py-3">
        <p className="font-x text-sm font-extrabold uppercase tracking-[0.06em] text-negative">{didLabel}</p>
        <div className="mt-1 text-base font-bold leading-snug">{did}</div>
      </div>
      <div className="rounded-[8px] bg-positive/12 px-4 py-3">
        <p className="font-x text-sm font-extrabold uppercase tracking-[0.06em] text-positive">{rightLabel}</p>
        <div className="mt-1 text-base font-bold leading-snug">{right}</div>
      </div>
    </div>
  );
}

/** The cost of a mistake as a big number with a one-word caption. */
export function CostBadge({ text, note = "cost" }: { text: string; note?: string }) {
  return (
    <span className="ml-auto shrink-0 text-right">
      <span className="font-xx block text-[1.4rem] sm:text-[1.75rem] font-black leading-none tabular-nums text-negative">{text}</span>
      <span className="mt-1 block text-sm text-muted">{note}</span>
    </span>
  );
}

/* -------------------------------------------------------- mistake cards */

function MistakeCard({ m, rank }: { m: Mistake; rank: number }) {
  return (
    <li className="overflow-hidden rounded-2xl border-l-[6px] border-negative bg-surface shadow-(--shadow-card)">
      <div className="flex flex-wrap items-start gap-3 px-5 pt-5">
        <span aria-hidden className="font-xx grid h-8 w-8 shrink-0 place-items-center rounded-[4px] bg-surface-2 text-sm font-black">
          {rank}
        </span>
        <h3 className="font-x min-w-[10rem] flex-1 text-lg font-black leading-tight">{m.title}</h3>
        {m.costText && <CostBadge text={m.costText} note={m.costNote} />}
      </div>
      <div className="space-y-4 p-5">
        {m.visual}
        {m.did !== undefined && m.right !== undefined && <DidRight did={m.did} right={m.right} didLabel={m.didLabel} rightLabel={m.rightLabel} />}
      </div>
    </li>
  );
}

/* --------------------------------------------- shared guide sections */

const KIND: Record<Resource["kind"], string> = { video: "Video", article: "Article", paper: "Paper" };

/** The guide's strategy points as large numbered cards. */
export function StrategyCards({ code }: { code: string }) {
  const strategy = guideOf(code)?.strategy ?? [];
  if (!strategy.length) return null;
  return (
    <ol className="grid gap-3 sm:grid-cols-2">
      {strategy.map((s, i) => (
        <li key={i} className="flex items-start gap-4 rounded-2xl bg-surface p-5 shadow-(--shadow-card)">
          <span aria-hidden className="font-xx grid h-11 w-11 shrink-0 place-items-center rounded-[6px] bg-jacket text-xl font-black text-jacket-ink">
            {i + 1}
          </span>
          <span className="min-w-0 text-base leading-relaxed">{s}</span>
        </li>
      ))}
    </ol>
  );
}

/** The game's reading and watching list as link cards. */
export function LearnMoreCards({ code }: { code: string }) {
  const resources = metaOf(code)?.resources ?? [];
  if (!resources.length) return null;
  return (
    <ul className="grid gap-3 sm:grid-cols-2">
      {resources.map((r) => (
        <li key={r.url}>
          <a
            href={r.url}
            target="_blank"
            rel="noopener noreferrer"
            className="flex h-full items-start gap-3 rounded-2xl bg-surface p-5 shadow-(--shadow-card) transition-colors hover:bg-surface-2"
          >
            <span className="min-w-0 flex-1">
              <span className="font-x inline-block rounded-[3px] bg-surface-2 px-2 py-0.5 text-sm font-extrabold uppercase tracking-[0.06em] text-muted">{KIND[r.kind]}</span>
              <span className="mt-2 block text-base font-bold leading-snug underline-offset-2">{r.title}</span>
              <span className="mt-1 block text-sm text-muted">{r.source}</span>
            </span>
            <ExternalLink aria-hidden className="mt-1 h-5 w-5 shrink-0 text-muted" />
            <span className="sr-only">(opens in a new tab)</span>
          </a>
        </li>
      ))}
    </ul>
  );
}

export function SectionTitle({ children, meta }: { children: React.ReactNode; meta?: React.ReactNode }) {
  return (
    <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
      <h2 className="font-xx text-2xl font-black uppercase tracking-[-0.01em]">{children}</h2>
      {meta}
    </div>
  );
}

/* ------------------------------------------------------------- the review */

/**
 * End-of-game review: verdict, your mistakes (worst first), how to play it right, learn more, and an optional
 * collapsed recap. `top` is the game's FinalBand.
 */
export function GameReview({
  code,
  top,
  headline,
  mistakes,
  cap = 6,
  recap,
}: {
  code: string;
  top: React.ReactNode;
  headline: ReviewHeadline;
  mistakes: Mistake[];
  cap?: number;
  recap?: { title: string; children: React.ReactNode };
}) {
  const [all, setAll] = React.useState(false);
  const sorted = React.useMemo(() => [...mistakes].sort((a, b) => b.severity - a.severity), [mistakes]);
  const shown = all ? sorted : sorted.slice(0, cap);
  const hasGuide = (guideOf(code)?.strategy.length ?? 0) > 0;
  const hasLinks = (metaOf(code)?.resources.length ?? 0) > 0;

  return (
    <div className="mx-auto max-w-4xl space-y-8">
      <div className="space-y-5">
        {top}
        <section
          aria-label="Verdict"
          className={cn("flex items-start gap-4 rounded-2xl px-6 py-6 shadow-(--shadow-card)", headline.clean ? "bg-positive/12" : "bg-negative/12")}
        >
          {headline.clean ? <CheckCircle2 aria-hidden className="mt-1 h-8 w-8 shrink-0 text-positive" /> : <TriangleAlert aria-hidden className="mt-1 h-8 w-8 shrink-0 text-negative" />}
          <div className="min-w-0">
            <p className="font-xx text-xl font-black leading-tight sm:text-[2.1rem]">{headline.text}</p>
            {headline.detail && <p className="mt-2 text-base text-muted">{headline.detail}</p>}
          </div>
        </section>
      </div>

      {sorted.length > 0 && (
        <section aria-label="Your mistakes">
          <SectionTitle meta={<span className="text-sm text-muted">Costliest first</span>}>Your mistakes</SectionTitle>
          <ol className="space-y-4">
            {shown.map((m, i) => (
              <MistakeCard key={m.id} m={m} rank={i + 1} />
            ))}
          </ol>
          {sorted.length > cap && (
            <button
              type="button"
              onClick={() => setAll((v) => !v)}
              aria-expanded={all}
              className="font-x mt-4 flex w-full items-center justify-center gap-2 rounded-[8px] bg-surface-2 px-4 py-3 text-sm font-extrabold uppercase tracking-[0.06em] hover:bg-border"
            >
              {all ? "Show fewer" : `Show all ${sorted.length}`}
              <ChevronDown aria-hidden className={cn("h-4 w-4 transition-transform", all && "rotate-180")} />
            </button>
          )}
        </section>
      )}

      {hasGuide && (
        <section aria-label="How to play it right">
          <SectionTitle>How to play it right</SectionTitle>
          <StrategyCards code={code} />
        </section>
      )}

      {hasLinks && (
        <section aria-label="Learn more">
          <SectionTitle>Learn more</SectionTitle>
          <LearnMoreCards code={code} />
        </section>
      )}

      {recap && (
        <details className="group overflow-hidden rounded-2xl bg-surface shadow-(--shadow-card)">
          <summary className="font-x flex cursor-pointer list-none items-center justify-between gap-3 px-5 py-4 text-lg font-black uppercase [&::-webkit-details-marker]:hidden">
            {recap.title}
            <ChevronDown aria-hidden className="h-5 w-5 transition-transform group-open:rotate-180" />
          </summary>
          <div className="border-t border-border p-5">{recap.children}</div>
        </details>
      )}
    </div>
  );
}
