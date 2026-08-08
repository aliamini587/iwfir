"use client";

import * as React from "react";
import {
  ResponsiveContainer,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
} from "recharts";
import { useApp, useActiveUser } from "@/lib/store";
import { useT, useLang } from "@/lib/i18n";
import { fmtNum } from "@/lib/format";
import { GlassCard, SectionHeading } from "@/components/shared/primitives";
import { latestBattery, TEST_LABELS, NATIONAL_NORMS, ATHLETES, coachRosterIds, getAthlete } from "@/lib/mock";
import type { TestId } from "@/lib/types";
import { cn } from "@/lib/utils";

export function TestsView() {
  const user = useActiveUser();
  const t = useT();
  const lang = useLang();
  const focusAthleteId = useApp((s) => s.focusAthleteId);
  const setFocusAthlete = useApp((s) => s.setFocusAthlete);

  if (!user) return null;

  if (user.role === "federation") {
    return <NationalNormsTable />;
  }

  const pickerAthletes =
    user.role === "coach"
      ? coachRosterIds(user.id).map((id) => getAthlete(id)).filter(Boolean)
      : user.role === "doctor"
        ? ATHLETES
        : [];

  const targetId = user.role === "athlete" ? user.id : focusAthleteId ?? pickerAthletes[0]?.id ?? null;
  const battery = targetId ? latestBattery(targetId) : null;

  const radarData = battery
    ? battery.results.map((r) => ({ test: TEST_LABELS[r.testId].name, z: Math.round((r.zScore + 3) * 16.6) }))
    : [];

  return (
    <div className="space-y-6">
      <SectionHeading title={t.tests.title} description={t.tests.subtitle} />

      {pickerAthletes.length > 0 ? (
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs text-muted-foreground">{t.assistant.athletePickerLabel}:</span>
          {pickerAthletes.map((a) => (
            <button
              key={a!.id}
              onClick={() => setFocusAthlete(a!.id)}
              className={cn(
                "rounded-full border px-3 py-1 text-xs font-medium transition-colors",
                targetId === a!.id
                  ? "border-emerald-400/40 bg-emerald-400/10 text-emerald-200"
                  : "border-white/10 bg-white/5 text-muted-foreground hover:bg-white/10"
              )}
            >
              {a!.name}
            </button>
          ))}
        </div>
      ) : null}

      {!battery ? (
        <GlassCard className="p-8 text-center text-sm text-muted-foreground">{t.tests.noBattery}</GlassCard>
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          <GlassCard className="p-5">
            <h3 className="mb-3 text-sm font-semibold">{t.tests.radarTitle}</h3>
            <div dir="ltr" className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart data={radarData} outerRadius="75%">
                  <PolarGrid stroke="rgba(255,255,255,0.1)" />
                  <PolarAngleAxis dataKey="test" tick={{ fill: "rgba(255,255,255,0.55)", fontSize: 10 }} />
                  <PolarRadiusAxis domain={[0, 100]} tick={false} axisLine={false} />
                  <Radar dataKey="z" stroke="#34d399" fill="#34d399" fillOpacity={0.3} />
                </RadarChart>
              </ResponsiveContainer>
            </div>
          </GlassCard>

          <GlassCard className="overflow-hidden p-0">
            <p className="border-b border-white/10 px-4 py-3 text-xs font-medium uppercase tracking-wider text-muted-foreground">
              {t.tests.tableTitle}
            </p>
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-white/10 text-right text-xs text-muted-foreground">
                  <th className="px-4 py-2 font-medium">{t.tests.colTest}</th>
                  <th className="px-4 py-2 font-medium">{t.tests.colValue}</th>
                  <th className="px-4 py-2 font-medium">{t.tests.colZScore}</th>
                  <th className="px-4 py-2 font-medium">{t.tests.colPercentile}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {battery.results.map((r) => (
                  <tr key={r.testId}>
                    <td className="px-4 py-2.5">{TEST_LABELS[r.testId].name}</td>
                    <td className="px-4 py-2.5 tabular-nums">
                      {fmtNum(r.value, lang, 1)} {TEST_LABELS[r.testId].unit}
                    </td>
                    <td className="px-4 py-2.5 tabular-nums">{fmtNum(r.zScore, lang, 2)}</td>
                    <td className="px-4 py-2.5 tabular-nums">{fmtNum(r.percentile, lang)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </GlassCard>
        </div>
      )}
    </div>
  );
}

function NationalNormsTable() {
  const t = useT();
  const lang = useLang();
  const testIds = Object.keys(TEST_LABELS) as TestId[];

  return (
    <div className="space-y-6">
      <SectionHeading title={t.tests.title} description={t.tests.federationSubtitle} />
      <GlassCard className="overflow-hidden p-0">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-white/10 text-right text-xs text-muted-foreground">
              <th className="px-4 py-3 font-medium">{t.tests.colTest}</th>
              <th className="px-4 py-3 font-medium">{t.tests.nationalMean}</th>
              <th className="px-4 py-3 font-medium">{t.tests.nationalStdDev}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {testIds.map((id) => (
              <tr key={id}>
                <td className="px-4 py-3">{TEST_LABELS[id].name}</td>
                <td className="px-4 py-3 tabular-nums">
                  {fmtNum(NATIONAL_NORMS[id][0], lang, 1)} {TEST_LABELS[id].unit}
                </td>
                <td className="px-4 py-3 tabular-nums">{fmtNum(NATIONAL_NORMS[id][1], lang, 1)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </GlassCard>
    </div>
  );
}
