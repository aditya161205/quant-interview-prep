import type { GameGuide } from "./index";

export const guide: GameGuide = {
  quickRules: [
    "House odds are skewed; find bets where true odds beat them.",
    "Size stakes with Kelly: f* = (b·p − q) / b.",
    "Skip any bet where f* is zero or less.",
    "Put wins if other bets lose; Call wins if they profit.",
  ],
  strategy: [
    "Work out each event's true probability p first by counting outcomes: 36 for two dice, 8 for three coins, 1,326 for two cards.",
    "A line is +EV only if p × (b + 1) > 1, that is when the implied probability 1/(b + 1) is below p. About half the board is.",
    "Size with Kelly: f* = (b·p − q)/b with q = 1 − p, as a share of bankroll. Half-Kelly gives up little growth for much less variance.",
    "Skip every -EV line, and never stake more in total than your bankroll. Betting nothing in a round is fine.",
    "Put and Call pay on the net result of your other bets and are void with none, so they add risk to the same bets rather than a separate edge.",
  ],
};
