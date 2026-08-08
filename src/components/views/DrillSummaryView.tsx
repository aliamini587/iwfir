"use client";

import * as React from "react";
import { useApp } from "@/lib/store";
import { useT, useLang } from "@/lib/i18n";
import { fmtNum, fmtClock } from "@/lib/format";
import { GlassCard, SectionHeading, StatTile } from "@/components/shared/primitives";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { Check } from "lucide-react";

export function DrillSummaryView() {
  const t = useT();
  const lang = useLang();
  const go = useApp((s) => s.go);
  const summary = useApp((s) => s.lastDrillSummary);
  const setDrillRpe = useApp((s) => s.setDrillRpe);
  const [rpe, setRpe] = React.useState(5);
  const [saved, setSaved] = React.useState(false);

  if (!summary) {
    return (
      <div className="mx-auto max-w-lg p-6">
        <GlassCard className="p-8 text-center text-sm text-muted-foreground">{t.noDataYet}</GlassCard>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-lg space-y-6 p-4 sm:p-6">
      <SectionHeading title={t.drillSummary.title} description={summary.techniqueName} />

      <div className="grid grid-cols-2 gap-3">
        <StatTile label={t.drillSummary.totalReps} value={fmtNum(summary.totalReps, lang)} />
        <StatTile label={t.drillSummary.validReps} value={fmtNum(summary.validReps, lang)} accent="cyan" />
        <StatTile label={t.drillSummary.avgFormScore} value={fmtNum(summary.averageFormScore, lang)} accent="emerald" />
        <StatTile label={t.drillSummary.duration} value={fmtClock(summary.durationSec, lang)} accent="violet" />
      </div>

      <GlassCard className="p-5">
        <h3 className="text-sm font-semibold">{t.drillSummary.rpeTitle}</h3>
        <p className="mt-1 text-xs text-muted-foreground">{t.drillSummary.rpeDesc}</p>
        <div className="mt-5 flex items-center gap-4">
          <Slider value={[rpe]} min={1} max={10} step={1} onValueChange={(v) => setRpe(v[0])} className="flex-1" />
          <span className="w-8 text-center text-lg font-bold tabular-nums text-emerald-300">{fmtNum(rpe, lang)}</span>
        </div>
        <Button
          onClick={() => {
            setDrillRpe(summary.id, rpe);
            setSaved(true);
          }}
          className="mt-4 gap-1.5"
          variant={saved ? "outline" : "default"}
        >
          {saved ? <Check className="h-4 w-4" /> : null}
          {t.drillSummary.rpeSave}
        </Button>
      </GlassCard>

      <div className="flex flex-wrap gap-3">
        <Button variant="outline" onClick={() => go("techniques")}>
          {t.drillSummary.backToTechniques}
        </Button>
        <Button variant="ghost" onClick={() => go("dashboard")}>
          {t.drillSummary.backToDashboard}
        </Button>
      </div>
    </div>
  );
}
