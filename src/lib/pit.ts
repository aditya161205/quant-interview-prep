/** Trader-badge codes: the Pit design labels companies, games and paths with them instead of icons. */

const COMPANY_CODES: Record<string, string> = {
  "jane street": "JST",
  citadel: "CIT",
  drw: "DRW",
  "top firm": "TOP",
  "susquehanna international group": "SIG",
  "akuna capital": "AKU",
  graviton: "GRV",
  "jump trading": "JMP",
  "imc trading": "IMC",
  optiver: "OPT",
  "hudson river trading": "HRT",
  "five rings": "FVR",
  "two sigma": "TWO",
};

export function companyCode(name: string): string {
  return COMPANY_CODES[name.trim().toLowerCase()] ?? name.replace(/[^A-Za-z]/g, "").slice(0, 3).toUpperCase();
}

/** Each game: `short` is the one-line tagline on its card, `blurb` the longer pitch. */
export const GAMES = [
  { href: "/market-making/card-game", code: "CTG", title: "Card Trading Game", kind: "Market making", blurb: "A rotating market maker quotes two-sided markets on a hidden hand. Trade against it, or quote your own.", short: "Quote and trade two-way markets on a hidden hand of cards." },
  { href: "/market-making/etf-arbitrage", code: "ETF", title: "ETF Arbitrage", kind: "Market taking", blurb: "Price an ETF from its basket, spot mispricings against the bid and ask, and race three AI traders.", short: "Price the basket, hit the mispriced ETF, beat three AI traders." },
  { href: "/market-making/probability-betting", code: "PBT", title: "Probability Betting", kind: "Probability · Kelly", blurb: "Price dice, card and coin events, take the odds the house has mispriced, and size with Kelly.", short: "Price dice and card bets, take the bad odds, size with Kelly." },
  { href: "/market-making/market-of-cards", code: "MOC", title: "Market of Cards", kind: "Group making", blurb: "Quote two-way markets on the total of 11 cards and trade three AI agents as the table reveals.", short: "Make markets on the total of 11 cards as the table reveals." },
  { href: "/market-making/arrow-game", code: "ARW", title: "Arrow Game", kind: "Focus · Reaction", blurb: "React to the middle arrow, ignore the flankers, hold back on no-go rounds: focus, speed and impulse control.", short: "Follow the middle arrow, ignore the flankers, hold on no-go." },
  { href: "/market-making/tournament", code: "TRN", title: "Tournament Market", kind: "Probability · Estimation", blurb: "Price outcomes of a four-team tournament from a win-probability matrix, then re-price as results drop.", short: "Price a four-team tournament, then re-price as results land." },
  { href: "/market-making/figgie", code: "FIG", title: "Figgie", kind: "Jane Street's card game", blurb: "Trade suits in real time against bots, work out which suit is the goal from the flow, and hold the most of it.", short: "Trade suits live and read the goal suit from the order flow." },
  { href: "/market-making/options-drill", code: "OPT", title: "Options Speed Drill", kind: "Options · Mental math", blurb: "Parity, ATM straddles, delta hedges, payoffs and Greeks P&L against the clock, the way first rounds test them.", short: "Parity, straddles, hedges and Greeks P&L against the clock." },
  { href: "/market-making/auction", code: "AUC", title: "Sealed-Bid Auction", kind: "Winner's curse", blurb: "Bid on items worth the same to everyone from a noisy estimate. Win too often and you overpay.", short: "Bid from a noisy estimate. Win too often and you overpay." },
  { href: "/market-making/strategies", code: "STR", title: "Options Strategies", kind: "Options · Memory", blurb: "Iron condors to calendars: name the curve, sign the Greeks, pick the trade for the situation, build it from legs.", short: "Name the payoff, sign the Greeks, build the trade from legs." },
] as const;

/** Poker sits on the Games page but isn't a market-making game, and it has no paywall. */
export const POKER = { href: "/poker", code: "PKR", title: "Poker", kind: "No-limit Hold'em", blurb: "Play Texas Hold'em against bots that each get a fresh style, read the odds and adapt to how you play.", short: "No-limit Hold'em against bots that adapt to how you play." };

/** The first two games are free; the rest need Pro (enforced on each game page). */
export const FREE_GAMES = 2;

/** Each path wears its own jacket inside the violet Paths section. */
/** `ink` is the text colour on the jacket; badges flip it (ink background, jacket-coloured code). */
export const TRACK_JACKET: Record<string, { color: string; ink: string; code: string }> = {
  trader: { color: "#5b2bb8", ink: "#ffffff", code: "QT" },
  researcher: { color: "#0f6e6e", ink: "#ffffff", code: "QR" },
};
