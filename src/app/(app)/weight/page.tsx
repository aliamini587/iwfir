"use client";

import { useSyncView } from "@/lib/store";
import { WeightView } from "@/components/views/WeightView";

export default function WeightPage() {
  useSyncView("weight");
  return <WeightView />;
}
