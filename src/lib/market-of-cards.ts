/* ------------------------------------------------------------------ */
/*  Market of Cards — group market-making game (pure logic).           */
/*                                                                     */
/*  4 players (you + 3 AI). Each is dealt 2 cards face-down; 3 cards    */
/*  sit face-down on the table → 11 cards in play. Players quote a      */
/*  two-way market on the SUM of all 11 cards. Table cards are turned   */
/*  over one per round; at settlement the true sum is revealed.         */
/*                                                                     */
/*  Card values: A–10 are worth face × 10 (Ace low → 10 … 10 → 100).   */
/*  Face cards are ±(rank×10): red positive, black negative, so they    */
/*  net to zero. The whole deck sums to exactly 2200 (mean 42.31).      */
/* ------------------------------------------------------------------ */

import type { Difficulty } from "@/lib/difficulty";

/**
 * Hidden strength knobs per difficulty (medium = the original behaviour).
 *  - margin: how far your market must be off an AI's fair value before it picks you off.
 *  - spreadBase/spreadRange: AI quote spread = base + floor(rand * range).
 *  - blend: weight of the AI's own EV (vs the table mid) in its quote; higher leaks more of its hand.
 */
export const MOC_TUNING: Record<Difficulty, { margin: number; spreadBase: number; spreadRange: number; blend: number }> = {
  easy: { margin: 5, spreadBase: 20, spreadRange: 12, blend: 0.8 },
  medium: { margin: 3, spreadBase: 16, spreadRange: 12, blend: 0.65 },
  hard: { margin: 2, spreadBase: 12, spreadRange: 10, blend: 0.5 },
};

export type Suit = "♠" | "♥" | "♦" | "♣";
export type Rank =
  | "A" | "2" | "3" | "4" | "5" | "6" | "7"
  | "8" | "9" | "10" | "J" | "Q" | "K";

export interface Card {
  rank: Rank;
  suit: Suit;
  faceUp: boolean;
}

export const DECK_SUM = 2200;
export const DECK_SIZE = 52;
export const CARDS_IN_PLAY = 11;
export const QUICK_EV = 42.31; // 2200 / 52, rounded
export const TABLE_MID = Math.round(CARDS_IN_PLAY * QUICK_EV); // 465

const SUITS: Suit[] = ["♠", "♥", "♦", "♣"];
const RANKS: Rank[] = ["A", "2", "3", "4", "5", "6", "7", "8", "9", "10", "J", "Q", "K"];
const RANK_INDEX: Record<Rank, number> = {
  A: 1, "2": 2, "3": 3, "4": 4, "5": 5, "6": 6, "7": 7,
  "8": 8, "9": 9, "10": 10, J: 11, Q: 12, K: 13,
};

export function isRed(suit: Suit) {
  return suit === "♥" || suit === "♦";
}

/** Scoring value: A–10 = rank×10; J/Q/K = ±rank×10 (red +, black −). */
export function cardValue(card: Card): number {
  const base = RANK_INDEX[card.rank] * 10;
  const isFace = card.rank === "J" || card.rank === "Q" || card.rank === "K";
  if (isFace) return isRed(card.suit) ? base : -base;
  return base;
}

/** Pip count used purely for rendering (A→14 court-ace, 2–10→that many pips). */
export function pipValue(rank: Rank): number {
  return rank === "A" ? 14 : RANK_INDEX[rank];
}

export function sumValue(cards: Card[]): number {
  return cards.reduce((s, c) => s + cardValue(c), 0);
}

export function buildDeck(): Card[] {
  const deck: Card[] = [];
  for (const suit of SUITS)
    for (const rank of RANKS) deck.push({ rank, suit, faceUp: false });
  return deck;
}

