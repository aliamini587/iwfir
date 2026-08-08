"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { Card } from "@/components/ui/card";

// Glassmorphism card — the building block of the mirror/dashboard aesthetic.
export function GlassCard({
  className,
  children,
  strong,
  ...props
}: React.ComponentProps<typeof Card> & { strong?: boolean }) {
  return (
    <Card
      className={cn(
        strong ? "glass-strong" : "glass",
        "border-white/10 shadow-[0_8px_30px_rgba(0,0,0,0.25)]",
        className
      )}
      {...props}
    >
      {children}
    </Card>
  );
}

export function StatTile({
  label,
  value,
  unit,
  accent = "emerald",
  icon,
  hint,
}: {
  label: string;
  value: React.ReactNode;
  unit?: string;
  accent?: "emerald" | "cyan" | "amber" | "rose" | "violet";
  icon?: React.ReactNode;
  hint?: string;
}) {
  const tone: Record<string, string> = {
    emerald: "text-emerald-400",
    cyan: "text-cyan-300",
    amber: "text-amber-300",
    rose: "text-rose-400",
    violet: "text-violet-300",
  };
  return (
    <GlassCard className="p-4 sm:p-5">
      <div className="flex items-start justify-between gap-2">
        <p className="text-xs uppercase tracking-wider text-muted-foreground">
          {label}
        </p>
        {icon ? (
          <span className={cn("opacity-80", tone[accent])}>{icon}</span>
        ) : null}
      </div>
      <div className="mt-2 flex items-baseline gap-1">
        <span className={cn("text-2xl font-semibold tabular-nums sm:text-3xl", tone[accent])}>
          {value}
        </span>
        {unit ? (
          <span className="text-xs text-muted-foreground">{unit}</span>
        ) : null}
      </div>
      {hint ? (
        <p className="mt-1 text-xs text-muted-foreground">{hint}</p>
      ) : null}
    </GlassCard>
  );
}

export function SectionHeading({
  eyebrow,
  title,
  description,
  className,
}: {
  eyebrow?: string;
  title: React.ReactNode;
  description?: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("space-y-2", className)}>
      {eyebrow ? (
        <p className="text-xs font-medium uppercase tracking-[0.18em] text-emerald-400">
          {eyebrow}
        </p>
      ) : null}
      <h2 className="text-2xl font-semibold tracking-tight text-balance sm:text-3xl">
        {title}
      </h2>
      {description ? (
        <p className="max-w-2xl text-justify text-sm text-muted-foreground sm:text-base">
          {description}
        </p>
      ) : null}
    </div>
  );
}

export function Pill({
  children,
  tone = "neutral",
  className,
}: {
  children: React.ReactNode;
  tone?: "neutral" | "emerald" | "cyan" | "amber" | "rose";
  className?: string;
}) {
  const tones: Record<string, string> = {
    neutral: "bg-white/5 text-muted-foreground border-white/10",
    emerald:
      "bg-emerald-500/10 text-emerald-300 border-emerald-400/20",
    cyan: "bg-cyan-500/10 text-cyan-300 border-cyan-400/20",
    amber: "bg-amber-500/10 text-amber-300 border-amber-400/20",
    rose: "bg-rose-500/10 text-rose-300 border-rose-400/20",
  };
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-medium",
        tones[tone],
        className
      )}
    >
      {children}
    </span>
  );
}

export function StatusDot({
  tone = "emerald",
  pulse,
}: {
  tone?: "emerald" | "cyan" | "amber" | "rose";
  pulse?: boolean;
}) {
  const tones: Record<string, string> = {
    emerald: "bg-emerald-400",
    cyan: "bg-cyan-300",
    amber: "bg-amber-300",
    rose: "bg-rose-400",
  };
  return (
    <span className="relative inline-flex h-2.5 w-2.5">
      {pulse ? (
        <span
          className={cn(
            "absolute inline-flex h-full w-full rounded-full opacity-60 animate-soft-pulse",
            tones[tone]
          )}
        />
      ) : null}
      <span
        className={cn(
          "relative inline-flex h-2.5 w-2.5 rounded-full",
          tones[tone]
        )}
      />
    </span>
  );
}
