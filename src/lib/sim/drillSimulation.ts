import type { Technique, TechniqueExecution } from "@/lib/types";
import { getTechnique } from "@/lib/wrestling/techniques";

// ============================================================================
// Simulated technique-drill engine — single seam between the drill UI and
// "movement intelligence" for wrestling technique reps. Mirrors the shape of
// src/lib/aiSimulationService.ts's createRepSimulator from the base fitness
// product: same signature contract so a real CV pipeline can replace the
// body later without touching SmartMirrorView.
//
// Public API:
//   - createTechniqueSimulator(techniqueId, setIndex) -> tickable generator
// ============================================================================

const clamp = (n: number, lo = 0, hi = 100) => Math.max(lo, Math.min(hi, n));
const pick = <T,>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)];

const GOOD_FEEDBACK = ["ورود تمیز.", "کنترل خوب.", "تمپو عالی.", "اجرای محکم."];

function feedbackFor(rule: Technique, formScore: number, tempo: TechniqueExecution["tempo"]): string {
  if (formScore >= 88) return pick(GOOD_FEEDBACK);
  const pool = [...rule.commonMistakes];
  if (tempo === "fast") pool.push("سرعت ورود را کنترل کن.", "قبل از ورود فاصله را تنظیم کن.");
  if (tempo === "slow") pool.push("ورود را قاطع‌تر انجام بده.");
  return pick(pool);
}

function tempoFromScore(score: number): TechniqueExecution["tempo"] {
  if (score >= 85) return "good";
  if (score < 70) return Math.random() > 0.5 ? "fast" : "slow";
  return Math.random() > 0.6 ? "good" : "fast";
}

function depthFromScore(score: number): TechniqueExecution["entryDepth"] {
  if (score >= 82) return "deep";
  if (score >= 68) return "good";
  return "shallow";
}

export function createTechniqueSimulator(techniqueId: string, setIndex: number) {
  const rule = getTechnique(techniqueId);
  if (!rule) throw new Error(`Unknown technique: ${techniqueId}`);
  const [lo, hi] = rule.scoreBand;

  return {
    rule,
    next(repNumber: number): TechniqueExecution {
      const fatigueDrop = (setIndex - 1) * 2 + Math.min(repNumber, 6) * 1.1;
      const raw = hi - Math.random() * (hi - lo) - fatigueDrop;
      const formScore = Math.round(clamp(raw, lo - 4, hi));

      const valid = formScore >= 65;
      const tempo = tempoFromScore(formScore);
      const entryDepth = depthFromScore(formScore);
      const entryTimeMs = Math.round(420 + Math.random() * 380 + (100 - formScore) * 3);
      const feedback = feedbackFor(rule, formScore, tempo);

      return { repNumber, valid, formScore, entryTimeMs, entryDepth, tempo, feedback };
    },
  };
}

export function summarizeDrill(executions: TechniqueExecution[]): {
  totalReps: number;
  validReps: number;
  averageFormScore: number;
  bestRep?: number;
  avgEntryTimeMs: number;
} {
  const total = executions.length;
  const valid = executions.filter((e) => e.valid).length;
  const avg = total === 0 ? 0 : Math.round(executions.reduce((s, e) => s + e.formScore, 0) / total);
  const best = executions.reduce((m, e) => (e.formScore > m ? e.formScore : m), 0);
  const avgEntryTimeMs =
    total === 0 ? 0 : Math.round(executions.reduce((s, e) => s + e.entryTimeMs, 0) / total);
  return { totalReps: total, validReps: valid, averageFormScore: avg, bestRep: best || undefined, avgEntryTimeMs };
}
