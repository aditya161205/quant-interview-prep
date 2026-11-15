import { metaOf, type FirmLink } from "@/lib/game-meta";
import { cn } from "@/lib/utils";

const LABEL: Record<FirmLink["relation"], string> = { asked: "Asked at", trains: "Trains with" };

/** Firm names linked to a game, as small plates that open the public source. Renders nothing when there are none. */
export function FirmPlates({ code, onDark, className }: { code: string; onDark?: boolean; className?: string }) {
  const firms = metaOf(code)?.firms ?? [];
  if (!firms.length) return null;
  const groups = (["asked", "trains"] as const)
    .map((relation) => ({ relation, items: firms.filter((f) => f.relation === relation) }))
    .filter((g) => g.items.length);
  return (
    <div className={cn("space-y-1.5", className)}>
      {groups.map((g) => (
        <p key={g.relation} className="flex flex-wrap items-center gap-1.5">
          <span className={cn("text-[0.6875rem] font-bold uppercase tracking-[0.08em]", onDark ? "opacity-75" : "text-muted")}>{LABEL[g.relation]}</span>
          {g.items.map((f) => (
            <a
              key={f.name}
              href={f.source}
              target="_blank"
              rel="noopener noreferrer"
              title={`${f.name}: open source`}
              className={cn(
                "relative z-10 rounded-[4px] px-2 py-0.5 text-xs font-bold transition",
                onDark ? "bg-white text-[#0c6b45] hover:bg-white/85" : "bg-surface-2 text-foreground hover:bg-border",
              )}
            >
              {f.name}
            </a>
          ))}
        </p>
      ))}
    </div>
  );
}
