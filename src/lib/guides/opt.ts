import type { GameGuide } from "./index";

export const guide: GameGuide = {
  quickRules: [
    "One question at a time; type a number, press Enter.",
    "Esc skips a question.",
    "Right answer +1; wrong costs 1 if penalty is on.",
    "Rates are zero unless the question says otherwise.",
  ],
  strategy: [
    "Put-call parity: C − P = S − K with zero rates. Know any three of call, put, stock and strike and the fourth drops out.",
    "ATM straddle ≈ 0.8·σ·S·√T and an ATM call is half of that. Time runs in trading days out of 256, so 64 days gives √T = 0.5.",
    "Delta hedge: position delta = delta × contracts × 100 shares, then trade the opposite. Short puts carry positive delta, so you sell shares.",
    "Delta-hedged P&L is ½·gamma·move² minus theta for the day. Vega P&L is vega times the vol-point change.",
    "Esc skips for free while a wrong answer can cost a point, so skip what you can't route in a few seconds.",
  ],
};
