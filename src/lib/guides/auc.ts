import type { GameGuide } from "./index";

export const guide: GameGuide = {
  quickRules: [
    "Every bidder values the lot equally, between $100 and $500.",
    "You see a noisy private estimate of that value.",
    "One sealed bid each; highest bid wins and pays it.",
    "Profit is true value minus your bid; passing is fine.",
  ],
  strategy: [
    "Winning means your estimate was probably the highest, so the true value is likely lower than it looks. That is the winner's curse.",
    "Shade your bid below your estimate. Break-even shade is noise x (n-1)/(n+1): bigger with more bidders and more noise.",
    "With few bidders and tight noise, bid close to your estimate. With many bidders and wide noise, shade hard or pass.",
    "Passing is free. Skip lots where the estimate gives you no edge after shading.",
    "Watch the reveal: bots that overpay shade harder next lot, so tables get sharper as the game goes on.",
  ],
};
