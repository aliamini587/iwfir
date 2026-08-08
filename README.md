# پلتفرم هوشمند فدراسیون کشتی جمهوری اسلامی ایران

**Smart Platform of the Wrestling Federation of the Islamic Republic of Iran**

This is a demo / simulator for a camera-first AI wrestling intelligence platform. It turns any compatible camera into a personal training coach — providing real-time form guidance, rep counting, movement quality analysis, and AI coaching insights.

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | Next.js 16 (App Router) |
| Language | TypeScript 5 |
| Runtime | Bun |
| Styling | Tailwind CSS 4 + shadcn/ui (New York) |
| State | Zustand (persisted to localStorage) |
| Charts | Recharts |
| Animation | Framer Motion |
| Icons | Lucide React |
| i18n | Custom hook (`useT`) with full EN/FA dictionaries |
| DB | Prisma ORM (SQLite) — available but not yet wired |
| Proxy | Caddy (port 81 → 3000) |

## Architecture Overview

```
src/
├── app/
│   ├── layout.tsx              # Root layout (fonts, metadata, Toaster)
│   ├── page.tsx                # SPA router — renders all 12 views via Zustand state
│   ├── globals.css             # Dark glassmorphism theme, neon accents
│   └── api/route.ts            # Placeholder API route
├── components/
│   ├── layout/
│   │   └── AppShell.tsx        # Sidebar + header + footer for authenticated pages
│   ├── shared/
│   │   ├── primitives.tsx      # GlassCard, Pill, StatusDot, etc.
│   │   └── LangToggle.tsx      # Farsi ↔ English toggle with RTL sync
│   ├── views/                  # All 12 view components (~6,900 lines)
│   │   ├── LandingView.tsx     # Marketing landing page
│   │   ├── LoginView.tsx       # Demo user selection + create profile
│   │   ├── OnboardingView.tsx  # Profile setup form
│   │   ├── DashboardView.tsx   # Main dashboard with AI coaching insights
│   │   ├── WorkoutPlanView.tsx # Weekly workout plan view
│   │   ├── TrainingSelectionView.tsx  # Choose training mode / session
│   │   ├── SmartMirrorView.tsx # Live AI training simulation
│   │   ├── SessionSummaryView.tsx     # Post-workout results
│   │   ├── BodyCompositionView.tsx    # BIA body composition data
│   │   ├── ProgressReportsView.tsx    # Charts and analytics
│   │   ├── AdminDashboardView.tsx     # Business console
│   │   └── RoadmapView.tsx     # Capabilities & Devices pages
│   └── ui/                     # shadcn/ui components (40+ files)
├── lib/
│   ├── store.ts                # Zustand store — all app state, mirror runtime engine
│   ├── i18n.ts                 # 1,400+ lines EN/FA translation dictionary
│   ├── types.ts                # TypeScript type definitions
│   ├── exercises.ts            # Exercise rules database (6 exercises)
│   ├── mockData.ts             # Demo users, sessions, BIA data, coaching insights
│   ├── aiSimulationService.ts  # Simulated AI/pose-estimation engine
│   ├── format.ts               # Date, duration, number formatting
│   ├── utils.ts                # cn() utility
│   └── db.ts                   # Prisma client singleton
└── hooks/
    ├── use-toast.ts            # Toast notification hook
    └── use-mobile.ts           # Mobile detection hook
```

## Key Design Decisions

### Single-Page Navigation (Current)
All 12 views render on the same `/` route. Navigation is managed by Zustand `view` state with `history.pushState` to keep the URL bar in sync. Browser back/forward buttons work via a `popstate` listener.

### Bilingual RTL Support
- Default locale: **Farsi (fa)** with RTL direction
- English (en) available via language toggle in the header
- `LangToggle` component syncs `<html dir="rtl|ltr">` and `<html lang="fa|en">`
- All user-facing strings (~1,100 keys) exist in both languages

### Dark Glassmorphism Theme
- Dark-first design (`<html class="dark">`)
- Glass-morphism cards with `backdrop-blur-xl`, semi-transparent backgrounds
- Emerald/cyan neon accent system (no indigo/blue)
- Custom CSS classes: `mirror-gradient`, `grid-bg`, `neon-ring`, `fancy-scroll`

