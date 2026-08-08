"use client";

import { useSyncView } from "@/lib/store";
import { OnboardingView } from "@/components/views/OnboardingView";

export default function OnboardingPage() {
  useSyncView("onboarding");
  return <OnboardingView />;
}
