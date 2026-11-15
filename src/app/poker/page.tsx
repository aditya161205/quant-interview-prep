import { PageHeader } from "@/components/page-header";
import { GameIcon } from "@/components/game-icon";
import { PokerGame } from "@/components/poker/poker-game";

export const metadata = {
  title: "Poker — QuantPrep",
};

export default function PokerPage() {
  return (
    <div>
      <PageHeader
        title="Poker"
        description="No-limit Texas Hold'em against bots that each get a fresh playing style, read the odds and adapt to how you play."
        compact
        backHref="/market-making"
        backLabel="All games"
        aside={<GameIcon code="PKR" tone="dark" className="size-16" />}
      />
      {/* PokerGame renders the quick-rules strip itself so it can collapse once a game is under way. */}
      <PokerGame />
    </div>
  );
}
