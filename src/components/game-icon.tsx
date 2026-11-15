import { ArrowLeftRight, ChartCandlestick, ChartLine, ChartPie, Club, Dices, Gavel, Layers, Spade, Timer, Trophy, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

const TONES = { green: "bg-[#0c6b45] text-white", white: "bg-white text-[#0c6b45]", dark: "bg-[#1a1300] text-gold" };

const ICONS: Record<string, LucideIcon> = {
  CTG: Layers, // a stack of cards
  ETF: ChartPie, // a basket of holdings
  PBT: Dices,
  MOC: ChartCandlestick, // quoting a market on cards
  ARW: ArrowLeftRight,
  TRN: Trophy,
  FIG: Club,
  OPT: Timer, // options against the clock
  AUC: Gavel,
  STR: ChartLine, // payoff curves
  PKR: Spade,
};

/**
 * A game's logo: a rounded tile with its icon. `tone` picks the colours (green tile, or white tile for use on a
 * green or dark band); className sets size and layout only, since class order can't override colours here.
 */
export function GameIcon({ code, tone = "green", className }: { code: string; tone?: "green" | "white" | "dark"; className?: string }) {
  const Icon = ICONS[code] ?? Layers;
  return (
    <span
      title={code}
      role="img"
      aria-label={`${code} game`}
      className={cn("grid size-12 shrink-0 place-items-center rounded-xl", TONES[tone], className)}
    >
      <Icon className="size-[52%]" strokeWidth={2} aria-hidden />
    </span>
  );
}
