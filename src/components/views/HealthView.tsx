"use client";

import * as React from "react";
import { useApp, useActiveUser } from "@/lib/store";
import { useT, useLang } from "@/lib/i18n";
import { fmtNum, fmtRelativeDays } from "@/lib/format";
import { GlassCard, Pill, SectionHeading, StatusDot } from "@/components/shared/primitives";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ATHLETES, INJURIES, SKIN_CHECKS, getAthlete } from "@/lib/mock";
import { FIXED_TODAY } from "@/lib/mock/seed";
import { bodyRegionLabel } from "@/lib/wrestling/labels";
import { AlertTriangle, ShieldAlert, Sparkle } from "lucide-react";
import type { AthleteProfile, BodyRegion, Injury, InjurySeverity } from "@/lib/types";

const EMPTY_INJURIES: Injury[] = [];
const BODY_REGIONS: BodyRegion[] = ["shoulder", "knee", "elbow", "neck", "lower_back", "ankle", "head", "rib"];
const SEVERITIES: InjurySeverity[] = ["minor", "moderate", "severe"];

function findActive(injuries: Injury[]): Injury | null {
  return injuries.find((i) => i.status === "active" || i.status === "in_rtp") ?? null;
}

export function HealthView() {
  const user = useActiveUser();
  const t = useT();
  const lang = useLang();
  const focusAthleteId = useApp((s) => s.focusAthleteId);
  const setFocusAthlete = useApp((s) => s.setFocusAthlete);
  const injuryOverlay = useApp((s) => s.injuryOverlay);

  if (!user) return null;

  if (user.role === "athlete") {
    return (
      <div className="space-y-6">
        <SectionHeading title={t.health.title} description={t.health.subtitleAthlete} />
        <AthleteHealthDetail athleteId={(user as AthleteProfile).id} canLog="report" />
      </div>
    );
  }

  if (user.role !== "doctor") return null;

  const focusId = focusAthleteId ?? ATHLETES[0]?.id ?? null;

  return (
    <div className="space-y-6">
      <SectionHeading title={t.health.title} description={t.health.subtitleDoctor} />

      <div className="grid gap-6 lg:grid-cols-[280px_1fr]">
        <GlassCard className="h-fit overflow-hidden p-0">
          <p className="border-b border-white/10 px-4 py-3 text-xs font-medium uppercase tracking-wider text-muted-foreground">
            {t.health.rosterTitle}
          </p>
          <ul className="divide-y divide-white/5">
            {ATHLETES.map((a) => {
              const combined = [...(INJURIES[a.id] ?? []), ...(injuryOverlay[a.id] ?? [])];
              const injury = findActive(combined);
              return (
                <li key={a.id}>
                  <button
                    onClick={() => setFocusAthlete(a.id)}
                    className={`flex w-full items-center justify-between gap-2 px-4 py-3 text-right text-sm transition-colors ${
                      focusId === a.id ? "bg-white/10 text-foreground" : "text-muted-foreground hover:bg-white/5"
                    }`}
                  >
                    <span>{a.name}</span>
                    {injury ? <StatusDot tone={injury.status === "active" ? "rose" : "amber"} pulse /> : null}
                  </button>
                </li>
              );
            })}
          </ul>
        </GlassCard>

        {focusId ? <AthleteHealthDetail athleteId={focusId} canLog /> : (
          <GlassCard className="p-8 text-center text-sm text-muted-foreground">{t.health.selectAthlete}</GlassCard>
        )}
      </div>
    </div>
  );
}

