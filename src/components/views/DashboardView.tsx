"use client";

import * as React from "react";
import { useApp, useActiveUser } from "@/lib/store";
import { useT, useLang } from "@/lib/i18n";
import { fmtNum, fmtKg, riskColor } from "@/lib/format";
import { GlassCard, Pill, SectionHeading, StatusDot } from "@/components/shared/primitives";
import { Button } from "@/components/ui/button";
import {
  weightCutAssessment,
  latestReadiness,
  latestACWR,
  hasSufficientACWRHistory,
  MATCHES,
  isNewcomer,
} from "@/lib/mock";
import { styleLabel } from "@/lib/wrestling/labels";
import { Scale, Zap, Activity as ActivityIcon, Trophy, Swords, Video, ArrowLeft } from "lucide-react";
import type { AthleteProfile } from "@/lib/types";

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

export function DashboardView() {
  const user = useActiveUser() as AthleteProfile | null;
  const go = useApp((s) => s.go);
  const t = useT();
  const lang = useLang();

  if (!user || user.role !== "athlete") return null;

  const newcomer = isNewcomer(user.id);
  const cut = weightCutAssessment(user.id);
  const readiness = latestReadiness(user.id);
  const acwr = latestACWR(user.id);
  const hasACWR = hasSufficientACWRHistory(user.id);
  const matches = (MATCHES[user.id] ?? []).slice(0, 3);

  return (
    <div className="space-y-6">
      <SectionHeading
        eyebrow={`${styleLabel(user.style)} · ${fmtNum(user.weightClassKg, lang)} ${t.weightUnit}`}
        title={t.dashboard.greeting.replace("{name}", user.name)}
        description={t.dashboard.subtitle}
      />

      {newcomer ? (
        <GlassCard className="flex flex-col items-center gap-3 p-10 text-center">
          <span className="grid h-12 w-12 place-items-center rounded-full bg-cyan-400/10 text-cyan-300 ring-1 ring-cyan-400/20">
            <ActivityIcon className="h-6 w-6" />
          </span>
          <h3 className="text-base font-semibold">{t.dashboard.emptyStateTitle}</h3>
          <p className="max-w-md text-sm text-muted-foreground">{t.dashboard.emptyStateDesc}</p>
          <Button onClick={() => go("weight")} className="mt-2 gap-1.5">
            {t.dashboard.linkWeight}
            <ArrowLeft className="h-4 w-4 rtl:rotate-180" />
          </Button>
        </GlassCard>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <GlassCard className="p-5">
          <div className="flex items-center justify-between">
            <p className="text-xs uppercase tracking-wider text-muted-foreground">{t.dashboard.weightCardTitle}</p>
            <Scale className="h-4 w-4 text-emerald-400" />
          </div>
          {cut ? (
            <>
              <p className="mt-2 text-2xl font-semibold tabular-nums">{fmtKg(cut.currentWeightKg, lang)}</p>
              <p className="mt-1 text-xs text-muted-foreground">
                {fmtKg(cut.gapKg, lang)} {t.weightUnit} {t.dashboard.weightGap.replace("{kg}", fmtNum(cut.targetWeightKg, lang))}
              </p>
              <Pill
                tone={cut.riskLevel === "safe" ? "emerald" : cut.riskLevel === "watch" ? "amber" : "rose"}
                className="mt-3"
              >
                {cut.riskLevel === "safe" ? t.dashboard.weightSafe : cut.riskLevel === "watch" ? t.dashboard.weightWatch : t.dashboard.weightDanger}
              </Pill>
            </>
          ) : (
            <p className="mt-4 text-sm text-muted-foreground">{t.noDataYet}</p>
          )}
        </GlassCard>

        <GlassCard className="p-5">
          <div className="flex items-center justify-between">
            <p className="text-xs uppercase tracking-wider text-muted-foreground">{t.dashboard.readinessCardTitle}</p>
            <Zap className="h-4 w-4 text-cyan-300" />
          </div>
          {readiness !== null ? (
            <p className="mt-2 text-2xl font-semibold tabular-nums text-cyan-300">{fmtNum(readiness, lang)}</p>
          ) : (
            <p className="mt-4 text-sm text-muted-foreground">{t.dashboard.readinessNoData}</p>
          )}
        </GlassCard>

        <GlassCard className="p-5">
          <div className="flex items-center justify-between">
            <p className="text-xs uppercase tracking-wider text-muted-foreground">{t.dashboard.loadCardTitle}</p>
            <ActivityIcon className="h-4 w-4 text-amber-300" />
          </div>
          {hasACWR && acwr ? (
            <>
              <p className="mt-2 text-2xl font-semibold tabular-nums">{fmtNum(acwr.ratio, lang, 2)}</p>
              <Pill tone={ZONE_TONE[acwr.zone]} className="mt-3">
                <StatusDot tone={ZONE_TONE[acwr.zone]} />
                {ZONE_LABEL_FA[acwr.zone]}
              </Pill>
            </>
          ) : (
            <p className="mt-4 text-sm text-muted-foreground">{t.dashboard.loadInsufficientData}</p>
          )}
        </GlassCard>

        <GlassCard className="p-5">
          <div className="flex items-center justify-between">
            <p className="text-xs uppercase tracking-wider text-muted-foreground">{t.dashboard.nextMatchCardTitle}</p>
            <Trophy className="h-4 w-4 text-violet-300" />
          </div>
          {cut ? (
            <>
              <p className="mt-2 text-2xl font-semibold tabular-nums">{fmtNum(cut.daysToWeighIn, lang)}</p>
              <p className="mt-1 text-xs text-muted-foreground">{t.dashboard.daysToWeighIn}</p>
            </>
          ) : (
            <p className="mt-4 text-sm text-muted-foreground">{t.noDataYet}</p>
          )}
        </GlassCard>
      </div>

      <div>
        <h3 className="mb-3 text-xs font-medium uppercase tracking-[0.14em] text-emerald-400">
          {t.dashboard.quickLinks}
        </h3>
        <div className="grid gap-3 sm:grid-cols-3">
          <QuickLink icon={<Scale className="h-4 w-4" />} label={t.dashboard.linkWeight} onClick={() => go("weight")} />
          <QuickLink icon={<Swords className="h-4 w-4" />} label={t.dashboard.linkTechniques} onClick={() => go("techniques")} />
          <QuickLink icon={<Video className="h-4 w-4" />} label={t.dashboard.linkMatch} onClick={() => go("match")} />
        </div>
      </div>

      {!newcomer ? (
        <div>
          <h3 className="mb-3 text-xs font-medium uppercase tracking-[0.14em] text-emerald-400">
            {t.dashboard.recentMatches}
          </h3>
          {matches.length === 0 ? (
            <GlassCard className="p-6 text-center text-sm text-muted-foreground">{t.dashboard.noMatches}</GlassCard>
          ) : (
            <div className="space-y-2">
              {matches.map((m) => (
                <button key={m.id} onClick={() => go("match")} className="block w-full text-right">
                  <GlassCard className="flex items-center justify-between gap-3 p-4 transition-colors hover:border-emerald-400/30">
                    <div>
                      <p className="text-sm font-medium">{m.competitionName}</p>
                      <p className="mt-0.5 text-xs text-muted-foreground">در برابر {m.opponentName}</p>
                    </div>
                    <Pill tone={m.result === "win" ? "emerald" : "rose"}>
                      {m.result === "win" ? "برد" : "باخت"} {fmtNum(m.finalScoreFor, lang)}-{fmtNum(m.finalScoreAgainst, lang)}
                    </Pill>
                  </GlassCard>
                </button>
              ))}
            </div>
          )}
        </div>
      ) : null}
    </div>
  );
}

function QuickLink({ icon, label, onClick }: { icon: React.ReactNode; label: string; onClick: () => void }) {
  return (
    <button onClick={onClick} className="text-right">
      <GlassCard className="flex items-center gap-3 p-4 transition-colors hover:border-emerald-400/30">
        <span className="grid h-9 w-9 place-items-center rounded-lg bg-emerald-400/10 text-emerald-300 ring-1 ring-emerald-400/20">
          {icon}
        </span>
        <span className="text-sm font-medium">{label}</span>
      </GlassCard>
    </button>
  );
}
