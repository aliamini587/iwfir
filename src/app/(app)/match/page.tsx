"use client";

import { useSyncView } from "@/lib/store";
import { MatchListView } from "@/components/views/MatchListView";

export default function MatchPage() {
  useSyncView("match");
  return <MatchListView />;
}
