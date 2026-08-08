import { getMatch } from "@/lib/mock/matches";
import type { Match } from "@/lib/types";

// ============================================================================
// Simulated match-analysis pipeline. Matches are already fully tagged in the
// canonical mock dataset — what this module simulates is the *process* of
// reading a scoreboard, splitting corners, detecting standing/par-terre
// state, and classifying technique, each with a realistic (never 100%)
// confidence and a human-perceptible delay. See build spec §6.2: this is
// meant to be one of the strongest moments in the demo because it explains
// both process and result.
// ============================================================================

export type PipelineStageId =
  | "scoreboard_read"
  | "corner_split"
  | "state_detection"
  | "technique_classification";

export interface PipelineStageResult {
  id: PipelineStageId;
  label: string;
  confidencePct: number;
}

const STAGE_DEFS: { id: PipelineStageId; label: string; confidenceRange: [number, number] }[] = [
  { id: "scoreboard_read", label: "در حال خواندن اسکوربورد (L1)", confidenceRange: [93, 98] },
  { id: "corner_split", label: "تفکیک قرمز و آبی (L2)", confidenceRange: [88, 96] },
  { id: "state_detection", label: "تشخیص وضعیت: ایستاده / پارتر", confidenceRange: [84, 93] },
  { id: "technique_classification", label: "طبقه‌بندی فن (L3)", confidenceRange: [76, 89] },
];

function randomInRange([lo, hi]: [number, number]): number {
  return Math.round(lo + Math.random() * (hi - lo));
}

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Runs the simulated pipeline stage by stage, invoking onStage as each one
 * completes (with a realistic per-stage delay), then resolves with the
 * pre-tagged Match once every stage has "finished". Pass an AbortSignal to
 * cancel mid-run if the user navigates away.
 */
export async function runMatchAnalysisPipeline(
  matchId: string,
  onStage: (stage: PipelineStageResult, index: number, total: number) => void,
  signal?: AbortSignal
): Promise<Match | null> {
  for (let i = 0; i < STAGE_DEFS.length; i++) {
    if (signal?.aborted) return null;
    const def = STAGE_DEFS[i];
    await delay(800 + Math.random() * 1200);
    if (signal?.aborted) return null;
    onStage({ id: def.id, label: def.label, confidencePct: randomInRange(def.confidenceRange) }, i, STAGE_DEFS.length);
  }
  return getMatch(matchId) ?? null;
}

export function pipelineStageLabels(): { id: PipelineStageId; label: string }[] {
  return STAGE_DEFS.map((d) => ({ id: d.id, label: d.label }));
}
