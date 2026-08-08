"use client";

import * as React from "react";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ReferenceLine,
  CartesianGrid,
} from "recharts";
import { useApp, useActiveUser } from "@/lib/store";
import { useT, useLang } from "@/lib/i18n";
import { fmtKg, fmtNum, fmtDate, fmtRelativeDays } from "@/lib/format";
import { GlassCard, Pill, SectionHeading, StatTile } from "@/components/shared/primitives";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { WEIGHT_HISTORY, weightCutAssessment } from "@/lib/mock";
import { FIXED_TODAY } from "@/lib/mock/seed";
import { AlertTriangle, Droplet, Scale } from "lucide-react";
import type { AthleteProfile, WeightLogEntry } from "@/lib/types";

const EMPTY_OVERLAY: WeightLogEntry[] = [];

export function WeightView() {
  const user = useActiveUser() as AthleteProfile | null;
  const t = useT();
  const lang = useLang();
  const overlay = useApp((s) => (user ? s.weightOverlay[user.id] ?? EMPTY_OVERLAY : EMPTY_OVERLAY));
  const logWeight = useApp((s) => s.logWeight);
  const [input, setInput] = React.useState("");
  const [justLogged, setJustLogged] = React.useState(false);

  if (!user || user.role !== "athlete") return null;

  const baseSeries = WEIGHT_HISTORY[user.id] ?? [];
  const combined: WeightLogEntry[] = [...baseSeries, ...overlay].sort((a, b) =>
    a.date < b.date ? -1 : 1
  );
  const assessment = weightCutAssessment(user.id);
  const chartData = combined.slice(-90).map((e) => ({
    date: fmtDate(e.date, "en"), // chart axis stays LTR/numeric on purpose — see note below
    weight: e.weightKg,
  }));

  function handleLog(e: React.FormEvent) {
    e.preventDefault();
    const val = Number(input);
    if (!user || !Number.isFinite(val) || val <= 0) return;
    logWeight(user.id, val);
    setInput("");
    setJustLogged(true);
    setTimeout(() => setJustLogged(false), 3000);
  }

  const recent = [...combined].reverse().slice(0, 6);

  return (
    <div className="space-y-6">
      <SectionHeading title={t.weight.title} description={t.weight.subtitle} />

      {assessment && assessment.riskLevel !== "safe" ? (
        <div
          className={`flex items-start gap-3 rounded-xl border p-4 text-sm ${
            assessment.riskLevel === "danger"
              ? "border-rose-400/30 bg-rose-400/10 text-rose-200"
              : "border-amber-400/30 bg-amber-400/10 text-amber-200"
          }`}
        >
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
          <p>{assessment.riskLevel === "danger" ? t.weight.dangerAlert : t.weight.watchAlert}</p>
        </div>
      ) : null}

      {assessment ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatTile
            label={t.weight.currentWeight}
            value={fmtKg(assessment.currentWeightKg, lang)}
            unit={t.weightUnit}
            icon={<Scale className="h-4 w-4" />}
          />
          <StatTile
            label={t.weight.gapToTarget}
            value={fmtKg(assessment.gapKg, lang)}
            unit={t.weightUnit}
            accent={assessment.riskLevel === "danger" ? "rose" : assessment.riskLevel === "watch" ? "amber" : "emerald"}
            hint={`${t.weight.targetWeight}: ${fmtNum(assessment.targetWeightKg, lang)} ${t.weightUnit}`}
          />
          <StatTile
            label={t.weight.daysToWeighIn}
            value={fmtNum(assessment.daysToWeighIn, lang)}
            unit={t.daysUnit}
          />
          <StatTile
            label={t.weight.dailyRate}
            value={fmtKg(assessment.dailyRateKg, lang, 2)}
            unit={`${t.weightUnit}/${t.daysUnit}`}
            accent={assessment.riskLevel === "danger" ? "rose" : "cyan"}
            hint={`${t.weight.safeMinWeight}: ${fmtNum(assessment.safeMinWeightKg, lang)} ${t.weightUnit}`}
          />
        </div>
      ) : null}

      <GlassCard className="p-5">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h3 className="text-sm font-semibold">{t.weight.chartTitle}</h3>
            <p className="text-xs text-muted-foreground">{t.weight.chartDesc}</p>
          </div>
          <Pill tone="emerald">{t.simulatedBadge}</Pill>
        </div>
        {/* Chart plotting stays LTR internally (numeric time series read the
            same direction regardless of UI language) while all surrounding
            labels/legend text remain Persian per spec §9. */}
        <div dir="ltr" className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={chartData} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
              <XAxis dataKey="date" stroke="rgba(255,255,255,0.35)" fontSize={11} tickLine={false} minTickGap={30} />
              <YAxis stroke="rgba(255,255,255,0.35)" fontSize={11} tickLine={false} domain={["dataMin - 1", "dataMax + 1"]} />
              <Tooltip
                contentStyle={{ background: "#111318", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 8, fontSize: 12 }}
                labelStyle={{ color: "#9ca3af" }}
              />
              {assessment ? (
                <ReferenceLine
                  y={assessment.targetWeightKg}
                  stroke="#34d399"
                  strokeDasharray="4 4"
                  label={{ value: `${assessment.targetWeightKg}kg`, position: "insideTopLeft", fill: "#34d399", fontSize: 11 }}
                />
              ) : null}
              <Line type="monotone" dataKey="weight" stroke="#22d3ee" strokeWidth={2} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </GlassCard>

      <div className="grid gap-4 lg:grid-cols-2">
        <GlassCard className="p-5">
          <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold">
            <Droplet className="h-4 w-4 text-cyan-300" />
            {t.weight.hydrationTitle}
          </h3>
          {assessment ? (
            <ul className="space-y-2 text-sm text-muted-foreground">
              {assessment.hydrationProtocol.map((line, i) => (
                <li key={i} className="flex items-start gap-2">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-cyan-400" />
                  {line}
                </li>
              ))}
            </ul>
          ) : null}
        </GlassCard>

        <GlassCard className="p-5">
          <h3 className="mb-3 text-sm font-semibold">{t.weight.logTitle}</h3>
          <form onSubmit={handleLog} className="flex items-center gap-2">
            <Input
              type="number"
              inputMode="decimal"
              step="0.1"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={t.weight.logPlaceholder}
              aria-label={t.weight.logTitle}
              className="flex-1"
            />
            <Button type="submit" disabled={!input}>
              {t.weight.logSubmit}
            </Button>
          </form>
          {justLogged ? <p className="mt-2 text-xs text-emerald-400">{t.weight.logSuccess}</p> : null}

          <h4 className="mb-2 mt-5 text-xs font-medium uppercase tracking-wider text-muted-foreground">
            {t.weight.recentEntries}
          </h4>
          {recent.length === 0 ? (
            <p className="text-sm text-muted-foreground">{t.weight.noEntries}</p>
          ) : (
            <ul className="divide-y divide-white/5">
              {recent.map((entry, i) => (
                <li key={i} className="flex items-center justify-between py-2 text-sm">
                  <span className="text-muted-foreground">{fmtRelativeDays(entry.date, lang, FIXED_TODAY)}</span>
                  <span className="font-medium tabular-nums">{fmtKg(entry.weightKg, lang)} {t.weightUnit}</span>
                </li>
              ))}
            </ul>
          )}
        </GlassCard>
      </div>
    </div>
  );
}
