"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { useApp, useSyncView } from "@/lib/store";
import { DrillView } from "@/components/views/DrillView";

export default function DrillPage() {
  useSyncView("drill");
  const router = useRouter();

  React.useEffect(() => {
    if (!useApp.getState().activeUserId) router.replace("/login");
  }, [router]);

  return <DrillView />;
}
