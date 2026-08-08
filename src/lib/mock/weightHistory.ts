import type { WeightLogEntry, WeightCutAssessment } from "@/lib/types";
import { ATHLETE_IDS, getAthlete } from "./athletes";
import { FIXED_TODAY, Rng, isoDaysAgo } from "./seed";
import {
  DANGEROUS_DAILY_CUT_RATE_KG,
  SAFE_DAILY_CUT_RATE_KG,
  SAFE_MIN_WEIGHT_MARGIN_PCT,
} from "@/lib/wrestling/rules";

// ============================================================================
// Per-athlete weight-trend generator. Each persona gets a distinct shape
// (flat/maintenance, aggressive cut, injury dip + recovery, teen growth,
// sparse newcomer) built from a small phase model, not raw noise, so the
// story is visible on a chart, not just in a headline number.
// ============================================================================

interface WeightPhase {
  /** Days before FIXED_TODAY this phase starts (larger = further in the past). */
  startDaysAgo: number;
  /** Weight at the start of the phase. */
  startWeightKg: number;
  /** Weight at the end of the phase (today, or the phase boundary). */
  endWeightKg: number;
  dailyNoiseStdDevKg: number;
}

interface AthleteWeightConfig {
  athleteId: string;
  phases: WeightPhase[]; // ordered oldest -> newest, contiguous
}

const CONFIGS: AthleteWeightConfig[] = [
  {
    // Reference: stable, in-form, maintenance around competition weight.
    athleteId: ATHLETE_IDS.reference,
    phases: [{ startDaysAgo: 150, startWeightKg: 75.4, endWeightKg: 75.1, dailyNoiseStdDevKg: 0.3 }],
  },
  {
    // Dangerous weight cut: stable off-season, then a steep recent crash-cut.
    athleteId: ATHLETE_IDS.weightCut,
    phases: [
      { startDaysAgo: 120, startWeightKg: 74.8, endWeightKg: 74.2, dailyNoiseStdDevKg: 0.4 },
      { startDaysAgo: 30, startWeightKg: 74.2, endWeightKg: 73.6, dailyNoiseStdDevKg: 0.4 },
      { startDaysAgo: 9, startWeightKg: 73.6, endWeightKg: 73.6, dailyNoiseStdDevKg: 0.35 },
    ],
  },
  {
    // Asymmetry story lives in body composition; weight itself is stable.
    athleteId: ATHLETE_IDS.asymmetry,
    phases: [{ startDaysAgo: 100, startWeightKg: 98.4, endWeightKg: 98.0, dailyNoiseStdDevKg: 0.5 }],
  },
  {
    // Overtraining: weight drifts slightly up as recovery lags training load.
    athleteId: ATHLETE_IDS.overtraining,
    phases: [{ startDaysAgo: 140, startWeightKg: 131.2, endWeightKg: 132.6, dailyNoiseStdDevKg: 0.6 }],
  },
  {
    // RTP: stable, injury dip (less training load), recovering back up.
    athleteId: ATHLETE_IDS.rtp,
    phases: [
      { startDaysAgo: 130, startWeightKg: 66.6, endWeightKg: 66.3, dailyNoiseStdDevKg: 0.3 },
      { startDaysAgo: 70, startWeightKg: 66.3, endWeightKg: 64.5, dailyNoiseStdDevKg: 0.35 },
      { startDaysAgo: 35, startWeightKg: 64.5, endWeightKg: 65.9, dailyNoiseStdDevKg: 0.3 },
    ],
  },
  {
    // Teen talent: gentle growth-driven upward trend.
    athleteId: ATHLETE_IDS.talent,
    phases: [{ startDaysAgo: 90, startWeightKg: 55.8, endWeightKg: 56.9, dailyNoiseStdDevKg: 0.3 }],
  },
  {
    // Technique-flaw persona: unremarkable, stable weight.
    athleteId: ATHLETE_IDS.techniqueFlaw,
    phases: [{ startDaysAgo: 110, startWeightKg: 83.1, endWeightKg: 82.7, dailyNoiseStdDevKg: 0.45 }],
  },
  {
    // Newcomer: only ~7 days of data -> deliberately sparse for the empty state.
    athleteId: ATHLETE_IDS.newcomer,
    phases: [{ startDaysAgo: 6, startWeightKg: 87.3, endWeightKg: 87.0, dailyNoiseStdDevKg: 0.4 }],
  },
];

