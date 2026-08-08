"use client";

import { useSyncView } from "@/lib/store";
import { DashboardView } from "@/components/views/DashboardView";

export default function DashboardPage() {
  useSyncView("dashboard");
  return <DashboardView />;
}
