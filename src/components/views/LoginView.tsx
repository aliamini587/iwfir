"use client";

import * as React from "react";
import { useApp } from "@/lib/store";
import { useT, useLang } from "@/lib/i18n";
import { fmtNum } from "@/lib/format";
import { GlassCard } from "@/components/shared/primitives";
import { LangToggle } from "@/components/shared/LangToggle";
import { Button } from "@/components/ui/button";
import { ATHLETES, STAFF } from "@/lib/mock";
import { ArrowRight, UserPlus } from "lucide-react";

const TONE_BG: Record<string, string> = {
  emerald: "from-emerald-400/30 to-emerald-400/10 text-emerald-200 ring-emerald-400/30",
  cyan: "from-cyan-400/30 to-cyan-400/10 text-cyan-200 ring-cyan-400/30",
  amber: "from-amber-400/30 to-amber-400/10 text-amber-200 ring-amber-400/30",
  rose: "from-rose-400/30 to-rose-400/10 text-rose-200 ring-rose-400/30",
  violet: "from-violet-400/30 to-violet-400/10 text-violet-200 ring-violet-400/30",
};

export function LoginView() {
  const go = useApp((s) => s.go);
  const selectUser = useApp((s) => s.selectUser);
  const t = useT();
  const lang = useLang();

  const coaches = STAFF.filter((s) => s.role === "coach");
  const doctors = STAFF.filter((s) => s.role === "doctor");
  const federation = STAFF.filter((s) => s.role === "federation");

  const groups = [
    { label: t.login.roleAthlete, people: ATHLETES.map((a) => ({ id: a.id, name: a.name, sub: `${a.style === "freestyle" ? "آزاد" : "فرنگی"} ${fmtNum(a.weightClassKg, lang)} کیلوگرم`, tone: a.avatarTone, initials: a.avatarInitials })) },
    { label: t.login.roleCoach, people: coaches.map((c) => ({ id: c.id, name: c.name, sub: c.title, tone: c.avatarTone, initials: c.avatarInitials })) },
    { label: t.login.roleDoctor, people: doctors.map((d) => ({ id: d.id, name: d.name, sub: d.title, tone: d.avatarTone, initials: d.avatarInitials })) },
    { label: t.login.roleFederation, people: federation.map((f) => ({ id: f.id, name: f.name, sub: f.title, tone: f.avatarTone, initials: f.avatarInitials })) },
  ];

  return (
    <div className="mirror-gradient grid-bg flex min-h-screen flex-col">
      <header className="flex items-center justify-between px-4 py-5 sm:px-6">
        <button onClick={() => go("landing")} className="text-sm text-muted-foreground hover:text-foreground">
          {t.back}
        </button>
        <LangToggle />
      </header>

      <main className="mx-auto w-full max-w-4xl flex-1 px-4 pb-16 sm:px-6">
        <div className="text-center">
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">{t.login.title}</h1>
          <p className="mt-2 text-sm text-muted-foreground">{t.login.subtitle}</p>
        </div>

        <div className="mt-10 space-y-8">
          {groups.map((group) => (
            <section key={group.label}>
              <h2 className="mb-3 text-xs font-medium uppercase tracking-[0.14em] text-emerald-400">
                {group.label}
              </h2>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {group.people.map((p) => (
                  <button
                    key={p.id}
                    onClick={() => selectUser(p.id)}
                    className="text-right"
                  >
                    <GlassCard className="flex items-center gap-3 p-4 transition-transform hover:-translate-y-0.5 hover:border-emerald-400/30">
                      <span
                        className={`grid h-11 w-11 shrink-0 place-items-center rounded-full bg-gradient-to-br text-sm font-semibold ring-1 ${TONE_BG[p.tone]}`}
                      >
                        {p.initials}
                      </span>
                      <span className="min-w-0">
                        <span className="block truncate text-sm font-medium">{p.name}</span>
                        <span className="block truncate text-xs text-muted-foreground">{p.sub}</span>
                      </span>
                    </GlassCard>
                  </button>
                ))}
              </div>
            </section>
          ))}
        </div>

        <div className="mt-10 flex justify-center">
          <Button variant="outline" className="gap-2" onClick={() => go("onboarding")}>
            <UserPlus className="h-4 w-4" />
            {t.login.newAthlete}
            <ArrowRight className="h-4 w-4 rtl:rotate-180" />
          </Button>
        </div>
        <p className="mt-3 text-center text-xs text-muted-foreground">{t.login.noPasswordNote}</p>
      </main>
    </div>
  );
}
