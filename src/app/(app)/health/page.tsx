"use client";

import { useSyncView } from "@/lib/store";
import { HealthView } from "@/components/views/HealthView";

export default function HealthPage() {
  useSyncView("health");
  return <HealthView />;
}