function generateSeries(config: AthleteWeightConfig): WeightLogEntry[] {
  const rng = new Rng(`weight-${config.athleteId}`);
  const entries: WeightLogEntry[] = [];

  for (const phase of config.phases) {
    const days = phase.startDaysAgo;
    // Determine the day range this phase covers (down to the next phase's start, or 0).
    const phaseIndex = config.phases.indexOf(phase);
    const nextPhase = config.phases[phaseIndex + 1];
    const endDaysAgo = nextPhase ? nextPhase.startDaysAgo : 0;

    for (let d = days; d > endDaysAgo; d--) {
      const progress = (days - d) / Math.max(1, days - endDaysAgo);
      const trendWeight =
        phase.startWeightKg + (phase.endWeightKg - phase.startWeightKg) * progress;
      const noise = rng.gaussian(0, phase.dailyNoiseStdDevKg);
      entries.push({
        athleteId: config.athleteId,
        date: isoDaysAgo(d),
        weightKg: Math.round((trendWeight + noise) * 10) / 10,
      });
    }
  }
  // Final "today" reading = end weight of the last phase, no noise, so
  // every derived number (dashboard card, weight-cut assessment) reads
  // the same anchor value.
  const last = config.phases[config.phases.length - 1];
  entries.push({
    athleteId: config.athleteId,
    date: FIXED_TODAY,
    weightKg: Math.round(last.endWeightKg * 10) / 10,
  });

  return entries;
}

export const WEIGHT_HISTORY: Record<string, WeightLogEntry[]> = Object.fromEntries(
  CONFIGS.map((c) => [c.athleteId, generateSeries(c)])
);

export function currentWeight(athleteId: string): number {
  const series = WEIGHT_HISTORY[athleteId];
  if (!series || series.length === 0) return 0;
  return series[series.length - 1].weightKg;
}

// ----------------------------------------------------------------------------
// Weight-cut assessment — derived from the log, not hand-authored, so it
// always agrees with whatever the chart shows.
// ----------------------------------------------------------------------------
const NEXT_WEIGH_IN_DAYS: Record<string, number> = {
  [ATHLETE_IDS.weightCut]: 9,
  [ATHLETE_IDS.reference]: 26,
  [ATHLETE_IDS.asymmetry]: 34,
  [ATHLETE_IDS.overtraining]: 41,
  [ATHLETE_IDS.rtp]: 52,
  [ATHLETE_IDS.talent]: 18,
  [ATHLETE_IDS.techniqueFlaw]: 60,
  [ATHLETE_IDS.newcomer]: 75,
};

export function weightCutAssessment(athleteId: string): WeightCutAssessment | null {
  const athlete = getAthlete(athleteId);
  const daysToWeighIn = NEXT_WEIGH_IN_DAYS[athleteId];
  if (!athlete || daysToWeighIn === undefined) return null;

  const cur = currentWeight(athleteId);
  const target = athlete.weightClassKg;
  const gap = Math.max(0, Math.round((cur - target) * 100) / 100);
  const dailyRate = daysToWeighIn > 0 ? Math.round((gap / daysToWeighIn) * 1000) / 1000 : 0;
  const safeMin = Math.round(target * SAFE_MIN_WEIGHT_MARGIN_PCT * 10) / 10;

  const riskLevel: WeightCutAssessment["riskLevel"] =
    dailyRate >= DANGEROUS_DAILY_CUT_RATE_KG
      ? "danger"
      : dailyRate >= SAFE_DAILY_CUT_RATE_KG
        ? "watch"
        : "safe";

  const hydrationProtocol =
    riskLevel === "danger"
      ? [
          "کاهش وزن تدریجی آب تا ۳٪ وزن بدن، نه بیشتر",
          "افزایش نمک و آب تا ۴۸ ساعت قبل از وزن‌کشی، سپس کاهش کنترل‌شده",
          "پایش رنگ ادرار روزانه — تیرگی زیاد یعنی توقف کات",
          "ارجاع فوری به پزشک تیم برای تأیید ایمنی کات",
        ]
      : riskLevel === "watch"
        ? [
            "کاهش وزن آب کنترل‌شده تا ۲٪ وزن بدن در ۲۴ ساعت پایانی",
            "حفظ آب‌رسانی منظم تا ۳ روز قبل از وزن‌کشی",
          ]
        : ["برنامهٔ آب‌رسانی استاندارد کافی است", "بدون نیاز به کات اضطراری"];

  return {
    athleteId,
    daysToWeighIn,
    currentWeightKg: cur,
    targetWeightKg: target,
    gapKg: gap,
    dailyRateKg: dailyRate,
    safeMinWeightKg: safeMin,
    riskLevel,
    hydrationProtocol,
  };
}
