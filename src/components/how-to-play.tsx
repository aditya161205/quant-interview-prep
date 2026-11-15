"use client";

import * as React from "react";
import Link from "next/link";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";
import { guideOf } from "@/lib/guides";
import { GameIcon } from "@/components/game-icon";

/** True while rendering inside the Full rules disclosure, where HowToPlay drops its own frame. */
const InStripContext = React.createContext(false);

/**
 * The full rules sheet. Inside GameFrame it shows as the body of the "Full rules" disclosure; on its own it
 * is the old card. (Was: the rules sheet beside a game. On wide screens it stands open in its own column; on narrow ones it folds
 * above the game.
 */
export function HowToPlay({ subtitle = "How this game works.", children }: { subtitle?: string; children: React.ReactNode }) {
  const [open, setOpen] = React.useState(false);
  const inStrip = React.useContext(InStripContext);
  if (inStrip) return <div className="space-y-5 text-sm leading-relaxed text-muted">{children}</div>;
  return (
    <aside className="rounded-2xl bg-surface shadow-(--shadow-card) xl:sticky xl:top-24 xl:max-h-[calc(100vh-7rem)] xl:overflow-y-auto">
      <button
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="flex w-full items-center gap-3 border-b-[3px] border-(--jacket-text) p-5 text-left xl:cursor-default"
      >
        <div className="flex-1">
          <div className="font-x text-lg font-black uppercase tracking-[0.02em]">Rules</div>
          <div className="text-sm text-muted">{subtitle}</div>
        </div>
        <ChevronDown className={cn("h-5 w-5 text-muted transition-transform xl:hidden", open && "rotate-180")} />
      </button>
      <div className={cn("space-y-5 p-5 text-sm leading-relaxed text-muted", open ? "block" : "hidden xl:block")}>{children}</div>
    </aside>
  );
}

export function Step({ n, title, children }: { n: number; title: string; children: React.ReactNode }) {
  return (
    <div className="flex gap-3">
      <span className="font-x grid h-6 w-7 shrink-0 place-items-center rounded-[3px] bg-jacket text-xs font-black text-jacket-ink">{n}</span>
      <p>
        <span className="font-semibold text-foreground">{title}. </span>
        {children}
      </p>
    </div>
  );
}

/** Lets a running game collapse the rules strip so play stays near the top. */
const PlayingContext = React.createContext<(playing: boolean) => void>(() => {});

/** Call from a game: the Quick rules strip is full on setup and results screens, and a thin line while `playing`. */
export function useHideRulesWhile(playing: boolean) {
  const setPlaying = React.useContext(PlayingContext);
  React.useEffect(() => {
    setPlaying(playing);
    return () => setPlaying(false);
  }, [playing, setPlaying]);
}

/**
 * The Quick rules strip: a few numbered one-liners in a row (stacked on phones) and a "Full rules" disclosure.
 * `rules` is the long sheet; `compact` folds the strip to one thin line with a Rules toggle.
 */
