"use client";

import { useSyncView } from "@/lib/store";
import { MatchTagView } from "@/components/views/MatchTagView";

export default function MatchTagPage() {
  useSyncView("match_tag");
  return <MatchTagView />;
}
