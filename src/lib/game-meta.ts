/**
 * What we know about each game beyond its rules: topics, level, the firms linked to it and where to learn it.
 *
 * Firms are only listed when a public source backs them. "asked" means a public interview report (mostly third-party
 * prep guides such as techinterview.org and quantvault.org) says the firm runs this kind of exercise; "trains" means the
 * firm's own pages say it uses the game to teach traders (figgie.com, sig.com), which is not the same as an interview.
 * The site shows the names as plain labels and no longer links the sources (the links are in git history before
 * this change). Games with no source list no firms: never fill these in by guess. Researched November 2026.
 */

export type GameCode = "CTG" | "ETF" | "PBT" | "MOC" | "ARW" | "TRN" | "FIG" | "OPT" | "AUC" | "STR" | "PKR";
export type Topic = "Market making" | "Expected value" | "Probability" | "Bet sizing" | "Arbitrage" | "Mental math" | "Options" | "Game theory" | "Estimation" | "Focus";
export type Level = "Beginner" | "Intermediate" | "Advanced";

export interface FirmLink {
  name: string;
  relation: "asked" | "trains";
}

export interface Resource {
  title: string;
  url: string;
  kind: "article" | "video" | "paper";
  source: string;
}

export interface GameMeta {
  topics: Topic[];
  level: Level;
  firms: FirmLink[];
  resources: Resource[];
}

export const GAME_META: Record<GameCode, GameMeta> = {
  CTG: {
    topics: ["Market making", "Expected value"],
    level: "Beginner",
    firms: [
      { name: "Jane Street", relation: "asked" },
      { name: "Optiver", relation: "asked" },
      { name: "IMC", relation: "asked" },
      { name: "Flow Traders", relation: "asked" },
      { name: "SIG", relation: "asked" },
    ],
    resources: [
      { title: "A Jane Street Trading Mock Interview", url: "https://www.youtube.com/watch?v=NT_I1MjckaU", kind: "video", source: "Jane Street" },
      { title: "Probability and Markets Guide", url: "https://www.janestreet.com/probability-markets/", kind: "article", source: "Jane Street" },
    ],
  },
  ETF: {
    topics: ["Arbitrage", "Mental math"],
    level: "Beginner",
    firms: [],
    resources: [
      { title: "Master the mechanics of ETF trading", url: "https://www.ssga.com/us/en/intermediary/insights/master-the-mechanics-of-etf-trading", kind: "article", source: "State Street Global Advisors" },
      { title: "The anatomy of bond ETF arbitrage", url: "https://www.bis.org/publ/qtrpdf/r_qt2103d.htm", kind: "paper", source: "BIS Quarterly Review" },
    ],
  },
  PBT: {
    topics: ["Probability", "Bet sizing", "Expected value"],
    level: "Intermediate",
    firms: [
      { name: "SIG", relation: "asked" },
      { name: "Jane Street", relation: "asked" },
    ],
    resources: [
      { title: "Kelly criterion", url: "https://en.wikipedia.org/wiki/Kelly_criterion", kind: "article", source: "Wikipedia" },
      { title: "The Kelly Criterion in Blackjack, Sports Betting, and the Stock Market", url: "https://sites.oxy.edu/lengyel/M330/thorp/paper.htm", kind: "paper", source: "Edward O. Thorp" },
    ],
  },
  MOC: {
    topics: ["Market making", "Expected value"],
    level: "Intermediate",
    firms: [
      { name: "Optiver", relation: "asked" },
      { name: "Jane Street", relation: "asked" },
    ],
    resources: [
      { title: "A Jane Street Trading Mock Interview", url: "https://www.youtube.com/watch?v=NT_I1MjckaU", kind: "video", source: "Jane Street" },
      { title: "Probability and Markets Guide", url: "https://www.janestreet.com/probability-markets/", kind: "article", source: "Jane Street" },
    ],
  },
  ARW: {
    topics: ["Focus"],
    level: "Beginner",
    firms: [{ name: "Optiver", relation: "asked" }],
    resources: [{ title: "Eriksen flanker task", url: "https://en.wikipedia.org/wiki/Eriksen_flanker_task", kind: "article", source: "Wikipedia" }],
  },
  TRN: {
    topics: ["Probability", "Estimation"],
    level: "Advanced",
    firms: [],
    resources: [
      { title: "Predicting the knock-out phase of tournaments (EURO 2020)", url: "https://www.biorxiv.org/content/10.1101/2021.06.24.449715v1.full.pdf", kind: "paper", source: "bioRxiv preprint" },
    ],
  },
  FIG: {
    topics: ["Market making", "Probability"],
    level: "Advanced",
    firms: [{ name: "Jane Street", relation: "trains" }],
    resources: [
      { title: "How to Play Figgie", url: "https://figgie.com/how-to-play", kind: "article", source: "Jane Street" },
      { title: "Everything I've Learned from Figgie", url: "https://dj.theory-a.com/writing/figgie-lesson", kind: "article", source: "David Jiang" },
      { title: "Figgie is a better game than poker for teaching epistemics", url: "https://www.lesswrong.com/posts/PypgeCxFHLzmBENK4/poker-is-a-bad-game-for-teaching-epistemics-figgie-is-a", kind: "article", source: "LessWrong" },
    ],
  },
  OPT: {
    topics: ["Options", "Mental math"],
    level: "Intermediate",
    firms: [
      { name: "Optiver", relation: "asked" },
      { name: "IMC", relation: "asked" },
    ],
    resources: [
      { title: "Estimating ATM option prices", url: "https://gregorygundersen.com/blog/2023/08/19/atm-approximation", kind: "article", source: "Gregory Gundersen" },
      { title: "Approximating gamma in your head", url: "https://moontowermeta.com/approximating-gamma-in-your-head/", kind: "article", source: "Moontower" },
      { title: "Put–call parity", url: "https://en.wikipedia.org/wiki/Put%E2%80%93call_parity", kind: "article", source: "Wikipedia" },
    ],
  },
  AUC: {
    topics: ["Game theory", "Estimation"],
    level: "Intermediate",
    firms: [],
    resources: [
      { title: "The Winner's Curse", url: "https://gametheory101.com/courses/game-theory-101/the-winners-curse/", kind: "article", source: "Game Theory 101" },
      { title: "Winner's curse", url: "https://en.wikipedia.org/wiki/Winner%27s_curse", kind: "article", source: "Wikipedia" },
    ],
  },
  STR: {
    topics: ["Options"],
    level: "Intermediate",
    firms: [],
    resources: [{ title: "Options strategy", url: "https://en.wikipedia.org/wiki/Options_strategy", kind: "article", source: "Wikipedia" }],
  },
  PKR: {
    topics: ["Probability", "Game theory"],
    level: "Advanced",
    firms: [{ name: "SIG", relation: "trains" }],
    resources: [
      { title: "Poker Theory and Analytics (MIT 15.S50)", url: "https://ocw.mit.edu/courses/15-s50-poker-theory-and-analytics-january-iap-2015/", kind: "article", source: "MIT OpenCourseWare" },
    ],
  },
};

