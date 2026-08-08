"use client";

import Link from "next/link";
import { useActiveUser } from "@/lib/store";
import { useT, useLang } from "@/lib/i18n";
import { fmtNum, fmtDate } from "@/lib/format";
import { GlassCard, Pill, SectionHeading } from "@/components/shared/primitives";
import { MATCHES, coachRosterIds, getAthlete } from "@/lib/mock";
import type { Match, StaffProfile, AthleteProfile } from "@/lib/types";
import { Video } from "lucide-react";

export function MatchListView() {
  const user = useActiveUser();
  const t = useT();
  const lang = useLang();

  if (!user) return null;

  let matches: { match: Match; athleteName: string }[] = [];

  if (user.role === "athlete") {
    const a = user as AthleteProfile;
    matches = (MATCHES[a.id] ?? []).map((m) => ({ match: m, athleteName: a.name }));
  } else if (user.role === "coach") {
    const roster = coachRosterIds((user as StaffProfile).id);
    matches = roster.flatMap((id) => {
      const athlete = getAthlete(id);
      return (MATCHES[id] ?? []).map((m) => ({ match: m, athleteName: athlete?.name ?? "" }));
    });
  }

  matches.sort((a, b) => (a.match.date < b.match.date ? 1 : -1));

  return (
    <div className="space-y-6">
      <SectionHeading title={t.match.title} description={t.match.subtitle} />

      {matches.length === 0 ? (
        <GlassCard className="p-8 text-center text-sm text-muted-foreground">{t.match.noMatches}</GlassCard>
      ) : (
        <div className="space-y-2">
          {matches.map(({ match, athleteName }) => (
            <Link key={match.id} href={`/match/${match.id}`} className="block">
              <GlassCard className="flex flex-wrap items-center justify-between gap-3 p-4 transition-colors hover:border-emerald-400/30">
                <div className="flex items-center gap-3">
                  <span className="grid h-9 w-9 place-items-center rounded-lg bg-emerald-400/10 text-emerald-300 ring-1 ring-emerald-400/20">
                    <Video className="h-4 w-4" />
                  </span>
                  <div>
                    <p className="text-sm font-medium">
                      {athleteName} {t.match.vs} {match.opponentName}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {match.competitionName} · {fmtDate(match.date, lang)}
                    </p>
                  </div>
                </div>
                <Pill tone={match.result === "win" ? "emerald" : "rose"}>
                  {match.result === "win" ? t.match.win : t.match.loss} {fmtNum(match.finalScoreFor, lang)}-{fmtNum(match.finalScoreAgainst, lang)}
                </Pill>
              </GlassCard>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
