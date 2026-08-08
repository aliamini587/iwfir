import type {
  Match,
  MatchEvent,
  MatchOutcome,
  MatchState,
  ScoreOrigin,
  WrestlerCorner,
} from "@/lib/types";
import { ATHLETE_IDS, getAthlete } from "./athletes";
import { Rng, isoDaysAgo } from "./seed";
import {
  MATCH_PERIOD_MINUTES,
  TECHNICAL_SUPERIORITY_MARGIN,
} from "@/lib/wrestling/rules";

// ============================================================================
// Match history (3-8 per athlete) with full per-event timelines. Used by
// the match analysis pipeline simulation (src/lib/sim/matchSimulation.ts)
// and by the technique-flaw persona's "recurring entry error" story.
// ============================================================================

const OPPONENT_NAMES = [
  "علی وطن‌خواه",
  "رامین صفری",
  "دانیال عزیزی",
  "فرشاد نوروزی",
  "امید کاویانی",
  "سامان بختیاری",
  "بنیامین رضوی",
  "آرمین قلی‌پور",
];

const TECHNIQUE_NAMES: Record<ScoreOrigin, string[]> = {
  takedown_1: ["ورود پا تک‌خم", "کنده پا"],
  takedown_2: ["دبل لگ", "بارانداز"],
  exposure_2: ["اکسپوژر از پارتر", "چرخش لب تشک"],
  grand_amplitude_4: ["سوپلکس", "فیتیله"],
  grand_amplitude_5: ["پرتاب بزرگ از ایستاده"],
  reversal: ["سگک برگشتی", "دفاع و برگشت"],
  step_out: ["اخراج از تشک", "فشار به لبه"],
  passivity: ["تذکر پسیو"],
  caution: ["اخطار فنی"],
};

const ORIGIN_POINTS: Record<ScoreOrigin, number> = {
  takedown_1: 1,
  takedown_2: 2,
  exposure_2: 2,
  grand_amplitude_4: 4,
  grand_amplitude_5: 5,
  reversal: 2,
  step_out: 1,
  passivity: 1,
  caution: 0,
};

const SCORING_ORIGINS: ScoreOrigin[] = [
  "takedown_1",
  "takedown_2",
  "exposure_2",
  "grand_amplitude_4",
  "grand_amplitude_5",
  "reversal",
  "step_out",
];

interface MatchConfig {
  athleteId: string;
  count: number; // 3-8
  winRate: number; // 0-1
  /** For the technique-flaw persona: force a recurring low-entry-depth error tag. */
  recurringFlawTag?: string;
}

const CONFIGS: MatchConfig[] = [
  { athleteId: ATHLETE_IDS.reference, count: 7, winRate: 0.75 },
  { athleteId: ATHLETE_IDS.weightCut, count: 5, winRate: 0.55 },
  { athleteId: ATHLETE_IDS.asymmetry, count: 6, winRate: 0.5 },
  { athleteId: ATHLETE_IDS.overtraining, count: 6, winRate: 0.4 },
  { athleteId: ATHLETE_IDS.rtp, count: 3, winRate: 0.35 },
  { athleteId: ATHLETE_IDS.talent, count: 8, winRate: 0.7 },
  {
    athleteId: ATHLETE_IDS.techniqueFlaw,
    count: 6,
    winRate: 0.45,
    recurringFlawTag: "ورود کم‌عمق روی تک‌خم — تکرار در چند مسابقه",
  },
  { athleteId: ATHLETE_IDS.newcomer, count: 0, winRate: 0.5 },
];

