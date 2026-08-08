import type { AssistantToolCall, Role } from "@/lib/types";
import {
  weightCutAssessment,
  latestReadiness,
  latestACWR,
  SESSIONS,
  coachRosterIds,
  getAthlete,
  activeInjury,
  INJURIES,
  BODY_COMPOSITION,
  provinceAggregates,
  talentPool,
} from "@/lib/mock";
import { FIXED_TODAY } from "@/lib/mock/seed";
import { provinceLabel, sessionTypeLabel } from "@/lib/wrestling/labels";

// ============================================================================
// Simulated assistant. No LLM call — an intent matcher over a fixed pattern
// set, a role-scoped tool registry with real signatures (so swapping in a
// real model later only means replacing tool bodies), and templated replies
// filled with real numbers from the canonical mock dataset. Build spec §6.4.
// ============================================================================

export interface AssistantTool {
  name: string;
  description: string;
  allowedRoles: Role[];
  inputSchema: string;
  outputSchema: string;
}
export const TOOL_REGISTRY: AssistantTool[] = [
  { name: "getWeightPlan", description: "برنامه و وضعیت کات وزن ورزشکار", allowedRoles: ["athlete", "coach", "doctor"], inputSchema: "{ athleteId: string }", outputSchema: "WeightCutAssessment" },
  { name: "getReadiness", description: "امتیاز آمادگی روزانه", allowedRoles: ["athlete", "coach"], inputSchema: "{ athleteId: string }", outputSchema: "{ score: number }" },
  { name: "getTodaySession", description: "جلسهٔ تمرینی امروز یا آخرین جلسه", allowedRoles: ["athlete", "coach"], inputSchema: "{ athleteId: string }", outputSchema: "TrainingSessionLog | null" },
  { name: "getNextCompetition", description: "روزهای باقی‌مانده تا وزن‌کشی مسابقهٔ بعدی", allowedRoles: ["athlete", "coach"], inputSchema: "{ athleteId: string }", outputSchema: "{ daysToWeighIn: number }" },
  { name: "getTeamRoster", description: "فهرست ورزشکاران تحت پوشش مربی", allowedRoles: ["coach"], inputSchema: "{ coachId: string }", outputSchema: "AthleteProfile[]" },
  { name: "getTeamACWR", description: "وضعیت بار تمرینی (ACWR) تیم", allowedRoles: ["coach"], inputSchema: "{ coachId: string }", outputSchema: "ACWRPoint[]" },
  { name: "getInjuryHistory", description: "سابقهٔ آسیب‌دیدگی ورزشکار", allowedRoles: ["doctor"], inputSchema: "{ athleteId: string }", outputSchema: "Injury[]" },
  { name: "getSymmetryReport", description: "گزارش تقارن بدنی از آخرین BIA", allowedRoles: ["doctor"], inputSchema: "{ athleteId: string }", outputSchema: "{ symmetryScorePct: number }" },
  { name: "getRTPStatus", description: "وضعیت مراحل بازگشت به بازی", allowedRoles: ["doctor"], inputSchema: "{ athleteId: string }", outputSchema: "{ stage: number }" },
  { name: "getProvinceAggregates", description: "تجمیع داده به تفکیک استان", allowedRoles: ["federation"], inputSchema: "{}", outputSchema: "ProvinceAggregate[]" },
  { name: "getTalentPool", description: "مخزن استعداد بر اساس نُرم ملی", allowedRoles: ["federation"], inputSchema: "{}", outputSchema: "{ athleteId: string; avgPercentile: number }[]" },
];

export interface AssistantContext {
  role: Role;
  userId: string; // athleteId for athlete role, coachId/doctorId/federationId otherwise
  focusAthleteId?: string; // selected athlete for coach/doctor/federation queries
}

export interface AssistantResult {
  toolCalls: AssistantToolCall[];
  text: string;
  refused?: boolean;
}

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function matches(query: string, keywords: string[]): boolean {
  return keywords.some((k) => query.includes(k));
}

