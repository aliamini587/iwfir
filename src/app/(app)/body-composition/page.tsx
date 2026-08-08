"use client";

import { useSyncView } from "@/lib/store";
import { BodyCompositionView } from "@/components/views/BodyCompositionView";

export default function BodyCompositionPage() {
  useSyncView("body_composition");
  return <BodyCompositionView />;
}
