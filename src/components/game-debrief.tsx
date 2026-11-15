import { Panel } from "@/components/pit/game-kit";
import { guideOf } from "@/lib/guides";
import { metaOf } from "@/lib/game-meta";
import { LearnMoreCards, StrategyCards } from "@/components/game-review";

const H = "font-x mb-3 text-sm font-extrabold uppercase tracking-[0.1em] text-muted";

/** "How to play it right": the game's strategy points, any result-specific notes, and where to learn more. */
export function GameDebrief({ code, notes }: { code: string; notes?: string[] }) {
  const strategy = guideOf(code)?.strategy ?? [];
  const resources = metaOf(code)?.resources ?? [];
  const extra = notes ?? [];
  if (!strategy.length && !extra.length && !resources.length) return null;
  return (
    <Panel title="How to play it right">
      {extra.length > 0 && (
        <div>
          <h3 className={H}>From your game</h3>
          <ul className="space-y-2">
            {extra.map((n, i) => (
              <li key={i} className="rounded-[8px] bg-surface-2 px-4 py-3 text-base">
                {n}
              </li>
            ))}
          </ul>
        </div>
      )}
      {strategy.length > 0 && <StrategyCards code={code} />}
      {resources.length > 0 && (
        <div className={strategy.length || extra.length ? "border-t border-border pt-4" : undefined}>
          <h3 className={H}>Learn more</h3>
          <LearnMoreCards code={code} />
        </div>
      )}
    </Panel>
  );
}
