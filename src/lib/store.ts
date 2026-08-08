"use client";

import * as React from "react";
import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { DrillSessionSummary, TechniqueExecution, Role, WeightLogEntry, Injury, MealLogEntry } from "./types";
import { ALL_USERS, getUser } from "./mock";
import {
  createTechniqueSimulator,
  summarizeDrill,
} from "./sim/drillSimulation";
import { getTechnique } from "./wrestling/techniques";
import type { Lang } from "./i18n";

// ============================================================================
// View identifiers + URL routing table.
// ============================================================================
export type ViewId =
  | "landing"
  | "login"
  | "onboarding"
  | "dashboard"
  | "plan"
  | "weight"
  | "techniques"
  | "drill"
  | "drill_summary"
  | "body_composition"
  | "reports"
  | "nutrition"
  | "match"
  | "match_tag"
  | "health"
  | "tests"
  | "team"
  | "federation"
  | "assistant"
  | "devices"
  | "platform";

export const VIEW_PATHS: Record<ViewId, string> = {
  landing: "/",
  login: "/login",
  onboarding: "/onboarding",
  dashboard: "/dashboard",
  plan: "/plan",
  weight: "/weight",
  techniques: "/techniques",
  drill: "/drill",
  drill_summary: "/drill/summary",
  body_composition: "/body-composition",
  reports: "/reports",
  nutrition: "/nutrition",
  match: "/match",
  match_tag: "/match/tag",
  health: "/health",
  tests: "/tests",
  team: "/team",
  federation: "/federation",
  assistant: "/assistant",
  devices: "/devices",
  platform: "/platform",
};

export const PATH_VIEWS: Record<string, ViewId> = Object.fromEntries(
  Object.entries(VIEW_PATHS).map(([view, path]) => [path, view])
) as Record<string, ViewId>;

// ============================================================================
// Drill runtime — live technique-practice session (SmartMirror pattern).
// ============================================================================
export interface DrillConfig {
  techniqueId: string;
  sets: number;
  repsPerSet: number;
  restSec: number;
}

export type DrillStatus = "ready" | "tracking" | "rest" | "completed";

interface LiveDrillRuntime {
  status: DrillStatus;
  config: DrillConfig | null;
  currentSet: number;
  elapsedSec: number;
  repCount: number;
  validReps: number;
  formScore: number;
  tempo: TechniqueExecution["tempo"];
  feedback: string;
  setProgress: number; // 0-1
  recentReps: TechniqueExecution[];
  allReps: TechniqueExecution[];
  paused: boolean;
  restRemaining: number;
}

const emptyDrill: LiveDrillRuntime = {
  status: "ready",
  config: null,
  currentSet: 1,
  elapsedSec: 0,
  repCount: 0,
  validReps: 0,
  formScore: 0,
  tempo: "good",
  feedback: "برای شروع شبیه‌سازی ردیابی حرکت، دکمهٔ شروع را بزن.",
  setProgress: 0,
  recentReps: [],
  allReps: [],
  paused: false,
  restRemaining: 0,
};

interface AppState {
  lang: Lang;
  setLang: (l: Lang) => void;

  view: ViewId;
  go: (v: ViewId) => void;

  activeUserId: string | null;
  activeRole: Role | null;
  focusAthleteId: string | null; // athlete selected by coach/doctor/federation for detail views
  selectUser: (id: string) => void;
  setFocusAthlete: (id: string | null) => void;
  logout: () => void;

  drillSessions: DrillSessionSummary[];
  lastDrillSummary: DrillSessionSummary | null;
  resetDemoData: () => void;

  // Live "quick add" weight entries layered on top of the generated
  // history — lets the demo show a fast (<90s) daily weight-entry flow
  // without mutating the deterministic mock dataset itself.
  weightOverlay: Record<string, WeightLogEntry[]>;
  logWeight: (athleteId: string, weightKg: number) => void;

  // Injuries logged through the real form, layered on top of the generated
  // history the same way weightOverlay layers on top of WEIGHT_HISTORY.
  injuryOverlay: Record<string, Injury[]>;
  logInjury: (athleteId: string, injury: Omit<Injury, "id" | "athleteId" | "dateOccurred">) => void;

  // Meals logged from a photo via the simulated food-recognition service,
  // layered on top of mock history the same way as weight/injury overlays.
  nutritionOverlay: Record<string, MealLogEntry[]>;
  logMeal: (
    athleteId: string,
    meal: Omit<MealLogEntry, "id" | "athleteId" | "date">
  ) => void;

