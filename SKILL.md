---
name: rostam-fitness-platform
description: >-
  Rostam (رستم) is a camera-based AI fitness intelligence platform built with Next.js 16,
  TypeScript, Tailwind CSS 4, shadcn/ui, Zustand, Recharts, and Framer Motion. It features
  bilingual Farsi/English with RTL, 13 views, dark glassmorphism UI with emerald/cyan neon
  accents, and a simulated AI training engine. Use this skill when working on this codebase —
  adding features, fixing bugs, refactoring navigation, updating translations, modifying the AI
  simulation layer, or making UI/UX changes.
---

# Rostam | رستم — AI Fitness Intelligence Platform

## Project Identity

- **Name**: Rostam | رستم
- **Positioning**: Camera-based AI fitness intelligence platform (NOT a "smart mirror")
- **Default language**: Farsi (fa) — RTL
- **Secondary language**: English (en) — LTR
- **UI theme**: Dark glassmorphism, emerald/cyan neon accents, NO indigo/blue
- **Output mode**: `standalone` (Docker-deployable)

## Tech Stack

| Layer | Tech | Notes |
|-------|------|-------|
| Framework | Next.js 16 App Router | `reactStrictMode: false` |
| Language | TypeScript 5 | Strict typing enforced |
| Runtime | Bun | `bun install`, `bun run dev` |
| Styling | Tailwind CSS 4 + shadcn/ui | New York style, dark-first |
| State | Zustand | `persist` middleware → localStorage |
| Charts | Recharts | |
| Animation | Framer Motion | |
| Icons | Lucide React | |
| i18n | Custom `useT()` hook | 1,400+ lines, ~1,100 keys EN/FA |
| DB | Prisma + SQLite | Available but not wired |
| Proxy | Caddy port 81 → 3000 | `XTransformPort` query param |

## Architecture

### Single-Route SPA (Current State)

All 13 views render on `/` via Zustand `view` state. Navigation uses `history.pushState` to sync URLs, with a `popstate` listener for back/forward. **This is a known limitation** — proper Next.js routing is planned.

### File Structure

```
src/
├── app/
│   ├── layout.tsx           # Root: fonts, metadata, Toaster, dark class
│   ├── page.tsx             # SPA router — switches views via Zustand
│   └── globals.css          # Theme tokens, glassmorphism, neon, grid-bg
├── components/
│   ├── layout/AppShell.tsx  # Header nav + sidebar + footer (authenticated)
│   ├── shared/
│   │   ├── primitives.tsx   # GlassCard, Pill, StatusDot, SectionHeader
│   │   └── LangToggle.tsx   # FA ↔ EN toggle, syncs <html dir/lang>
│   └── views/               # 12 view components (~6,900 lines total)
├── lib/
│   ├── store.ts             # Zustand: all state + mirror runtime engine
│   ├── i18n.ts              # EN/FA dictionaries + useT() + useLabels()
│   ├── types.ts             # All TypeScript interfaces
│   ├── exercises.ts         # 6 exercise rules (tracked joints, feedback)
│   ├── mockData.ts          # Demo users, sessions, BIA, coaching insights
│   ├── aiSimulationService.ts  # THE seam for real AI pipeline
│   ├── format.ts            # fmtDate, fmtDuration, fmtNumber
│   ├── utils.ts             # cn() from clsx + tailwind-merge
│   └── db.ts                # Prisma client singleton
└── hooks/
    ├── use-toast.ts
    └── use-mobile.ts
```

### Navigation System

All navigation goes through the Zustand store:

```typescript
// In store.ts — these are the key navigation paths:
VIEW_PATHS = {
  landing: "/", login: "/login", onboarding: "/onboarding",
  dashboard: "/dashboard", workout_plan: "/plan", training_select: "/train",
  mirror: "/mirror", summary: "/session-summary",
  body_composition: "/body-composition", reports: "/reports",
  admin: "/admin", capabilities: "/capabilities", devices: "/devices",
}

// Components navigate via:
const go = useApp((s) => s.go);
go("dashboard");

// Store actions that also navigate:
selectUser(id)  → sets user, goes to dashboard or onboarding
logout()       → clears user, goes to landing
upsertProfile() → saves profile, goes to workout_plan
startMirror()  → sets config, goes to mirror
finishMirror() → creates session, goes to summary
endMirror()    → resets mirror, goes to dashboard
```

### View Categories

**Fullscreen views** (no AppShell): `landing`, `login`, `onboarding`, `mirror`
**AppShell views** (header + footer): all others

### i18n System

