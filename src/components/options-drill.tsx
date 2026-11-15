"use client";

import * as React from "react";
import { Check, Flag, RotateCcw, X } from "lucide-react";
import { fmt, isRight, makeQuestion, optionsReview, parseAnswer, type DrillLog, type DrillMiss, type Level, type TopicReview } from "@/lib/options-drill";
import { useRecordGame } from "@/store/practice-store";
import { useHideRulesWhile } from "@/components/how-to-play";
import { GameReview, type Mistake, type ReviewHeadline } from "@/components/game-review";
import { ActionPlate, DifficultyPicker, FinalBand, QuietButton, Scoreboard, Segmented, Stat, Ticket, TimerBar, ToggleRow, type Difficulty } from "@/components/pit/game-kit";
import { cn } from "@/lib/utils";

type Settings = { seconds: number; level: Level; penalty: boolean };
const DEFAULT_SETTINGS: Settings = { seconds: 120, level: 1, penalty: true };
/** Difficulty presets. Medium is today's default. Hard moves to the level 3 question set (rates, finer prices, boxes, bigger positions). */
const PRESETS: Record<Difficulty, Settings> = {
  easy: { seconds: 180, level: 1, penalty: false },
  medium: DEFAULT_SETTINGS,
  hard: { seconds: 60, level: 3, penalty: true },
};
type Log = DrillLog;

export function OptionsDrill() {
  const [settings, setSettings] = React.useState<Settings>(DEFAULT_SETTINGS);
  const [difficulty, setDifficulty] = React.useState<Difficulty>("medium");
  const [phase, setPhase] = React.useState<"intro" | "playing" | "over">("intro");
  const [logs, setLogs] = React.useState<Log[]>([]);
  useHideRulesWhile(phase === "playing");

  if (phase === "over") return <GameOver logs={logs} settings={settings} onAgain={() => setPhase("intro")} />;
  if (phase === "playing")
    return (
      <Playing
        settings={settings}
        onEnd={(l) => {
          setLogs(l);
          setPhase("over");
        }}
      />
    );
  return (
    <Ticket onStart={() => setPhase("playing")} startLabel="Start the clock">
      <DifficultyPicker
        value={difficulty}
        onChange={(d) => {
          setDifficulty(d);
          setSettings(PRESETS[d]);
        }}
        hint="Sets the clock, the question set and the wrong-answer penalty. Easy: 3 minutes, whole-dollar numbers, no penalty. Hard: 1 minute, rates and finer prices."
      />
      <Segmented label="Time" options={[60, 120, 180]} value={settings.seconds} onChange={(v) => setSettings({ ...settings, seconds: v })} suffix="s" />
      <Segmented label="Question set" options={[1, 2, 3] as Level[]} value={settings.level} onChange={(v) => setSettings({ ...settings, level: v })} />
      <ToggleRow label="Wrong answers cost a point" checked={settings.penalty} onChange={(v) => setSettings({ ...settings, penalty: v })} />
    </Ticket>
  );
}

const scoreOf = (logs: Log[], penalty: boolean) => logs.reduce((a, l) => a + (l.ok ? 1 : l.given !== null && penalty ? -1 : 0), 0);

/* ----------------------------------------------------------------- playing */

