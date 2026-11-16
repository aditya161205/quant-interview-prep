import Link from "next/link";
import { ArrowRight, Building2, Lock } from "lucide-react";
import { GameArt } from "@/components/game-art";
import { firmLine, metaOf, type Level } from "@/lib/game-meta";
import { cn } from "@/lib/utils";

export interface GameCardData {
  href: string;
  code: string;
  title: string;
  short: string;
}

const DOT: Record<Level, string> = { Beginner: "bg-[#1f9d55]", Intermediate: "bg-[#e8a400]", Advanced: "bg-[#d6293e]" };

/**
 * A game as a card: its drawing, name, one-line tagline, level and firms, then Free or Pro and Play. The whole card
 * is the link. `access`: "free" for everyone, "pro" when it's a Pro game you have, "locked" when you need Pro.
 * `firm` moves that firm to the front of the firm line (when the board is filtered by it).
 */
export function GameCard({ g, access, poker = false, firm }: { g: GameCardData; access: "free" | "pro" | "locked"; poker?: boolean; firm?: string }) {
  const meta = metaOf(g.code);
  const firms = firmLine(g.code, firm);
  return (
    <li
      className={cn(
        "group relative flex min-w-0 flex-col rounded-2xl border border-border bg-surface p-5 text-foreground shadow-(--shadow-card) transition duration-200 hover:-translate-y-0.5 hover:border-(--acc) sm:p-6",
        poker ? "[--acc:var(--poker-accent)] [--acc-ink:var(--games-accent-ink)]" : "[--acc:var(--games-accent)] [--acc-ink:var(--games-accent-ink)]",
      )}
    >
      <div className="grid h-32 place-items-center">
        <GameArt code={g.code} className="h-full max-h-28 w-full max-w-[15rem] transition-transform duration-200 group-hover:scale-[1.03]" />
      </div>
      <h3 className="font-x mt-5 text-xl font-extrabold leading-tight">
        <Link href={g.href} className="after:absolute after:inset-0 after:rounded-2xl after:content-[''] focus-visible:outline-none">
          {g.title}
        </Link>
      </h3>
      <p className="mt-2 text-[0.95rem] leading-relaxed text-muted">{g.short}</p>
      {meta && (
        <p className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm font-semibold">
          <span className="inline-flex items-center gap-1.5">
            <span aria-hidden className={cn("h-2.5 w-2.5 rounded-full", DOT[meta.level])} />
            {meta.level}
          </span>
          {firms.text && (
            <span title={firms.all} className="inline-flex min-w-0 items-center gap-1.5">
              <Building2 className="h-3.5 w-3.5 shrink-0 text-muted" aria-hidden />
              {firms.text}
            </span>
          )}
        </p>
      )}
      <div className="mt-auto pt-5">
        <div className="flex items-center justify-between border-t border-border pt-4">
          {access === "locked" ? (
            <span className="inline-flex items-center gap-1.5 rounded-full border-[1.5px] border-border px-3 py-1 text-sm font-bold text-muted">
              <Lock className="h-3.5 w-3.5" aria-label="Needs" /> Pro
            </span>
          ) : (
            <span className="rounded-full border-[1.5px] border-(--acc) px-3 py-1 text-sm font-bold text-(--acc)">{access === "free" ? "Free" : "Pro"}</span>
          )}
          <span className="font-x inline-flex items-center gap-1.5 text-base font-extrabold text-(--acc)">
            Play <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden />
          </span>
        </div>
      </div>
    </li>
  );
}
