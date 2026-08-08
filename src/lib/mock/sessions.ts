import type { TrainingSessionLog, TrainingSessionType, ACWRPoint } from "@/lib/types";
import { ATHLETE_IDS } from "./athletes";
import { Rng, isoDaysAgo, FIXED_TODAY } from "./seed";
import {
  ACWR_CAUTION_MAX,
  ACWR_OPTIMAL_MAX,
  ACWR_UNDERTRAINED_MAX,
} from "@/lib/wrestling/rules";

// ============================================================================
// Training session log (40-80 per athlete) + derived ACWR (acute:chronic
// workload ratio) series. The overtraining persona's danger-zone story is
// produced by an actual load spike in the generator, not a hard-coded flag.
// ============================================================================

const SESSION_TYPES: TrainingSessionType[] = [
  "technique",
  "randori",
  "conditioning",
  "strength",
  "recovery",
];

interface SessionConfig {
  athleteId: string;
  days: number; // history window
  sessionsPerWeek: number;
  baseRpe: number;
  baseDurationMin: number;
  /** Days-ago window (inclusive) where load is intentionally spiked. */
  spikeWindow?: [number, number];
  spikeRpeBoost?: number;
  spikeExtraSessionsPerWeek?: number;
}

const CONFIGS: SessionConfig[] = [
  { athleteId: ATHLETE_IDS.reference, days: 120, sessionsPerWeek: 5, baseRpe: 6, baseDurationMin: 90 },
  { athleteId: ATHLETE_IDS.weightCut, days: 110, sessionsPerWeek: 5, baseRpe: 6.5, baseDurationMin: 85 },
  { athleteId: ATHLETE_IDS.asymmetry, days: 115, sessionsPerWeek: 5, baseRpe: 6, baseDurationMin: 90 },
  {
    athleteId: ATHLETE_IDS.overtraining,
    days: 130,
    sessionsPerWeek: 5,
    baseRpe: 6,
    baseDurationMin: 95,
    spikeWindow: [12, 0],
    spikeRpeBoost: 2.5,
    spikeExtraSessionsPerWeek: 4,
  },
  {
    athleteId: ATHLETE_IDS.rtp,
    days: 130,
    sessionsPerWeek: 4,
    baseRpe: 5,
    baseDurationMin: 65,
    // Post-injury RTP protocol: recent load is deliberately suppressed
    // (technical work only, no live wrestling) so ACWR stays low during
    // recovery instead of drifting into a false "overtraining" reading.
    spikeWindow: [45, 0],
    spikeRpeBoost: -2,
    spikeExtraSessionsPerWeek: -2.5,
  },
  { athleteId: ATHLETE_IDS.talent, days: 90, sessionsPerWeek: 6, baseRpe: 5.5, baseDurationMin: 75 },
  { athleteId: ATHLETE_IDS.techniqueFlaw, days: 105, sessionsPerWeek: 5, baseRpe: 6, baseDurationMin: 85 },
  { athleteId: ATHLETE_IDS.newcomer, days: 6, sessionsPerWeek: 4, baseRpe: 5, baseDurationMin: 60 },
];

function generate(config: SessionConfig): TrainingSessionLog[] {
  const rng = new Rng(`sessions-${config.athleteId}`);
  const logs: TrainingSessionLog[] = [];
  const pTrainToday = config.sessionsPerWeek / 7;

  for (let d = config.days; d >= 0; d--) {
    const inSpike =
      config.spikeWindow && d <= config.spikeWindow[0] && d >= config.spikeWindow[1];
    const extraP = inSpike ? (config.spikeExtraSessionsPerWeek ?? 0) / 7 : 0;
    if (!rng.bool(pTrainToday + extraP)) continue;

    const type = rng.pick(SESSION_TYPES);
    const rpe = Math.max(
      1,
      Math.min(10, Math.round(config.baseRpe + (inSpike ? (config.spikeRpeBoost ?? 0) : 0) + rng.gaussian(0, 1)))
    );
    const durationMin = Math.max(
      20,
      Math.round(config.baseDurationMin + rng.gaussian(0, 12) + (inSpike ? 15 : 0))
    );

    logs.push({
      id: `sess-${config.athleteId}-${d}`,
      athleteId: config.athleteId,
      date: isoDaysAgo(d),
      type,
      durationMin,
      rpe,
      load: durationMin * rpe,
    });

    // Occasional second session on high-density spike days.
    if (inSpike && rng.bool(0.3)) {
      const type2 = rng.pick(SESSION_TYPES);
      const rpe2 = Math.max(1, Math.min(10, rpe - 1));
      const dur2 = Math.round(config.baseDurationMin * 0.6);
      logs.push({
        id: `sess-${config.athleteId}-${d}-b`,
        athleteId: config.athleteId,
        date: isoDaysAgo(d),
        type: type2,
        durationMin: dur2,
        rpe: rpe2,
        load: dur2 * rpe2,
      });
    }
  }
  return logs.sort((a, b) => (a.date < b.date ? -1 : 1));
}

