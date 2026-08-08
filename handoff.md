# Handoff Document

---

## Goal: What You're Trying to Ship

A **camera-based AI fitness intelligence platform** called **Rostam (رستم)** — a demo that simulates an AI coaching system which uses any camera to track exercises in real time, count reps, score form quality, and provide coaching insights.

The platform targets gyms, personal trainers, and fitness businesses. It demonstrates:
- Real-time AI training feedback (simulated)
- Rep & set tracking with valid/incomplete classification
- Personalized workout planning
- AI coaching dashboard with readiness scores
- BIA body composition analysis
- Business console for trainers/admins
- Multi-device training modes (phone, webcam, gym screen, mirror, AI zone)

The demo is bilingual: **Farsi (default, RTL)** and **English (LTR)**.

---

## Current State: Where the Code Is Right Now

### Working
- All 13 views render without client-side errors
- Full bilingual i18n system (~1,100 keys in EN and FA)
- RTL/LTR switching works correctly via `<html dir>` and `<html lang>`
- Dark glassmorphism UI with emerald/cyan neon accents
- Simulated AI training engine (6 exercises, realistic form scores, rep counting, calories)
- Zustand state persisted to localStorage
- Recharts dashboards and analytics
- Framer Motion entrance animations
- Caddy reverse proxy on port 81 → Next.js on port 3000
- Dev server running: `nohup bun run dev > dev.log 2>&1 &`

### Broken / Known Issues

1. **Single-route SPA**: All views live on `/`. The URL bar updates via `history.pushState` but a hard refresh on any sub-route falls back to landing. Browser back/forward works via `popstate` listener but this is a hack, not proper routing.

2. **No proper Next.js routing**: The `page.tsx` is a 118-line SPA router that switches views based on Zustand `view` state. No actual `/dashboard`, `/train`, etc. routes exist in the filesystem.

3. **Client-side exception on first load**: In some cases, the app throws "a client-side exception has occurred" on cold start. The root cause hasn't been fully diagnosed — it may relate to Zustand hydration (persisted state mismatch) or Framer Motion SSR issues.

4. **No real AI pipeline**: `aiSimulationService.ts` generates random but realistic values. No camera access, no pose estimation, no MediaPipe.

5. **No authentication**: Login is a demo user picker. No tokens, sessions, or password protection.

6. **No backend data**: All data in localStorage. Prisma/SQLite are configured but not connected.

7. **Static translations**: ~1,400 lines hardcoded in `i18n.ts`. No external translation management.

---

## Files in Play: What's Open, What's Touched

### Core Files (heavily modified across sessions)

| File | Lines | Role | Status |
|------|-------|------|--------|
| `src/app/page.tsx` | 118 | SPA router — switches all 13 views | Stable, but needs routing refactor |
| `src/app/layout.tsx` | 62 | Root layout (fonts, metadata, Toaster) | Stable |
| `src/app/globals.css` | 253 | Dark theme tokens, glassmorphism, grid-bg | Stable |
| `src/lib/store.ts` | 540 | Zustand store + mirror runtime engine | Stable, `view` state needs removal for routing |
| `src/lib/i18n.ts` | 1,428 | Full EN/FA translation dictionary | Stable after major bug fixes |
| `src/lib/types.ts` | 208 | All TypeScript interfaces | Stable |
| `src/lib/exercises.ts` | 231 | 6 exercise rules | Stable |
| `src/lib/mockData.ts` | 512 | Demo users, sessions, BIA data | Stable |
| `src/lib/aiSimulationService.ts` | 206 | Simulated AI engine (THE seam) | Stable |
| `src/lib/format.ts` | ~80 | Date/duration/number formatting | Stable |
| `src/lib/utils.ts` | ~10 | cn() utility | Stable |

### View Components (all in `src/components/views/`)

| File | Lines | Status |
|------|-------|--------|
| `LandingView.tsx` | 743 | Stable — marketing page with hero, features, capabilities |
| `LoginView.tsx` | 178 | Stable — demo user selection |
| `OnboardingView.tsx` | 539 | Stable — profile setup form |
| `DashboardView.tsx` | 1,079 | Stable — AI coaching, readiness, recent sessions |
| `WorkoutPlanView.tsx` | 420 | Stable — weekly plan view |
| `TrainingSelectionView.tsx` | 401 | Stable — training mode selection |
| `SmartMirrorView.tsx` | 1,048 | Stable — live AI training simulation |
| `SessionSummaryView.tsx` | 373 | Stable — post-workout results |
| `BodyCompositionView.tsx` | 258 | Stable — BIA segmental analysis |
| `ProgressReportsView.tsx` | 858 | Stable — charts and analytics |
| `AdminDashboardView.tsx` | 736 | Stable — business console |
| `RoadmapView.tsx` | 301 | Rewritten — was corrupted, fully rebuilt |

### Layout & Shared

| File | Lines | Status |
|------|-------|--------|
| `src/components/layout/AppShell.tsx` | 160 | Stable — header nav, footer |
| `src/components/shared/primitives.tsx` | ~120 | Stable — GlassCard, Pill, StatusDot |
| `src/components/shared/LangToggle.tsx` | 73 | Stable — FA/EN toggle with RTL sync |

### Config

