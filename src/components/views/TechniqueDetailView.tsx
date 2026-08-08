"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { useApp, useActiveUser } from "@/lib/store";
import { useT, useLang } from "@/lib/i18n";
import { fmtNum } from "@/lib/format";
import { GlassCard, Pill, SectionHeading } from "@/components/shared/primitives";
import { Button } from "@/components/ui/button";
import { getTechnique } from "@/lib/wrestling/techniques";
import { styleLabel } from "@/lib/wrestling/labels";
import { PlayCircle, AlertCircle } from "lucide-react";

export function TechniqueDetailView({ techniqueId }: { techniqueId: string }) {
  const router = useRouter();
  const t = useT();
  const lang = useLang();
  const user = useActiveUser();
  const startDrill = useApp((s) => s.startDrill);

  const technique = getTechnique(techniqueId);
  const [sets, setSets] = React.useState(3);
  const [reps, setReps] = React.useState(6);
  const [rest, setRest] = React.useState(45);

  if (!technique) {
    return (
      <GlassCard className="p-8 text-center text-sm text-muted-foreground">
        {t.noDataYet}
      </GlassCard>
    );
  }

  const canDrill = user?.role === "athlete";

  function begin() {
    startDrill({ techniqueId, sets, repsPerSet: reps, restSec: rest });
    router.push("/drill");
  }

  return (
    <div className="space-y-6">
      <SectionHeading
        eyebrow={technique.style === "both" ? `${styleLabel("freestyle")} / ${styleLabel("greco")}` : styleLabel(technique.style)}
        title={technique.name}
      />

      <GlassCard className="flex aspect-video items-center justify-center bg-black/30 p-0">
        <video
          key={technique.videoSrc}
          src={technique.videoSrc}
          controls
          muted
          loop
          className="h-full w-full rounded-xl object-cover"
        />
      </GlassCard>
      <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
        <AlertCircle className="h-3.5 w-3.5" />
        {t.techniques.videoNote}
      </p>

      <div className="grid gap-4 lg:grid-cols-2">
        <GlassCard className="p-5">
          <h3 className="mb-3 text-sm font-semibold">{t.techniques.phasesTitle}</h3>
          <ol className="space-y-3">
            {technique.phases.map((phase) => (
              <li key={phase.order} className="flex gap-3">
                <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-emerald-400/10 text-xs font-semibold text-emerald-300 ring-1 ring-emerald-400/20">
                  {fmtNum(phase.order, lang)}
                </span>
                <div>
                  <p className="text-sm font-medium">{phase.title}</p>
                  <p className="text-xs text-muted-foreground">{phase.description}</p>
                </div>
              </li>
            ))}
          </ol>
        </GlassCard>

        <GlassCard className="p-5">
          <h3 className="mb-3 text-sm font-semibold">{t.techniques.mistakesTitle}</h3>
          <ul className="space-y-2">
            {technique.commonMistakes.map((m, i) => (
              <li key={i} className="flex items-start gap-2 text-sm text-muted-foreground">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-amber-400" />
                {m}
              </li>
            ))}
          </ul>
        </GlassCard>
      </div>

      {canDrill ? (
        <GlassCard className="p-5">
          <h3 className="mb-4 text-sm font-semibold">{t.techniques.drillConfigTitle}</h3>
          <div className="grid gap-4 sm:grid-cols-3">
            <ConfigField label={t.techniques.sets} value={sets} onChange={setSets} min={1} max={6} />
            <ConfigField label={t.techniques.repsPerSet} value={reps} onChange={setReps} min={3} max={12} />
            <ConfigField label={t.techniques.restSec} value={rest} onChange={setRest} min={20} max={90} step={5} />
          </div>
          <Button onClick={begin} className="mt-5 gap-2">
            <PlayCircle className="h-4 w-4" />
            {t.techniques.startDrill}
          </Button>
        </GlassCard>
      ) : null}
    </div>
  );
}

function ConfigField({
  label,
  value,
  onChange,
  min,
  max,
  step = 1,
}: {
  label: string;
  value: number;
  onChange: (v: number) => void;
  min: number;
  max: number;
  step?: number;
}) {
  const lang = useLang();
  return (
    <div>
      <label className="mb-1.5 block text-xs text-muted-foreground">{label}</label>
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => onChange(Math.max(min, value - step))}
          className="grid h-8 w-8 place-items-center rounded-lg border border-white/10 bg-white/5 text-sm hover:bg-white/10"
          aria-label="-"
        >
          −
        </button>
        <span className="w-10 text-center text-sm font-medium tabular-nums">{fmtNum(value, lang)}</span>
        <button
          type="button"
          onClick={() => onChange(Math.min(max, value + step))}
          className="grid h-8 w-8 place-items-center rounded-lg border border-white/10 bg-white/5 text-sm hover:bg-white/10"
          aria-label="+"
        >
          +
        </button>
      </div>
    </div>
  );
}
