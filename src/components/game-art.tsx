import * as React from "react";
import { cn } from "@/lib/utils";

/**
 * A small line drawing of each game for its card: grey strokes, one accent (`--acc`, set by the card) and mono
 * labels. Drawn on a 240 × 112 grid. Decorative: the card's title says what the game is.
 */

const LINE = "var(--muted)";
const INK = "var(--foreground)";
const ACC = "var(--acc)";
const ACC_INK = "var(--acc-ink)";
const SOFT = "var(--surface-2)";

function T({ x, y, children, size = 10, fill = INK, anchor = "middle", bold = true }: { x: number; y: number; children: React.ReactNode; size?: number; fill?: string; anchor?: "start" | "middle" | "end"; bold?: boolean }) {
  return (
    <text x={x} y={y} fontSize={size} fill={fill} textAnchor={anchor} fontWeight={bold ? 700 : 500} dominantBaseline="central">
      {children}
    </text>
  );
}

/** A small caps caption, like the BID / ASK labels in a quote. */
const Cap = ({ x, y, children, anchor = "middle" }: { x: number; y: number; children: React.ReactNode; anchor?: "start" | "middle" | "end" }) => (
  <T x={x} y={y} size={8.5} fill={LINE} anchor={anchor}>
    {children}
  </T>
);

function Pill({ x, y, w, h = 20, children, on = false, size = 10 }: { x: number; y: number; w: number; h?: number; children: React.ReactNode; on?: boolean; size?: number }) {
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx={h / 2} fill={on ? ACC : "none"} stroke={on ? ACC : LINE} strokeWidth={1.5} />
      <T x={x + w / 2} y={y + h / 2} size={size} fill={on ? ACC_INK : INK}>
        {children}
      </T>
    </g>
  );
}

function Card({ x, y, w = 30, h = 42, children, hidden = false, on = false }: { x: number; y: number; w?: number; h?: number; children?: React.ReactNode; hidden?: boolean; on?: boolean }) {
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx={4} fill={on ? ACC : hidden ? SOFT : "none"} stroke={on ? ACC : LINE} strokeWidth={1.5} strokeDasharray={hidden ? "3 3" : undefined} />
      {children != null && (
        <T x={x + w / 2} y={y + h / 2} size={w < 24 ? 9 : 13} fill={on ? ACC_INK : hidden ? LINE : INK}>
          {children}
        </T>
      )}
    </g>
  );
}

const Die = ({ x, y, s = 32, pips, on = false, tilt = 0 }: { x: number; y: number; s?: number; pips: [number, number][]; on?: boolean; tilt?: number }) => (
  <g transform={`rotate(${tilt} ${x + s / 2} ${y + s / 2})`}>
    <rect x={x} y={y} width={s} height={s} rx={7} fill={on ? ACC : "none"} stroke={on ? ACC : LINE} strokeWidth={1.5} />
    {pips.map(([px, py], i) => (
      <circle key={i} cx={x + px * s} cy={y + py * s} r={s / 13} fill={on ? ACC_INK : INK} />
    ))}
  </g>
);

const Arrow = ({ cx, cy, right, color }: { cx: number; cy: number; right: boolean; color: string }) => {
  const d = right ? 1 : -1;
  return <path d={`M ${cx - 11 * d} ${cy} H ${cx + 11 * d} M ${cx + 4 * d} ${cy - 7} L ${cx + 11 * d} ${cy} L ${cx + 4 * d} ${cy + 7}`} fill="none" stroke={color} strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" />;
};

