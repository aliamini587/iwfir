"use client";

import { use } from "react";
import { useSyncView } from "@/lib/store";
import { MatchDetailView } from "@/components/views/MatchDetailView";

export default function MatchDetailPage({ params }: { params: Promise<{ id: string }> }) {
  useSyncView("match");
  const { id } = use(params);
  return <MatchDetailView matchId={id} />;
}
