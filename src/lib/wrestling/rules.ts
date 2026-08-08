import type { AgeCategory, Province, WrestlingStyle } from "@/lib/types";
import { FREESTYLE_WEIGHT_CLASSES, GRECO_WEIGHT_CLASSES } from "@/lib/types";

// ============================================================================
// Wrestling domain constants — UWW rules, weight classes, categories.
// Named constants only; nothing here is a magic number in view logic.
// Source: UWW International Wrestling Rules 2026 / Uniform Regulations.
// ============================================================================

export function weightClassesFor(style: WrestlingStyle): readonly number[] {
  return style === "freestyle" ? FREESTYLE_WEIGHT_CLASSES : GRECO_WEIGHT_CLASSES;
}

export const MATCH_PERIOD_MINUTES = 3;
export const MATCH_PERIODS = 2;

export const EXPOSURE_POINTS = 2;
export const GRAND_AMPLITUDE_MAX_POINTS = 5;

export const TECHNICAL_SUPERIORITY_MARGIN: Record<WrestlingStyle, number> = {
  freestyle: 10,
  greco: 8,
};

export const CORNER_COLORS = {
  red: "#dc2626",
  blue: "#2563eb",
} as const;

export const AGE_CATEGORIES: readonly AgeCategory[] = [
  "nonahalan",
  "nojavanan",
  "javanan",
  "omid",
  "bozorgsalan",
];

export const PROVINCES: readonly Province[] = [
  "tehran",
  "khorasan_razavi",
  "kermanshah",
  "mazandaran",
  "gilan",
  "isfahan",
  "west_azerbaijan",
  "fars",
  "qom",
  "alborz",
];

// ----------------------------------------------------------------------------
// Weight-cut / hydration thresholds — named, not inlined.
// ----------------------------------------------------------------------------
export const SAFE_DAILY_CUT_RATE_KG = 0.35; // kg/day considered upper safe bound
export const DANGEROUS_DAILY_CUT_RATE_KG = 0.6; // kg/day flagged as dangerous
export const SAFE_MIN_WEIGHT_MARGIN_PCT = 0.94; // safe min weight = weightClass * this

// ----------------------------------------------------------------------------
// Training load (ACWR) thresholds — Gabbett acute:chronic workload ratio bands.
// ----------------------------------------------------------------------------
export const ACWR_UNDERTRAINED_MAX = 0.8;
export const ACWR_OPTIMAL_MAX = 1.3;
export const ACWR_CAUTION_MAX = 1.5;
// ratio > ACWR_CAUTION_MAX => danger zone

// ----------------------------------------------------------------------------
// Body-composition symmetry screening thresholds.
// ----------------------------------------------------------------------------
export const SYMMETRY_WATCH_THRESHOLD_PCT = 90; // below this => watch
export const SYMMETRY_RISK_THRESHOLD_PCT = 85; // below this => risk

// ----------------------------------------------------------------------------
// Talent identification norm threshold.
// ----------------------------------------------------------------------------
export const TALENT_PERCENTILE_THRESHOLD = 90;
