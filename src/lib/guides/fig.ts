import type { GameGuide } from "./index";

export const guide: GameGuide = {
  quickRules: [
    "40 cards, four suits; the goal suit matches the 12-card suit's colour.",
    "Goal suit has 8 or 10 cards; each goal card pays $10.",
    "Post bids and offers, or hit the board; each trade is one card.",
    "Most goal cards at the end wins the rest of the pot.",
  ],
  strategy: [
    "Read your hand. A suit you hold a lot of is probably the 12-card suit, which makes its same-colour partner the goal suit.",
    "Watch the tape. Players who keep buying a suit usually suspect it is the goal; follow that flow, don't fight it.",
    "Only goal cards pay $10, and the most goal cards also wins the rest of the pot. Build a majority rather than a few cards.",
    "Quote both sides to earn the spread. Any trade clears the whole board, so re-post your prices afterwards.",
    "Cards outside the goal suit are worth nothing at the end. Sell them before time runs out.",
  ],
};
