import type { Injury, SkinCheckEntry, BodyRegion, InjurySeverity } from "@/lib/types";
import { ATHLETE_IDS } from "./athletes";
import { Rng, isoDaysAgo } from "./seed";

// ============================================================================
// Injury records (0-3 per athlete) + skin checks. The RTP persona (Kian)
// carries the demo's headline story: an active injury at RTP stage 3.
// ============================================================================

interface InjuryDef {
  region: BodyRegion;
  severity: InjurySeverity;
  diagnosis: string;
  daysAgo: number;
  status: Injury["status"];
  rtpStage?: Injury["rtpStage"];
  rtpNotes?: string;
  headImpact?: boolean;
}

const INJURY_DEFS: Record<string, InjuryDef[]> = {
  [ATHLETE_IDS.reference]: [
    {
      region: "ankle",
      severity: "minor",
      diagnosis: "پیچ‌خوردگی خفیف مچ پا در تمرین",
      daysAgo: 210,
      status: "recovered",
    },
  ],
  [ATHLETE_IDS.weightCut]: [],
  [ATHLETE_IDS.asymmetry]: [
    {
      region: "knee",
      severity: "moderate",
      diagnosis: "کشیدگی رباط جانبی زانوی چپ",
      daysAgo: 260,
      status: "recovered",
    },
    {
      region: "head",
      severity: "moderate",
      diagnosis: "ضربهٔ سر حین فرود از پرتاب — پروتکل ضربهٔ مغزی اجرا شد",
      daysAgo: 150,
      status: "recovered",
      headImpact: true,
    },
  ],
  [ATHLETE_IDS.overtraining]: [
    {
      region: "lower_back",
      severity: "minor",
      diagnosis: "درد مزمن کمر مرتبط با بار تمرینی بالا",
      daysAgo: 20,
      status: "active",
    },
  ],
  [ATHLETE_IDS.rtp]: [
    {
      region: "shoulder",
      severity: "severe",
      diagnosis: "دررفتگی شانهٔ راست حین دبل لگ",
      daysAgo: 64,
      status: "in_rtp",
      rtpStage: 3,
      rtpNotes:
        "مرحلهٔ ۳ بازگشت به بازی: تمرین فنی بدون فشار مقاومتی مجاز، ورود به راندوری کامل هنوز ممنوع.",
    },
  ],
  [ATHLETE_IDS.talent]: [],
  [ATHLETE_IDS.techniqueFlaw]: [
    {
      region: "elbow",
      severity: "minor",
      diagnosis: "کوفتگی آرنج در تمرین سوپلکس",
      daysAgo: 45,
      status: "recovered",
    },
  ],
  [ATHLETE_IDS.newcomer]: [],
};

export const INJURIES: Record<string, Injury[]> = Object.fromEntries(
  Object.entries(INJURY_DEFS).map(([athleteId, defs]) => [
    athleteId,
    defs.map((d, i) => ({
      id: `injury-${athleteId}-${i}`,
      athleteId,
      region: d.region,
      severity: d.severity,
      diagnosis: d.diagnosis,
      dateOccurred: isoDaysAgo(d.daysAgo),
      status: d.status,
      rtpStage: d.rtpStage,
      rtpNotes: d.rtpNotes,
      headImpact: d.headImpact,
    })),
  ])
);

export function activeInjury(athleteId: string): Injury | null {
  const list = INJURIES[athleteId] ?? [];
  return list.find((i) => i.status === "active" || i.status === "in_rtp") ?? null;
}

// ----------------------------------------------------------------------------
// Skin checks — required before every mat session (ringworm / staph screen).
// ----------------------------------------------------------------------------
const SKIN_CHECK_ATHLETE_IDS = Object.keys(INJURY_DEFS).filter(
  (id) => id !== ATHLETE_IDS.newcomer
);

export const SKIN_CHECKS: Record<string, SkinCheckEntry[]> = Object.fromEntries(
  SKIN_CHECK_ATHLETE_IDS.map((athleteId) => {
    const rng = new Rng(`skin-${athleteId}`);
    const entries: SkinCheckEntry[] = [];
    for (let d = 30; d >= 0; d -= rng.int(2, 5)) {
      const flagged = rng.bool(0.06);
      entries.push({
        athleteId,
        date: isoDaysAgo(d),
        status: flagged ? "flagged" : "clear",
        note: flagged ? "ضایعهٔ پوستی مشکوک — ارجاع به پزشک قبل از تمرین" : undefined,
      });
    }
    return [athleteId, entries];
  })
);
