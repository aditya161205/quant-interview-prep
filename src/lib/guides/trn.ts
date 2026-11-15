import type { GameGuide } from "./index";

export const guide: GameGuide = {
  quickRules: [
    "The matrix gives P(row team beats column team).",
    "Round-robin ranks teams; top two play the final.",
    "Buy, Sell or Pass on the quoted market, then estimate fair value.",
    "Late news: say whether fair value moves up, down or stays.",
  ],
  strategy: [
    "Turn the matrix into a number first. Exact cases: sweep = product of three win odds; wins at least one = 1 minus the product of three loss odds.",
    "Compare fair value to the market. Buy only above the ask, sell only below the bid; inside the market, pass.",
    "Reaching the final is roughly beating at least two of three rivals; champion is that times the final-win odds.",
    "On news, a result fixes one group match. A win lifts that team's odds, a loss lowers them, and rivals move the other way.",
  ],
};