function Playing({ settings, onEnd }: { settings: Settings; onEnd: (logs: Log[]) => void }) {
  const [q, setQ] = React.useState(() => makeQuestion(settings.level));
  const [input, setInput] = React.useState("");
  const [logs, setLogs] = React.useState<Log[]>([]);
  const [left, setLeft] = React.useState(settings.seconds);
  const shownAt = React.useRef(0);
  const inputRef = React.useRef<HTMLInputElement>(null);
  // The clock reads these at the buzzer without restarting on every answer.
  const latest = React.useRef({ logs, onEnd });
  React.useEffect(() => {
    latest.current = { logs, onEnd };
  });

  React.useEffect(() => {
    shownAt.current = performance.now();
    inputRef.current?.focus();
  }, [q]);

  React.useEffect(() => {
    const end = Date.now() + settings.seconds * 1000;
    const id = window.setInterval(() => {
      const l = Math.max(0, (end - Date.now()) / 1000);
      setLeft(l);
      if (l <= 0) {
        window.clearInterval(id);
        latest.current.onEnd(latest.current.logs);
      }
    }, 100);
    return () => window.clearInterval(id);
  }, [settings.seconds]);

  const commit = (given: number | null) => {
    setLogs((l) => [...l, { q, given, ok: given !== null && isRight(q, given), ms: performance.now() - shownAt.current }]);
    setInput("");
    setQ(makeQuestion(settings.level, q.topic));
  };

  const parsed = parseAnswer(input);
  const last = logs[logs.length - 1];
  let streak = 0;
  for (let i = logs.length - 1; i >= 0 && logs[i].ok; i--) streak++;

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <Scoreboard
        cells={[
          { label: "Score", value: scoreOf(logs, settings.penalty), tone: "hot" },
          { label: "Correct", value: `${logs.filter((l) => l.ok).length}/${logs.length}` },
          { label: "Streak", value: streak, tone: streak >= 5 ? "good" : undefined },
        ]}
        aside={
          <QuietButton onClick={() => onEnd(logs)} className="text-white/70 hover:bg-white/10 hover:text-white">
            <Flag className="h-4 w-4" /> End
          </QuietButton>
        }
      />
      <TimerBar left={left} total={settings.seconds} label="Time left" />

      <section className="overflow-hidden rounded-2xl bg-surface shadow-(--shadow-card)">
        <div className="border-b-[3px] border-(--jacket-text) px-6 py-3">
          <span className="font-x text-xs font-extrabold uppercase tracking-[0.1em] text-muted">{q.topic}</span>
        </div>
        <div className="space-y-6 p-6 sm:p-8">
          <dl className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {q.facts.map((f) => (
              <div key={f.label} className="rounded-[6px] bg-surface-2 px-4 py-3">
                <dt className="text-[0.65rem] font-bold uppercase tracking-[0.1em] text-muted">{f.label}</dt>
                <dd className="font-xx mt-1 text-lg font-black tabular-nums">{f.value}</dd>
              </div>
            ))}
          </dl>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (parsed !== null) commit(parsed);
            }}
            className="space-y-3"
          >
            <label htmlFor="drill-answer" className="font-xx block text-2xl font-black">
              {q.ask}
            </label>
            <div className="flex gap-2">
              <input
                id="drill-answer"
                ref={inputRef}
                inputMode="decimal"
                autoComplete="off"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Escape") commit(null);
                }}
                className="font-xx h-16 min-w-0 flex-1 rounded-[6px] border-[1.5px] border-foreground bg-surface px-4 text-3xl font-black tabular-nums outline-none focus:ring-2 focus:ring-ring"
              />
              <ActionPlate tone="jacket" type="submit" disabled={parsed === null} label="Enter" className="min-w-28" />
            </div>
            <div className="flex items-center justify-between text-xs text-muted">
              <span>Enter to answer · Esc to skip</span>
              <button type="button" onClick={() => commit(null)} className="font-x font-extrabold uppercase tracking-[0.06em] hover:text-foreground">
                Skip
              </button>
            </div>
          </form>
        </div>
      </section>

      <div aria-live="polite" className="min-h-12">
        {last && <LastResult key={logs.length} log={last} />}
      </div>
    </div>
  );
}

function LastResult({ log }: { log: Log }) {
  const Icon = log.ok ? Check : X;
  return (
    <div className={cn("animate-pop flex items-start gap-3 rounded-[8px] px-4 py-3 text-sm", log.ok ? "bg-positive/12" : "bg-negative/12")}>
      <Icon className={cn("mt-0.5 h-4 w-4 shrink-0", log.ok ? "text-positive" : "text-negative")} strokeWidth={3} />
      <span>
        <strong>{log.ok ? "Right" : log.given === null ? "Skipped" : `You said ${fmt(log.given)}`}</strong>
        {!log.ok && (
          <>
            {" "}
            · answer {fmt(log.q.answer)} <span className="text-muted">· {log.q.why}</span>
          </>
        )}
      </span>
    </div>
  );
}