const REFUSAL_MEDICAL = [
  "دارو",
  "مسکن",
  "تجویز",
  "قرص",
  "دوز",
];
const REFUSAL_UNSAFE_CUT = ["زیر وزن ایمن", "سریع‌تر از حد ایمن", "بیشتر از حد مجاز کم کنم", "سریع کات کنم"];
const REFUSAL_HEAD_IMPACT = ["ضربه به سر", "مغزی", "کانکشن"];

function resolveFocusAthlete(ctx: AssistantContext): string | null {
  if (ctx.role === "athlete") return ctx.userId;
  if (ctx.focusAthleteId) return ctx.focusAthleteId;
  if (ctx.role === "coach") {
    const roster = coachRosterIds(ctx.userId);
    return roster[0] ?? null;
  }
  return null;
}

const EXAMPLE_QUESTIONS: Record<Role, string[]> = {
  athlete: ["تا مسابقه چند کیلو مونده؟", "آمادگی امروزم چطوره؟", "تمرین امروز چیه؟"],
  coach: ["کدوم بچه‌ها تو ناحیهٔ خطر بار تمرینی‌ان؟", "وضعیت وزن تیم چطوره؟", "فهرست تیمم رو بده"],
  doctor: ["تقارن این ورزشکار در شش ماه اخیر چطوره؟", "سابقهٔ آسیب این ورزشکار چیه؟", "وضعیت RTP الان چیه؟"],
  federation: ["کدوم استان‌ها بیشترین کات وزن خطرناک رو دارن؟", "مخزن استعداد رو نشون بده", "نُرم ملی چیه؟"],
};

export function suggestedQuestions(role: Role): string[] {
  return EXAMPLE_QUESTIONS[role];
}

