"use client";

import { useSyncView } from "@/lib/store";
import { TestsView } from "@/components/views/TestsView";

export default function TestsPage() {
  useSyncView("tests");
  return <TestsView />;
}