function generateMatch(
  config: MatchConfig,
  index: number,
  rng: Rng,
  style: "freestyle" | "greco",
  weightClassKg: number,
  daysAgo: number
): Match {
  const matchId = `match-${config.athleteId}-${index}`;
  const athleteCorner: WrestlerCorner = rng.pick(["red", "blue"]);
  const opponentCorner: WrestlerCorner = athleteCorner === "red" ? "blue" : "red";

  const willWin = rng.bool(config.winRate);
  const margin = TECHNICAL_SUPERIORITY_MARGIN[style];

  const events: MatchEvent[] = [];
  let athleteScore = 0;
  let opponentScore = 0;
  let period: 1 | 2 = 1;
  let timeSec = 0;
  const totalMatchSec = MATCH_PERIOD_MINUTES * 60 * 2;
  let outcome: MatchOutcome = "decision";
  let stoppedEarly = false;

  const numEvents = rng.int(4, 9);
  for (let i = 0; i < numEvents && !stoppedEarly; i++) {
    timeSec += rng.int(15, 45);
    if (timeSec > totalMatchSec) break;
    period = timeSec > MATCH_PERIOD_MINUTES * 60 ? 2 : 1;

    // Bias the scoring corner toward the eventual winner as the match progresses.
    const favorAthlete = willWin ? rng.bool(0.65) : rng.bool(0.35);
    const corner: WrestlerCorner = favorAthlete ? athleteCorner : opponentCorner;
    const origin = rng.pick(SCORING_ORIGINS);
    const points = ORIGIN_POINTS[origin];
    const state: MatchState = rng.pick(["standing", "standing", "par_terre", "passive"]);

    if (corner === athleteCorner) athleteScore += points;
    else opponentScore += points;

    events.push({
      id: `${matchId}-ev-${i}`,
      matchId,
      timeSec,
      period,
      corner,
      origin,
      points,
      techniqueName: rng.pick(TECHNIQUE_NAMES[origin]),
      state,
      confidencePct: rng.int(78, 98),
    });

    const diff = Math.abs(athleteScore - opponentScore);
    if (diff >= margin) {
      outcome = "technical_superiority";
      stoppedEarly = true;
    }
    // Rare fall finish.
    if (i >= 2 && rng.bool(0.06)) {
      outcome = "fall";
      stoppedEarly = true;
      if (favorAthlete) athleteScore += 1;
      else opponentScore += 1;
    }
  }

  // Reconcile final result with the intended win/loss outcome by nudging
  // the trailing corner's score down if the sampled events disagreed.
  let result: "win" | "loss";
  if (outcome === "fall" || outcome === "technical_superiority") {
    result = athleteScore >= opponentScore ? "win" : "loss";
  } else {
    result = willWin ? "win" : "loss";
    if (result === "win" && athleteScore <= opponentScore) {
      athleteScore = opponentScore + rng.int(1, 3);
    } else if (result === "loss" && opponentScore <= athleteScore) {
      opponentScore = athleteScore + rng.int(1, 3);
    }
  }

  const tags: string[] = [];
  if (config.recurringFlawTag && rng.bool(0.7)) tags.push(config.recurringFlawTag);
  if (result === "win") tags.push("دفاع خوب روی پا");
  if (outcome === "technical_superiority") tags.push("برتری فنی");

  return {
    id: matchId,
    athleteId: config.athleteId,
    opponentName: rng.pick(OPPONENT_NAMES),
    opponentCorner,
    competitionName: rng.pick([
      "جام باشگاه‌های کشور",
      "رقابت‌های قهرمانی استان",
      "اردوی انتخابی تیم ملی",
      "جام رستم",
    ]),
    date: isoDaysAgo(daysAgo),
    style,
    weightClassKg,
    result,
    outcome,
    finalScoreFor: athleteScore,
    finalScoreAgainst: opponentScore,
    events,
    tags,
  };
}

function generateAthleteMatches(config: MatchConfig): Match[] {
  const athlete = getAthlete(config.athleteId);
  if (!athlete) return [];
  const rng = new Rng(`matches-${config.athleteId}`);
  const matches: Match[] = [];
  let daysAgo = rng.int(10, 25);
  for (let i = 0; i < config.count; i++) {
    matches.push(
      generateMatch(config, i, rng, athlete.style, athlete.weightClassKg, daysAgo)
    );
    daysAgo += rng.int(14, 35);
  }
  return matches;
}

export const MATCHES: Record<string, Match[]> = Object.fromEntries(
  CONFIGS.map((c) => [c.athleteId, generateAthleteMatches(c)])
);

export function getMatch(matchId: string): Match | undefined {
  for (const list of Object.values(MATCHES)) {
    const found = list.find((m) => m.id === matchId);
    if (found) return found;
  }
  return undefined;
}

export function allMatches(): Match[] {
  return Object.values(MATCHES).flat();
}
