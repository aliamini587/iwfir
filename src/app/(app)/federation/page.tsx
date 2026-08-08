"use client";

import { useSyncView } from "@/lib/store";
import { FederationView } from "@/components/views/FederationView";

export default function FederationPage() {
  useSyncView("federation");
  return <FederationView />;
}