const SCENES: Record<string, React.ReactNode> = {
  // Card Trading Game: a hidden hand and the market on it.
  CTG: (
    <>
      <Card x={22} y={22}>7</Card>
      <Card x={58} y={22}>K</Card>
      <Card x={94} y={22} hidden>?</Card>
      <Cap x={77} y={80}>YOUR HAND</Cap>
      <Cap x={184} y={22}>MARKET</Cap>
      <Pill x={152} y={32} w={64}>42 @ 46</Pill>
      <Pill x={162} y={62} w={44} h={18} on size={9}>BUY 3</Pill>
    </>
  ),
  // ETF Arbitrage: the basket adds up to a fair value; the ETF quote is off it.
  ETF: (
    <>
      <Pill x={10} y={12} w={66} h={20} size={9}>A 24.10</Pill>
      <Pill x={10} y={42} w={66} h={20} size={9}>B 51.30</Pill>
      <Pill x={10} y={72} w={66} h={20} size={9}>C 25.80</Pill>
      <path d="M 80 22 Q 90 22 92 52 M 80 52 H 92 M 80 82 Q 90 82 92 52" fill="none" stroke={LINE} strokeWidth={1.5} />
      <rect x={96} y={38} width={52} height={28} rx={5} fill="none" stroke={LINE} strokeWidth={1.5} />
      <Cap x={122} y={30}>NAV</Cap>
      <T x={122} y={52} size={11}>101.20</T>
      <Cap x={194} y={30}>ETF</Cap>
      <Pill x={152} y={40} w={84} size={8.5}>100.6 @ 100.9</Pill>
      <Pill x={174} y={70} w={42} h={18} on size={9}>BUY</Pill>
    </>
  ),
  // Probability Betting: dice, the house's odds and a Kelly stake.
  PBT: (
    <>
      <Die x={22} y={30} pips={[[0.3, 0.3], [0.7, 0.7]]} tilt={-8} />
      <Die x={62} y={44} on pips={[[0.28, 0.28], [0.72, 0.28], [0.5, 0.5], [0.28, 0.72], [0.72, 0.72]]} tilt={10} />
      <Cap x={130} y={24} anchor="start">ODDS</Cap>
      <Pill x={128} y={32} w={50}>3 : 1</Pill>
      <T x={186} y={42} size={9} fill={LINE} anchor="start" bold={false}>fair 5:1</T>
      <Cap x={130} y={74} anchor="start">KELLY</Cap>
      <rect x={128} y={82} width={78} height={9} rx={4.5} fill="none" stroke={LINE} strokeWidth={1.5} />
      <rect x={128} y={82} width={26} height={9} rx={4.5} fill={ACC} />
      <T x={212} y={87} size={9} anchor="start">12%</T>
    </>
  ),
  // Market of Cards: eleven cards turning over, and a market on the total.
  MOC: (
    <>
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <Card key={i} x={14 + i * 20} y={20} w={16} h={22} hidden={i > 2}>
          {i <= 2 ? ["3", "9", "12"][i] : undefined}
        </Card>
      ))}
      {[0, 1, 2, 3, 4].map((i) => (
        <Card key={i} x={24 + i * 20} y={50} w={16} h={22} hidden />
      ))}
      <Cap x={67} y={88}>Σ OF 11</Cap>
      <Cap x={186} y={22}>TOTAL</Cap>
      <Pill x={154} y={32} w={64}>62 @ 66</Pill>
      {[0, 1, 2].map((i) => (
        <circle key={i} cx={156 + i * 20} cy={76} r={6} fill="none" stroke={LINE} strokeWidth={1.5} />
      ))}
      <circle cx={216} cy={76} r={6} fill={ACC} />
      <Cap x={186} y={94}>AI · AI · AI · YOU</Cap>
    </>
  ),
  // Arrow Game: follow the middle arrow, not its neighbours.
  ARW: (
    <>
      <Arrow cx={40} cy={50} right={false} color={LINE} />
      <Arrow cx={80} cy={50} right={false} color={LINE} />
      <rect x={102} y={32} width={36} height={36} rx={8} fill={ACC} />
      <Arrow cx={120} cy={50} right color={ACC_INK} />
      <Arrow cx={160} cy={50} right={false} color={LINE} />
      <Arrow cx={200} cy={50} right={false} color={LINE} />
      <Cap x={120} y={86}>FOLLOW THE MIDDLE</Cap>
    </>
  ),
  // Tournament Market: a four-team bracket and a price on the winner.
  TRN: (
    <>
      {["A", "B", "C", "D"].map((t, i) => (
        <Pill key={t} x={14} y={10 + i * 24} w={28} h={18} on={t === "A"} size={9}>
          {t}
        </Pill>
      ))}
      <path d="M 42 19 H 56 V 43 H 42 M 56 31 H 72 M 42 67 H 56 V 91 H 42 M 56 79 H 72 M 72 31 V 79 M 72 55 H 92" fill="none" stroke={LINE} strokeWidth={1.5} />
      <rect x={92} y={44} width={34} height={22} rx={5} fill="none" stroke={LINE} strokeWidth={1.5} strokeDasharray="3 3" />
      <T x={109} y={55} size={11} fill={LINE}>?</T>
      <Cap x={186} y={34}>P(A WINS)</Cap>
      <Pill x={158} y={44} w={56} on>0.42</Pill>
      <T x={186} y={82} size={9} fill={LINE} bold={false}>after round 1</T>
    </>
  ),
  // Figgie: four suits, one of them the goal.
  FIG: (
    <>
      {(
        [
          ["♠", "10", false],
          ["♣", "12", true],
          ["♥", "8", false],
          ["♦", "10", false],
        ] as const
      ).map(([suit, n, on], i) => (
        <g key={suit}>
          <T x={42 + i * 52} y={38} size={26} fill={on ? ACC : LINE}>
            {suit}
          </T>
          <Pill x={26 + i * 52} y={62} w={32} h={18} on={on} size={9}>
            {n}
          </Pill>
        </g>
      ))}
      <Cap x={120} y={98}>WHICH SUIT IS THE GOAL?</Cap>
    </>
  ),
  // Options Speed Drill: a stopwatch and parity.
  OPT: (
    <>
      <circle cx={56} cy={60} r={28} fill="none" stroke={LINE} strokeWidth={1.5} />
      <rect x={50} y={24} width={12} height={6} rx={2} fill={LINE} />
      <path d="M 56 60 L 56 40" stroke={INK} strokeWidth={2} strokeLinecap="round" />
      <path d="M 56 60 A 20 20 0 0 1 76 60" fill="none" stroke={ACC} strokeWidth={4} strokeLinecap="round" />
      <T x={56} y={102} size={9} fill={LINE}>0:42 LEFT</T>
      <Pill x={104} y={26} w={122} h={22} size={10}>C − P = S − K</Pill>
      <T x={165} y={66} size={10} fill={INK} bold={false}>straddle ≈ 0.8σS√T</T>
      <Pill x={136} y={80} w={58} h={18} on size={9}>Δ HEDGE</Pill>
    </>
  ),
  // Sealed-Bid Auction: everyone's estimates, the true value and a bid above it.
  AUC: (
    <>
      <path d="M 16 88 C 70 88 80 22 116 22 C 152 22 162 88 216 88" fill="none" stroke={LINE} strokeWidth={1.5} />
      <path d="M 16 88 H 224" stroke={LINE} strokeWidth={1.5} />
      <path d="M 116 18 V 88" stroke={INK} strokeWidth={1.5} strokeDasharray="3 3" />
      <Cap x={116} y={100}>VALUE</Cap>
      <path d="M 170 88 V 52" stroke={ACC} strokeWidth={2} />
      <circle cx={170} cy={88} r={4.5} fill={ACC} />
      <Pill x={146} y={30} w={48} h={18} on size={9}>BID 58</Pill>
      <Cap x={40} y={22}>ESTIMATES</Cap>
    </>
  ),
  // Options Strategies: an iron condor's payoff.
  STR: (
    <>
      <Cap x={16} y={14} anchor="start">PAYOFF</Cap>
      <path d="M 14 60 H 226" stroke={LINE} strokeWidth={1.5} strokeDasharray="3 3" />
      <path d="M 14 88 H 52 L 82 34 H 158 L 188 88 H 226" fill="none" stroke={ACC} strokeWidth={3} strokeLinejoin="round" />
      {[52, 82, 158, 188].map((x, i) => (
        <g key={x}>
          <path d={`M ${x} 94 V 100`} stroke={LINE} strokeWidth={1.5} />
          <T x={x} y={106} size={8.5} fill={LINE}>
            K{i + 1}
          </T>
        </g>
      ))}
      <Pill x={92} y={10} w={56} h={18} size={9}>Θ +  V −</Pill>
    </>
  ),
  // Poker: a hand, chips and the equity against the pot odds.
  PKR: (
    <>
      <Card x={30} y={26} w={34} h={48}>A♠</Card>
      <Card x={70} y={26} w={34} h={48} on>K♠</Card>
      {[0, 1, 2, 3].map((i) => (
        <ellipse key={i} cx={140} cy={78 - i * 8} rx={14} ry={5} fill={i === 3 ? ACC : "var(--surface)"} stroke={i === 3 ? ACC : LINE} strokeWidth={1.5} />
      ))}
      <Cap x={198} y={28}>EQUITY</Cap>
      <Pill x={176} y={38} w={44} on>62%</Pill>
      <T x={198} y={80} size={9} fill={LINE} bold={false}>pot odds 25%</T>
    </>
  ),
};

export function GameArt({ code, className }: { code: string; className?: string }) {
  const scene = SCENES[code];
  if (!scene) return null;
  return (
    <svg viewBox="0 0 240 112" aria-hidden focusable="false" className={cn("font-code", className)}>
      {scene}
    </svg>
  );
}
