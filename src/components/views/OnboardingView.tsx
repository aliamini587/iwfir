"use client";

import * as React from "react";
import { useApp } from "@/lib/store";
import { useT, useLang } from "@/lib/i18n";
import { fmtNum } from "@/lib/format";
import { GlassCard } from "@/components/shared/primitives";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import { ATHLETE_IDS } from "@/lib/mock";
import { weightClassesFor } from "@/lib/wrestling/rules";
import { AGE_CATEGORIES } from "@/lib/wrestling/rules";
import { AGE_CATEGORY_LABELS_FA } from "@/lib/wrestling/labels";
import type { AgeCategory, Province, WrestlingStyle } from "@/lib/types";
import { PROVINCES } from "@/lib/wrestling/rules";
import { PROVINCE_LABELS_FA } from "@/lib/wrestling/labels";
import { ArrowRight, ArrowLeft, Check } from "lucide-react";

const STEPS = ["style", "weight", "age", "location"] as const;

export function OnboardingView() {
  const go = useApp((s) => s.go);
  const selectUser = useApp((s) => s.selectUser);
  const t = useT();
  const lang = useLang();

  const [step, setStep] = React.useState(0);
  const [style, setStyle] = React.useState<WrestlingStyle>("freestyle");
  const [weightKg, setWeightKg] = React.useState<number | null>(null);
  const [ageCategory, setAgeCategory] = React.useState<AgeCategory | null>(null);
  const [province, setProvince] = React.useState<Province | null>(null);
  const [club, setClub] = React.useState("");

  const canNext =
    (step === 0 && !!style) ||
    (step === 1 && weightKg !== null) ||
    (step === 2 && !!ageCategory) ||
    (step === 3 && !!province && club.trim().length > 0);

  const isLast = step === STEPS.length - 1;

  function finish() {
    selectUser(ATHLETE_IDS.newcomer);
  }

  return (
    <div className="mirror-gradient grid-bg flex min-h-screen flex-col">
      <header className="flex items-center justify-between px-4 py-5 sm:px-6">
        <button onClick={() => go("login")} className="text-sm text-muted-foreground hover:text-foreground">
          {t.back}
        </button>
        <div className="flex items-center gap-1.5">
          {STEPS.map((s, i) => (
            <span
              key={s}
              className={cn(
                "h-1.5 w-6 rounded-full transition-colors",
                i <= step ? "bg-emerald-400" : "bg-white/10"
              )}
            />
          ))}
        </div>
      </header>

      <main className="mx-auto w-full max-w-lg flex-1 px-4 pb-16 sm:px-6">
        <div className="text-center">
          <h1 className="text-2xl font-bold tracking-tight">{t.onboarding.title}</h1>
          <p className="mt-2 text-sm text-muted-foreground">{t.onboarding.subtitle}</p>
        </div>

        <GlassCard className="mt-8 p-6">
          {step === 0 ? (
            <div>
              <h2 className="text-base font-semibold">{t.onboarding.stepStyleTitle}</h2>
              <p className="mt-1 text-sm text-muted-foreground">{t.onboarding.stepStyleDesc}</p>
              <div className="mt-5 grid grid-cols-2 gap-3">
                {(["freestyle", "greco"] as const).map((s) => (
                  <button
                    key={s}
                    onClick={() => {
                      setStyle(s);
                      setWeightKg(null);
                    }}
                    className={cn(
                      "rounded-xl border p-4 text-sm font-medium transition-colors",
                      style === s
                        ? "border-emerald-400/40 bg-emerald-400/10 text-emerald-200"
                        : "border-white/10 bg-white/5 text-muted-foreground hover:bg-white/10"
                    )}
                  >
                    {s === "freestyle" ? t.onboarding.freestyle : t.onboarding.greco}
                  </button>
                ))}
              </div>
            </div>
          ) : null}

          {step === 1 ? (
            <div>
              <h2 className="text-base font-semibold">{t.onboarding.stepWeightTitle}</h2>
              <p className="mt-1 text-sm text-muted-foreground">{t.onboarding.stepWeightDesc}</p>
              <div className="mt-5 grid grid-cols-5 gap-2">
                {weightClassesFor(style).map((w) => (
                  <button
                    key={w}
                    onClick={() => setWeightKg(w)}
                    className={cn(
                      "rounded-lg border py-2.5 text-sm font-medium tabular-nums transition-colors",
                      weightKg === w
                        ? "border-emerald-400/40 bg-emerald-400/10 text-emerald-200"
                        : "border-white/10 bg-white/5 text-muted-foreground hover:bg-white/10"
                    )}
                  >
                    {fmtNum(w, lang)}
                  </button>
                ))}
              </div>
            </div>
          ) : null}

          {step === 2 ? (
            <div>
              <h2 className="text-base font-semibold">{t.onboarding.stepAgeTitle}</h2>
              <p className="mt-1 text-sm text-muted-foreground">{t.onboarding.stepAgeDesc}</p>
              <div className="mt-5 space-y-2">
                {AGE_CATEGORIES.map((a) => (
                  <button
                    key={a}
                    onClick={() => setAgeCategory(a)}
                    className={cn(
                      "block w-full rounded-lg border px-4 py-2.5 text-right text-sm font-medium transition-colors",
                      ageCategory === a
                        ? "border-emerald-400/40 bg-emerald-400/10 text-emerald-200"
                        : "border-white/10 bg-white/5 text-muted-foreground hover:bg-white/10"
                    )}
                  >
                    {AGE_CATEGORY_LABELS_FA[a]}
                  </button>
                ))}
              </div>
            </div>
          ) : null}

          {step === 3 ? (
            <div>
              <h2 className="text-base font-semibold">{t.onboarding.stepLocationTitle}</h2>
              <p className="mt-1 text-sm text-muted-foreground">{t.onboarding.stepLocationDesc}</p>
              <div className="mt-5 space-y-4">
                <div>
                  <Label className="mb-2 block text-xs text-muted-foreground">{t.onboarding.stepLocationTitle}</Label>
                  <div className="grid max-h-40 grid-cols-2 gap-2 overflow-y-auto fancy-scroll">
                    {PROVINCES.map((p) => (
                      <button
                        key={p}
                        onClick={() => setProvince(p)}
                        className={cn(
                          "rounded-lg border px-3 py-2 text-xs font-medium transition-colors",
                          province === p
                            ? "border-emerald-400/40 bg-emerald-400/10 text-emerald-200"
                            : "border-white/10 bg-white/5 text-muted-foreground hover:bg-white/10"
                        )}
                      >
                        {PROVINCE_LABELS_FA[p]}
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <Label htmlFor="club" className="mb-2 block text-xs text-muted-foreground">
                    {t.onboarding.clubLabel}
                  </Label>
                  <Input
                    id="club"
                    value={club}
                    onChange={(e) => setClub(e.target.value)}
                    placeholder={t.onboarding.clubPlaceholder}
                  />
                </div>
              </div>
            </div>
          ) : null}

          <div className="mt-8 flex items-center justify-between gap-3">
            <Button
              variant="ghost"
              disabled={step === 0}
              onClick={() => setStep((s) => Math.max(0, s - 1))}
              className="gap-1.5"
            >
              <ArrowRight className="h-4 w-4 rtl:rotate-180" />
              {t.onboarding.prev}
            </Button>
            {isLast ? (
              <Button disabled={!canNext} onClick={finish} className="gap-1.5">
                <Check className="h-4 w-4" />
                {t.onboarding.finish}
              </Button>
            ) : (
              <Button disabled={!canNext} onClick={() => setStep((s) => s + 1)} className="gap-1.5">
                {t.onboarding.next}
                <ArrowLeft className="h-4 w-4 rtl:rotate-180" />
              </Button>
            )}
          </div>
        </GlassCard>

        <p className="mt-4 text-center text-xs text-muted-foreground">{t.onboarding.demoNote}</p>
      </main>
    </div>
  );
}