function AthleteHealthDetail({ athleteId, canLog }: { athleteId: string; canLog: boolean | "report" }) {
  const t = useT();
  const lang = useLang();
  const athlete = getAthlete(athleteId);
  const overlay = useApp((s) => s.injuryOverlay[athleteId] ?? EMPTY_INJURIES);
  const logInjury = useApp((s) => s.logInjury);
  const injuries = [...(INJURIES[athleteId] ?? []), ...overlay];
  const skinChecks = (SKIN_CHECKS[athleteId] ?? []).slice(0, 5);
  const active = findActive(injuries);

  if (!athlete) return null;

  return (
    <div className="space-y-4">
      {active ? (
        <div
          className={`flex items-start gap-3 rounded-xl border p-4 text-sm ${
            active.status === "active"
              ? "border-rose-400/30 bg-rose-400/10 text-rose-200"
              : "border-amber-400/30 bg-amber-400/10 text-amber-200"
          }`}
        >
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
          <div>
            <p className="font-medium">{active.diagnosis}</p>
            {active.rtpStage ? (
              <p className="mt-1 text-xs opacity-90">
                {t.health.rtpStageLabel}: {fmtNum(active.rtpStage, lang)} {t.health.rtpStageOf}
                {active.rtpNotes ? ` — ${active.rtpNotes}` : ""}
              </p>
            ) : null}
          </div>
        </div>
      ) : (
        <GlassCard className="flex items-center gap-2 p-4 text-sm text-emerald-300">
          <Sparkle className="h-4 w-4" />
          {t.health.noActiveInjury}
        </GlassCard>
      )}

      <GlassCard className="p-5">
        <h3 className="mb-3 text-sm font-semibold">{t.health.injuryHistoryTitle}</h3>
        {injuries.length === 0 ? (
          <p className="text-sm text-muted-foreground">{t.health.noInjuries}</p>
        ) : (
          <ul className="space-y-3">
            {injuries.map((inj) => (
              <li key={inj.id} className="flex items-start justify-between gap-3 border-b border-white/5 pb-3 last:border-0 last:pb-0">
                <div>
                  <p className="text-sm font-medium">
                    {bodyRegionLabel(inj.region)} — {inj.diagnosis}
                  </p>
                  <p className="mt-0.5 text-xs text-muted-foreground">{fmtRelativeDays(inj.dateOccurred, lang, FIXED_TODAY)}</p>
                  {inj.headImpact ? (
                    <span className="mt-1.5 inline-flex items-center gap-1 rounded-full border border-rose-400/20 bg-rose-400/10 px-2 py-0.5 text-[10px] font-medium text-rose-300">
                      <ShieldAlert className="h-3 w-3" />
                      {t.health.headImpactBadge}
                    </span>
                  ) : null}
                  {inj.id.startsWith("injury-log-") ? (
                    <span className="mt-1.5 inline-flex items-center gap-1 rounded-full border border-cyan-400/20 bg-cyan-400/10 px-2 py-0.5 text-[10px] font-medium text-cyan-300">
                      {t.health.reportInjurySentBadge}
                    </span>
                  ) : null}
                </div>
                <Pill tone={inj.status === "active" ? "rose" : inj.status === "in_rtp" ? "amber" : "emerald"}>
                  {inj.status === "active" ? t.health.statusActive : inj.status === "in_rtp" ? t.health.statusRtp : t.health.statusRecovered}
                </Pill>
              </li>
            ))}
          </ul>
        )}
      </GlassCard>

      {canLog === "report" ? (
        <AthleteReportInjuryForm athleteId={athleteId} onLog={logInjury} />
      ) : canLog === true ? (
        <LogInjuryForm athleteId={athleteId} onLog={logInjury} />
      ) : null}

      {skinChecks.length > 0 ? (
        <GlassCard className="p-5">
          <h3 className="mb-1 text-sm font-semibold">{t.health.skinCheckTitle}</h3>
          <p className="mb-3 text-xs text-muted-foreground">{t.health.skinCheckDesc}</p>
          <div className="flex flex-wrap gap-2">
            {skinChecks.map((c, i) => (
              <Pill key={i} tone={c.status === "clear" ? "emerald" : "rose"}>
                {fmtRelativeDays(c.date, lang, FIXED_TODAY)} · {c.status === "clear" ? t.health.skinCheckClear : t.health.skinCheckFlagged}
              </Pill>
            ))}
          </div>
        </GlassCard>
      ) : null}
    </div>
  );
}

