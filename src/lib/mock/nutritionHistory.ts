import type { MealLogEntry, MealType } from "@/lib/types";
import { ATHLETE_IDS } from "./athletes";
import { FIXED_TODAY, Rng, isoDaysAgo } from "./seed";

// ============================================================================
// Per-athlete meal history generator. Uses deterministic PRNG so numbers
// stay stable across refreshes, just like weightHistory.ts.
// ============================================================================

interface MealTemplate {
  foodName: string;
  caloriesPer100g: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
  portionG: number;
}

const MEALS: Record<MealType, MealTemplate[]> = {
  breakfast: [
    { foodName: "املت با نان", caloriesPer100g: 210, proteinG: 11, carbsG: 16, fatG: 13, portionG: 280 },
    { foodName: "نصفهٔ سنگک + پنیر + گردو", caloriesPer100g: 300, proteinG: 10, carbsG: 35, fatG: 15, portionG: 180 },
    { foodName: "جو دوسر با عسل و موز", caloriesPer100g: 150, proteinG: 5, carbsG: 25, fatG: 4, portionG: 250 },
    { foodName: "عدسی با نان بربری", caloriesPer100g: 160, proteinG: 5, carbsG: 24, fatG: 5, portionG: 350 },
    { foodName: "شیربرنج + کشمش", caloriesPer100g: 155, proteinG: 4, carbsG: 22, fatG: 6, portionG: 300 },
  ],
  lunch: [
    { foodName: "چلوکباب کوبیده", caloriesPer100g: 200, proteinG: 16, carbsG: 10, fatG: 12, portionG: 380 },
    { foodName: "قرمه‌سبزی با برنج", caloriesPer100g: 140, proteinG: 5, carbsG: 18, fatG: 5, portionG: 420 },
    { foodName: "جوجه‌کباب با سالاد", caloriesPer100g: 175, proteinG: 22, carbsG: 3, fatG: 9, portionG: 350 },
    { foodName: "خوراک لوبیا + برنج", caloriesPer100g: 155, proteinG: 7, carbsG: 22, fatG: 4, portionG: 400 },
    { foodName: "ته‌چین", caloriesPer100g: 195, proteinG: 10, carbsG: 20, fatG: 8, portionG: 380 },
    { foodName: "مرغ گریل‌شده + برنج قهوه‌ای", caloriesPer100g: 160, proteinG: 20, carbsG: 15, fatG: 4, portionG: 400 },
    { foodName: "کباب برگ + برنج", caloriesPer100g: 215, proteinG: 20, carbsG: 12, fatG: 12, portionG: 360 },
  ],
  dinner: [
    { foodName: "سالاد الویه + نان", caloriesPer100g: 170, proteinG: 6, carbsG: 12, fatG: 12, portionG: 250 },
    { foodName: "آش رشته", caloriesPer100g: 110, proteinG: 4, carbsG: 16, fatG: 3, portionG: 400 },
    { foodName: "سوپ جو + نان", caloriesPer100g: 80, proteinG: 4, carbsG: 12, fatG: 1, portionG: 350 },
    { foodName: "دلمه + ماست", caloriesPer100g: 150, proteinG: 6, carbsG: 14, fatG: 7, portionG: 300 },
    { foodName: "عدس‌پلو + ماست و خیار", caloriesPer100g: 140, proteinG: 5, carbsG: 22, fatG: 4, portionG: 380 },
  ],
  snack: [
    { foodName: "موز", caloriesPer100g: 89, proteinG: 1, carbsG: 23, fatG: 0, portionG: 120 },
    { foodName: "آجیل مخلوط", caloriesPer100g: 580, proteinG: 18, carbsG: 22, fatG: 48, portionG: 40 },
    { foodName: "whey protein با شیر", caloriesPer100g: 340, proteinG: 68, carbsG: 10, fatG: 8, portionG: 300 },
    { foodName: "ارده شیرین + نان", caloriesPer100g: 380, proteinG: 9, carbsG: 48, fatG: 18, portionG: 100 },
    { foodName: "خرما + گردو", caloriesPer100g: 420, proteinG: 7, carbsG: 55, fatG: 20, portionG: 60 },
    { foodName: "ماست + عسل", caloriesPer100g: 130, proteinG: 5, carbsG: 18, fatG: 4, portionG: 200 },
  ],
};

