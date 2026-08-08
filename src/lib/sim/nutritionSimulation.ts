import type { FoodRecognitionResult } from "@/lib/types";

// ============================================================================
// Simulated food recognition from a photo. In a real deployment this would
// call a vision model (e.g. Google Vision API, a local CLIP classifier, or a
// custom food-recognition CNN). Here we pick a random food item from the
// database, add realistic variance, and return after a short delay so the
// demo feels like a real inference pipeline.
// ============================================================================

// Iranian / common athlete foods with per-100g macro breakdown.
interface FoodItem {
  name: string;
  caloriesPer100g: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
}

const FOOD_DATABASE: FoodItem[] = [
  { name: "قرمه‌سبزی", caloriesPer100g: 120, proteinG: 4, carbsG: 14, fatG: 5 },
  { name: "چلوکباب کوبیده", caloriesPer100g: 200, proteinG: 16, carbsG: 10, fatG: 12 },
  { name: "ته‌چین", caloriesPer100g: 190, proteinG: 10, carbsG: 18, fatG: 9 },
  { name: "جوجه‌کباب", caloriesPer100g: 170, proteinG: 22, carbsG: 2, fatG: 9 },
  { name: "مرغ گریل‌شده", caloriesPer100g: 165, proteinG: 25, carbsG: 0, fatG: 7 },
  { name: "خوراک لوبیا", caloriesPer100g: 130, proteinG: 7, carbsG: 18, fatG: 3 },
  { name: "عدس‌پلو", caloriesPer100g: 140, proteinG: 5, carbsG: 22, fatG: 4 },
  { name: "سالاد فصل", caloriesPer100g: 25, proteinG: 1, carbsG: 4, fatG: 0 },
  { name: "ماست ساده", caloriesPer100g: 60, proteinG: 3, carbsG: 5, fatG: 3 },
  { name: "نان سنگک", caloriesPer100g: 260, proteinG: 8, carbsG: 50, fatG: 2 },
  { name: "نان بربری", caloriesPer100g: 270, proteinG: 8, carbsG: 52, fatG: 2 },
  { name: "برنج سفید پخته", caloriesPer100g: 130, proteinG: 3, carbsG: 28, fatG: 0 },
  { name: "املت", caloriesPer100g: 180, proteinG: 12, carbsG: 2, fatG: 14 },
  { name: "موز", caloriesPer100g: 89, proteinG: 1, carbsG: 23, fatG: 0 },
  { name: "خرما", caloriesPer100g: 280, proteinG: 3, carbsG: 75, fatG: 0 },
  { name: "گردو", caloriesPer100g: 650, proteinG: 15, carbsG: 14, fatG: 65 },
  { name: "آجیل مخلوط", caloriesPer100g: 580, proteinG: 18, carbsG: 22, fatG: 48 },
  { name: "ارده شیرین", caloriesPer100g: 420, proteinG: 10, carbsG: 55, fatG: 20 },
  { name: "whey protein", caloriesPer100g: 380, proteinG: 75, carbsG: 5, fatG: 8 },
  { name: "آب‌میوه پرتقال", caloriesPer100g: 45, proteinG: 0, carbsG: 11, fatG: 0 },
  { name: "کباب برگ", caloriesPer100g: 220, proteinG: 20, carbsG: 0, fatG: 16 },
  { name: "دلمه", caloriesPer100g: 150, proteinG: 6, carbsG: 16, fatG: 7 },
  { name: "کشک بادمجان", caloriesPer100g: 110, proteinG: 5, carbsG: 8, fatG: 7 },
  { name: "شیربرنج", caloriesPer100g: 150, proteinG: 4, carbsG: 22, fatG: 6 },
];

const ERROR_RATE = 0.08;
const MIN_PORTION_G = 100;
const MAX_PORTION_G = 500;

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Read an uploaded image file as a base64 data URL (used for thumbnail
 * preview in the meal log).
 */
function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

/**
 * Simulated food recognition. Takes an image file, pretends to analyze it,
 * and returns a random (but realistic) food item with macros scaled to the
 * estimated portion size.
 *
 * In production, replace this with a real vision API call keeping the same
 * return type `FoodRecognitionResult`.
 */
export async function recognizeFood(
  imageFile: File,
  onStatus?: (status: "analyzing" | "done" | "error") => void
): Promise<FoodRecognitionResult | null> {
  onStatus?.("analyzing");
  await delay(1200 + Math.random() * 1300); // 1.2-2.5s simulated inference

  // Occasional failure to feel realistic
  if (Math.random() < ERROR_RATE) {
    onStatus?.("error");
    return null;
  }

  const food = FOOD_DATABASE[Math.floor(Math.random() * FOOD_DATABASE.length)];
  const portionG = Math.round(MIN_PORTION_G + Math.random() * (MAX_PORTION_G - MIN_PORTION_G));
  const scale = portionG / 100;
  const confidencePct = Math.round(72 + Math.random() * 24); // 72-96%

  // Add slight random variance to make each reading feel unique
  const variance = () => 1 + (Math.random() - 0.5) * 0.1; // ±5%

  const previewUrl = await fileToDataUrl(imageFile);

  const result: FoodRecognitionResult = {
    foodName: food.name,
    portionG,
    caloriesKcal: Math.round(food.caloriesPer100g * scale * variance()),
    proteinG: Math.round(food.proteinG * scale * variance() * 10) / 10,
    carbsG: Math.round(food.carbsG * scale * variance() * 10) / 10,
    fatG: Math.round(food.fatG * scale * variance() * 10) / 10,
    confidencePct,
    previewUrl,
  };

  onStatus?.("done");
  return result;
}

/**
 * Daily calorie targets per athlete style/weight class.
 * Rough guideline — can be overridden per-profile later.
 */
export function dailyCalorieTargetKcal(): number {
  return 2800; // generic athlete target; per-athlete customization is a future feature
}