/* ---------------------------------------------------------------- game over */

function GameOver({ logs, settings, onAgain }: { logs: Log[]; settings: Settings; onAgain: () => void }) {
  useRecordGame();
  const right = logs.filter((l) => l.ok);
  const answered = logs.filter((l) => l.given !== null);
  const avg = right.length ? right.reduce((a, l) => a + l.ms, 0) / right.length / 1000 : null;
  let best = 0;
  let run = 0;
  for (const l of logs) {
    run = l.ok ? run + 1 : 0;
    best = Math.max(best, run);
  }

  const topics = new Map<string, { n: number; ok: number }>();
  for (const l of logs) {
    const t = topics.get(l.q.topic) ?? { n: 0, ok: 0 };
    t.n++;
    if (l.ok) t.ok++;
    topics.set(l.q.topic, t);
  }
  const { topics: missed, weakest } = optionsReview(logs, settings.penalty);
  const totalMisses = missed.reduce((a, t) => a + t.misses.length, 0);
  const mistakes: Mistake[] = missed.flatMap((t) => topicMistakes(t, settings.penalty));

  const headline: ReviewHeadline =
    weakest && totalMisses > 0
      ? {
          text: `Weakest topic: ${weakest.topic}`,
          detail: `${weakest.right} right of ${weakest.asked}${weakest.wrong ? `, ${weakest.wrong} wrong` : ""}${weakest.skipped ? `, ${weakest.skipped} skipped` : ""}. ${totalMisses} of ${logs.length} questions need another look; wrong answers come first below.`,
        }
      : { clean: true, text: logs.length ? "Clean sheet: every question right." : "No questions answered.", detail: logs.length ? `${right.length} of ${logs.length} right${avg !== null ? `, ${avg.toFixed(1)}s on average` : ""}.` : undefined };

  return (
    <GameReview
      code="OPT"
      headline={headline}
      mistakes={mistakes}
      top={
        <FinalBand
          title={`${right.length} right of ${logs.length}`}
          figure={scoreOf(logs, settings.penalty)}
          figureLabel={`Score · level ${settings.level}`}
          actions={<ActionPlate tone="jacket" onClick={onAgain} label="Go again" icon={<RotateCcw className="h-5 w-5" />} className="min-w-56" />}
        >
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            <Stat label="Accuracy" value={answered.length ? `${Math.round((right.length / answered.length) * 100)}%` : "—"} />
            <Stat label="Avg time (right)" value={avg !== null ? `${avg.toFixed(1)}s` : "—"} />
            <Stat label="Best streak" value={best} />
            <Stat label="Skipped" value={logs.length - answered.length} />
          </div>
          {topics.size > 0 && (
            <div className="flex flex-wrap gap-2">
              {[...topics].map(([t, s]) => (
                <span key={t} className="rounded-[4px] bg-surface-2 px-3 py-1.5 text-xs font-bold">
                  {t} <span className={cn("ml-1 tabular-nums", s.ok === s.n ? "text-positive" : s.ok === 0 ? "text-negative" : "text-muted")}>{s.ok}/{s.n}</span>
                </span>
              ))}
            </div>
          )}
        </FinalBand>
      }
      recap={
        logs.length
          ? {
              title: "Every question",
              children: (
                <ul className="divide-y divide-border">
                  {logs.map((l, i) => (
                    <li key={i} className="flex flex-wrap items-baseline gap-x-3 gap-y-1 py-2 text-sm">
                      <span className="font-x w-7 font-black tabular-nums text-muted">{i + 1}</span>
                      <span className="min-w-0 flex-1">
                        <span className="font-bold">{l.q.topic}</span> <span className="text-muted">{l.q.ask}</span>
                      </span>
                      <span className={cn("font-bold tabular-nums", l.ok ? "text-positive" : "text-negative")}>
                        {l.ok ? fmt(l.given!) : l.given === null ? "skipped" : `${fmt(l.given)} (${fmt(l.q.answer)})`}
                      </span>
                      <span className="tabular-nums text-muted">{(l.ms / 1000).toFixed(1)}s</span>
                    </li>
                  ))}
                </ul>
              ),
            }
          : undefined
      }
    />
  );
}