function LogInjuryForm({
  athleteId,
  onLog,
}: {
  athleteId: string;
  onLog: (athleteId: string, injury: Omit<Injury, "id" | "athleteId" | "dateOccurred">) => void;
}) {
  const t = useT();
  const [region, setRegion] = React.useState<BodyRegion>("shoulder");
  const [severity, setSeverity] = React.useState<InjurySeverity>("minor");
  const [diagnosis, setDiagnosis] = React.useState("");
  const [status, setStatus] = React.useState<Injury["status"]>("active");
  const [headImpact, setHeadImpact] = React.useState(false);
  const [justLogged, setJustLogged] = React.useState(false);

  const severityLabel: Record<InjurySeverity, string> = {
    minor: t.health.severityMinor,
    moderate: t.health.severityModerate,
    severe: t.health.severitySevere,
  };
  const statusLabel: Record<Injury["status"], string> = {
    active: t.health.statusActive,
    in_rtp: t.health.statusRtp,
    recovered: t.health.statusRecovered,
  };

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!diagnosis.trim()) return;
    onLog(athleteId, { region, severity, diagnosis: diagnosis.trim(), status, headImpact });
    setDiagnosis("");
    setHeadImpact(false);
    setJustLogged(true);
    setTimeout(() => setJustLogged(false), 3000);
  }

  return (
    <GlassCard className="p-5">
      <h3 className="mb-3 text-sm font-semibold">{t.health.logInjuryTitle}</h3>
      <form onSubmit={handleSubmit} className="space-y-3">
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label>{t.health.logInjuryRegion}</Label>
            <Select value={region} onValueChange={(v) => setRegion(v as BodyRegion)}>
              <SelectTrigger className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {BODY_REGIONS.map((r) => (
                  <SelectItem key={r} value={r}>
                    {bodyRegionLabel(r)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1.5">
            <Label>{t.health.logInjurySeverity}</Label>
            <Select value={severity} onValueChange={(v) => setSeverity(v as InjurySeverity)}>
              <SelectTrigger className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {SEVERITIES.map((s) => (
                  <SelectItem key={s} value={s}>
                    {severityLabel[s]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="space-y-1.5">
          <Label>{t.health.logInjuryDiagnosis}</Label>
          <Textarea
            value={diagnosis}
            onChange={(e) => setDiagnosis(e.target.value)}
            placeholder={t.health.logInjuryDiagnosisPlaceholder}
            required
          />
        </div>

        <div className="grid gap-3 sm:grid-cols-2 sm:items-end">
          <div className="space-y-1.5">
            <Label>{t.health.logInjuryStatus}</Label>
            <Select value={status} onValueChange={(v) => setStatus(v as Injury["status"])}>
              <SelectTrigger className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {(["active", "in_rtp", "recovered"] as const).map((s) => (
                  <SelectItem key={s} value={s}>
                    {statusLabel[s]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <label className="flex items-center gap-2 text-sm">
            <Checkbox checked={headImpact} onCheckedChange={(v) => setHeadImpact(v === true)} />
            {t.health.logInjuryHeadImpact}
          </label>
        </div>

        <Button type="submit" disabled={!diagnosis.trim()}>
          {t.health.logInjurySubmit}
        </Button>
        {justLogged ? <p className="text-xs text-emerald-400">{t.health.logInjurySuccess}</p> : null}
      </form>
    </GlassCard>
  );
}

/**
 * Simplified self-report form for athletes — no clinical fields (severity /
 * status) because the final diagnosis is the doctor's job. The report lands
 * in the shared `injuryOverlay` so the team doctor sees it immediately.
 */
function AthleteReportInjuryForm({
  athleteId,
  onLog,
}: {
  athleteId: string;
  onLog: (athleteId: string, injury: Omit<Injury, "id" | "athleteId" | "dateOccurred">) => void;
}) {
  const t = useT();
  const [region, setRegion] = React.useState<BodyRegion>("shoulder");
  const [notes, setNotes] = React.useState("");
  const [headImpact, setHeadImpact] = React.useState(false);
  const [justLogged, setJustLogged] = React.useState(false);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!notes.trim()) return;
    onLog(athleteId, {
      region,
      severity: "minor",
      diagnosis: notes.trim(),
      status: "active",
      headImpact,
    });
    setNotes("");
    setHeadImpact(false);
    setJustLogged(true);
    setTimeout(() => setJustLogged(false), 4000);
  }

  return (
    <GlassCard className="p-5">
      <h3 className="mb-1 text-sm font-semibold">{t.health.reportInjuryTitle}</h3>
      <p className="mb-3 text-xs text-muted-foreground">{t.health.reportInjuryDesc}</p>
      <form onSubmit={handleSubmit} className="space-y-3">
        <div className="space-y-1.5">
          <Label>{t.health.reportInjuryRegion}</Label>
          <Select value={region} onValueChange={(v) => setRegion(v as BodyRegion)}>
            <SelectTrigger className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {BODY_REGIONS.map((r) => (
                <SelectItem key={r} value={r}>
                  {bodyRegionLabel(r)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-1.5">
          <Label>{t.health.reportInjuryNotes}</Label>
          <Textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder={t.health.reportInjuryNotesPlaceholder}
            required
          />
        </div>

        <label className="flex items-center gap-2 text-sm">
          <Checkbox checked={headImpact} onCheckedChange={(v) => setHeadImpact(v === true)} />
          {t.health.reportInjuryHeadImpact}
        </label>

        <Button type="submit" disabled={!notes.trim()}>
          {t.health.reportInjurySubmit}
        </Button>
        {justLogged ? <p className="text-xs text-emerald-400">{t.health.reportInjurySuccess}</p> : null}
      </form>
    </GlassCard>
  );
}
