"use client";

import { useSyncView } from "@/lib/store";
import { TechniquesView } from "@/components/views/TechniquesView";

export default function TechniquesPage() {
  useSyncView("techniques");
  return <TechniquesView />;
}
