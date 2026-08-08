import type { StaffProfile } from "@/lib/types";
import { ATHLETE_IDS } from "./athletes";
import { Rng } from "./seed";

// ============================================================================
// Non-athlete accounts: 2 coaches, 1 doctor, 1 federation manager,
// 1 province board head. Coaches carry the 8 hero personas plus enough
// lightweight filler rows to reach a realistic 8-12 athlete roster.
// ============================================================================

const FILLER_FIRST = [
  "امیر",
  "سجاد",
  "رضا",
  "علی",
  "محمد",
  "یاسین",
  "بهزاد",
  "کاوه",
  "شاهین",
  "فرهاد",
];
const FILLER_LAST = [
  "نوری",
  "صادقی",
  "رحیمی",
  "قربانی",
  "زارعی",
  "مهدوی",
  "شریفی",
  "فروزان",
  "طاهری",
  "یوسفی",
];

function fillerNames(count: number, seedKey: string): string[] {
  const rng = new Rng(seedKey);
  const used = new Set<string>();
  const names: string[] = [];
  while (names.length < count) {
    const name = `${rng.pick(FILLER_FIRST)} ${rng.pick(FILLER_LAST)}`;
    if (used.has(name)) continue;
    used.add(name);
    names.push(name);
  }
  return names;
}

export const FILLER_ATHLETE_NAMES: Record<"coach-1" | "coach-2", string[]> = {
  "coach-1": fillerNames(6, "filler-coach-1"),
  "coach-2": fillerNames(5, "filler-coach-2"),
};

export const STAFF: StaffProfile[] = [
  {
    id: "coach-1",
    name: "مربی رحیم شریفی",
    role: "coach",
    title: "سرمربی تیم آزادکاران",
    province: "tehran",
    athleteIds: [
      ATHLETE_IDS.reference,
      ATHLETE_IDS.weightCut,
      ATHLETE_IDS.asymmetry,
      ATHLETE_IDS.techniqueFlaw,
    ],
    avatarInitials: "ر‌ش",
    avatarTone: "cyan",
  },
  {
    id: "coach-2",
    name: "مربی سهیل کاظمی",
    role: "coach",
    title: "سرمربی تیم فرنگی‌کاران",
    province: "gilan",
    athleteIds: [
      ATHLETE_IDS.overtraining,
      ATHLETE_IDS.rtp,
      ATHLETE_IDS.talent,
      ATHLETE_IDS.newcomer,
    ],
    avatarInitials: "س‌ک",
    avatarTone: "amber",
  },
  {
    id: "doctor-1",
    name: "دکتر لیلا حیدری",
    role: "doctor",
    title: "پزشک تیم ملی / کارشناس علوم ورزشی",
    avatarInitials: "ل‌ح",
    avatarTone: "rose",
  },
  {
    id: "federation-1",
    name: "مهندس کامران اسدی",
    role: "federation",
    title: "مدیر فناوری فدراسیون کشتی",
    avatarInitials: "ک‌ا",
    avatarTone: "violet",
  },
  {
    id: "province-head-1",
    name: "حمید رستگار",
    role: "federation",
    title: "رئیس هیئت کشتی استان تهران",
    province: "tehran",
    avatarInitials: "ح‌ر",
    avatarTone: "emerald",
  },
];

export function getStaff(id: string): StaffProfile | undefined {
  return STAFF.find((s) => s.id === id);
}

export function coachRosterIds(coachId: string): string[] {
  const coach = STAFF.find((s) => s.id === coachId && s.role === "coach");
  return coach?.athleteIds ?? [];
}