  drill: LiveDrillRuntime;
  startDrill: (cfg: DrillConfig) => void;
  startDrillEngine: () => void;
  pauseDrill: () => void;
  resumeDrill: () => void;
  finishDrill: () => DrillSessionSummary | null;
  endDrill: () => void;
  setDrillRpe: (sessionId: string, rpe: number) => void;
  tick: () => void;
}

export const useApp = create<AppState>()(
  persist(
    (set, get) => ({
      lang: "fa" as Lang,
      setLang: (l) => set({ lang: l }),

      view: "landing",
      go: (v) => set({ view: v }),

      activeUserId: null,
      activeRole: null,
      focusAthleteId: null,

      selectUser: (id) => {
        const user = getUser(id);
        if (!user) return;
        set({
          activeUserId: id,
          activeRole: user.role,
          focusAthleteId: user.role === "athlete" ? id : null,
          view:
            user.role === "athlete"
              ? "dashboard"
              : user.role === "coach"
                ? "team"
                : user.role === "doctor"
                  ? "health"
                  : "federation",
        });
      },

      setFocusAthlete: (id) => set({ focusAthleteId: id }),

      logout: () =>
        set({
          activeUserId: null,
          activeRole: null,
          focusAthleteId: null,
          view: "landing",
          drill: { ...emptyDrill },
        }),

      drillSessions: [],
      lastDrillSummary: null,

      weightOverlay: {},
      logWeight: (athleteId, weightKg) =>
        set((s) => ({
          weightOverlay: {
            ...s.weightOverlay,
            [athleteId]: [
              ...(s.weightOverlay[athleteId] ?? []),
              { athleteId, date: new Date().toISOString(), weightKg },
            ],
          },
        })),

      injuryOverlay: {},
      logInjury: (athleteId, injury) =>
        set((s) => ({
          injuryOverlay: {
            ...s.injuryOverlay,
            [athleteId]: [
              ...(s.injuryOverlay[athleteId] ?? []),
              { ...injury, id: `injury-log-${Date.now()}`, athleteId, dateOccurred: new Date().toISOString() },
            ],
          },
        })),

      nutritionOverlay: {},
      logMeal: (athleteId, meal) =>
        set((s) => ({
          nutritionOverlay: {
            ...s.nutritionOverlay,
            [athleteId]: [
              ...(s.nutritionOverlay[athleteId] ?? []),
              { ...meal, id: `meal-${Date.now()}`, athleteId, date: new Date().toISOString() },
            ],
          },
        })),

      resetDemoData: () =>
        set({
          activeUserId: null,
          activeRole: null,
          focusAthleteId: null,
          drillSessions: [],
          lastDrillSummary: null,
          weightOverlay: {},
          injuryOverlay: {},
          nutritionOverlay: {},
          drill: { ...emptyDrill },
          view: "landing",
        }),

      drill: { ...emptyDrill },

      startDrill: (cfg) =>
        set({
          view: "drill",
          drill: {
            ...emptyDrill,
            config: cfg,
            status: "ready",
            feedback: "آماده. برای شروع دکمهٔ شروع را بزن.",
          },
        }),

      startDrillEngine: () => {
        const d = get().drill;
        if (!d.config) return;
        const tech = getTechnique(d.config.techniqueId);
        set({
          drill: {
            ...d,
            status: "tracking",
            paused: false,
            feedback: tech ? `ردیابی ${tech.name} — ست ۱ از ${d.config.sets}.` : d.feedback,
            formScore: 0,
          },
        });
      },

      pauseDrill: () =>
        set((s) => ({ drill: { ...s.drill, paused: true, status: "rest" } })),

      resumeDrill: () =>
        set((s) => ({
          drill: { ...s.drill, paused: false, status: "tracking", restRemaining: 0 },
        })),

      finishDrill: () => {
        const d = get().drill;
        if (!d.config) return null;
        const summary = summarizeDrill(d.allReps);
        const tech = getTechnique(d.config.techniqueId);
        const athleteId = get().focusAthleteId ?? get().activeUserId ?? "guest";

        const session: DrillSessionSummary = {
          id: `drill-${Date.now()}`,
          athleteId,
          techniqueId: d.config.techniqueId,
          techniqueName: tech?.name ?? d.config.techniqueId,
          date: new Date().toISOString(),
          durationSec: d.elapsedSec,
          totalReps: summary.totalReps,
          validReps: summary.validReps,
          averageFormScore: summary.averageFormScore,
        };

        set((s) => ({
          drillSessions: [session, ...s.drillSessions],
          lastDrillSummary: session,
          drill: { ...s.drill, status: "completed" },
          view: "drill_summary",
        }));
        return session;
      },

      endDrill: () => set({ view: "techniques", drill: { ...emptyDrill } }),

      setDrillRpe: (sessionId, rpe) =>
        set((s) => ({
          drillSessions: s.drillSessions.map((d) => (d.id === sessionId ? { ...d, rpe } : d)),
          lastDrillSummary:
            s.lastDrillSummary?.id === sessionId ? { ...s.lastDrillSummary, rpe } : s.lastDrillSummary,
        })),

      tick: () => {
        const d = get().drill;
        if (!d.config || d.paused || d.status === "completed") return;

        if (d.status === "rest" && d.restRemaining > 0) {
          const rest = d.restRemaining - 1;
          set({
            drill: {
              ...d,
              restRemaining: rest,
              elapsedSec: d.elapsedSec + 1,
              feedback: rest > 0 ? `استراحت — ${rest} ثانیه مانده.` : "استراحت تمام شد. ست بعدی.",
            },
          });
          if (rest === 0) {
            const nextSet = d.currentSet + 1;
            if (nextSet > d.config.sets) {
              get().finishDrill();
              return;
            }
            set((s) => ({
              drill: {
                ...s.drill,
                currentSet: nextSet,
                repCount: 0,
                setProgress: 0,
                status: "tracking",
                recentReps: [],
              },
            }));
          }
          return;
        }

        const sim = createTechniqueSimulator(d.config.techniqueId, d.currentSet);
        const elapsedSec = d.elapsedSec + 1;
        const repEvery = 2.8;
        const shouldCountRep =
          elapsedSec - Math.floor(elapsedSec / repEvery) * repEvery >= repEvery - 0.6;

        let repCount = d.repCount;
        let validReps = d.validReps;
        let recentReps = d.recentReps;
        let allReps = d.allReps;
        let feedback = d.feedback;
        let formScore = d.formScore;
        let tempo = d.tempo;
        let setProgress = d.setProgress;

        if (shouldCountRep && repCount < d.config.repsPerSet) {
          const rep = sim.next(repCount + 1);
          repCount += 1;
          if (rep.valid) validReps += 1;
          formScore = rep.formScore;
          tempo = rep.tempo;
          feedback = rep.feedback;
          recentReps = [rep, ...d.recentReps].slice(0, 6);
          allReps = [...d.allReps, rep];
          setProgress = repCount / d.config.repsPerSet;
        }

        let status: DrillStatus = d.status;
        let restRemaining = d.restRemaining;
        const setComplete = repCount >= d.config.repsPerSet;

        if (setComplete) {
          if (d.currentSet >= d.config.sets) {
            set({ drill: { ...d, elapsedSec, repCount, validReps, recentReps, allReps, feedback, formScore: Math.round(formScore), tempo, setProgress } });
            get().finishDrill();
            return;
          }
          status = "rest";
          restRemaining = d.config.restSec;
          feedback = `ست تمام شد. ${d.config.restSec} ثانیه استراحت.`;
        }

        set({
          drill: {
            ...d,
            elapsedSec,
            repCount,
            validReps,
            recentReps,
            allReps,
            feedback,
            formScore: Math.round(formScore),
            tempo,
            setProgress,
            status,
            restRemaining,
          },
        });
      },
    }),
    {
      name: "rostam-koshti-simulator",
      partialize: (s) => ({
        lang: s.lang,
        activeUserId: s.activeUserId,
        activeRole: s.activeRole,
        focusAthleteId: s.focusAthleteId,
        drillSessions: s.drillSessions,
        weightOverlay: s.weightOverlay,
        injuryOverlay: s.injuryOverlay,
        nutritionOverlay: s.nutritionOverlay,
      }),
    }
  )
);

// Convenience selectors --------------------------------------------------------
export function useActiveUser() {
  return useApp((s) => (s.activeUserId ? getUser(s.activeUserId) ?? null : null));
}

/**
 * Every route's page.tsx calls this once on mount so the Zustand `view`
 * field matches the URL that actually rendered — the other half of
 * NavigationSync (which pushes URLs when `view` changes programmatically).
 */
export function useSyncView(view: ViewId) {
  React.useEffect(() => {
    if (useApp.getState().view !== view) useApp.setState({ view });
  }, [view]);
}

export { ALL_USERS };