```typescript
// Usage in components:
const t = useT();
<p>{t.brand}</p>              // "Rostam"
<p>{t.nav.dashboard}</p>     // "Dashboard" / "داشبورد"
<p>{t.login.continueAs(name)}</p>  // Function translations

// Label maps (Record<string, string>):
const { goalLabels, levelLabels, equipmentLabels, trainingModeLabels } = useLabels();
```

**Rules for translations:**
- Every EN key must have a matching FA key
- Function-type translations (e.g. `continueAs: (name) => ...`) must be arrow functions, not strings
- Add new keys to BOTH `en` and `fa` objects in `i18n.ts`
- The `fa` object mirrors `en` structure exactly

### AI Simulation Layer

`aiSimulationService.ts` is the **single seam** between UI and movement intelligence:

```typescript
createRepSimulator(exerciseId, setIndex)  // Tickable per-rep generator
summarizeExercise(exerciseId, reps)        // Per-exercise breakdown
bestMovementAndNeedsAttention(breakdowns)  // Session highlights
buildSessionNarrative(breakdowns, avg)     // Feedback text
estimateCalories(exerciseId, seconds)      // Energy estimation
```

**To add real AI**: Replace function bodies, keep signatures. The rest of the app won't change.

### Zustand Store

```typescript
// Persisted to localStorage (key: "rostam-fitness-platform"):
partialize: (s) => ({ lang, users, activeUserId, plan, sessions, onboarded })

// NOT persisted (runtime only):
// view, mirror (LiveMirrorRuntime)
```

### CSS Custom Classes

- `mirror-gradient` — Background gradient for dark pages
- `grid-bg` — Subtle grid overlay pattern
- `neon-ring` — Emerald glow ring on hover
- `fancy-scroll` — Custom scrollbar styling
- `glass-*` — Glassmorphism card variants (in primitives.tsx)

## Making Changes

### Adding a New View

1. Create `src/components/views/NewView.tsx` with `export function NewView()`
2. Add `ViewId` type union member in `store.ts`
3. Add path mapping in `VIEW_PATHS` and `PATH_VIEWS`
4. Add to `FULLSCREEN_VIEWS` array (if no sidebar) in `page.tsx`, OR add to `AppRouter` switch
5. Add nav item in `AppShell.tsx` `NAV_ITEMS` array
6. Add nav translation key in `i18n.ts` under `nav:` for both EN and FA

### Adding a New Translation Key

1. Add to `en` object in `i18n.ts`
2. Add matching key to `fa` object
3. Use via `t.section.key` in components

### Adding a New Exercise

1. Add `ExerciseId` union member in `types.ts`
2. Add exercise rule in `exercises.ts` EXERCISE_RULES record
3. Add calorie rate in `aiSimulationService.ts` `estimateCalories`
4. Add per-exercise baseline band in `createRepSimulator`
5. Add specific needs-attention label in `bestMovementAndNeedsAttention`

### Modifying the UI Theme

- Theme tokens: `globals.css` `:root` and `.dark` CSS variables
- Component styles: Tailwind utility classes + custom CSS classes
- Accent colors: emerald-400/500, cyan-400/500 (avoid indigo/blue)

## Gotchas & Pitfalls

1. **i18n function translations**: Must be arrow functions `(x) => string`, NOT plain strings. Components call them as `t.fn(arg)`.
2. **RTL considerations**: Use logical properties (`start`/`end`, `ms`/`me`, `ps`/`pe`) or Tailwind's `start-*`/`end-*` utilities.
3. **Zustand persist**: Only the fields in `partialize` survive page refresh. The `view` and `mirror` state reset on reload.
4. **Recharts in dark mode**: Charts need explicit dark theme colors (no automatic theme inheritance).
5. **Framer Motion variants**: Components use `containerStagger`/`fadeUp`/`fadeIn` — defined locally in each view.
6. **Mock data**: All data is static in `mockData.ts`. Changes to users/sessions only persist in localStorage.
7. **Single route**: Refreshing on any URL other than `/` will show the landing page. The `popstate` handler in `page.tsx` re-syncs on back/forward but not on hard refresh.
8. **`reactStrictMode: false`**: Set in `next.config.ts` to avoid double-mounting issues with the animation system.

## Dev Commands

```bash
bun run dev          # Dev server on port 3000
bun run lint        # ESLint
bun run db:push     # Push Prisma schema
```

## Key Dependencies

- `next` ^16.1.1 — App Router, standalone output
- `zustand` ^5.0.6 — State management with persist
- `recharts` ^2.15.4 — Charts (line, bar, pie, radar, area)
- `framer-motion` ^12.23.2 — Animations and transitions
- `lucide-react` ^0.525.0 — Icon library
- `shadcn/ui` — Full component set (40+ components in `src/components/ui/`)
