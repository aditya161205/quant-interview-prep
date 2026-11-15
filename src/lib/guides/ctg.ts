import type { GameGuide } from "./index";

export const guide: GameGuide = {
  quickRules: [
    "Each round, trade on the sum of the cards.",
    "Makers post bid @ ask, spread 1 to 6.",
    "Bot is maker: Buy its ask if cheap, Sell its bid if rich.",
    "Cards hide after a few seconds: work out PnL from memory.",
  ],
  strategy: [
    "Fair value = face-up sum + hidden cards × the mean of the remaining deck, about 8 each (J 11, Q 12, K 13, A 14).",
    "As trader, buy only when the ask is below fair value and sell only when the bid is above it. Skip pays 0.",
    "As maker, centre your quote on fair value. If the sum lands outside it, informed bots trade several lots against you.",
    "Tighter markets earn more when you bracket the sum, but with many hidden cards the sum is wide, so widen the spread.",
    "Memorise the cards in the reveal, then trade P/L = (sum − ask) × size for a buy. A wrong P/L costs 50 points.",
  ],
};
