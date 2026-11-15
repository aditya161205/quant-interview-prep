import type { GameGuide } from "./index";

export const guide: GameGuide = {
  quickRules: [
    "Five question types: name, Greeks, pick, build, limits.",
    "After each answer you see the full strategy card.",
    "Missed strategies return a few questions later.",
    "Stock at 100, 30 days, 25% vol, zero rates.",
  ],
  strategy: [
    "Read the payoff shape first: a hockey stick is a single option, a V is a straddle, a hump is a condor or butterfly.",
    "Long options are long gamma and long vega but pay theta every day. Short options collect theta and risk gamma and vega.",
    "Selling premium has capped profit and, for naked shorts, large loss. Buying premium caps loss at what you paid.",
    "Spreads trade away tail risk for lower cost: both max profit and max loss become limited.",
    "Match the view to the structure: direction (calls, puts), big move (straddle, strangle), quiet market (condor, butterfly), hedge (collar).",
  ],
};
