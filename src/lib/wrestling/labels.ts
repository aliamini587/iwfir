import type { AgeCategory, Province, WrestlingStyle, Role, TrainingSessionType, BodyRegion } from "@/lib/types";

// ============================================================================
// Shared Persian display labels for wrestling domain enums. Centralized so
// every view/sim file renders the same label instead of re-deriving it.
// ============================================================================

export const PROVINCE_LABELS_FA: Record<Province, string> = {
  tehran: "تهران",
  khorasan_razavi: "خراسان رضوی",
  kermanshah: "کرمانشاه",
  mazandaran: "مازندران",
  gilan: "گیلان",
  isfahan: "اصفهان",
  west_azerbaijan: "آذربایجان غربی",
  fars: "فارس",
  qom: "قم",
  alborz: "البرز",
};

export const AGE_CATEGORY_LABELS_FA: Record<AgeCategory, string> = {
  nonahalan: "نونهالان",
  nojavanan: "نوجوانان",
  javanan: "جوانان",
  omid: "امید",
  bozorgsalan: "بزرگسالان",
};

export const STYLE_LABELS_FA: Record<WrestlingStyle, string> = {
  freestyle: "آزاد",
  greco: "فرنگی",
};

export const ROLE_LABELS_FA: Record<Role, string> = {
  athlete: "ورزشکار",
  coach: "مربی",
  doctor: "پزشک / علوم ورزشی",
  federation: "فدراسیون",
};

export const SESSION_TYPE_LABELS_FA: Record<TrainingSessionType, string> = {
  technique: "تمرین فنی",
  randori: "کشتی آزاد (راندوری)",
  conditioning: "آمادگی جسمانی",
  strength: "قدرتی",
  recovery: "ریکاوری",
};

export const BODY_REGION_LABELS_FA: Record<BodyRegion, string> = {
  shoulder: "شانه",
  knee: "زانو",
  elbow: "آرنج",
  neck: "گردن",
  lower_back: "کمر",
  ankle: "مچ پا",
  head: "سر",
  rib: "دنده",
};

export function bodyRegionLabel(r: BodyRegion): string {
  return BODY_REGION_LABELS_FA[r];
}

export function provinceLabel(p: Province): string {
  return PROVINCE_LABELS_FA[p];
}
export function ageCategoryLabel(a: AgeCategory): string {
  return AGE_CATEGORY_LABELS_FA[a];
}
export function styleLabel(s: WrestlingStyle): string {
  return STYLE_LABELS_FA[s];
}
export function roleLabel(r: Role): string {
  return ROLE_LABELS_FA[r];
}
export function sessionTypeLabel(t: TrainingSessionType): string {
  return SESSION_TYPE_LABELS_FA[t];
}
