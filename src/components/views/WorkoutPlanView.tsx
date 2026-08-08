"use client";

import { useActiveUser } from "@/lib/store";
import { useT } from "@/lib/i18n";
import { GlassCard, Pill, SectionHeading } from "@/components/shared/primitives";
import { sessionTypeLabel } from "@/lib/wrestling/labels";
import type { TrainingSessionType, AthleteProfile } from "@/lib/types";
import { Dumbbell } from "lucide-react";

const WEEK_TEMPLATE: { dayKey: string; type: TrainingSessionType; focusKey: string }[] = [
  { dayKey: "day_saturday", type: "technique", focusKey: "focusTakedownCombos" },
  { dayKey: "day_sunday", type: "randori", focusKey: "focusControlledRandori" },
  { dayKey: "day_monday", type: "conditioning", focusKey: "focusConditioning" },
  { dayKey: "day_tuesday", type: "technique", focusKey: "focusParTerre" },
  { dayKey: "day_wednesday", type: "strength", focusKey: "focusStrength" },
  { dayKey: "day_thursday", type: "randori", focusKey: "focusHighIntensityRandori" },
  { dayKey: "day_friday", type: "recovery", focusKey: "focusRecovery" },
];

const TYPE_TONE: Record<TrainingSessionType, "emerald" | "cyan" | "amber" | "rose"> = {
  technique: "emerald",
  randori: "rose",
  conditioning: "cyan",
  strength: "amber",
  recovery: "cyan",
};

export function WorkoutPlanView() {
  const user = useActiveUser() as AthleteProfile | null;
  const t = useT();

  if (!user || user.role !== "athlete") return null;

  return (
    <div className="space-y-6">
      <SectionHeading eyebrow={t.plan.weekLabel} title={t.plan.title} description={t.plan.subtitle} />

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {WEEK_TEMPLATE.map((day) => (
          <GlassCard key={day.dayKey} className="p-5">
            <div className="flex items-center justify-between">
              <p className="text-sm font-semibold">{t.plan[day.dayKey as keyof typeof t.plan]}</p>
              <span className="grid h-8 w-8 place-items-center rounded-lg bg-emerald-400/10 text-emerald-300 ring-1 ring-emerald-400/20">
                <Dumbbell className="h-4 w-4" />
              </span>
            </div>
            <Pill tone={TYPE_TONE[day.type]} className="mt-3">
              {sessionTypeLabel(day.type)}
            </Pill>
            <p className="mt-3 text-xs text-muted-foreground">
              {t.plan.focus}: {t.plan[day.focusKey as keyof typeof t.plan]}
            </p>
          </GlassCard>
        ))}
      </div>
    </div>
  );
}
