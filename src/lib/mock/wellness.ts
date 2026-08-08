import type { WellnessEntry } from "@/lib/types";
import { ATHLETE_IDS } from "./athletes";
import { Rng, isoDaysAgo } from "./seed";

// ============================================================================
// Morning wellness questionnaire — 60-90 days per athlete. Readiness score
// is derived from the five inputs so it can never disagree with them.
// ============================================================================

interface WellnessConfig {
  athleteId: string;
  days: number;
  baseSleep: number;
  baseFatigue: number; // 1 good - 5 exhausted
  baseSoreness: number;
  baseStress: number;
  baseMood: number; // 1 poor - 5 great
  trendFatiguePerDay?: number; // for the overtraining persona, fatigue climbs
}

function clampScale(n: number): 1 | 2 | 3 | 4 | 5 {
  return Math.max(1, Math.min(5, Math.round(n))) as 1 | 2 | 3 | 4 | 5;
}

const CONFIGS: WellnessConfig[] = [
  { athleteId: ATHLETE_IDS.reference, days: 75, baseSleep: 7.6, baseFatigue: 2, baseSoreness: 2, baseStress: 2, baseMood: 4 },
  { athleteId: ATHLETE_IDS.weightCut, days: 75, baseSleep: 6.4, baseFatigue: 3.4, baseSoreness: 3, baseStress: 3.8, baseMood: 2.6 },
  { athleteId: ATHLETE_IDS.asymmetry, days: 70, baseSleep: 7.2, baseFatigue: 2.4, baseSoreness: 2.6, baseStress: 2.2, baseMood: 3.6 },
  {
    athleteId: ATHLETE_IDS.overtraining,
    days: 80,
    baseSleep: 6.8,
    baseFatigue: 2.2,
    baseSoreness: 2.4,
    baseStress: 2.6,
    baseMood: 3.4,
    trendFatiguePerDay: 0.018,
  },
  { athleteId: ATHLETE_IDS.rtp, days: 65, baseSleep: 7.4, baseFatigue: 2.6, baseSoreness: 2.8, baseStress: 2.4, baseMood: 3.4 },
  { athleteId: ATHLETE_IDS.talent, days: 60, baseSleep: 8.1, baseFatigue: 1.8, baseSoreness: 1.8, baseStress: 1.8, baseMood: 4.3 },
  { athleteId: ATHLETE_IDS.techniqueFlaw, days: 68, baseSleep: 7.3, baseFatigue: 2.3, baseSoreness: 2.4, baseStress: 2.3, baseMood: 3.7 },
  { athleteId: ATHLETE_IDS.newcomer, days: 6, baseSleep: 7.0, baseFatigue: 2.5, baseSoreness: 2.5, baseStress: 2.8, baseMood: 3.5 },
];

function readiness(sleep: number, fatigue: number, soreness: number, stress: number, mood: number): number {
  const sleepScore = Math.max(0, Math.min(100, (sleep / 8.5) * 100));
  const invFatigue = ((5 - fatigue) / 4) * 100;
  const invSoreness = ((5 - soreness) / 4) * 100;
  const invStress = ((5 - stress) / 4) * 100;
  const moodScore = ((mood - 1) / 4) * 100;
  const score =
    sleepScore * 0.3 + invFatigue * 0.25 + invSoreness * 0.2 + invStress * 0.1 + moodScore * 0.15;
  return Math.round(Math.max(0, Math.min(100, score)));
}

function generate(config: WellnessConfig): WellnessEntry[] {
  const rng = new Rng(`wellness-${config.athleteId}`);
  const entries: WellnessEntry[] = [];
  for (let d = config.days; d >= 0; d--) {
    const dayIndex = config.days - d;
    const fatigueDrift = (config.trendFatiguePerDay ?? 0) * dayIndex;
    const sleep = Math.round(Math.max(4.5, config.baseSleep + rng.gaussian(0, 0.7)) * 10) / 10;
    const fatigue = clampScale(config.baseFatigue + fatigueDrift + rng.gaussian(0, 0.6));
    const soreness = clampScale(config.baseSoreness + fatigueDrift * 0.6 + rng.gaussian(0, 0.6));
    const stress = clampScale(config.baseStress + rng.gaussian(0, 0.6));
    const mood = clampScale(config.baseMood - fatigueDrift * 0.5 + rng.gaussian(0, 0.6));
    entries.push({
      athleteId: config.athleteId,
      date: isoDaysAgo(d),
      sleepHours: sleep,
      sleepQuality: clampScale(5 - Math.abs(7.5 - sleep)),
      fatigue,
      soreness,
      stress,
      mood,
      readinessScore: readiness(sleep, fatigue, soreness, stress, mood),
    });
  }
  return entries;
}

export const WELLNESS: Record<string, WellnessEntry[]> = Object.fromEntries(
  CONFIGS.map((c) => [c.athleteId, generate(c)])
);

export function latestReadiness(athleteId: string): number | null {
  const series = WELLNESS[athleteId];
  if (!series || series.length === 0) return null;
  return series[series.length - 1].readinessScore;
}
