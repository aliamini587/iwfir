"use client";

import { useSyncView } from "@/lib/store";
import { NutritionView } from "@/components/views/NutritionView";

export default function NutritionPage() {
  useSyncView("nutrition");
  return <NutritionView />;
}
