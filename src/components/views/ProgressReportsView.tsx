"use client";

import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid } from "recharts";
import { useApp, useActiveUser } from "@/lib/store";
import { useT, useLang } from "@/lib/i18n";
import { fmtNum, fmtDate } from "@/lib/format";
import { GlassCard, Pill, SectionHeading } from "@/components/shared/primitives";
import { Button } from "@/components/ui/button";
import { WEIGHT_HISTORY, acwrSeries, hasSufficientACWRHistory, latestBattery, TEST_LABELS } from "@/lib/mock";
import type { AthleteProfile } from "@/lib/types";
import { ArrowLeft } from "lucide-react";

export function ProgressReportsView() {
  const user = useActiveUser() as AthleteProfile | null;
  const go = useApp((s) => s.go);
  const t = useT();
  const lang = useLang();

  if (!user || user.role !== "athlete") return null;

  const weightData = (WEIGHT_HISTORY[user.id] ?? []).slice(-90).map((e) => ({
    date: fmtDate(e.date, "en"),
    weight: e.weightKg,
  }));
  const hasACWR = hasSufficientACWRHistory(user.id);
  const acwrData = hasACWR
    ? acwrSeries(user.id).map((p) => ({ date: fmtDate(p.date, "en"), ratio: p.ratio }))
    : [];
  const battery = latestBattery(user.id);

  return (
    <div className="space-y-6">
      <SectionHeading title={t.reports.title} description={t.reports.subtitle} />

      <GlassCard className="p-5">
        <h3 className="mb-3 text-sm font-semibold">{t.reports.weightTrend}</h3>
        <div dir="ltr" className="h-56 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={weightData} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
              <XAxis dataKey="date" stroke="rgba(255,255,255,0.35)" fontSize={11} tickLine={false} minTickGap={30} />
              <YAxis stroke="rgba(255,255,255,0.35)" fontSize={11} tickLine={false} domain={["dataMin - 1", "dataMax + 1"]} />
              <Tooltip contentStyle={{ background: "#111318", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 8, fontSize: 12 }} />
              <Line type="monotone" dataKey="weight" stroke="#22d3ee" strokeWidth={2} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </GlassCard>

      <GlassCard className="p-5">
        <h3 className="mb-3 text-sm font-semibold">{t.reports.loadTrend}</h3>
        {!hasACWR ? (
          <p className="py-8 text-center text-sm text-muted-foreground">{t.dashboard.loadInsufficientData}</p>
        ) : (
          <div dir="ltr" className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={acwrData} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
                <XAxis dataKey="date" stroke="rgba(255,255,255,0.35)" fontSize={11} tickLine={false} minTickGap={30} />
                <YAxis stroke="rgba(255,255,255,0.35)" fontSize={11} tickLine={false} />
                <Tooltip contentStyle={{ background: "#111318", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 8, fontSize: 12 }} />
                <Line type="monotone" dataKey="ratio" stroke="#34d399" strokeWidth={2} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        )}
      </GlassCard>

      <GlassCard className="p-5">
        <div className="mb-3 flex items-center justify-between">
          <h3 className="text-sm font-semibold">{t.reports.testSummary}</h3>
          <Button variant="ghost" size="sm" onClick={() => go("tests")} className="gap-1.5 text-xs">
            {t.reports.viewFullTests}
            <ArrowLeft className="h-3.5 w-3.5 rtl:rotate-180" />
          </Button>
        </div>
        {!battery ? (
          <p className="text-sm text-muted-foreground">{t.noDataYet}</p>
        ) : (
          <div className="flex flex-wrap gap-2">
            {battery.results.map((r) => (
              <Pill key={r.testId} tone={r.percentile >= 70 ? "emerald" : r.percentile >= 40 ? "cyan" : "amber"}>
                {TEST_LABELS[r.testId].name} · {fmtNum(r.percentile, lang)}٪
              </Pill>
            ))}
          </div>
        )}
      </GlassCard>
    </div>
  );
}