export function shuffle<T>(input: T[]): T[] {
  const a = [...input];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/* --------------------------------- EV ----------------------------------- */

/** Exact expected value of one unknown card given what you've seen. */
export function exactPerCard(knownSum: number, knownCount: number): number {
  return (DECK_SUM - knownSum) / (DECK_SIZE - knownCount);
}

/** Exact EV of the 11-card total given your known cards. */
export function exactTotalEV(knownSum: number, knownCount: number): number {
  return knownSum + (CARDS_IN_PLAY - knownCount) * exactPerCard(knownSum, knownCount);
}

/** Quick (static) EV of the 11-card total — treats every unknown as 42.31. */
export function quickTotalEV(knownSum: number, knownCount: number): number {
  return knownSum + (CARDS_IN_PLAY - knownCount) * QUICK_EV;
}

/* --------------------------------- AI ----------------------------------- */

export interface Quote {
  bid: number;
  ask: number;
}

/**
 * An AI quotes around a blend of its own exact EV and the table mid (so it
 * doesn't fully reveal its hand), nudged by how aggressive the human has been.
 */
export function aiQuote(
  known: Card[], // the AI's 2 cards + revealed table cards
  opts: { blend: number; spread: number; humanBias: number },
): Quote {
  const ev = exactTotalEV(sumValue(known), known.length);
  const mid = Math.round(opts.blend * ev + (1 - opts.blend) * TABLE_MID + opts.humanBias);
  const half = Math.round(opts.spread / 2);
  return { bid: mid - half, ask: mid + half };
}

/** The fair value an AI uses to decide whether to pick off your market. */
export function aiFair(known: Card[]): number {
  return exactTotalEV(sumValue(known), known.length);
}

/* -------------------------------- review -------------------------------- */

/** The slice of a trade the review needs (the store's Trade satisfies it). */
export interface MocTrade {
  round: number;
  buyer: number; // 0 = you
  seller: number;
  price: number;
  byAi?: boolean;
  yourFair?: number;
  quote?: Quote;
}

export type MocMistakeKind = "picked-off" | "no-edge";

export interface MocMistake {
  kind: MocMistakeKind;
  trade: MocTrade;
  /** Your P&L on this trade at settlement. */
  pnl: number;
  /** Points lost (0 when a no-edge trade happened to win). */
  cost: number;
  severity: number;
  /** Edge vs your own fair value per unit (negative = on the wrong side). */
  edge: number;
  /** picked-off only: your fair value was on your side of the fill, so the AI simply knew more. */
  aiKnewMore?: boolean;
}

/** Your P&L on one trade at settlement. */
export const mocTradePnl = (t: MocTrade, trueSum: number) => (t.buyer === 0 ? trueSum - t.price : t.price - trueSum);

/**
 * Classify the trades that hurt you, using the fair value recorded at the time.
 *  - picked-off: an AI traded against your quote (byAi) and you lost at settlement. Cost = that loss. If your own
 *    fair value was on the right side of the fill (e.g. you sold above your fair), it was bad luck / better AI
 *    information, so severity is halved.
 *  - no-edge: you traded against an AI quote that was at or on the wrong side of your fair value (bought at/above,
 *    sold at/below). Cost = the settlement loss; if it won anyway it is flagged with cost 0.
 */
export function mocMistakes(trades: MocTrade[], trueSum: number): MocMistake[] {
  const out: MocMistake[] = [];
  for (const t of trades) {
    if (t.yourFair === undefined) continue;
    const pnl = mocTradePnl(t, trueSum);
    const edge = t.buyer === 0 ? t.yourFair - t.price : t.price - t.yourFair;
    if (t.byAi) {
      if (pnl < 0) {
        const aiKnewMore = edge > 0;
        out.push({ kind: "picked-off", trade: t, pnl, cost: -pnl, severity: aiKnewMore ? -pnl * 0.5 : -pnl, edge, aiKnewMore });
      }
    } else if (edge <= 0) {
      const cost = Math.max(0, -pnl);
      out.push({ kind: "no-edge", trade: t, pnl, cost, severity: cost + 0.1, edge });
    }
  }
  return out;
}
