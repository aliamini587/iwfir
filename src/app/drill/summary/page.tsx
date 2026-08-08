"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { useApp, useSyncView } from "@/lib/store";
import { DrillSummaryView } from "@/components/views/DrillSummaryView";

export default function DrillSummaryPage() {
  useSyncView("drill_summary");
  const router = useRouter();

  React.useEffect(() => {
    if (!useApp.getState().activeUserId) router.replace("/login");
  }, [router]);

  return (
    <div className="mirror-gradient grid-bg min-h-screen">
      <DrillSummaryView />
    </div>
  );
}
