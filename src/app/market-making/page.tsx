import { Suspense } from "react";
import { GamesBrowser } from "@/components/games-browser";
import { PageHeader } from "@/components/page-header";
import { hasPro } from "@/lib/billing";
import { FREE_GAMES, GAMES, POKER } from "@/lib/pit";

export const metadata = {
  title: "Games — QuantPrep",
};

/** The pits: one card per game, each with a drawing of how it plays. */
export default async function MarketMakingHub() {
  const pro = await hasPro();
  const rows = [
    ...GAMES.map((g, i) => ({ ...g, access: i < FREE_GAMES ? ("free" as const) : pro ? ("pro" as const) : ("locked" as const) })),
    { ...POKER, access: "free" as const, poker: true },
  ];
  return (
    <div>
      <PageHeader
        title="Games"
        description="Market-making games that drill quoting, pricing and sizing under a clock, plus poker. Pick a pit."
        aside={
          <p className="font-xx text-[3.4rem] font-black leading-none tabular-nums">
            {rows.length}<span className="ml-2 align-middle text-sm font-bold uppercase tracking-[0.08em] opacity-80">games</span>
          </p>
        }
      />
      <Suspense fallback={<div className="h-64 animate-pulse rounded-2xl bg-surface shadow-(--shadow-card)" />}>
        <GamesBrowser rows={rows} />
      </Suspense>
      <p className="mt-4 text-xs text-muted">Firm names come from public interview reports.</p>
    </div>
  );
}
