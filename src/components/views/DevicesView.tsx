"use client";

import * as React from "react";
import { useActiveUser } from "@/lib/store";
import { useT, useLang } from "@/lib/i18n";
import { fmtNum } from "@/lib/format";
import { GlassCard, Pill, SectionHeading, StatusDot } from "@/components/shared/primitives";
import { Button } from "@/components/ui/button";
import { connectDevice, deviceLabel, type DeviceReading } from "@/lib/sim/deviceSimulation";
import type { DeviceType, DeviceConnectionStatus } from "@/lib/types";
import { Scale, Activity, HeartPulse, Grip, Waves, RefreshCw } from "lucide-react";

const DEVICES: { type: DeviceType; icon: React.ReactNode }[] = [
  { type: "scale", icon: <Scale className="h-5 w-5" /> },
  { type: "bia", icon: <Activity className="h-5 w-5" /> },
  { type: "heart_rate", icon: <HeartPulse className="h-5 w-5" /> },
  { type: "dynamometer", icon: <Grip className="h-5 w-5" /> },
  { type: "imu", icon: <Waves className="h-5 w-5" /> },
];

export function DevicesView() {
  const user = useActiveUser();
  const t = useT();
  const lang = useLang();

  return (
    <div className="space-y-6">
      <SectionHeading title={t.devices.title} description={t.devices.subtitle} />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {DEVICES.map((d) => (
          <DeviceCard key={d.type} type={d.type} icon={d.icon} athleteId={user?.role === "athlete" ? user.id : undefined} />
        ))}
      </div>
    </div>
  );
}

function DeviceCard({ type, icon, athleteId }: { type: DeviceType; icon: React.ReactNode; athleteId?: string }) {
  const t = useT();
  const lang = useLang();
  const [status, setStatus] = React.useState<DeviceConnectionStatus>("idle");
  const [reading, setReading] = React.useState<DeviceReading | null>(null);

  async function connect() {
    setReading(null);
    const r = await connectDevice(type, setStatus, athleteId);
    if (r) setReading(r);
  }

  const toneByStatus: Record<DeviceConnectionStatus, "emerald" | "amber" | "rose" | "cyan"> = {
    idle: "cyan",
    connecting: "amber",
    connected: "emerald",
    error: "rose",
  };

  return (
    <GlassCard className="p-5">
      <div className="flex items-center justify-between">
        <span className="grid h-10 w-10 place-items-center rounded-xl bg-emerald-400/10 text-emerald-300 ring-1 ring-emerald-400/20">
          {icon}
        </span>
        <Pill tone={toneByStatus[status]}>
          <StatusDot tone={toneByStatus[status]} pulse={status === "connecting"} />
          {status === "idle" ? t.connect : status === "connecting" ? t.connecting : status === "connected" ? t.connected : t.connectionError}
        </Pill>
      </div>
      <h3 className="mt-3 text-sm font-semibold">{deviceLabel(type)}</h3>

      {reading ? (
        <div className="mt-3 rounded-lg border border-white/10 bg-white/5 p-3">
          <p className="text-xs text-muted-foreground">{t.devices.lastReading}</p>
          <p className="mt-1 text-xl font-bold tabular-nums">
            {fmtNum(reading.value, lang, 1)} <span className="text-xs font-normal text-muted-foreground">{reading.unit}</span>
          </p>
        </div>
      ) : null}

      <Button
        onClick={connect}
        disabled={status === "connecting"}
        variant={status === "error" ? "outline" : "default"}
        size="sm"
        className="mt-4 gap-1.5"
      >
        <RefreshCw className={`h-3.5 w-3.5 ${status === "connecting" ? "animate-spin" : ""}`} />
        {status === "error" ? t.devices.tryAgain : t.connect}
      </Button>
    </GlassCard>
  );
}
