"use client";

import { use } from "react";
import { useSyncView } from "@/lib/store";
import { TechniqueDetailView } from "@/components/views/TechniqueDetailView";

export default function TechniqueDetailPage({ params }: { params: Promise<{ id: string }> }) {
  useSyncView("techniques");
  const { id } = use(params);
  return <TechniqueDetailView techniqueId={id} />;
}
