"use client";

import { useSyncView } from "@/lib/store";
import { TeamView } from "@/components/views/TeamView";

export default function TeamPage() {
  useSyncView("team");
  return <TeamView />;
}
