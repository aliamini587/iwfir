"use client";

import { useSyncView } from "@/lib/store";
import { AssistantView } from "@/components/views/AssistantView";

export default function AssistantPage() {
  useSyncView("assistant");
  return <AssistantView />;
}