// Athletes that will have meal data (4 personas).
const NUTRITION_ATHLETES = [
  ATHLETE_IDS.reference,      // بابک تهرانی — 74kg freestyle
  ATHLETE_IDS.weightCut,      // حسین کریمی — 67kg greco (dangerous cut)
  ATHLETE_IDS.asymmetry,      // آرش مرادی — 97kg freestyle
  ATHLETE_IDS.talent,         // پارسا احمدی — 57kg, teen talent
];

// Days of history per athlete.
const DAYS_OF_HISTORY: Record<string, number> = {
  [ATHLETE_IDS.reference]: 7,
  [ATHLETE_IDS.weightCut]: 5,
  [ATHLETE_IDS.asymmetry]: 6,
  [ATHLETE_IDS.talent]: 4,
};

function generateMealsForAthlete(athleteId: string): MealLogEntry[] {
  const rng = new Rng(`nutrition-${athleteId}`);
  const days = DAYS_OF_HISTORY[athleteId] ?? 5;
  const meals: MealLogEntry[] = [];

  for (let d = days; d >= 0; d--) {
    const date = isoDaysAgo(d);

    // 2-3 meals per day
    const mealCount = rng.int(2, 3);
    const dayMeals: MealType[] = [];

    // Always lunch, sometimes breakfast or dinner
    dayMeals.push("lunch");
    if (mealCount >= 2) dayMeals.push(rng.bool(0.6) ? "breakfast" : "dinner");
    if (mealCount >= 3) dayMeals.push("snack");

    for (const mealType of dayMeals) {
      const template = rng.pick(MEALS[mealType]);
      // Add slight per-portion variance (±10%)
      const portionMultiplier = 0.9 + rng.float(0, 0.2);
      const portionG = Math.round(template.portionG * portionMultiplier);
      const scale = portionG / 100;

      const entry: MealLogEntry = {
        id: `meal-${athleteId}-${d}-${mealType}`,
        athleteId,
        date,
        mealType,
        foodName: template.foodName,
        portionG,
        caloriesKcal: Math.round(template.caloriesPer100g * scale),
        proteinG: Math.round(template.proteinG * scale * 10) / 10,
        carbsG: Math.round(template.carbsG * scale * 10) / 10,
        fatG: Math.round(template.fatG * scale * 10) / 10,
        confidencePct: rng.int(78, 96),
      };
      meals.push(entry);
    }
  }

  return meals;
}

/** All generated meal logs, keyed by athleteId. */
export const MEAL_HISTORY: Record<string, MealLogEntry[]> = Object.fromEntries(
  NUTRITION_ATHLETES.map((id) => [id, generateMealsForAthlete(id)])
);

/** Meals for a given athlete, sorted chronologically newest-first. */
export function getMeals(athleteId: string): MealLogEntry[] {
  return (MEAL_HISTORY[athleteId] ?? []).slice().reverse();
}

/** Sum macros for a specific athlete across all logged meals. */
export function mealTotals(athleteId: string): {
  totalCalories: number;
  totalProtein: number;
  totalCarbs: number;
  totalFat: number;
  mealCount: number;
} {
  const meals = MEAL_HISTORY[athleteId] ?? [];
  return {
    totalCalories: meals.reduce((s, m) => s + m.caloriesKcal, 0),
    totalProtein: Math.round(meals.reduce((s, m) => s + m.proteinG, 0)),
    totalCarbs: Math.round(meals.reduce((s, m) => s + m.carbsG, 0)),
    totalFat: Math.round(meals.reduce((s, m) => s + m.fatG, 0)),
    mealCount: meals.length,
  };
}

/** Meals for today only (based on FIXED_TODAY). */
export function todayMeals(athleteId: string): MealLogEntry[] {
  const all = MEAL_HISTORY[athleteId] ?? [];
  const todayStr = FIXED_TODAY.slice(0, 10);
  return all.filter((m) => m.date.slice(0, 10) === todayStr);
}
