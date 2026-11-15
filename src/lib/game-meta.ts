/**
 * What we know about each game beyond its rules: topics, level, the firms linked to it and where to learn it.
 *
 * Firms are only listed with a source a reader can open. "asked" means a public interview report (mostly third-party
 * prep guides) says the firm runs this kind of exercise; "trains" means the firm's own pages say it uses the game to
 * teach traders, which is not the same as an interview. Games with no source list no firms: never fill these in by guess.
 * Researched November 2026.
 */

export type GameCode = "CTG" | "ETF" | "PBT" | "MOC" | "ARW" | "TRN" | "FIG" | "OPT" | "AUC" | "STR" | "PKR";
export type Topic = "Market making" | "Expected value" | "Probability" | "Bet sizing" | "Arbitrage" | "Mental math" | "Options" | "Game theory" | "Estimation" | "Focus";
export type Level = "Beginner" | "Intermediate" | "Advanced";

export interface FirmLink {
  name: string;
  relation: "asked" | "trains";
  source: string;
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

const TECH = "https://www.techinterview.org";

export const GAME_META: Record<GameCode, GameMeta> = {
  CTG: {
    topics: ["Market making", "Expected value"],
    level: "Beginner",
    firms: [
      { name: "Jane Street", relation: "asked", source: `${TECH}/companies/jane-street/` },
      { name: "Optiver", relation: "asked", source: `${TECH}/post/3233476019/optiver-trading-game-rounds/` },
      { name: "IMC", relation: "asked", source: `${TECH}/post/3233476306/market-making-interview-trading-games/` },
      { name: "Flow Traders", relation: "asked", source: `${TECH}/post/3233476306/market-making-interview-trading-games/` },
      { name: "SIG", relation: "asked", source: `${TECH}/post/3233476306/market-making-interview-trading-games/` },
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
      { name: "SIG", relation: "asked", source: `${TECH}/companies/sig-susquehanna-interview-guide/` },
      { name: "Jane Street", relation: "asked", source: `${TECH}/post/3233476306/market-making-interview-trading-games/` },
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
      { name: "Optiver", relation: "asked", source: `${TECH}/post/3233476019/optiver-trading-game-rounds/` },
      { name: "Jane Street", relation: "asked", source: `${TECH}/companies/jane-street/` },
    ],
    resources: [
      { title: "A Jane Street Trading Mock Interview", url: "https://www.youtube.com/watch?v=NT_I1MjckaU", kind: "video", source: "Jane Street" },
      { title: "Probability and Markets Guide", url: "https://www.janestreet.com/probability-markets/", kind: "article", source: "Jane Street" },
    ],
  },
  ARW: {
    topics: ["Focus"],
    level: "Beginner",
    firms: [{ name: "Optiver", relation: "asked", source: "https://quantvault.org/zap-n.html" }],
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
    firms: [{ name: "Jane Street", relation: "trains", source: "https://figgie.com/" }],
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
      { name: "Optiver", relation: "asked", source: `${TECH}/companies/optiver-interview-guide/` },
      { name: "IMC", relation: "asked", source: `${TECH}/companies/imc-trading-interview-guide/` },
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
    firms: [{ name: "SIG", relation: "trains", source: "https://sig.com/who-we-are/game-theory-decision-science/" }],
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