export const TOPICS: Topic[] = ["Market making", "Expected value", "Probability", "Bet sizing", "Arbitrage", "Mental math", "Options", "Game theory", "Estimation", "Focus"];
export const LEVELS: Level[] = ["Beginner", "Intermediate", "Advanced"];

/** Every firm linked to at least one game, for the firm filter. */
export const FIRMS = [...new Set(Object.values(GAME_META).flatMap((m) => m.firms.map((f) => f.name)))].sort();

export const metaOf = (code: string): GameMeta | undefined => GAME_META[code as GameCode];

/**
 * The firms as one short line for a game card: "IMC, Optiver" or "Jane Street +4", with `first` (a firm filter
 * in use) moved to the front. Firms that only train with the game read "Trains at …". Empty when there are none.
 */
export function firmLine(code: string, first?: string): { text: string; all: string } {
  const firms = metaOf(code)?.firms ?? [];
  const asked = firms.filter((f) => f.relation === "asked").map((f) => f.name);
  const trains = firms.filter((f) => f.relation === "trains").map((f) => f.name);
  const names = asked.length ? asked : trains;
  const ordered = first && names.includes(first) ? [first, ...names.filter((n) => n !== first)] : names;
  const short = ordered.length <= 2 ? ordered.join(", ") : `${ordered[0]} +${ordered.length - 1}`;
  const text = !names.length ? "" : asked.length ? short : `Trains at ${short}`;
  return { text, all: firms.map((f) => (f.relation === "asked" ? f.name : `${f.name} (trains with it)`)).join(", ") };
}
