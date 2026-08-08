"use client";

import { useSyncView } from "@/lib/store";
import { LandingView } from "@/components/views/LandingView";

export default function LandingPage() {
  useSyncView("landing");
  return <LandingView />;
}
