"use client";

import * as React from "react";
import { useApp, useActiveUser } from "@/lib/store";
import { useT, useLang } from "@/lib/i18n";
import { fmtNum } from "@/lib/format";
import { GlassCard, Pill, SectionHeading, StatTile } from "@/components/shared/primitives";
import { Button } from "@/components/ui/button";
import { recognizeFood, dailyCalorieTargetKcal } from "@/lib/sim/nutritionSimulation";
import { MEAL_HISTORY, todayMeals as mockTodayMeals } from "@/lib/mock/nutritionHistory";
import { FIXED_TODAY } from "@/lib/mock/seed";
import type { AthleteProfile, MealLogEntry, MealType, FoodRecognitionResult } from "@/lib/types";
import {
  Camera,
  Flame,
  Drumstick,
  Wheat,
  Droplet,
  Loader2,
  CheckCircle2,
  AlertCircle,
  Utensils,
  ImageOff,
} from "lucide-react";

const EMPTY_MEALS: MealLogEntry[] = [];

function isSameDay(iso: string, todayStr: string): boolean {
  return iso.slice(0, 10) === todayStr;
}

function inferMealType(date = new Date()): MealType {
  const h = date.getHours();
  if (h < 10) return "breakfast";
  if (h < 14) return "lunch";
  if (h < 18) return "snack";
  return "dinner";
}

