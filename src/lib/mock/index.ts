// ============================================================================
// Canonical mock dataset assembly point. Every view must read athlete /
// staff / weight / wellness / session / match / injury / test data through
// this module (or the per-domain files it re-exports) so numbers agree
// everywhere — never invent numbers inline in a component.
// ============================================================================
import type { ProvinceAggregate, UserAccount } from "@/lib/types";
import { ATHLETES, ATHLETE_IDS, getAthlete } from "./athletes";
import { STAFF, FILLER_ATHLETE_NAMES, getStaff, coachRosterIds } from "./staff";
import {
  WEIGHT_HISTORY,
  currentWeight,
  weightCutAssessment,
} from "./weightHistory";
import { WELLNESS, latestReadiness } from "./wellness";
import {
  SESSIONS,
  acwrSeries,
  latestACWR,
  daysSinceLastSession,
  hasSufficientACWRHistory,
} from "./sessions";
import { MATCHES, getMatch, allMatches } from "./matches";
import { INJURIES, SKIN_CHECKS, activeInjury } from "./injuries";
import { TEST_BATTERIES, latestBattery, TEST_LABELS, NATIONAL_NORMS } from "./tests";
import { BODY_COMPOSITION } from "./bodyComposition";
import { TALENT_PERCENTILE_THRESHOLD, DANGEROUS_DAILY_CUT_RATE_KG } from "@/lib/wrestling/rules";

export {
  ATHLETES,
  ATHLETE_IDS,
  getAthlete,
  STAFF,
  FILLER_ATHLETE_NAMES,
  getStaff,
  coachRosterIds,
  WEIGHT_HISTORY,
  currentWeight,
  weightCutAssessment,
  WELLNESS,
  latestReadiness,
  SESSIONS,
  acwrSeries,
  latestACWR,
  daysSinceLastSession,
  hasSufficientACWRHistory,
  MATCHES,
  getMatch,
  allMatches,
  INJURIES,
  SKIN_CHECKS,
  activeInjury,
  TEST_BATTERIES,
  latestBattery,
  TEST_LABELS,
  NATIONAL_NORMS,
  BODY_COMPOSITION,
};

export const ALL_USERS: UserAccount[] = [...ATHLETES, ...STAFF];

export function getUser(id: string): UserAccount | undefined {
  return ALL_USERS.find((u) => u.id === id);
}

// ----------------------------------------------------------------------------
// Federation-level aggregates — province rollups only, never individual
// athlete records (role boundary enforced at the data layer, not just UI).
// ----------------------------------------------------------------------------
export function provinceAggregates(): ProvinceAggregate[] {
  const byProvince = new Map<string, string[]>();
  for (const a of ATHLETES) {
    const list = byProvince.get(a.province) ?? [];
    list.push(a.id);
    byProvince.set(a.province, list);
  }

  return Array.from(byProvince.entries()).map(([province, athleteIds]) => {
    let dangerousCuts = 0;
    let readinessSum = 0;
    let readinessCount = 0;
    let activeInjuries = 0;
    let talents = 0;

    for (const id of athleteIds) {
      const cut = weightCutAssessment(id);
      if (cut && cut.riskLevel === "danger" && cut.dailyRateKg >= DANGEROUS_DAILY_CUT_RATE_KG) {
        dangerousCuts += 1;
      }
      const readiness = latestReadiness(id);
      if (readiness !== null) {
        readinessSum += readiness;
        readinessCount += 1;
      }
      if (activeInjury(id)) activeInjuries += 1;

      const battery = latestBattery(id);
      if (battery) {
        const avgPercentile =
          battery.results.reduce((s, r) => s + r.percentile, 0) / battery.results.length;
        if (avgPercentile >= TALENT_PERCENTILE_THRESHOLD) talents += 1;
      }
    }

    return {
      province: province as ProvinceAggregate["province"],
      athleteCount: athleteIds.length,
      dangerousWeightCutCount: dangerousCuts,
      avgReadiness: readinessCount ? Math.round(readinessSum / readinessCount) : 0,
      activeInjuryCount: activeInjuries,
      talentCount: talents,
    };
  });
}

export function talentPool(): { athleteId: string; avgPercentile: number }[] {
  return ATHLETES.map((a) => {
    const battery = latestBattery(a.id);
    if (!battery) return null;
    const avgPercentile = Math.round(
      battery.results.reduce((s, r) => s + r.percentile, 0) / battery.results.length
    );
    return { athleteId: a.id, avgPercentile };
  })
    .filter((v): v is { athleteId: string; avgPercentile: number } => !!v)
    .filter((v) => v.avgPercentile >= TALENT_PERCENTILE_THRESHOLD)
    .sort((a, b) => b.avgPercentile - a.avgPercentile);
}

export function isNewcomer(athleteId: string): boolean {
  return getAthlete(athleteId)?.isNewcomer === true;
}
