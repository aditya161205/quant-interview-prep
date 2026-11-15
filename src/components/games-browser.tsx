"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { ArrowRight, Lock } from "lucide-react";
import { FirmPlates } from "@/components/firm-plates";
import { GameIcon } from "@/components/game-icon";
import { FIRMS, LEVELS, TOPICS, metaOf } from "@/lib/game-meta";
import { cn } from "@/lib/utils";

export interface GameRow {
  href: string;
  code: string;
  title: string;
  kind: string;
  blurb: string;
  locked: boolean;
  plate: string;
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

/** The games board with firm / topic / level filters kept in the URL so a filtered view can be shared. */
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
        <ol className="overflow-hidden rounded-2xl bg-surface shadow-(--shadow-card)">
          {shown.map((g) => {
            const m = metaOf(g.code);
            return (
              <li key={g.href} className="group relative border-b border-border transition-colors last:border-b-0 hover:bg-(--green-wash)">
                <div className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-start gap-x-4 gap-y-2 px-5 py-6 sm:gap-x-6 sm:px-7">
                  <GameIcon
                    code={g.code}
                    className="size-12 transition-transform group-hover:-translate-y-0.5 sm:size-16"
                  />
                  <div className="min-w-0">
                    <Link href={g.href} className="font-x block text-xl font-extrabold leading-tight after:absolute after:inset-0 after:content-['']">
                      {g.title}
                    </Link>
                    <p className="mt-1 text-xs font-bold uppercase tracking-[0.08em] text-muted">{g.kind}</p>
                    <p className="mt-2 hidden text-sm leading-relaxed text-muted sm:block">{g.blurb}</p>
                    {m && (
                      <p className="mt-2 flex flex-wrap items-center gap-1.5">
                        <span className="rounded-full px-2.5 py-0.5 text-xs font-bold text-white" style={{ background: g.plate }}>
                          {m.level}
                        </span>
                        {m.topics.map((t) => (
                          <span key={t} className="rounded-full bg-surface-2 px-2.5 py-0.5 text-xs font-semibold">
                            {t}
                          </span>
                        ))}
                      </p>
                    )}
                    <FirmPlates code={g.code} className="mt-2.5" />
                  </div>
                  <span className="font-x inline-flex items-center gap-2 self-center text-sm font-extrabold uppercase tracking-[0.06em]">
                    {g.locked ? (
                      <>
                        <Lock className="h-4 w-4" aria-label="Pro" /> <span className="hidden sm:inline">Pro</span>
                      </>
                    ) : (
                      <>
                        <span className="hidden sm:inline">Play</span> <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                      </>
                    )}
                  </span>
                </div>
              </li>
            );
          })}
        </ol>
      )}
    </div>
  );
}
