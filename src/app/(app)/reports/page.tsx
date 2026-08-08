"use client";

import { useSyncView } from "@/lib/store";
import { ProgressReportsView } from "@/components/views/ProgressReportsView";

export default function ReportsPage() {
  useSyncView("reports");
  return <ProgressReportsView />;
}
