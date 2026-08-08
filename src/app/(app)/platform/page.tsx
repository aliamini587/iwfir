"use client";

import { useSyncView } from "@/lib/store";
import { RoadmapView } from "@/components/views/RoadmapView";

export default function PlatformPage() {
  useSyncView("platform");
  return <RoadmapView />;
}
