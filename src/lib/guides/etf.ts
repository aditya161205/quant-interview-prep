import type { GameGuide } from "./index";

export const guide: GameGuide = {
  quickRules: [
    "NAV is the sum of weight times price.",
    "Buy if NAV is above the ETF ask.",
    "Sell if NAV is below the bid, else Skip.",
    "Each trade costs $10; first correct trader gets a bonus.",
  ],
  strategy: [
    "NAV = Σ(weight × price). Compute it before looking at the quote, then compare it to the bid and ask.",
    "NAV above the ask: buy. NAV below the bid: sell. Anywhere between: skip. Your edge per unit is the gap.",
    "Every trade costs $10 flat. You need edge × units above $10, so size up on big gaps and skip tiny ones.",
    "The first trader to act gets +20% of a positive profit, but a fast wrong answer loses money. Be right first, then fast.",
    "After a news headline the stocks move together, so rebuild NAV from the new prices instead of trusting the old one.",
  ],
};
