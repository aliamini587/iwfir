"use client";

import * as React from "react";
import { useApp } from "@/lib/store";
import { cn } from "@/lib/utils";
import { Repeat } from "lucide-react";
import type { Role } from "@/lib/types";

// ============================================================================
// Quick role-switch control for live presentations — jump straight between
// the athlete / coach / doctor / federation hero accounts without logging
// out. Spec §7: "یک کلید تعویض سریع نقش در هدر بگذار".
// ============================================================================
const QUICK_ROLES: { role: Role; userId: string; label: string }[] = [
  { role: "athlete", userId: "ath-babak-tehrani", label: "ورزشکار" },
  { role: "coach", userId: "coach-1", label: "مربی" },
  { role: "doctor", userId: "doctor-1", label: "پزشک" },
  { role: "federation", userId: "federation-1", label: "فدراسیون" },
];

export function RoleSwitcher({ className }: { className?: string }) {
  const activeRole = useApp((s) => s.activeRole);
  const selectUser = useApp((s) => s.selectUser);
  const [open, setOpen] = React.useState(false);
  const ref = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    function handle(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", handle);
    return () => document.removeEventListener("mousedown", handle);
  }, []);

  if (!activeRole) return null;
  const current = QUICK_ROLES.find((r) => r.role === activeRole) ?? QUICK_ROLES[0];

  return (
    <div ref={ref} className={cn("relative", className)}>
      <button
        onClick={() => setOpen((o) => !o)}
        className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/5 px-2.5 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:bg-white/10 hover:text-foreground"
        title="تعویض سریع نقش برای ارائه"
      >
        <Repeat className="h-3.5 w-3.5" />
        <span>{current.label}</span>
      </button>

      {open ? (
        <div className="absolute end-0 top-full z-50 mt-1 min-w-[150px] overflow-hidden rounded-lg border border-white/10 bg-neutral-900/95 py-1 shadow-xl backdrop-blur-xl">
          {QUICK_ROLES.map((r) => (
            <button
              key={r.role}
              onClick={() => {
                selectUser(r.userId);
                setOpen(false);
              }}
              className={cn(
                "flex w-full items-center gap-2.5 px-3 py-2 text-right text-sm transition-colors",
                activeRole === r.role
                  ? "bg-white/10 text-foreground"
                  : "text-muted-foreground hover:bg-white/5 hover:text-foreground"
              )}
            >
              {r.label}
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}
