"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { useApp } from "@/lib/store";
import { AppShell } from "@/components/layout/AppShell";

// Every authenticated route (dashboard, weight, techniques, match, health,
// tests, team, federation, assistant, devices, plan, reports, body
// composition, platform) lives under this group so it shares AppShell's nav
// and gets a real, deep-linkable route — no more single-page catch-all.
export default function AuthenticatedLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const activeUserId = useApp((s) => s.activeUserId);
  const [checked, setChecked] = React.useState(false);

  React.useEffect(() => {
    if (!useApp.getState().activeUserId) {
      router.replace("/login");
    } else {
      setChecked(true);
    }
  }, [router]);

  if (!activeUserId || !checked) return null;

  return <AppShell>{children}</AppShell>;
}
