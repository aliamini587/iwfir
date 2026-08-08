"use client";

import { useSyncView } from "@/lib/store";
import { WorkoutPlanView } from "@/components/views/WorkoutPlanView";

export default function PlanPage() {
  useSyncView("plan");
  return <WorkoutPlanView />;
}
