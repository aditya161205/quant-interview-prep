import type { GameGuide } from "./index";

export const guide: GameGuide = {
  quickRules: [
    "No-limit Texas Hold'em against bots.",
    "Blinds start at 5/10, rising if you turn that on.",
    "Best hand at showdown wins the pot.",
    "Last player with chips wins the game.",
  ],
  strategy: [
    "Play fewer hands from early seats and more from late ones. Acting last lets you see what everyone does first.",
    "Call only when your chance of winning beats the price: call amount divided by the pot after your call.",
    "Pick starting hands: pairs, high cards and suited connected cards. Fold weak offsuit hands, especially out of position.",
    "Bet for value with strong hands and size bets to the pot. Bots notice if you fold too much and bluff you more.",
    "Check how many opponents are in the pot: your hand is worth less against four players than against one.",
  ],
};
