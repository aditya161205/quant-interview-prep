import { guide as ctg } from "./ctg";
import { guide as etf } from "./etf";
import { guide as pbt } from "./pbt";
import { guide as moc } from "./moc";
import { guide as arw } from "./arw";
import { guide as trn } from "./trn";
import { guide as fig } from "./fig";
import { guide as opt } from "./opt";
import { guide as auc } from "./auc";
import { guide as str } from "./str";
import { guide as pkr } from "./pkr";

/** Short, scannable help for one game. Each game's data lives in its own file. */
export type GameGuide = {
  /** 3-4 lines of at most ~12 words, shown in the Quick rules strip. */
  quickRules: string[];
  /** "How to play it right" bullets, shown after the game. */
  strategy: string[];
};

const GUIDES: Record<string, GameGuide> = {
  CTG: ctg,
  ETF: etf,
  PBT: pbt,
  MOC: moc,
  ARW: arw,
  TRN: trn,
  FIG: fig,
  OPT: opt,
  AUC: auc,
  STR: str,
  PKR: pkr,
};

export function guideOf(code: string): GameGuide | undefined {
  return GUIDES[code];
}
