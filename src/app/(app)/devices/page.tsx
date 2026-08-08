"use client";

import { useSyncView } from "@/lib/store";
import { DevicesView } from "@/components/views/DevicesView";

export default function DevicesPage() {
  useSyncView("devices");
  return <DevicesView />;
}
