"use client";

import * as React from "react";
import Link from "next/link";
import { useT } from "@/lib/i18n";
import { GlassCard, Pill, SectionHeading } from "@/components/shared/primitives";
import { TECHNIQUES } from "@/lib/wrestling/techniques";
import { styleLabel } from "@/lib/wrestling/labels";
import { cn } from "@/lib/utils";
import type { TechniqueCategory, WrestlingStyle } from "@/lib/types";
import { Swords } from "lucide-react";

const CATEGORY_KEY: Record<TechniqueCategory, keyof ReturnType<typeof useT>["techniques"]> = {
  takedown: "categoryTakedown",
  throw: "categoryThrow",
  par_terre_offense: "categoryParTerreOffense",
  par_terre_defense: "categoryParTerreDefense",
  escape: "categoryEscape",
  pin: "categoryPin",
};

const DIFFICULTY_KEY: Record<string, keyof ReturnType<typeof useT>["techniques"]> = {
  beginner: "difficultyBeginner",
  intermediate: "difficultyIntermediate",
  advanced: "difficultyAdvanced",
};

export function TechniquesView() {
  const t = useT();
  const [style, setStyle] = React.useState<WrestlingStyle | "all">("all");

  const filtered = TECHNIQUES.filter((tech) => style === "all" || tech.style === style || tech.style === "both");

  return (
    <div className="space-y-6">
      <SectionHeading title={t.techniques.title} description={t.techniques.subtitle} />

      <div className="flex flex-wrap gap-2">
        {(["all", "freestyle", "greco"] as const).map((s) => (
          <button
            key={s}
            onClick={() => setStyle(s)}
            className={cn(
              "rounded-full border px-3 py-1.5 text-xs font-medium transition-colors",
              style === s
                ? "border-emerald-400/40 bg-emerald-400/10 text-emerald-200"
                : "border-white/10 bg-white/5 text-muted-foreground hover:bg-white/10"
            )}
          >
            {s === "all" ? t.techniques.filterAll : styleLabel(s)}
          </button>
        ))}
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map((tech) => (
          <Link key={tech.id} href={`/techniques/${tech.id}`} className="block">
            <GlassCard className="h-full p-5 transition-transform hover:-translate-y-0.5 hover:border-emerald-400/30">
              <div className="flex items-center justify-between">
                <span className="grid h-10 w-10 place-items-center rounded-xl bg-emerald-400/10 text-emerald-300 ring-1 ring-emerald-400/20">
                  <Swords className="h-5 w-5" />
                </span>
                <Pill tone="cyan">{t.techniques[DIFFICULTY_KEY[tech.difficulty]]}</Pill>
              </div>
              <h3 className="mt-4 text-base font-semibold">{tech.name}</h3>
              <p className="mt-1 text-xs text-muted-foreground">
                {tech.style === "both" ? `${styleLabel("freestyle")} / ${styleLabel("greco")}` : styleLabel(tech.style)} ·{" "}
                {t.techniques[CATEGORY_KEY[tech.category]]}
              </p>
            </GlassCard>
          </Link>
        ))}
      </div>
    </div>
  );
}
