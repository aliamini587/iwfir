"use client";

import * as React from "react";
import { useT, useLang } from "@/lib/i18n";
import { fmtNum } from "@/lib/format";
import { GlassCard, SectionHeading } from "@/components/shared/primitives";
import { CORNER_COLORS } from "@/lib/wrestling/rules";
import type { WrestlerCorner } from "@/lib/types";
import { Keyboard } from "lucide-react";

interface TaggedEvent {
  id: string;
  timeSec: number;
  corner: WrestlerCorner;
  label: string;
}

const KEY_MAP: Record<string, string> = {
  "1": "تک‌خم (+۱)",
  "2": "دبل (+۲)",
  "3": "اکسپوژر (+۲)",
  "4": "پرتاب بزرگ (+۴)",
};

export function MatchTagView() {
  const t = useT();
  const lang = useLang();
  const [running, setRunning] = React.useState(false);
  const [elapsed, setElapsed] = React.useState(0);
  const [corner, setCorner] = React.useState<WrestlerCorner>("red");
  const [events, setEvents] = React.useState<TaggedEvent[]>([]);
  const [flash, setFlash] = React.useState(false);

  React.useEffect(() => {
    if (!running) return;
    const id = setInterval(() => setElapsed((e) => e + 1), 1000);
    return () => clearInterval(id);
  }, [running]);

  React.useEffect(() => {
    function handleKey(e: KeyboardEvent) {
      if (e.code === "Space") {
        e.preventDefault();
        setRunning((r) => !r);
        return;
      }
      if (e.key === "r") {
        setCorner("red");
        return;
      }
      if (e.key === "b") {
        setCorner("blue");
        return;
      }
      const label = KEY_MAP[e.key];
      if (!label) return;
      setEvents((prev) => [
        { id: `tag-${Date.now()}`, timeSec: elapsed, corner, label },
        ...prev,
      ]);
      setFlash(true);
      setTimeout(() => setFlash(false), 250);
    }
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [elapsed, corner]);

  return (
    <div className="space-y-6">
      <SectionHeading title={t.match.tagTitle} description={t.match.tagSubtitle} />

      <GlassCard className={`p-6 transition-colors ${flash ? "border-emerald-400/50" : ""}`}>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Keyboard className="h-4 w-4 text-emerald-300" />
            <span className="text-2xl font-bold tabular-nums">
              {fmtNum(Math.floor(elapsed / 60), lang)}:{fmtNum(elapsed % 60, lang).toString().padStart(2, "0")}
            </span>
          </div>
          <div className="flex items-center gap-2">
            {(["red", "blue"] as const).map((c) => (
              <button
                key={c}
                onClick={() => setCorner(c)}
                className="flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors"
                style={{
                  borderColor: corner === c ? (c === "red" ? CORNER_COLORS.red : CORNER_COLORS.blue) : "rgba(255,255,255,0.1)",
                  background: corner === c ? `${c === "red" ? CORNER_COLORS.red : CORNER_COLORS.blue}22` : "transparent",
                }}
              >
                <span className="h-2 w-2 rounded-full" style={{ background: c === "red" ? CORNER_COLORS.red : CORNER_COLORS.blue }} />
                {c === "red" ? t.match.redCorner : t.match.blueCorner}
              </button>
            ))}
          </div>
        </div>
        <p className="mt-4 text-xs text-muted-foreground">{t.match.tagKeysNote}</p>
      </GlassCard>

      <GlassCard className="p-5">
        <h3 className="mb-3 text-sm font-semibold">{t.match.tagListTitle}</h3>
        {events.length === 0 ? (
          <p className="text-sm text-muted-foreground">{t.match.noMatches}</p>
        ) : (
          <ul className="space-y-2">
            {events.map((ev) => (
              <li key={ev.id} className="flex items-center gap-3 text-sm">
                <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: ev.corner === "red" ? CORNER_COLORS.red : CORNER_COLORS.blue }} />
                <span className="w-14 tabular-nums text-muted-foreground">
                  {fmtNum(Math.floor(ev.timeSec / 60), lang)}:{fmtNum(ev.timeSec % 60, lang).toString().padStart(2, "0")}
                </span>
                <span>{ev.label}</span>
              </li>
            ))}
          </ul>
        )}
      </GlassCard>
    </div>
  );
}
