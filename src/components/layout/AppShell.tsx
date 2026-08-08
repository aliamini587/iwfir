"use client";

import * as React from "react";
import { useApp, useActiveUser, type ViewId } from "@/lib/store";
import { useT } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { LangToggle } from "@/components/shared/LangToggle";
import { RoleSwitcher } from "@/components/shared/RoleSwitcher";
import type { Role } from "@/lib/types";
import {
  Activity,
  LayoutDashboard,
  Scale,
  Swords,
  CalendarRange,
  Video,
  HeartPulse,
  ClipboardList,
  BarChart3,
  Users,
  Landmark,
  Sparkles,
  LogOut,
  Gauge,
  UtensilsCrossed,
} from "lucide-react";

type NavKey = keyof ReturnType<typeof useT>["nav"];

const NAV_BY_ROLE: Record<Role, { id: ViewId; navKey: NavKey; icon: React.ReactNode }[]> = {
  athlete: [
    { id: "dashboard", navKey: "dashboard", icon: <LayoutDashboard className="h-4 w-4" /> },
    { id: "weight", navKey: "weight", icon: <Scale className="h-4 w-4" /> },
    { id: "techniques", navKey: "techniques", icon: <Swords className="h-4 w-4" /> },
    { id: "plan", navKey: "plan", icon: <CalendarRange className="h-4 w-4" /> },
    { id: "match", navKey: "match", icon: <Video className="h-4 w-4" /> },
    { id: "health", navKey: "health", icon: <HeartPulse className="h-4 w-4" /> },
    { id: "reports", navKey: "reports", icon: <BarChart3 className="h-4 w-4" /> },
    { id: "body_composition", navKey: "bodyComposition", icon: <Gauge className="h-4 w-4" /> },
    { id: "nutrition", navKey: "nutrition", icon: <UtensilsCrossed className="h-4 w-4" /> },
  ],
  coach: [
    { id: "team", navKey: "team", icon: <Users className="h-4 w-4" /> },
    { id: "techniques", navKey: "techniques", icon: <Swords className="h-4 w-4" /> },
    { id: "match", navKey: "match", icon: <Video className="h-4 w-4" /> },
    { id: "tests", navKey: "tests", icon: <ClipboardList className="h-4 w-4" /> },
  ],
  doctor: [
    { id: "health", navKey: "health", icon: <HeartPulse className="h-4 w-4" /> },
    { id: "tests", navKey: "tests", icon: <ClipboardList className="h-4 w-4" /> },
    { id: "team", navKey: "team", icon: <Users className="h-4 w-4" /> },
  ],
  federation: [
    { id: "federation", navKey: "federation", icon: <Landmark className="h-4 w-4" /> },
    { id: "tests", navKey: "tests", icon: <ClipboardList className="h-4 w-4" /> },
  ],
};

export function AppShell({ children }: { children: React.ReactNode }) {
  const view = useApp((s) => s.view);
  const go = useApp((s) => s.go);
  const logout = useApp((s) => s.logout);
  const user = useActiveUser();
  const role = useApp((s) => s.activeRole);
  const t = useT();

  const navItems = role ? NAV_BY_ROLE[role] : [];

  return (
    <div className="mirror-gradient grid-bg flex min-h-screen flex-col">
      <header className="sticky top-0 z-40 border-b border-white/5 bg-black/30 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6">
          <button
            onClick={() => go("landing")}
            className="flex items-center gap-2.5 transition-opacity hover:opacity-80"
          >
            <span className="relative grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-emerald-400/20 to-cyan-400/10 ring-1 ring-emerald-400/30">
              <Activity className="h-5 w-5 text-emerald-300" />
            </span>
            <div className="text-left leading-tight">
              <p className="text-sm font-semibold tracking-tight">{t.brand}</p>
              <p className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
                {t.brandSub}
              </p>
            </div>
          </button>

          <nav className="hidden items-center gap-1 md:flex">
            {navItems.map((item) => (
              <button
                key={item.id}
                onClick={() => go(item.id)}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                  view === item.id
                    ? "bg-white/10 text-foreground"
                    : "text-muted-foreground hover:bg-white/5 hover:text-foreground"
                )}
              >
                {item.icon}
                {t.nav[item.navKey]}
              </button>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <RoleSwitcher />
            <LangToggle />
            {user ? (
              <>
                <div className="hidden items-center gap-2 rounded-lg border border-white/10 bg-white/5 px-2.5 py-1.5 sm:flex">
                  <span className="grid h-7 w-7 place-items-center rounded-full bg-gradient-to-br from-emerald-400/30 to-cyan-400/20 text-xs font-semibold text-emerald-200">
                    {user.avatarInitials}
                  </span>
                  <span className="text-xs font-medium">{user.name}</span>
                </div>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={logout}
                  className="text-muted-foreground hover:text-foreground"
                >
                  <LogOut className="h-4 w-4" />
                  <span className="sr-only">{t.logOut}</span>
                </Button>
              </>
            ) : null}
          </div>
        </div>

        <div className="flex items-center gap-1 overflow-x-auto px-3 pb-2 md:hidden fancy-scroll">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => go(item.id)}
              className={cn(
                "inline-flex shrink-0 items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors",
                view === item.id
                  ? "bg-white/10 text-foreground"
                  : "text-muted-foreground hover:bg-white/5"
              )}
            >
              {item.icon}
              {t.nav[item.navKey]}
            </button>
          ))}
        </div>
      </header>

      <main className="flex-1">
        <div className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 sm:py-8">{children}</div>
      </main>

      <footer className="mt-auto border-t border-white/5 bg-black/20 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-5 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div className="flex items-center gap-2">
            <Sparkles className="h-3.5 w-3.5 text-emerald-400" />
            <span>{t.appFooter.desc}</span>
          </div>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
            <button onClick={() => go("devices")} className="transition-colors hover:text-foreground">
              {t.nav.devices}
            </button>
            <button onClick={() => go("platform")} className="transition-colors hover:text-foreground">
              {t.nav.platform}
            </button>
            <button onClick={() => go("assistant")} className="transition-colors hover:text-foreground">
              {t.nav.assistant}
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
