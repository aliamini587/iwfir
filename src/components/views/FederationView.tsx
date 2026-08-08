"use client";

import { useT, useLang } from "@/lib/i18n";
import { fmtNum } from "@/lib/format";
import { GlassCard, Pill, SectionHeading } from "@/components/shared/primitives";
import { provinceAggregates, talentPool, getAthlete } from "@/lib/mock";
import { provinceLabel, styleLabel } from "@/lib/wrestling/labels";
import { Landmark, Trophy, ShieldCheck } from "lucide-react";

export function FederationView() {
  const t = useT();
  const lang = useLang();
  const aggregates = [...provinceAggregates()].sort((a, b) => b.athleteCount - a.athleteCount);
  const talents = talentPool();

  return (
    <div className="space-y-6">
      <SectionHeading title={t.federation.title} description={t.federation.subtitle} />

      <GlassCard className="overflow-hidden p-0">
        <div className="overflow-x-auto fancy-scroll">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-white/10 text-right text-xs uppercase tracking-wider text-muted-foreground">
                <th className="px-4 py-3 font-medium">{t.federation.colProvince}</th>
                <th className="px-4 py-3 font-medium">{t.federation.colAthletes}</th>
                <th className="px-4 py-3 font-medium">{t.federation.colDangerousCuts}</th>
                <th className="px-4 py-3 font-medium">{t.federation.colReadiness}</th>
                <th className="px-4 py-3 font-medium">{t.federation.colInjuries}</th>
                <th className="px-4 py-3 font-medium">{t.federation.colTalent}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {aggregates.map((row) => (
                <tr key={row.province} className="transition-colors hover:bg-white/5">
                  <td className="px-4 py-3 flex items-center gap-2">
                    <Landmark className="h-3.5 w-3.5 text-emerald-400" />
                    {provinceLabel(row.province)}
                  </td>
                  <td className="px-4 py-3 tabular-nums">{fmtNum(row.athleteCount, lang)}</td>
                  <td className="px-4 py-3">
                    {row.dangerousWeightCutCount > 0 ? (
                      <Pill tone="rose">{fmtNum(row.dangerousWeightCutCount, lang)}</Pill>
                    ) : (
                      <span className="text-xs text-muted-foreground">۰</span>
                    )}
                  </td>
                  <td className="px-4 py-3 tabular-nums">{fmtNum(row.avgReadiness, lang)}</td>
                  <td className="px-4 py-3 tabular-nums">{fmtNum(row.activeInjuryCount, lang)}</td>
                  <td className="px-4 py-3 tabular-nums">{fmtNum(row.talentCount, lang)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </GlassCard>

      <GlassCard className="p-5">
        <h3 className="mb-1 flex items-center gap-2 text-sm font-semibold">
          <Trophy className="h-4 w-4 text-amber-300" />
          {t.federation.talentPoolTitle}
        </h3>
        <p className="mb-4 text-xs text-muted-foreground">{t.federation.talentPoolDesc}</p>
        {talents.length === 0 ? (
          <p className="text-sm text-muted-foreground">{t.federation.noTalent}</p>
        ) : (
          <div className="grid gap-2 sm:grid-cols-2">
            {talents.map((tal) => {
              const athlete = getAthlete(tal.athleteId);
              if (!athlete) return null;
              return (
                <div key={tal.athleteId} className="flex items-center justify-between rounded-lg border border-white/10 bg-white/5 px-3 py-2">
                  <div>
                    <p className="text-sm font-medium">{athlete.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {styleLabel(athlete.style)} · {fmtNum(athlete.weightClassKg, lang)} {t.weightUnit}
                    </p>
                  </div>
                  <Pill tone="emerald">{fmtNum(tal.avgPercentile, lang)}٪</Pill>
                </div>
              );
            })}
          </div>
        )}
      </GlassCard>

      <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
        <ShieldCheck className="h-3.5 w-3.5" />
        {t.federation.aggregateOnlyNote}
      </p>
    </div>
  );
}
