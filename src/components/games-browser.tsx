"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { GameCard, type GameCardData } from "@/components/game-card";
import { FIRMS, LEVELS, TOPICS, metaOf } from "@/lib/game-meta";
import { cn } from "@/lib/utils";

export interface GameRow extends GameCardData {
  access: "free" | "pro" | "locked";
  poker?: boolean;
}

type Key = "firm" | "topic" | "level";

function Pills({ label, options, value, onPick }: { label: string; options: readonly string[]; value: string; onPick: (v: string) => void }) {
  return (
    <div role="group" aria-label={label} className="flex flex-wrap items-center gap-1.5">
      <span className="font-x mr-1 w-14 shrink-0 text-xs font-extrabold uppercase tracking-[0.08em] text-muted">{label}</span>
      {["All", ...options].map((o) => {
        const on = (o === "All" ? "" : o) === value;
        return (
          <button
            key={o}
            type="button"
            aria-pressed={on}
            onClick={() => onPick(o === "All" ? "" : o)}
            className={cn(
              "min-h-8 rounded-full px-3 text-xs font-bold transition-colors",
              on ? "bg-[#0c6b45] text-white" : "bg-surface-2 text-foreground hover:bg-border",
            )}
          >
            {o}
          </button>
        );
      })}
    </div>
  );
}

/** The games as a grid of cards, with firm / topic / level filters kept in the URL so a filtered view can be shared. */
export function GamesBrowser({ rows }: { rows: GameRow[] }) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();

  const pick = (key: Key, options: readonly string[]) => {
    const v = params.get(key) ?? "";
    return options.includes(v) ? v : "";
  };
  const firm = pick("firm", FIRMS);
  const topic = pick("topic", TOPICS);
  const level = pick("level", LEVELS);

  const set = (key: Key, v: string) => {
    const next = new URLSearchParams(params.toString());
    if (v) next.set(key, v);
    else next.delete(key);
    const qs = next.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  };

  const shown = rows.filter((g) => {
    const m = metaOf(g.code);
    if (!m) return !firm && !topic && !level;
    return (
      (!firm || m.firms.some((f) => f.name === firm)) &&
      (!topic || m.topics.some((t) => t === topic)) &&
      (!level || m.level === level)
    );
  });

  return (
    <div>
      <div className="mb-4 space-y-3 rounded-2xl bg-surface p-4 shadow-(--shadow-card) sm:p-5">
        <Pills label="Firm" options={FIRMS} value={firm} onPick={(v) => set("firm", v)} />
        <Pills label="Topic" options={TOPICS} value={topic} onPick={(v) => set("topic", v)} />
        <Pills label="Level" options={LEVELS} value={level} onPick={(v) => set("level", v)} />
        <p className="text-sm font-semibold text-muted" aria-live="polite">
          Showing {shown.length} of {rows.length} games
        </p>
      </div>

      {shown.length === 0 ? (
        <div className="rounded-2xl bg-surface p-10 text-center shadow-(--shadow-card)">
          <p className="font-x text-lg font-extrabold">No games match these filters</p>
          <button
            type="button"
            onClick={() => router.replace(pathname, { scroll: false })}
            className="font-x mt-4 min-h-10 rounded-[6px] bg-[#0c6b45] px-5 text-sm font-bold text-white transition hover:brightness-110"
          >
            Clear filters
          </button>
        </div>
      ) : (
        <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3 2xl:grid-cols-4">
          {shown.map((g) => (
            <GameCard key={g.href} g={g} access={g.access} poker={g.poker} firm={firm || undefined} />
          ))}
        </ul>
      )}
    </div>
  );
}