| File | Status |
|------|--------|
| `package.json` | Stable — all deps installed |
| `next.config.ts` | Modified — `allowedDevOrigins: ["*"]`, `reactStrictMode: false` |
| `tailwind.config.ts` | Stable |
| `Caddyfile` | Stable — port 81 proxy with XTransformPort support |
| `prisma/schema.prisma` | Present but unused |
| `tsconfig.json` | Stable |

---

## What's Changed: The Decisions That Landed

### Session 1: Initial Deployment
- Extracted tar archive and deployed on port 3000
- App was originally named "Reflecta" → renamed to "Rostam | رستم" across all files

### Session 2: Bilingual i18n + RTL
- Built a full i18n system with `useT()` hook and `useLabels()` helper
- Added ~1,100 translation keys in both English and Farsi
- Implemented RTL support: `LangToggle` syncs `<html dir="rtl|ltr">` and `<html lang="fa|en">`
- Default language set to Farsi

### Session 3: Bug Fixes (3 major categories)

**Bug 1 — Missing record-map returns from `useLabels()`:**
- Components destructured `{ goalLabels, levelLabels, equipmentLabels }` but `useLabels()` only returned arrays
- Fixed by adding `Object.fromEntries()` conversions for each array

**Bug 2 — ~50 translation type mismatches:**
- `t.plan.sets` was a function `(n) => ...` but used as a string in WorkoutPlanView
- `t.summary.validLabel` and `t.summary.incompleteLabel` were strings but called as functions
- `buildInsights()` in DashboardView called `tr.formTrendingUpBody(older, recent)` as function
- Missing keys: `cameraActive`, `secHold`, `of`, `viewFullRoadmap`, `landing.mvpNote`
- Fixed by converting to arrow functions and adding all missing keys to both EN and FA

**Bug 3 — RoadmapView file corruption + missing import:**
- File had orphaned JSX from a failed edit
- Missing `import { useT } from "@/lib/i18n"`
- Fixed by rewriting the entire file

### Product Repositioning (Partial)
- Shifted language from "smart mirror" to "camera-based AI fitness intelligence platform"
- Updated marketing copy, feature descriptions, and capability cards
- Added training modes: phone camera, webcam, gym screen, smart mirror, AI training zone
- Added BIA body composition view with segmental data
- Added AI coaching insights to dashboard
- **Still pending**: Full repositioning pass (remove remaining mirror/mvp jargon, update all AI feedback messages)

---

## What's Failed: Dead Ends — Don't Retry

1. **`history.pushState` for routing** — This was implemented to make URLs look right (`/dashboard`, `/train`, etc.) while keeping everything on `/`. It works for back/forward but fails on hard refresh. Don't extend this approach — migrate to proper Next.js App Router routes instead.

2. **Putting `view` in Zustand `partialize`** — The `view` state was intentionally excluded from localStorage persistence. If you add it, the app will break on reload (stale view + no user context).

3. **Editing RoadmapView.tsx incrementally** — The file got corrupted twice during targeted edits. If it needs major changes, rewrite the whole file.

4. **Using `reactStrictMode: true`** — Causes double-mounting with Framer Motion, leading to animation glitches and duplicate state initializations. It's disabled in `next.config.ts` for a reason.

5. **Adding indigo/blue colors** — The design system explicitly uses emerald/cyan. Previous attempts to use indigo were rejected. Stick to the emerald/cyan neon accent palette.

---

## What Comes Next: The Immediate Next Step

### Priority 1: Proper Next.js Routing (Requested by user)

**The Problem**: All 13 views live on `/`. The user wants separate URLs so browser back/forward arrows work natively.

**The Plan**:
1. Create route folders under `src/app/` for each view:
   - `/` → Landing (root page.tsx)
   - `/login/page.tsx`, `/onboarding/page.tsx`, `/mirror/page.tsx` (fullscreen, no AppShell)
   - `(app)/layout.tsx` → AppShell wrapper for authenticated views
   - `(app)/dashboard/page.tsx`, `(app)/plan/page.tsx`, `(app)/train/page.tsx`, etc.
2. Remove `view` state, `go()`, `VIEW_PATHS`, `PATH_VIEWS` from `store.ts`
3. Keep store actions (`selectUser`, `logout`, `upsertProfile`, `startMirror`, `finishMirror`) but remove their `view:` assignments — let components handle navigation via `router.push()`
4. Update `AppShell.tsx` to use `usePathname()` for active detection and `Link`/`router.push` for navigation
5. Update all 12 view components: replace `const go = useApp(s => s.go)` with `const router = useRouter()`
6. Handle special cases:
   - `finishMirror()` called from inside `tick()` → detect `mirror.status === "completed"` in SmartMirrorView and navigate
   - `selectUser()` → component reads `onboarded` from store and pushes accordingly

**Files to modify**: `store.ts`, `page.tsx`, `AppShell.tsx`, all 12 view components, plus create ~13 new page files and 1 layout file.

### Priority 2 (Deferred): Complete Product Repositioning

- Remove all remaining "mirror" and "MVP" terminology from user-facing text
- Update AI feedback messages in `aiSimulationService.ts` to reference camera/platform (not mirror)
- Add AI Coaching Summary section to Session Summary view
- Update mock data with more realistic scenarios
- Add body map visualization to Body Composition view
- Remove technical jargon from marketing copy
- Update all i18n keys in both EN and FA