export const SESSIONS: Record<string, TrainingSessionLog[]> = Object.fromEntries(
  CONFIGS.map((c) => [c.athleteId, generate(c)])
);

// ----------------------------------------------------------------------------
// ACWR — acute (7-day) / chronic (28-day) rolling load ratio.
// ----------------------------------------------------------------------------
function loadOnDay(logs: TrainingSessionLog[], isoDate: string): number {
  const day = isoDate.slice(0, 10);
  return logs.filter((l) => l.date.slice(0, 10) === day).reduce((s, l) => s + l.load, 0);
}

function zoneFor(ratio: number): ACWRPoint["zone"] {
  if (ratio < ACWR_UNDERTRAINED_MAX) return "undertrained";
  if (ratio <= ACWR_OPTIMAL_MAX) return "optimal";
  if (ratio <= ACWR_CAUTION_MAX) return "caution";
  return "danger";
}

export function acwrSeries(athleteId: string, windowDays = 42): ACWRPoint[] {
  const logs = SESSIONS[athleteId] ?? [];
  const points: ACWRPoint[] = [];
  for (let d = windowDays; d >= 0; d--) {
    const dateIso = isoDaysAgo(d);
    let acuteSum = 0;
    let chronicSum = 0;
    for (let i = 0; i < 7; i++) acuteSum += loadOnDay(logs, isoDaysAgo(d + i));
    for (let i = 0; i < 28; i++) chronicSum += loadOnDay(logs, isoDaysAgo(d + i));
    const acuteAvg = acuteSum / 7;
    const chronicAvg = chronicSum / 28;
    const ratio = chronicAvg > 0 ? acuteAvg / chronicAvg : 0;
    points.push({
      date: dateIso,
      acuteLoad: Math.round(acuteAvg),
      chronicLoad: Math.round(chronicAvg),
      ratio: Math.round(ratio * 100) / 100,
      zone: zoneFor(ratio),
    });
  }
  return points;
}

export function latestACWR(athleteId: string): ACWRPoint | null {
  const series = acwrSeries(athleteId, 1);
  return series.length ? series[series.length - 1] : null;
}

/**
 * ACWR needs a full 28-day chronic baseline to mean anything. A brand-new
 * athlete's ratio is mathematically volatile (near-zero chronic denominator)
 * and would misleadingly read as "danger" — callers should show an
 * insufficient-data state instead of the zone badge when this is false.
 */
export function hasSufficientACWRHistory(athleteId: string, minDays = 28): boolean {
  const logs = SESSIONS[athleteId];
  if (!logs || logs.length === 0) return false;
  const earliest = logs[0].date;
  const daysTracked = Math.round(
    (new Date(FIXED_TODAY).getTime() - new Date(earliest).getTime()) / 86400000
  );
  return daysTracked >= minDays;
}

export function daysSinceLastSession(athleteId: string): number | null {
  const logs = SESSIONS[athleteId];
  if (!logs || logs.length === 0) return null;
  const last = logs[logs.length - 1];
  const lastMs = new Date(last.date).getTime();
  const todayMs = new Date(FIXED_TODAY).getTime();
  return Math.round((todayMs - lastMs) / 86400000);
}