export function NutritionView() {
  const user = useActiveUser() as AthleteProfile | null;
  const t = useT();
  const lang = useLang();
  const overlay = useApp((s) => (user ? s.nutritionOverlay[user.id] ?? EMPTY_MEALS : EMPTY_MEALS));
  const logMeal = useApp((s) => s.logMeal);

  const fileInputRef = React.useRef<HTMLInputElement>(null);
  const [status, setStatus] = React.useState<"idle" | "analyzing" | "done" | "error">("idle");
  const [result, setResult] = React.useState<FoodRecognitionResult | null>(null);
  const [saved, setSaved] = React.useState(false);

  if (!user || user.role !== "athlete") return null;

  // Combine mock history (deterministic) with user-logged overlay (live)
  const baseMeals = MEAL_HISTORY[user.id] ?? [];
  const combined: MealLogEntry[] = [...baseMeals, ...overlay]
    .sort((a, b) => (a.date < b.date ? -1 : 1));

  const todayStr = FIXED_TODAY.slice(0, 10);

  // Meals logged today
  const todayList = combined.filter((m) => isSameDay(m.date, todayStr)).reverse();
  const recentMeals = combined.slice().reverse().slice(0, 10);

  const todayCalories = todayList.reduce((s, m) => s + m.caloriesKcal, 0);
  const todayProtein = todayList.reduce((s, m) => s + m.proteinG, 0);
  const todayCarbs = todayList.reduce((s, m) => s + m.carbsG, 0);
  const todayFat = todayList.reduce((s, m) => s + m.fatG, 0);

  const target = dailyCalorieTargetKcal();
  const remaining = Math.max(0, target - todayCalories);

  async function handleFile(file: File) {
    if (!file.type.startsWith("image/")) return;
    setResult(null);
    setSaved(false);
    setStatus("analyzing");
    const r = await recognizeFood(file, (s) => setStatus(s));
    if (r) {
      setResult(r);
      setStatus("done");
    } else {
      setStatus("error");
    }
  }

  function onInputChange(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    if (f) handleFile(f);
    e.target.value = ""; // allow re-selecting the same file
  }

  function handleSave() {
    if (!result || !user) return;
    logMeal(user.id, {
      mealType: inferMealType(),
      foodName: result.foodName,
      portionG: result.portionG,
      caloriesKcal: result.caloriesKcal,
      proteinG: result.proteinG,
      carbsG: result.carbsG,
      fatG: result.fatG,
      confidencePct: result.confidencePct,
      photoPreviewUrl: result.previewUrl,
    });
    setSaved(true);
    setResult(null);
    setStatus("idle");
    setTimeout(() => setSaved(false), 3000);
  }

  const mealTypeLabel: Record<MealType, string> = {
    breakfast: t.nutrition.breakfast,
    lunch: t.nutrition.lunch,
    dinner: t.nutrition.dinner,
    snack: t.nutrition.snack,
  };

  return (
    <div className="space-y-6">
      <SectionHeading title={t.nutrition.title} description={t.nutrition.subtitle} />

      {/* Daily summary */}
      <div>
        <h3 className="mb-3 text-xs font-medium uppercase tracking-[0.14em] text-emerald-400">
          {t.nutrition.dailyTitle}
        </h3>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatTile
            label={t.nutrition.caloriesLabel}
            value={fmtNum(todayCalories, lang)}
            unit={t.nutrition.kcalUnit}
            icon={<Flame className="h-4 w-4" />}
            accent="amber"
            hint={`${t.nutrition.targetLabel}: ${fmtNum(target, lang)} · ${t.nutrition.remainingLabel}: ${fmtNum(remaining, lang)}`}
          />
          <StatTile
            label={t.nutrition.proteinLabel}
            value={fmtNum(Math.round(todayProtein), lang)}
            unit={t.nutrition.gramsUnit}
            icon={<Drumstick className="h-4 w-4" />}
            accent="emerald"
          />
          <StatTile
            label={t.nutrition.carbsLabel}
            value={fmtNum(Math.round(todayCarbs), lang)}
            unit={t.nutrition.gramsUnit}
            icon={<Wheat className="h-4 w-4" />}
            accent="cyan"
          />
          <StatTile
            label={t.nutrition.fatLabel}
            value={fmtNum(Math.round(todayFat), lang)}
            unit={t.nutrition.gramsUnit}
            icon={<Droplet className="h-4 w-4" />}
            accent="violet"
          />
        </div>
      </div>

      {/* Upload + recognition */}
      <GlassCard className="p-5">
        <div className="mb-3 flex items-center justify-between">
          <h3 className="text-sm font-semibold">{t.nutrition.uploadTitle}</h3>
          <Pill tone="emerald">{t.simulatedBadge}</Pill>
        </div>

        {/* Hidden file input */}
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={onInputChange}
          className="hidden"
        />

        {/* Dropzone / select button */}
        {status !== "analyzing" ? (
          <button
            onClick={() => fileInputRef.current?.click()}
            className="flex w-full flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-white/15 bg-white/5 px-6 py-10 text-center transition-colors hover:border-emerald-400/40 hover:bg-white/10"
          >
            <span className="grid h-12 w-12 place-items-center rounded-full bg-emerald-400/10 text-emerald-300 ring-1 ring-emerald-400/20">
              <Camera className="h-6 w-6" />
            </span>
            <span className="text-sm text-muted-foreground">{t.nutrition.uploadHint}</span>
            <span className="rounded-lg bg-emerald-400/10 px-4 py-1.5 text-xs font-medium text-emerald-300 ring-1 ring-emerald-400/20">
              {t.nutrition.uploadButton}
            </span>
          </button>
        ) : (
          <div className="flex flex-col items-center justify-center gap-3 rounded-xl border border-white/10 bg-white/5 px-6 py-12">
            <Loader2 className="h-8 w-8 animate-spin text-emerald-300" />
            <p className="text-sm text-muted-foreground">{t.nutrition.analyzing}</p>
          </div>
        )}

        {/* Error state */}
        {status === "error" ? (
          <div className="mt-4 flex items-center gap-2 rounded-lg border border-rose-400/30 bg-rose-400/10 p-3 text-sm text-rose-200">
            <AlertCircle className="h-4 w-4 shrink-0" />
            {t.nutrition.analysisError}
          </div>
        ) : null}

        {/* Recognition result */}
        {result ? (
          <div className="mt-4 space-y-3">
            <h4 className="flex items-center gap-1.5 text-xs font-medium uppercase tracking-wider text-muted-foreground">
              <Utensils className="h-3.5 w-3.5" />
              {t.nutrition.resultTitle}
            </h4>
            <div className="flex gap-4">
              {result.previewUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={result.previewUrl}
                  alt={result.foodName}
                  className="h-24 w-24 shrink-0 rounded-lg object-cover ring-1 ring-white/10"
                />
              ) : (
                <div className="grid h-24 w-24 shrink-0 place-items-center rounded-lg bg-white/5 ring-1 ring-white/10">
                  <ImageOff className="h-6 w-6 text-muted-foreground" />
                </div>
              )}
              <div className="flex-1 space-y-2">
                <div className="flex items-center justify-between">
                  <p className="text-base font-semibold">{result.foodName}</p>
                  <Pill tone="cyan">{t.nutrition.confidence}: {fmtNum(result.confidencePct, lang)}٪</Pill>
                </div>
                <p className="text-xs text-muted-foreground">
                  {t.nutrition.portion}: {fmtNum(result.portionG, lang)} {t.nutrition.gramsUnit}
                </p>
                <div className="grid grid-cols-4 gap-2 text-center text-xs">
                  <div className="rounded-lg bg-amber-400/10 p-2">
                    <p className="font-semibold text-amber-300">{fmtNum(result.caloriesKcal, lang)}</p>
                    <p className="text-[10px] text-muted-foreground">{t.nutrition.kcalUnit}</p>
                  </div>
                  <div className="rounded-lg bg-emerald-400/10 p-2">
                    <p className="font-semibold text-emerald-300">{fmtNum(result.proteinG, lang)}</p>
                    <p className="text-[10px] text-muted-foreground">{t.nutrition.proteinLabel}</p>
                  </div>
                  <div className="rounded-lg bg-cyan-400/10 p-2">
                    <p className="font-semibold text-cyan-300">{fmtNum(result.carbsG, lang)}</p>
                    <p className="text-[10px] text-muted-foreground">{t.nutrition.carbsLabel}</p>
                  </div>
                  <div className="rounded-lg bg-violet-400/10 p-2">
                    <p className="font-semibold text-violet-300">{fmtNum(result.fatG, lang)}</p>
                    <p className="text-[10px] text-muted-foreground">{t.nutrition.fatLabel}</p>
                  </div>
                </div>
              </div>
            </div>
            <Button onClick={handleSave} className="w-full gap-2">
              <CheckCircle2 className="h-4 w-4" />
              {t.nutrition.saveMeal}
            </Button>
          </div>
        ) : null}

        {saved ? <p className="mt-3 text-xs text-emerald-400">{t.nutrition.saved}</p> : null}
      </GlassCard>

      {/* Today's meals */}
      <div>
        <h3 className="mb-3 text-xs font-medium uppercase tracking-[0.14em] text-emerald-400">
          {t.nutrition.historyTitle}
        </h3>
        {recentMeals.length === 0 ? (
          <GlassCard className="p-6 text-center text-sm text-muted-foreground">
            {t.nutrition.noMeals}
          </GlassCard>
        ) : (
          <div className="space-y-2">
            {recentMeals.map((m) => (
              <GlassCard key={m.id} className="flex items-center gap-3 p-3">
                {m.photoPreviewUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={m.photoPreviewUrl}
                    alt={m.foodName}
                    className="h-12 w-12 shrink-0 rounded-lg object-cover ring-1 ring-white/10"
                  />
                ) : (
                  <div className="grid h-12 w-12 shrink-0 place-items-center rounded-lg bg-white/5 ring-1 ring-white/10">
                    <Utensils className="h-5 w-5 text-muted-foreground" />
                  </div>
                )}
                <div className="flex-1">
                  <p className="text-sm font-medium">{m.foodName}</p>
                  <p className="text-xs text-muted-foreground">
                    {mealTypeLabel[m.mealType]} · {fmtNum(m.portionG, lang)} {t.nutrition.gramsUnit}
                  </p>
                </div>
                <div className="text-left">
                  <p className="text-sm font-semibold tabular-nums text-amber-300">
                    {fmtNum(m.caloriesKcal, lang)} {t.nutrition.kcalUnit}
                  </p>
                  <p className="text-[10px] text-muted-foreground">
                    P {fmtNum(m.proteinG, lang)} · C {fmtNum(m.carbsG, lang)} · F {fmtNum(m.fatG, lang)}
                  </p>
                </div>
              </GlassCard>
            ))}
          </div>
        )}
      </div>

      <p className="text-xs text-muted-foreground">{t.nutrition.simulatedNote}</p>
    </div>
  );
}
