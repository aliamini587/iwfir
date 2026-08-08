"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { useApp } from "@/lib/store";
import { useT, useLang } from "@/lib/i18n";
import { fmtNum, scoreColor } from "@/lib/format";
import { GlassCard, Pill } from "@/components/shared/primitives";
import { Button } from "@/components/ui/button";
import { getTechnique } from "@/lib/wrestling/techniques";
import { Pause, Play, Square, AlertCircle } from "lucide-react";
import { cn } from "@/lib/utils";

const TEMPO_KEY = { fast: "tempoFast", good: "tempoGood", slow: "tempoSlow" } as const;
const DEPTH_KEY = { shallow: "depthShallow", good: "depthGood", deep: "depthDeep" } as const;

export function DrillView() {
  const router = useRouter();
  const t = useT();
  const lang = useLang();
  const drill = useApp((s) => s.drill);
  const tick = useApp((s) => s.tick);
  const startDrillEngine = useApp((s) => s.startDrillEngine);
  const pauseDrill = useApp((s) => s.pauseDrill);
  const resumeDrill = useApp((s) => s.resumeDrill);
  const endDrill = useApp((s) => s.endDrill);

  const technique = drill.config ? getTechnique(drill.config.techniqueId) : null;

  React.useEffect(() => {
    if (drill.status === "completed") {
      router.push("/drill/summary");
    }
  }, [drill.status, router]);

  React.useEffect(() => {
    if (drill.status !== "tracking" && drill.status !== "rest") return;
    const id = setInterval(() => tick(), 1000);
    return () => clearInterval(id);
  }, [drill.status, tick]);

  if (!drill.config || !technique) {
    return (
      <div className="mirror-gradient grid-bg flex min-h-screen items-center justify-center p-6">
        <GlassCard className="p-8 text-center text-sm text-muted-foreground">{t.noDataYet}</GlassCard>
      </div>
    );
  }

  return (
    <div className="mirror-gradient grid-bg flex min-h-screen flex-col">
      <header className="flex items-center justify-between px-4 py-4 sm:px-6">
        <div>
          <p className="text-sm font-semibold">{technique.name}</p>
          <p className="text-xs text-muted-foreground">
            {t.drill.set} {fmtNum(drill.currentSet, lang)} {t.drill.of} {fmtNum(drill.config.sets, lang)}
          </p>
        </div>
        <Button variant="ghost" size="sm" onClick={endDrill} className="gap-1.5 text-muted-foreground">
          <Square className="h-4 w-4" />
          {t.drill.end}
        </Button>
      </header>

      <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col items-center gap-6 px-4 pb-10 sm:px-6">
        <div className="relative aspect-video w-full overflow-hidden rounded-2xl border border-white/10 bg-black/40">
          <video src={technique.videoSrc} autoPlay muted loop className="h-full w-full object-cover opacity-70" />
          <div className="pointer-events-none absolute inset-0 grid-bg opacity-40" />
          {drill.status === "tracking" ? (
            <div className="pointer-events-none absolute inset-x-0 top-0 h-1 animate-scan bg-gradient-to-b from-emerald-400/60 to-transparent" />
          ) : null}
          <div className="absolute bottom-3 start-3 flex items-center gap-1.5 rounded-full bg-black/50 px-2.5 py-1 text-[10px] text-emerald-300 backdrop-blur">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-soft-pulse" />
            {t.simulatedBadge}
          </div>
        </div>
        <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
          <AlertCircle className="h-3.5 w-3.5" />
          {t.drill.cameraSimNote}
        </p>

        {drill.status === "rest" ? (
          <GlassCard className="w-full p-6 text-center">
            <p className="text-sm text-muted-foreground">{t.drill.resting}</p>
            <p className="mt-2 text-4xl font-bold tabular-nums text-cyan-300">{fmtNum(drill.restRemaining, lang)}</p>
          </GlassCard>
        ) : (
          <div className="grid w-full grid-cols-3 gap-3">
            <GlassCard className="p-4 text-center">
              <p className="text-xs text-muted-foreground">{t.drill.formScore}</p>
              <p className={cn("mt-1 text-2xl font-bold tabular-nums", scoreColor(drill.formScore))}>
                {fmtNum(drill.formScore, lang)}
              </p>
            </GlassCard>
            <GlassCard className="p-4 text-center">
              <p className="text-xs text-muted-foreground">{t.drill.tempo}</p>
              <p className="mt-1 text-2xl font-bold">{t.drill[TEMPO_KEY[drill.tempo]]}</p>
            </GlassCard>
            <GlassCard className="p-4 text-center">
              <p className="text-xs text-muted-foreground">{t.of} {fmtNum(drill.config.repsPerSet, lang)}</p>
              <p className="mt-1 text-2xl font-bold tabular-nums">{fmtNum(drill.repCount, lang)}</p>
            </GlassCard>
          </div>
        )}

        <GlassCard className="w-full p-4">
          <p className="text-sm">{drill.feedback}</p>
        </GlassCard>

        {drill.recentReps.length > 0 ? (
          <div className="w-full">
            <p className="mb-2 text-xs font-medium uppercase tracking-wider text-muted-foreground">
              {t.drill.recentReps}
            </p>
            <div className="flex flex-wrap gap-2">
              {drill.recentReps.map((r, i) => (
                <Pill key={`${drill.currentSet}-${r.repNumber}-${i}`} tone={r.valid ? "emerald" : "rose"}>
                  #{fmtNum(r.repNumber, lang)} · {fmtNum(r.formScore, lang)} · {t.drill[DEPTH_KEY[r.entryDepth]]}
                </Pill>
              ))}
            </div>
          </div>
        ) : null}

        <div className="mt-auto flex items-center gap-3">
          {drill.status === "ready" ? (
            <Button size="lg" onClick={startDrillEngine} className="gap-2">
              <Play className="h-4 w-4" />
              {t.drill.start}
            </Button>
          ) : drill.paused || drill.status === "rest" ? (
            <Button size="lg" onClick={resumeDrill} className="gap-2">
              <Play className="h-4 w-4" />
              {t.drill.resume}
            </Button>
          ) : (
            <Button size="lg" variant="outline" onClick={pauseDrill} className="gap-2">
              <Pause className="h-4 w-4" />
              {t.drill.pause}
            </Button>
          )}
        </div>
      </main>
    </div>
  );
}
