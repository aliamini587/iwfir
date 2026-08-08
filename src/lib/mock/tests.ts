import type { TestBattery, TestId, TestResult } from "@/lib/types";
import { ATHLETE_IDS, getAthlete } from "./athletes";
import { Rng, isoDaysAgo } from "./seed";

// ============================================================================
// Physical test batteries (1-3 per athlete) scored against a synthetic
// national norm distribution (mean/stdDev per test), producing z-scores and
// percentiles. The talent persona (Parsa) is generated to land above the
// 90th percentile on strength/power tests — his headline story.
// ============================================================================

export const TEST_LABELS: Record<TestId, { name: string; unit: string }> = {
  grip_strength: { name: "قدرت پنجه", unit: "کیلوگرم" },
  vertical_jump: { name: "پرش عمودی", unit: "سانتی‌متر" },
  beep_test: { name: "آزمون بیپ (استقامت)", unit: "مرحله" },
  sit_reach: { name: "انعطاف نشسته-دراز", unit: "سانتی‌متر" },
  bridge_hold: { name: "نگه‌داشت پل گردن", unit: "ثانیه" },
  medicine_ball_throw: { name: "پرتاب توپ طبی", unit: "متر" },
};

// Synthetic national-norm distribution: [mean, stdDev].
export const NATIONAL_NORMS: Record<TestId, [number, number]> = {
  grip_strength: [48, 7],
  vertical_jump: [52, 6],
  beep_test: [9.5, 1.6],
  sit_reach: [28, 6],
  bridge_hold: [75, 20],
  medicine_ball_throw: [11.5, 1.8],
};

function normalCdf(z: number): number {
  // Abramowitz-Stegun approximation.
  const t = 1 / (1 + 0.2316419 * Math.abs(z));
  const d = 0.3989423 * Math.exp((-z * z) / 2);
  let p =
    d * t * (0.3193815 + t * (-0.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274))));
  if (z > 0) p = 1 - p;
  return p;
}

function scoreTest(testId: TestId, value: number): TestResult {
  const [mean, sd] = NATIONAL_NORMS[testId];
  const zScore = Math.round(((value - mean) / sd) * 100) / 100;
  const percentile = Math.round(normalCdf(zScore) * 100);
  return { testId, value, unit: TEST_LABELS[testId].unit, zScore, percentile };
}

interface BatteryConfig {
  athleteId: string;
  count: number; // 1-3
  /** z-score offset applied to every test (persona strength/weakness). */
  offset: number;
}

const CONFIGS: BatteryConfig[] = [
  { athleteId: ATHLETE_IDS.reference, count: 2, offset: 0.4 },
  { athleteId: ATHLETE_IDS.weightCut, count: 2, offset: -0.2 },
  { athleteId: ATHLETE_IDS.asymmetry, count: 2, offset: 0.2 },
  { athleteId: ATHLETE_IDS.overtraining, count: 1, offset: -0.4 },
  { athleteId: ATHLETE_IDS.rtp, count: 1, offset: -0.6 },
  { athleteId: ATHLETE_IDS.talent, count: 3, offset: 1.5 },
  { athleteId: ATHLETE_IDS.techniqueFlaw, count: 2, offset: 0.1 },
  { athleteId: ATHLETE_IDS.newcomer, count: 0, offset: 0 },
];

const TEST_IDS: TestId[] = Object.keys(TEST_LABELS) as TestId[];

function generate(config: BatteryConfig): TestBattery[] {
  const athlete = getAthlete(config.athleteId);
  if (!athlete) return [];
  const rng = new Rng(`tests-${config.athleteId}`);
  const batteries: TestBattery[] = [];
  let daysAgo = rng.int(20, 40);

  for (let b = 0; b < config.count; b++) {
    const results: TestResult[] = TEST_IDS.map((testId) => {
      const [mean, sd] = NATIONAL_NORMS[testId];
      const raw = mean + sd * (config.offset + rng.gaussian(0, 0.5));
      const value = Math.round(Math.max(0, raw) * 10) / 10;
      return scoreTest(testId, value);
    });
    batteries.push({
      id: `battery-${config.athleteId}-${b}`,
      athleteId: config.athleteId,
      date: isoDaysAgo(daysAgo),
      results,
    });
    daysAgo -= rng.int(30, 60);
  }
  return batteries.filter((b) => new Date(b.date).getTime() <= Date.now() + 1e15);
}

export const TEST_BATTERIES: Record<string, TestBattery[]> = Object.fromEntries(
  CONFIGS.map((c) => [c.athleteId, generate(c)])
);

export function latestBattery(athleteId: string): TestBattery | null {
  const list = TEST_BATTERIES[athleteId] ?? [];
  return list.length ? list[list.length - 1] : null;
}
