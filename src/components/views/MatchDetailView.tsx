"use client";

import * as React from "react";
import { useT, useLang } from "@/lib/i18n";
import { fmtNum, fmtPercent } from "@/lib/format";
import { GlassCard, Pill, SectionHeading } from "@/components/shared/primitives";
import { getMatch } from "@/lib/mock";
import { runMatchAnalysisPipeline, pipelineStageLabels, type PipelineStageResult } from "@/lib/sim/matchSimulation";
import type { Match, MatchState } from "@/lib/types";
import { CORNER_COLORS } from "@/lib/wrestling/rules";
import { ShieldAlert } from "lucide-react";
import { cn } from "@/lib/utils";

const OUTCOME_KEY: Record<Match["outcome"], string> = {
  decision: "outcomeDecision",
  technical_superiority: "outcomeTechnicalSuperiority",
  fall: "outcomeFall",
  injury_default: "outcomeInjuryDefault",
  disqualification: "outcomeDisqualification",
};

const STATE_KEY: Record<MatchState, string> = {
  standing: "stateStanding",
  par_terre: "stateParTerre",
  passive: "statePassive",
  injury_time: "statePassive",
};

export function MatchDetailView({ matchId }: { matchId: string }) {
  const t = useT();
  const lang = useLang();
  const stub = getMatch(matchId);

  const [stages, setStages] = React.useState<Record<string, PipelineStageResult>>({});
  const [result, setResult] = React.useState<Match | null>(null);
  const [running, setRunning] = React.useState(true);

  React.useEffect(() => {
    if (!stub) return;
    const controller = new AbortController();
    setRunning(true);
    setStages({});
    setResult(null);
    runMatchAnalysisPipeline(
      matchId,
      (stage) => setStages((prev) => ({ ...prev, [stage.id]: stage })),
      controller.signal
    ).then((r) => {
      setResult(r);
      setRunning(false);
    });
    return () => controller.abort();
  }, [matchId, stub]);

  if (!stub) {
    return <GlassCard className="p-8 text-center text-sm text-muted-foreground">{t.noDataYet}</GlassCard>;
  }

  const allStages = pipelineStageLabels();

  const stateCounts = stub.events.reduce<Record<string, number>>((acc, e) => {
    const key = STATE_KEY[e.state];
    acc[key] = (acc[key] ?? 0) + 1;
    return acc;
  }, {});
  const totalEvents = stub.events.length || 1;

  return (
    <div className="space-y-6">
      <SectionHeading
        eyebrow={stub.competitionName}
        title={`${t.match.vs} ${stub.opponentName}`}
      />

      <GlassCard className="p-5">
        <h3 className="mb-4 text-sm font-semibold">{t.match.pipelineTitle}</h3>
        <div className="space-y-3">
          {allStages.map((s) => {
            const done = stages[s.id];
            return (
              <div key={s.id}>
                <div className="mb-1 flex items-center justify-between text-xs">
                  <span className={done ? "text-foreground" : "text-muted-foreground"}>{s.label}</span>
                  {done ? (
                    <span className="tabular-nums text-emerald-300">
                      {fmtPercent(done.confidencePct, lang)} {t.match.confidence}
                    </span>
                  ) : running ? (
                    <span className="text-muted-foreground">{t.match.pipelineRunning}</span>
                  ) : null}
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/5">
                  <div
                    className={cn(
                      "h-full rounded-full bg-gradient-to-r from-emerald-400 to-cyan-400 transition-all duration-700",
                      done ? "w-full" : "w-0"
                    )}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </GlassCard>

      {result ? (
        <>
          <div className="grid gap-4 sm:grid-cols-2">
            <GlassCard className="p-5">
              <h3 className="mb-1 text-sm font-semibold">{t.match.resultTitle}</h3>
              <p className="text-2xl font-bold tabular-nums">
                {fmtNum(result.finalScoreFor, lang)}–{fmtNum(result.finalScoreAgainst, lang)}
              </p>
              <Pill tone={result.result === "win" ? "emerald" : "rose"} className="mt-2">
                {result.result === "win" ? t.match.win : t.match.loss} · {t.match[OUTCOME_KEY[result.outcome] as keyof typeof t.match]}
              </Pill>
            </GlassCard>

            <GlassCard className="p-5">
              <h3 className="mb-2 text-sm font-semibold">{t.match.timeInStateTitle}</h3>
              <div className="space-y-2">
                {Object.entries(stateCounts).map(([key, count]) => (
                  <div key={key}>
                    <div className="mb-1 flex justify-between text-xs text-muted-foreground">
                      <span>{t.match[key as keyof typeof t.match]}</span>
                      <span>{fmtPercent(Math.round((count / totalEvents) * 100), lang)}</span>
                    </div>
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/5">
                      <div
                        className="h-full rounded-full bg-cyan-400"
                        style={{ width: `${Math.round((count / totalEvents) * 100)}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </GlassCard>
          </div>

          <GlassCard className="p-5">
            <h3 className="mb-4 text-sm font-semibold">{t.match.timelineTitle}</h3>
            <ol className="space-y-2">
              {result.events.map((ev) => (
                <li key={ev.id} className="flex items-center gap-3 text-sm">
                  <span
                    className="h-2.5 w-2.5 shrink-0 rounded-full"
                    style={{ background: ev.corner === "red" ? CORNER_COLORS.red : CORNER_COLORS.blue }}
                  />
                  <span className="w-14 shrink-0 tabular-nums text-muted-foreground">
                    {fmtNum(Math.floor(ev.timeSec / 60), lang)}:{fmtNum(ev.timeSec % 60, lang).toString().padStart(2, "0")}
                  </span>
                  <span className="flex-1">
                    {ev.techniqueName} <span className="text-muted-foreground">(+{fmtNum(ev.points, lang)})</span>
                  </span>
                  <span className="text-xs text-muted-foreground">{fmtPercent(ev.confidencePct, lang)}</span>
                </li>
              ))}
            </ol>
          </GlassCard>

          <GlassCard className="p-5">
            <h3 className="mb-2 text-sm font-semibold">{t.match.heatmapTitle}</h3>
            <p className="mb-3 text-xs text-muted-foreground">{t.match.heatmapNote}</p>
            <MatHeatmap seed={result.id} />
          </GlassCard>

          {result.tags.length > 0 ? (
            <GlassCard className="p-5">
              <h3 className="mb-3 text-sm font-semibold">{t.match.tagsTitle}</h3>
              <div className="flex flex-wrap gap-2">
                {result.tags.map((tag, i) => (
                  <Pill key={i} tone="amber">
                    {tag}
                  </Pill>
                ))}
              </div>
            </GlassCard>
          ) : null}

          <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <ShieldAlert className="h-3.5 w-3.5" />
            {t.match.noJudgingNote}
          </p>
        </>
      ) : null}
    </div>
  );
}

/** Pure helper (not a component) — deterministic pseudo-heatmap cells from a match id. */
function heatmapCellsFor(seed: string): number[] {
  let h = 0;
  for (let i = 0; i < seed.length; i++) h = (h * 31 + seed.charCodeAt(i)) >>> 0;
  const cells: number[] = [];
  for (let i = 0; i < 25; i++) {
    h = (h * 1103515245 + 12345) >>> 0;
    cells.push((h % 100) / 100);
  }
  return cells;
}

function MatHeatmap({ seed }: { seed: string }) {
  const cells = heatmapCellsFor(seed);
  return (
    <div className="grid w-max grid-cols-5 gap-1">
      {cells.map((v, i) => (
        <div
          key={i}
          className="h-10 w-10 rounded sm:h-12 sm:w-12"
          style={{ background: `rgba(52, 211, 153, ${0.08 + v * 0.55})` }}
        />
      ))}
    </div>
  );
}
