import type { Technique } from "@/lib/types";

// ============================================================================
// Technique registry — a real registry (array keyed by id), not a hardcoded
// TypeScript union. Per the build spec (§11): adding a technique later must
// not require touching multiple files' type unions.
// ============================================================================

const SURROGATE_VIDEOS = [
  "/images_videos/mirror1.mp4",
  "/images_videos/mirror2.mp4",
  "/images_videos/mirror3.mp4",
  "/images_videos/mirror4.mp4",
];

export const TECHNIQUES: Technique[] = [
  {
    id: "tak-kham",
    name: "تک‌خم",
    style: "both",
    category: "takedown",
    difficulty: "beginner",
    videoSrc: SURROGATE_VIDEOS[0],
    phases: [
      { order: 1, title: "تنظیم فاصله", description: "ورود از فاصلهٔ ایمن با تعادل رو به جلو." },
      { order: 2, title: "ورود پا", description: "قدم انفجاری و گرفتن یک پای حریف." },
      { order: 3, title: "تکمیل و کنترل", description: "بلند کردن پا و رساندن حریف به تشک." },
    ],
    commonMistakes: ["ورود کم‌عمق", "سر بالا در لحظهٔ ورود", "رها کردن کنترل پا پس از گرفتن"],
    scoreBand: [68, 88],
  },
  {
    id: "double-leg",
    name: "دبل",
    style: "freestyle",
    category: "takedown",
    difficulty: "intermediate",
    videoSrc: SURROGATE_VIDEOS[1],
    phases: [
      { order: 1, title: "تغییر سطح", description: "پایین بردن مرکز ثقل بدون خم شدن کمر." },
      { order: 2, title: "ورود دو پا", description: "قفل دو پای حریف با شانه محکم به ران." },
      { order: 3, title: "تکمیل و چرخش", description: "چرخش هیپ و به‌زمین‌رساندن." },
    ],
    commonMistakes: ["خم شدن کمر به‌جای پایین بردن زانو", "دیر رها کردن سر", "تعادل ضعیف در تکمیل"],
    scoreBand: [72, 90],
  },
  {
    id: "kandeh-pa",
    name: "کنده پا",
    style: "both",
    category: "takedown",
    difficulty: "intermediate",
    videoSrc: SURROGATE_VIDEOS[2],
    phases: [
      { order: 1, title: "قفل مچ", description: "کنترل مچ پای حریف پس از دفاع اولیه." },
      { order: 2, title: "بلند کردن و کندن", description: "بلند کردن پا هم‌زمان با فشار به بالاتنه." },
    ],
    commonMistakes: ["از دست دادن قفل مچ", "عدم فشار هم‌زمان بالاتنه"],
    scoreBand: [65, 85],
  },
  {
    id: "soplex",
    name: "سوپلکس",
    style: "greco",
    category: "throw",
    difficulty: "advanced",
    videoSrc: SURROGATE_VIDEOS[3],
    phases: [
      { order: 1, title: "قفل کمر", description: "قفل کامل دور کمر حریف از پشت یا پهلو." },
      { order: 2, title: "خم شدن و پرتاب", description: "خم شدن زانو و پرتاب با کمان کامل کمر." },
      { order: 3, title: "فرود کنترل‌شده", description: "حفظ قفل تا فرود کامل روی تشک." },
    ],
    commonMistakes: ["کمان ناقص کمر", "رها کردن قفل قبل از فرود", "عدم چرخش هیپ"],
    scoreBand: [60, 84],
  },
  {
    id: "fitileh",
    name: "فیتیله",
    style: "greco",
    category: "throw",
    difficulty: "advanced",
    videoSrc: SURROGATE_VIDEOS[0],
    phases: [
      { order: 1, title: "قفل بغل", description: "قفل زیر بغل حریف با چرخش هیپ." },
      { order: 2, title: "پرتاب چرخشی", description: "چرخش کامل بدن و پرتاب حریف از روی شانه." },
    ],
    commonMistakes: ["قفل شل بغل", "چرخش ناقص هیپ", "از دست دادن تعادل حین چرخش"],
    scoreBand: [62, 82],
  },
  {
    id: "baraandaz",
    name: "بارانداز",
    style: "freestyle",
    category: "takedown",
    difficulty: "advanced",
    videoSrc: SURROGATE_VIDEOS[1],
    phases: [
      { order: 1, title: "قفل دو پا از پهلو", description: "ورود جانبی و قفل هر دو پای حریف." },
      { order: 2, title: "بلند کردن و انداختن", description: "بلند کردن کامل و کنترل فرود." },
    ],
    commonMistakes: ["ورود از زاویهٔ نامناسب", "عدم کنترل فرود"],
    scoreBand: [66, 87],
  },
  {
    id: "segak",
    name: "سگک",
    style: "both",
    category: "par_terre_defense",
    difficulty: "intermediate",
    videoSrc: SURROGATE_VIDEOS[2],
    phases: [
      { order: 1, title: "دفاع اولیه", description: "قفل دست مهاجم قبل از تکمیل کنترل." },
      { order: 2, title: "چرخش و برگشت", description: "چرخش زیر بازوی حریف برای برگشت امتیاز." },
    ],
    commonMistakes: ["دیر شروع دفاع", "رها کردن قفل دست حریف"],
    scoreBand: [64, 86],
  },
  {
    id: "par-terre-turk",
    name: "ترک پارتر (گاد رول)",
    style: "both",
    category: "par_terre_offense",
    difficulty: "intermediate",
    videoSrc: SURROGATE_VIDEOS[3],
    phases: [
      { order: 1, title: "کنترل بدن", description: "قفل کامل دور کمر یا بازو از پارتر." },
      { order: 2, title: "چرخش", description: "چرخش کامل حریف روی تشک برای اکسپوژر." },
    ],
    commonMistakes: ["قفل ناقص", "از دست دادن فشار در میانهٔ چرخش"],
    scoreBand: [70, 90],
  },
];

export function getTechnique(id: string): Technique | undefined {
  return TECHNIQUES.find((t) => t.id === id);
}

export function techniquesByCategory(): Record<string, Technique[]> {
  return TECHNIQUES.reduce<Record<string, Technique[]>>((acc, t) => {
    (acc[t.category] ??= []).push(t);
    return acc;
  }, {});
}