export function QuickRules({ code, rules, compact = false }: { code: string; rules?: React.ReactNode; compact?: boolean }) {
  const quick = guideOf(code)?.quickRules ?? [];
  const [full, setFull] = React.useState(false);
  const [open, setOpen] = React.useState(false);
  const id = React.useId();
  const fullId = `${id}-full`;
  const bodyId = `${id}-body`;

  const fullButton = rules ? (
    <button
      type="button"
      onClick={() => setFull((v) => !v)}
      aria-expanded={full}
      aria-controls={fullId}
      className="font-x inline-flex h-9 shrink-0 items-center gap-1.5 rounded-[6px] bg-surface-2 px-3 text-xs font-extrabold uppercase tracking-[0.06em] text-foreground transition-colors hover:bg-border"
    >
      Full rules
      <ChevronDown className={cn("h-4 w-4 transition-transform", full && "rotate-180")} />
    </button>
  ) : null;

  const fullPanel =
    rules && full ? (
      <div id={fullId} className="mt-4 max-h-[60vh] overflow-y-auto border-t border-border pt-4">
        <InStripContext.Provider value={true}>{rules}</InStripContext.Provider>
      </div>
    ) : null;

  if (!quick.length && !rules) return null;

  if (compact && !open) {
    return (
      <div className="mb-4 flex items-center justify-between gap-3 rounded-[8px] bg-surface px-4 py-2 shadow-(--shadow-card)">
        <span className="font-x text-xs font-extrabold uppercase tracking-[0.08em] text-muted">Quick rules</span>
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-expanded={false}
          aria-controls={bodyId}
          className="font-x inline-flex h-8 items-center gap-1 rounded-[6px] px-2 text-xs font-extrabold uppercase tracking-[0.06em] text-foreground hover:bg-surface-2"
        >
          Rules <ChevronDown className="h-4 w-4" />
        </button>
      </div>
    );
  }

  return (
    <section id={bodyId} aria-label="Quick rules" className="mb-6 rounded-2xl bg-surface p-4 shadow-(--shadow-card) sm:px-5">
      <div className="flex items-center justify-between gap-3">
        <h2 className="font-x text-xs font-extrabold uppercase tracking-[0.1em] text-muted">Quick rules</h2>
        <div className="flex items-center gap-2">
          {fullButton}
          {compact && (
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-expanded={true}
              aria-controls={bodyId}
              className="font-x inline-flex h-9 items-center gap-1 rounded-[6px] px-2 text-xs font-extrabold uppercase tracking-[0.06em] text-muted hover:bg-surface-2 hover:text-foreground"
            >
              Hide <ChevronDown className="h-4 w-4 rotate-180" />
            </button>
          )}
        </div>
      </div>
      {quick.length > 0 && (
        <ol className="mt-3 grid gap-x-6 gap-y-2.5 sm:grid-cols-2 lg:grid-cols-[repeat(auto-fit,minmax(11rem,1fr))]">
          {quick.map((q, i) => (
            <li key={i} className="flex min-w-0 items-start gap-2.5 text-sm leading-snug">
              <span className="font-code grid h-5 w-5 shrink-0 place-items-center rounded-[3px] bg-jacket text-[0.7rem] font-black text-jacket-ink">
                {i + 1}
              </span>
              <span className="min-w-0 break-words">{q}</span>
            </li>
          ))}
        </ol>
      )}
      {fullPanel}
    </section>
  );
}

/** A game page: the gold band with the game's badge, the Quick rules strip, then the game at full width. */
export function GameFrame({
  code,
  title,
  description,
  rules,
  children,
}: {
  code: string;
  title: string;
  description: string;
  rules: React.ReactNode;
  children: React.ReactNode;
}) {
  const [playing, setPlaying] = React.useState(false);
  // A game that starts below the fold opens with its scoreboard in view.
  React.useEffect(() => {
    if (playing) window.scrollTo({ top: 0 });
  }, [playing]);
  return (
    <PlayingContext.Provider value={setPlaying}>
      <div>
        <header className="full-bleed mb-6 bg-jacket text-jacket-ink">
          <div className="mx-auto flex max-w-[96rem] flex-col gap-5 px-4 py-8 sm:flex-row sm:items-center sm:px-6">
            <Link href="/market-making" className="text-sm font-bold opacity-80 hover:opacity-100 sm:hidden">
              ← All games
            </Link>
            <GameIcon code={code} tone="dark" className="size-20 rounded-2xl" />
            <div className="min-w-0">
              <Link href="/market-making" className="hidden text-sm font-bold opacity-80 hover:opacity-100 sm:inline">
                ← All games
              </Link>
              <h1 className="font-xx mt-1 text-[2.2rem] font-black leading-[0.95] tracking-[-0.02em] sm:text-[3rem]">{title}</h1>
              <p className="mt-2 max-w-3xl text-[1.0625rem] opacity-85">{description}</p>
            </div>
          </div>
        </header>
        <QuickRules code={code} rules={rules} compact={playing} />
        <div className="min-w-0">{children}</div>
      </div>
    </PlayingContext.Provider>
  );
}
