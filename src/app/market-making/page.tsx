import { Suspense } from "react";
import { GamesBrowser } from "@/components/games-browser";
import { PageHeader } from "@/components/page-header";
import { hasPro } from "@/lib/billing";
import { FREE_GAMES, GAMES, POKER } from "@/lib/pit";

export const metadata = {
  title: "Games — QuantPrep",
};

const FLOOR_GREEN = "#0c6b45";
const POKER_TEAL = "#0e6f7a";

/** The pits: one row per game on a trading board, each with its logo. */
export default async function MarketMakingHub() {
  const pro = await hasPro();
  const rows = [
    ...GAMES.map((g, i) => ({ ...g, locked: !pro && i >= FREE_GAMES, plate: FLOOR_GREEN })),
    { ...POKER, locked: false, plate: POKER_TEAL },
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
      <p className="mt-4 text-xs text-muted">Firm names come from public interview reports; tap one to see the source.</p>
    </div>
  );
}