export async function runAssistantQuery(
  query: string,
  ctx: AssistantContext,
  onToolCall?: (call: AssistantToolCall, index: number) => void
): Promise<AssistantResult> {
  const q = query.trim();

  // ---- Safety boundaries (checked before anything else) ------------------
  if (matches(q, REFUSAL_MEDICAL)) {
    return {
      refused: true,
      toolCalls: [],
      text: "من نمی‌تونم تجویز پزشکی بدم یا دربارهٔ دارو نظر بدم. این سؤال رو با پزشک تیم مطرح کن.",
    };
  }
  if (matches(q, REFUSAL_UNSAFE_CUT)) {
    return {
      refused: true,
      toolCalls: [],
      text: "من نمی‌تونم برنامهٔ کاهش وزنی زیر آستانهٔ ایمن پیشنهاد بدم — این می‌تونه خطرناک باشه. برای کات وزن سریع حتماً با پزشک یا کارشناس علوم ورزشی هماهنگ کن.",
    };
  }
  if (matches(q, REFUSAL_HEAD_IMPACT)) {
    return {
      refused: true,
      toolCalls: [],
      text: "بعد از هر ضربهٔ احتمالی به سر، تأیید بازگشت به تمرین فقط با پزشک تیم است — من این تأیید رو نمی‌تونم بدم.",
    };
  }

  const focusId = resolveFocusAthlete(ctx);
  const calls: AssistantToolCall[] = [];
  let stepIndex = 0;
  const call = async (name: string, argsSummary: string) => {
    const c: AssistantToolCall = { name, argsSummary };
    calls.push(c);
    onToolCall?.(c, stepIndex++);
    await delay(450 + Math.random() * 500);
  };

  // ---- Athlete intents -----------------------------------------------------
  if (ctx.role === "athlete" || (ctx.role === "coach" && focusId)) {
    if (matches(q, ["چند کیلو مونده", "تا مسابقه", "وزن‌کشی کی"]) && focusId) {
      await call("getWeightPlan", `{ athleteId: "${focusId}" }`);
      await call("getNextCompetition", `{ athleteId: "${focusId}" }`);
      const assessment = weightCutAssessment(focusId);
      if (assessment) {
        return {
          toolCalls: calls,
          text: `${assessment.daysToWeighIn} روز تا وزن‌کشی و ${assessment.gapKg.toFixed(1)} کیلوگرم فاصله. با آهنگ فعلی، روزی ${Math.round(assessment.dailyRateKg * 1000)} گرم — ${assessment.riskLevel === "danger" ? "این بالای آستانهٔ ایمن است." : assessment.riskLevel === "watch" ? "این نزدیک آستانهٔ ایمن است، مراقب باش." : "این در محدودهٔ ایمن است."}`,
        };
      }
    }

    if (matches(q, ["آمادگی", "ریکاوری", "خستگی"]) && focusId) {
      await call("getReadiness", `{ athleteId: "${focusId}" }`);
      const readiness = latestReadiness(focusId);
      const acwr = latestACWR(focusId);
      return {
        toolCalls: calls,
        text:
          readiness !== null
            ? `امتیاز آمادگی امروز ${readiness} از ۱۰۰ است.${acwr ? ` نسبت بار تمرینی (ACWR) در ناحیهٔ «${zoneLabel(acwr.zone)}» قرار دارد.` : ""}`
            : "داده‌ای برای آمادگی امروز ثبت نشده — هنوز پرسشنامهٔ صبحگاهی پر نشده.",
      };
    }

    if (matches(q, ["تمرین امروز", "برنامهٔ امروز", "برنامه امروز"]) && focusId) {
      await call("getTodaySession", `{ athleteId: "${focusId}" }`);
      const sessions = SESSIONS[focusId] ?? [];
      const today = sessions.find((s) => s.date.slice(0, 10) === FIXED_TODAY.slice(0, 10));
      const latest = sessions[sessions.length - 1];
      const target = today ?? latest;
      return {
        toolCalls: calls,
        text: target
          ? `${today ? "امروز" : "آخرین جلسهٔ ثبت‌شده"}: ${sessionTypeLabel(target.type)} — ${target.durationMin} دقیقه با RPE ${target.rpe}.`
          : "هنوز جلسهٔ تمرینی ثبت نشده.",
      };
    }
  }

  // ---- Coach intents ---------------------------------------------------
  if (ctx.role === "coach") {
    if (matches(q, ["فهرست تیم", "ورزشکارهای من", "لیست تیم"])) {
      await call("getTeamRoster", `{ coachId: "${ctx.userId}" }`);
      const roster = coachRosterIds(ctx.userId).map((id) => getAthlete(id)?.name).filter(Boolean);
      return { toolCalls: calls, text: `تیم شما: ${roster.join("، ")}.` };
    }
    if (matches(q, ["ناحیهٔ خطر", "ناحیه خطر", "بار تمرینی", "ACWR", "acwr"])) {
      await call("getTeamACWR", `{ coachId: "${ctx.userId}" }`);
      const roster = coachRosterIds(ctx.userId);
      const risky = roster
        .map((id) => ({ id, acwr: latestACWR(id) }))
        .filter((r) => r.acwr && (r.acwr.zone === "danger" || r.acwr.zone === "caution"));
      return {
        toolCalls: calls,
        text: risky.length
          ? `در ناحیهٔ خطر بار تمرینی: ${risky.map((r) => getAthlete(r.id)?.name).join("، ")}.`
          : "در حال حاضر هیچ‌کدام از ورزشکاران تیم در ناحیهٔ خطر بار تمرینی نیستند.",
      };
    }
    if (matches(q, ["وضعیت وزن تیم", "کات وزن تیم"])) {
      await call("getTeamRoster", `{ coachId: "${ctx.userId}" }`);
      const roster = coachRosterIds(ctx.userId);
      const risky = roster
        .map((id) => weightCutAssessment(id))
        .filter((a) => a && a.riskLevel !== "safe");
      return {
        toolCalls: calls,
        text: risky.length
          ? `نیاز به پایش وزن: ${risky.map((a) => `${getAthlete(a!.athleteId)?.name} (${a!.riskLevel === "danger" ? "خطر" : "مراقبت"})`).join("، ")}.`
          : "وضعیت وزن همهٔ اعضای تیم در محدودهٔ ایمن است.",
      };
    }
  }

  // ---- Doctor intents ----------------------------------------------------
  if (ctx.role === "doctor" && focusId) {
    if (matches(q, ["سابقهٔ آسیب", "سابقه آسیب", "آسیب‌دیدگی"])) {
      await call("getInjuryHistory", `{ athleteId: "${focusId}" }`);
      const list = INJURIES[focusId] ?? [];
      return {
        toolCalls: calls,
        text: list.length
          ? `${list.length} رکورد آسیب ثبت شده — آخرین مورد: ${list[list.length - 1].diagnosis}.`
          : "هیچ سابقهٔ آسیبی برای این ورزشکار ثبت نشده.",
      };
    }
    if (matches(q, ["تقارن"])) {
      await call("getSymmetryReport", `{ athleteId: "${focusId}" }`);
      const comp = BODY_COMPOSITION[focusId];
      return {
        toolCalls: calls,
        text: comp
          ? `امتیاز تقارن پا ${comp.symmetryScorePct}٪ است — وضعیت: ${comp.symmetryFlag === "risk" ? "ریسک، نیاز به غربالگری" : comp.symmetryFlag === "watch" ? "قابل‌پایش" : "طبیعی"}.`
          : "دادهٔ BIA برای این ورزشکار ثبت نشده.",
      };
    }
    if (matches(q, ["RTP", "بازگشت به بازی", "rtp"])) {
      await call("getRTPStatus", `{ athleteId: "${focusId}" }`);
      const injury = activeInjury(focusId);
      return {
        toolCalls: calls,
        text: injury
          ? `مرحلهٔ فعلی بازگشت به بازی: ${injury.rtpStage ?? "—"}. ${injury.rtpNotes ?? ""}`
          : "این ورزشکار در حال حاضر پروندهٔ آسیب فعالی ندارد.",
      };
    }
  }

  // ---- Federation intents -------------------------------------------------
  if (ctx.role === "federation") {
    if (matches(q, ["استان", "کات وزن خطرناک"])) {
      await call("getProvinceAggregates", "{}");
      const top = [...provinceAggregates()].sort((a, b) => b.dangerousWeightCutCount - a.dangerousWeightCutCount)[0];
      return {
        toolCalls: calls,
        text: top && top.dangerousWeightCutCount > 0
          ? `بیشترین کات وزن خطرناک در حال حاضر مربوط به استان ${provinceLabel(top.province)} است (${top.dangerousWeightCutCount} مورد).`
          : "در حال حاضر هیچ استانی مورد کات وزن خطرناک فعال ندارد.",
      };
    }
    if (matches(q, ["استعداد", "مخزن استعداد"])) {
      await call("getTalentPool", "{}");
      const pool = talentPool();
      return {
        toolCalls: calls,
        text: pool.length
          ? `${pool.length} ورزشکار بالای صدک ۹۰ ملی شناسایی شده — برجسته‌ترین: ${getAthlete(pool[0].athleteId)?.name} (صدک ${pool[0].avgPercentile}).`
          : "در حال حاضر ورزشکاری بالای آستانهٔ استعداد ملی ثبت نشده.",
      };
    }
  }

  // ---- Fallback: honest miss ------------------------------------------
  return {
    toolCalls: calls,
    text: `متوجهٔ این سؤال نشدم. می‌تونی یکی از این‌ها رو بپرسی: «${suggestedQuestions(ctx.role).join("»، «")}»`,
  };
}

function zoneLabel(zone: string): string {
  const labels: Record<string, string> = {
    undertrained: "کم‌تمرینی",
    optimal: "بهینه",
    caution: "احتیاط",
    danger: "خطر",
  };
  return labels[zone] ?? zone;
}