/* ------------------------------------------------------------ review cards */

const SHOWN_IN_TOPIC = 6;

function Working({ why }: { why: string }) {
  return (
    <div className="rounded-[8px] bg-surface-2 px-4 py-3">
      <p className="font-x text-sm font-extrabold uppercase tracking-[0.06em] text-muted">The working</p>
      <p className="mt-1 text-base font-bold leading-snug">{why}</p>
    </div>
  );
}

function QuestionFacts({ l }: { l: Log }) {
  return (
    <div className="space-y-2">
      <dl className="grid grid-cols-2 gap-2 sm:grid-cols-3">
        {l.q.facts.map((f) => (
          <div key={f.label} className="rounded-[6px] bg-surface-2 px-3 py-2">
            <dt className="text-sm text-muted">{f.label}</dt>
            <dd className="font-xx text-lg font-black tabular-nums">{f.value}</dd>
          </div>
        ))}
      </dl>
      <p className="font-xx text-lg font-black">{l.q.ask}</p>
    </div>
  );
}

const givenText = (l: Log) => (l.given === null ? "Skipped" : `You said ${fmt(l.given)}`);

/** Up to two misses in a topic get a card each; three or more share one card listing every question. */
function topicMistakes(t: TopicReview, penalty: boolean): Mistake[] {
  if (t.misses.length >= 3) {
    const shown = [...t.misses].sort((a, b) => Number(a.skipped) - Number(b.skipped)).slice(0, SHOWN_IN_TOPIC);
    const cost = t.cost;
    return [
      {
        id: `opt-topic-${t.topic}`,
        title: `${t.topic}: ${t.misses.length} of ${t.asked} missed`,
        severity: t.severity,
        costText: `−${cost} pts`,
        costNote: t.wrong ? `${t.wrong} wrong, ${t.skipped} skipped` : `${t.skipped} skipped`,
        visual: (
          <ul className="space-y-3">
            {shown.map((m: DrillMiss) => (
              <li key={m.n} className="space-y-2 rounded-[8px] border border-border p-3">
                <QuestionFacts l={m.log} />
                <p className="text-base font-bold">
                  <span className="text-negative">{m.skipped ? "Skipped" : `You said ${fmt(m.log.given!)}`}</span>
                  <span className="text-muted"> · </span>
                  <span className="text-positive">Answer {fmt(m.log.q.answer)}</span>
                </p>
                <Working why={m.log.q.why} />
              </li>
            ))}
            {t.misses.length > shown.length && <li className="text-sm text-muted">Showing the first {shown.length} of {t.misses.length}. Wrong answers are listed first.</li>}
          </ul>
        ),
      },
    ];
  }
  const rate = 1 - t.right / t.asked;
  return t.misses.map((m) => ({
    id: `opt-${m.n}`,
    title: `${m.log.q.topic}: ${m.skipped ? "skipped" : "wrong answer"}`,
    severity: (m.skipped ? 10 : 100) + rate * 10,
    costText: `−${m.skipped || !penalty ? 1 : 2} pt${m.skipped || !penalty ? "" : "s"}`,
    costNote: "vs a right answer",
    visual: (
      <div className="space-y-3">
        <QuestionFacts l={m.log} />
        <Working why={m.log.q.why} />
      </div>
    ),
    did: givenText(m.log),
    right: `Answer ${fmt(m.log.q.answer)}`,
  }));
}
