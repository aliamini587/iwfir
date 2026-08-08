"use client";

import { useActiveUser } from "@/lib/store";
import { useT, useLang } from "@/lib/i18n";
import { fmtNum, fmtPercent } from "@/lib/format";
import { GlassCard, Pill, SectionHeading, StatTile } from "@/components/shared/primitives";
import { BODY_COMPOSITION } from "@/lib/mock";
import type { AthleteProfile, BodyComposition } from "@/lib/types";
import { Scale, Droplet, Flame, Gauge } from "lucide-react";

const SEGMENT_KEYS: { key: keyof BodyComposition["segmentalData"]; labelKey: string }[] = [
  { key: "leftArm", labelKey: "segLeftArm" },
  { key: "rightArm", labelKey: "segRightArm" },
  { key: "trunk", labelKey: "segTrunk" },
  { key: "leftLeg", labelKey: "segLeftLeg" },
  { key: "rightLeg", labelKey: "segRightLeg" },
];

export function BodyCompositionView() {
  const user = useActiveUser() as AthleteProfile | null;
  const t = useT();
  const lang = useLang();

  if (!user || user.role !== "athlete") return null;
  const comp = BODY_COMPOSITION[user.id];

  return (
    <div className="space-y-6">
      <SectionHeading title={t.bodyComposition.title} description={t.bodyComposition.subtitle} />

      {!comp ? (
        <GlassCard className="p-8 text-center text-sm text-muted-foreground">{t.bodyComposition.noData}</GlassCard>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StatTile label={t.bodyComposition.bodyFat} value={fmtPercent(comp.bodyFatPercentage, lang)} icon={<Scale className="h-4 w-4" />} />
            <StatTile label={t.bodyComposition.muscleMass} value={fmtNum(comp.skeletalMuscleMass, lang, 1)} unit={t.weightUnit} accent="cyan" />
            <StatTile label={t.bodyComposition.bodyWater} value={fmtPercent(comp.totalBodyWater, lang)} icon={<Droplet className="h-4 w-4" />} accent="cyan" />
            <StatTile label={t.bodyComposition.bmr} value={fmtNum(comp.basalMetabolicRate, lang)} unit="kcal" icon={<Flame className="h-4 w-4" />} accent="amber" />
          </div>

          <GlassCard className="p-5">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="flex items-center gap-2 text-sm font-semibold">
                <Gauge className="h-4 w-4 text-emerald-300" />
                {t.bodyComposition.symmetryTitle}
              </h3>
              <Pill tone={comp.symmetryFlag === "normal" ? "emerald" : comp.symmetryFlag === "watch" ? "amber" : "rose"}>
                {comp.symmetryFlag === "normal" ? t.bodyComposition.symmetryNormal : comp.symmetryFlag === "watch" ? t.bodyComposition.symmetryWatch : t.bodyComposition.symmetryRisk}
              </Pill>
            </div>
            <p className="text-3xl font-bold tabular-nums">{fmtPercent(comp.symmetryScorePct, lang)}</p>
            <p className="mt-1 text-xs text-muted-foreground">{t.bodyComposition.symmetryScore}</p>
            <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-white/5">
              <div
                className={`h-full rounded-full ${comp.symmetryFlag === "normal" ? "bg-emerald-400" : comp.symmetryFlag === "watch" ? "bg-amber-400" : "bg-rose-400"}`}
                style={{ width: `${comp.symmetryScorePct}%` }}
              />
            </div>
          </GlassCard>

          <GlassCard className="p-5">
            <h3 className="mb-4 text-sm font-semibold">{t.bodyComposition.segmentsTitle}</h3>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
              {SEGMENT_KEYS.map(({ key, labelKey }) => {
                const seg = comp.segmentalData[key];
                return (
                  <div key={key} className="rounded-xl border border-white/10 bg-white/5 p-3">
                    <p className="text-xs font-medium text-muted-foreground">{t.bodyComposition[labelKey as keyof typeof t.bodyComposition]}</p>
                    <p className="mt-1.5 text-lg font-semibold tabular-nums">{fmtNum(seg.muscleMass, lang, 1)} {t.weightUnit}</p>
                    <p className="mt-1 text-[11px] text-muted-foreground">{seg.aiNote}</p>
                  </div>
                );
              })}
            </div>
          </GlassCard>
        </>
      )}
    </div>
  );
}
