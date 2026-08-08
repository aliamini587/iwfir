import type { BodyComposition, BodySegment } from "@/lib/types";
import { ATHLETE_IDS, getAthlete } from "./athletes";
import { currentWeight } from "./weightHistory";
import { Rng } from "./seed";
import {
  SYMMETRY_RISK_THRESHOLD_PCT,
  SYMMETRY_WATCH_THRESHOLD_PCT,
} from "@/lib/wrestling/rules";

// ============================================================================
// One BIA (bio-impedance) reading per athlete. Arash (asymmetry persona) is
// generated with a deliberate left/right leg muscle-mass gap so the symmetry
// score actually crosses the risk threshold rather than being hand-set.
// ============================================================================

function segment(
  rng: Rng,
  baseMuscle: number,
  balance: BodySegment["balanceStatus"],
  note: string
): BodySegment {
  return {
    muscleMass: Math.round((baseMuscle + rng.gaussian(0, 0.2)) * 10) / 10,
    waterLevel: Math.round(58 + rng.gaussian(0, 3)),
    fatPercentage: Math.round((14 + rng.gaussian(0, 2)) * 10) / 10,
    balanceStatus: balance,
    aiNote: note,
  };
}

interface BodyCompConfig {
  athleteId: string;
  legAsymmetryPct: number; // 0 = symmetric; positive = right leg heavier
}

const CONFIGS: BodyCompConfig[] = [
  { athleteId: ATHLETE_IDS.reference, legAsymmetryPct: 2 },
  { athleteId: ATHLETE_IDS.weightCut, legAsymmetryPct: 4 },
  { athleteId: ATHLETE_IDS.asymmetry, legAsymmetryPct: 17 },
  { athleteId: ATHLETE_IDS.overtraining, legAsymmetryPct: 5 },
  { athleteId: ATHLETE_IDS.rtp, legAsymmetryPct: 9 },
  { athleteId: ATHLETE_IDS.talent, legAsymmetryPct: 3 },
  { athleteId: ATHLETE_IDS.techniqueFlaw, legAsymmetryPct: 4 },
];

function generate(config: BodyCompConfig): BodyComposition | null {
  const athlete = getAthlete(config.athleteId);
  if (!athlete) return null;
  const rng = new Rng(`bia-${config.athleteId}`);
  const weight = currentWeight(config.athleteId) || athlete.weightClassKg;

  const legBase = weight * 0.11;
  const leftLegMuscle = legBase * (1 - config.legAsymmetryPct / 200);
  const rightLegMuscle = legBase * (1 + config.legAsymmetryPct / 200);
  const symmetryScorePct = Math.round(
    (Math.min(leftLegMuscle, rightLegMuscle) / Math.max(leftLegMuscle, rightLegMuscle)) * 1000
  ) / 10;

  const symmetryFlag: BodyComposition["symmetryFlag"] =
    symmetryScorePct < SYMMETRY_RISK_THRESHOLD_PCT
      ? "risk"
      : symmetryScorePct < SYMMETRY_WATCH_THRESHOLD_PCT
        ? "watch"
        : "normal";

  const legBalance: BodySegment["balanceStatus"] =
    symmetryFlag === "risk" ? "imbalance" : symmetryFlag === "watch" ? "slight_imbalance" : "balanced";
  const legNote =
    symmetryFlag === "risk"
      ? "اختلاف قابل‌توجه توده عضلانی پا — نیاز به غربالگری ریسک آسیب"
      : symmetryFlag === "watch"
        ? "اختلاف جزئی توده عضلانی پا — پایش شود"
        : "توزیع عضلانی پا در محدودهٔ طبیعی";

  return {
    athleteId: config.athleteId,
    weightKg: weight,
    bodyFatPercentage: Math.round((13 + rng.gaussian(0, 2)) * 10) / 10,
    skeletalMuscleMass: Math.round(weight * 0.46 * 10) / 10,
    totalBodyWater: Math.round((58 + rng.gaussian(0, 2)) * 10) / 10,
    visceralFatIndicator: Math.max(1, Math.round(5 + rng.gaussian(0, 2))),
    basalMetabolicRate: Math.round(1500 + weight * 11),
    bodyCompositionScore: Math.max(0, Math.min(100, Math.round(82 + rng.gaussian(0, 6)))),
    segmentalData: {
      leftArm: segment(rng, weight * 0.045, "balanced", "تقارن دست‌ها در محدودهٔ طبیعی"),
      rightArm: segment(rng, weight * 0.046, "balanced", "تقارن دست‌ها در محدودهٔ طبیعی"),
      trunk: segment(rng, weight * 0.24, "balanced", "توزیع عضلانی تنه مناسب"),
      leftLeg: segment(rng, leftLegMuscle, legBalance, legNote),
      rightLeg: segment(rng, rightLegMuscle, legBalance, legNote),
    },
    symmetryScorePct,
    symmetryFlag,
  };
}

export const BODY_COMPOSITION: Record<string, BodyComposition> = Object.fromEntries(
  CONFIGS.map((c) => [c.athleteId, generate(c)]).filter(
    (entry): entry is [string, BodyComposition] => entry[1] !== null
  )
);
