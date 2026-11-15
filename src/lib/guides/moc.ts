import type { GameGuide } from "./index";

export const guide: GameGuide = {
  quickRules: [
    "You and 3 AIs hold 2 hidden cards each; 3 sit on the table.",
    "Quote bid @ ask on the total of all 11 cards.",
    "Buy, Sell or Pass against each AI quote.",
    "One table card flips per round; recompute your EV.",
  ],
  strategy: [
    "Fair value of the 11-card sum = known sum + unknown cards × (2200 − known sum)/(52 − known count). Start near 465.",
    "Re-price after every table card flips: each one removes an unknown, so your estimate and spread should tighten.",
    "Keep your market around fair value. An AI sells to you or buys from you when your price is off its own fair value by a few points.",
    "AI quotes blend its exact EV with the table mid, so a quote far from 465 hints at its hand. Weigh that in your estimate.",
    "Buy an AI's ask only if it is below your fair value and sell its bid only if above. Passing costs nothing.",
  ],
};
