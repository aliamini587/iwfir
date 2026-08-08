"use client";

import { useActiveUser } from "@/lib/store";
import { useT, useLang } from "@/lib/i18n";
import { fmtKg, fmtNum } from "@/lib/format";
import { GlassCard, Pill, SectionHeading, StatusDot } from "@/components/shared/primitives";
import {
  coachRosterIds,
  getAthlete,
  weightCutAssessment,
  latestReadiness,
  latestACWR,
  hasSufficientACWRHistory,
  activeInjury,
  FILLER_ATHLETE_NAMES,
} from "@/lib/mock";
import { styleLabel } from "@/lib/wrestling/labels";
import type { StaffProfile } from "@/lib/types";

const ZONE_LABEL_FA: Record<string, string> = {
  undertrained: "کم‌تمرینی",
  optimal: "بهینه",
  caution: "احتیاط",
  danger: "خطر",
};
const ZONE_TONE: Record<string, "emerald" | "cyan" | "amber" | "rose"> = {
  undertrained: "cyan",
  optimal: "emerald",
  caution: "amber",
  danger: "rose",
};

export function TeamView() {
  const user = useActiveUser() as StaffProfile | null;
  const t = useT();
  const lang = useLang();

  if (!user || user.role !== "coach") return null;

  const rosterIds = coachRosterIds(user.id);
  const filler = FILLER_ATHLETE_NAMES[user.id as "coach-1" | "coach-2"] ?? [];

  return (
    <div className="space-y-6">
      <SectionHeading title={t.team.title} description={t.team.subtitle} />

      <GlassCard className="overflow-hidden p-0">
        <div className="overflow-x-auto fancy-scroll">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-white/10 text-right text-xs uppercase tracking-wider text-muted-foreground">
                <th className="px-4 py-3 font-medium">{t.team.colAthlete}</th>
                <th className="px-4 py-3 font-medium">{t.team.colWeight}</th>
                <th className="px-4 py-3 font-medium">{t.team.colReadiness}</th>
                <th className="px-4 py-3 font-medium">{t.team.colLoad}</th>
                <th className="px-4 py-3 font-medium">{t.team.colInjury}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {rosterIds.map((id) => {
                const athlete = getAthlete(id);
                if (!athlete) return null;
                const cut = weightCutAssessment(id);
                const readiness = latestReadiness(id);
                const hasACWR = hasSufficientACWRHistory(id);
                const acwr = latestACWR(id);
                const injury = activeInjury(id);

                return (
                  <tr key={id} className="transition-colors hover:bg-white/5">
                    <td className="px-4 py-3">
                      <p className="font-medium">{athlete.name}</p>
                      <p className="text-xs text-muted-foreground">
                        {styleLabel(athlete.style)} · {fmtNum(athlete.weightClassKg, lang)} {t.weightUnit}
                      </p>
                    </td>
                    <td className="px-4 py-3">
                      {cut ? (
                        <Pill tone={cut.riskLevel === "safe" ? "emerald" : cut.riskLevel === "watch" ? "amber" : "rose"}>
                          {fmtKg(cut.currentWeightKg, lang)} {t.weightUnit}
                        </Pill>
                      ) : (
                        "—"
                      )}
                    </td>
                    <td className="px-4 py-3 tabular-nums">{readiness !== null ? fmtNum(readiness, lang) : "—"}</td>
                    <td className="px-4 py-3">
                      {hasACWR && acwr ? (
                        <Pill tone={ZONE_TONE[acwr.zone]}>
                          <StatusDot tone={ZONE_TONE[acwr.zone]} />
                          {ZONE_LABEL_FA[acwr.zone]}
                        </Pill>
                      ) : (
                        <span className="text-xs text-muted-foreground">{t.dashboard.loadInsufficientData}</span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      {injury ? (
                        <Pill tone={injury.status === "active" ? "rose" : "amber"}>
                          {injury.status === "active" ? t.team.injuryActive : t.team.injuryRtp}
                        </Pill>
                      ) : (
                        <span className="text-xs text-muted-foreground">{t.team.injuryNone}</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </GlassCard>

      {filler.length > 0 ? (
        <p className="text-xs text-muted-foreground">{t.team.moreAthletes.replace("{n}", fmtNum(filler.length, lang))}</p>
      ) : null}
      <p className="text-xs text-muted-foreground">{t.team.confidentialNote}</p>
    </div>
  );
}