### Simulated AI Engine
The `aiSimulationService.ts` module is the **single seam** between UI and movement intelligence. Every function returns realistic values so the demo feels alive. A real CV pipeline (MediaPipe / MoveNet / YOLO-Pose) can replace the simulation by keeping function signatures intact.

### No Backend Data Layer (Yet)
All data is mock/static. User profiles, workout sessions, and BIA data are persisted to localStorage via Zustand's `persist` middleware. Prisma + SQLite are available but not yet connected.

## Views / Screens

| # | View | Route | Layout | Description |
|---|------|-------|--------|-------------|
| 1 | Landing | `/` | Fullscreen | Marketing page with hero, features, capabilities |
| 2 | Login | `/login` | Fullscreen | Demo user selection + create new profile |
| 3 | Onboarding | `/onboarding` | Fullscreen | Profile setup (name, age, goals, equipment) |
| 4 | Dashboard | `/dashboard` | AppShell | AI coaching insights, recent sessions, readiness |
| 5 | Workout Plan | `/plan` | AppShell | Weekly plan with per-day exercise details |
| 6 | Training Selection | `/train` | AppShell | Choose training mode, select session, free training |
| 7 | Smart Mirror | `/mirror` | Fullscreen | Live AI training simulation with real-time feedback |
| 8 | Session Summary | `/session-summary` | AppShell | Post-workout breakdown, charts, AI narrative |
| 9 | Body Composition | `/body-composition` | AppShell | BIA segmental analysis with radar charts |
| 10 | Progress Reports | `/reports` | AppShell | Form score trends, rep charts, session history |
| 11 | Business Console | `/admin` | AppShell | Admin view with user table and aggregate stats |
| 12 | Capabilities | `/capabilities` | AppShell | Platform capability cards |
| 13 | Devices | `/devices` | AppShell | Hardware/device information |

## Running the Project

```bash
# Install dependencies
bun install

# Start dev server (port 3000)
bun run dev

# Run linter
bun run lint

# Database operations (when needed)
bun run db:push
bun run db:generate
```

## Exercise Library

6 exercises with full AI tracking rules:

| Exercise | Difficulty | Equipment | Tracked Joints |
|----------|-----------|-----------|---------------|
| Squat | Beginner | Bodyweight, Dumbbell | Hip, Knee, Ankle, Shoulder |
| Push-up | Beginner | Bodyweight | Shoulder, Elbow, Wrist, Hip |
| Dumbbell Shoulder Press | Intermediate | Dumbbell, Bench | Shoulder, Elbow, Wrist, Spine |
| Lunge | Beginner | Bodyweight, Dumbbell | Hip, Knee, Ankle, Foot |
| Dumbbell Biceps Curl | Beginner | Dumbbell | Shoulder, Elbow, Wrist |
| Plank | Beginner | Bodyweight | Shoulder, Hip, Knee, Ankle |

## Mock Data

- **2 demo users**: Arnika (27F, intermediate) and Marco (34M, advanced)
- **5 mock workout sessions** with per-exercise breakdowns
- **BIA body composition** for both users (segmental data: arms, trunk, legs)
- **AI coaching insights** generator (readiness, recommendations, movement issues)
- **Weekly workout plans** generated based on user profile (goal, level, equipment)

## Known Limitations

1. **Single-route SPA** — All views share `/`. Browser refresh on sub-routes falls back to landing. Needs proper Next.js routing.
2. **Simulated AI** — No real camera/pose estimation. All movement data is generated by `aiSimulationService.ts`.
3. **No authentication** — Login is a demo user picker. No auth tokens or sessions.
4. **No backend** — All data in localStorage. Prisma/SQLite available but unused.
5. **Static i18n** — Translations are hardcoded in `i18n.ts`. No external translation files or management system.
6. **No real-time sync** — No WebSocket/API layer for live data.

## Deployment

- **Output mode**: `standalone` (Docker-friendly)
- **Proxy**: Caddy on port 81 → Next.js on port 3000
- **Build**: `bun run build` produces `.next/standalone/` for production
