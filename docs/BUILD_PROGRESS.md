# Build progress — رستم کشتی (Rostam Koshti)

Living checkpoint. If a session runs out of tokens, read this file first, then
`docs/rostam-koshti-demo-prompt.md` (the original spec), then resume at the
first `[ ]` item below. Update this file after every phase — don't wait until
the end.

## Decisions already made (do not re-ask the user)

- Base: cloned `github.com/aliamini587/rostam` directly into this folder
  (`/Users/ali/Desktop/projects/کشتی`), full git history preserved, `origin`
  remote intentionally removed (local-only repo, no push).
- Package manager: `bun` (installed at `~/.bun/bin/bun`, not on PATH by
  default in fresh shells — run `export PATH="$HOME/.bun/bin:$PATH"` first).
- Audience: federation + technical staff, 30-60 min session → build full
  breadth, not a 3-page trimmed demo.
- 8 athlete personas: fictional names only, no real people, no photos —
  initials/illustrated avatars only.
- Language: Persian content only for now (full i18n key architecture so
  English can be filled in later, but don't spend effort writing real English
  strings yet).
- Visual design: reuse the migrated repo's existing system as-is — dark,
  glassmorphism (`glass`/`glass-strong`/`neon-ring`/`grid-bg`/`mirror-gradient`
  classes already in `globals.css`), emerald/cyan accents, no indigo/blue, no
  new design system needed.
- Everything simulated lives behind a named seam: `src/lib/mock/*` for
  deterministic seeded data, `src/lib/sim/*` for live/interactive simulation
  (Math.random allowed only inside `sim/`).

## Architecture decisions made while building (for continuity)

- **Routing plan** (not yet executed — see Phase: Routing below): keep the
  existing `store.ts` `view`/`go()` API surface completely intact (dozens of
  call sites use it). Add real per-route `page.tsx` files under `src/app/`
  that each set `useApp.setState({view: ...})` on mount. Add one
  `<NavigationSync>` client component mounted once in the root layout that
  subscribes to `useApp`'s `view` field and calls `router.push(VIEW_PATHS[view])`
  when it changes (replacing the old catch-all's manual `history.pushState`).
  Delete `src/app/[[...slug]]/page.tsx` once real routes exist.
- **Route map** (final, use this when creating `page.tsx` files):
  - `/` landing, `/login`, `/onboarding` (fullscreen, no AppShell)
  - `/dashboard`, `/plan` (workout plan), `/body-composition`, `/reports`
  - `/weight` (weight management — build this first among new pages, it's
    the spec's flagship view)
  - `/techniques` (library grid), `/techniques/[id]` (detail + phases +
    common mistakes), `/drill/[id]` (fullscreen, reuses `SmartMirrorView`
    pattern + `createTechniqueSimulator`)
  - `/match` (list), `/match/[id]` (analysis pipeline + breakdown),
    `/match/tag` (keyboard tagger)
  - `/health` (injuries/RTP/skin checks/head-impact protocol)
  - `/tests` (test batteries, z-scores, radar vs national norms)
  - `/team` (coach roster — repurposed `AdminDashboardView`)
  - `/federation` (province map/norms/talent — NEW, federation role only)
  - `/assistant` (chat + tool-call chips)
  - `/devices` (repurposed `EquipmentView` → BIA/scale/HR/dynamometer/IMU
    connect simulation using `deviceSimulation.ts`)
  - `/platform` (RoadmapView, kept as-is path, wrestling capabilities +
    `CapStatus` honesty labels)
- **types.ts was fully replaced** — old fitness types (`ExerciseId`,
  `UserProfile`, `WorkoutSession`, etc.) are gone. `mockData.ts`,
  `exercises.ts`, `aiSimulationService.ts`, `store.ts`, and every file in
  `src/components/views/` still reference the old types and **will not
  type-check until they are rewritten or deleted**. This is expected — see
  Phase: Strip fitness content below. Don't be alarmed by `tsc` errors in
  those specific files; every error outside `src/lib/{mock,sim,wrestling}/`
  is known and pending, not a regression.
- Technique registry is array/object-based (`src/lib/wrestling/techniques.ts`),
  not a TypeScript string union — spec explicitly required this so adding a
  technique later doesn't ripple through type unions.
- `FIXED_TODAY` in `src/lib/mock/seed.ts` anchors all "days until X" /
  relative-date math to a fixed timestamp, not `Date.now()`, so the demo
  numbers don't drift as real time passes. Currently set to `2026-08-08`.
  Bump this occasionally if the demo is used much later and dates start
  looking stale (e.g. weigh-in countdowns going negative).

## Done

- [x] Repo migrated into `کشتی` folder, `bun install` run, dev server
      verified booting on the stock migrated repo.
- [x] `src/lib/types.ts` — full wrestling domain model rewrite.
- [x] `src/lib/wrestling/rules.ts` — weight classes, scoring constants, ACWR/
      symmetry/weight-cut thresholds, provinces, age categories.
- [x] `src/lib/wrestling/techniques.ts` — 8-technique registry with phases/
      mistakes/video paths (reuses `public/images_videos/mirror{1-4}.mp4` as
      surrogate video).
- [x] `src/lib/mock/` — canonical dataset, all deterministic (seeded PRNG in
      `seed.ts`, nothing uses raw `Math.random`):
  - `athletes.ts` — 8 personas (`ATHLETE_IDS` keys: reference, weightCut,
    asymmetry, overtraining, rtp, talent, techniqueFlaw, newcomer)
  - `staff.ts` — 2 coaches, 1 doctor, 1 federation manager, 1 province head
  - `weightHistory.ts` — 90-180 day weight logs (phase-based trend model) +
    `weightCutAssessment()`
  - `wellness.ts` — 60-80 day morning wellness + derived readiness score
  - `sessions.ts` — 40-130 day training logs + `acwrSeries()` /
    `hasSufficientACWRHistory()` (guards the newcomer persona's near-zero
    chronic baseline from misreading as false "danger")
  - `matches.ts` — 3-8 tagged matches per athlete w/ full `MatchEvent`
    timelines, red/blue corners, technical-superiority/fall outcomes
  - `injuries.ts` — injury + RTP stage records, skin checks
  - `tests.ts` — test batteries w/ synthetic national-norm z-scores/percentiles
  - `bodyComposition.ts` — BIA incl. leg symmetry (asymmetry persona is
    generated with a real 17% left/right gap, not a hard-coded flag)
  - `index.ts` — assembly point + `provinceAggregates()`, `talentPool()`
  - **Verified with a live sample run** (all 8 personas' readiness/ACWR/
    weight-cut/injury numbers checked for internal consistency; two bugs
    found and fixed: overtraining persona wasn't hitting ACWR danger zone,
    RTP persona was incorrectly hitting it — both fixed by tuning the
    session-load spike windows in `sessions.ts`).
- [x] `src/lib/sim/` — simulation layer:
  - `drillSimulation.ts` — `createTechniqueSimulator()`, mirrors the base
    repo's `createRepSimulator` pattern (fatigue drift, score bands)
  - `matchSimulation.ts` — `runMatchAnalysisPipeline()`, staged L1-L3
    confidence + realistic delays (0.8-2s/stage)
  - `deviceSimulation.ts` — `connectDevice()`, ~12% simulated error rate on
    purpose (spec explicitly wants a visible error state)
  - `assistantSimulation.ts` — `TOOL_REGISTRY`, `runAssistantQuery()` (intent
    matching + tool-call chips + safety refusals for medical/unsafe-cut/
    head-impact questions + honest fallback with example questions)
- [x] Both checked clean with `bunx tsc --noEmit -p tsconfig.json` (filter
      output to `src/lib/(mock|sim|wrestling)/` — see note above about other
      files' expected errors).

## Done (continued — infra + first pages)

- [x] **Phase: Strip fitness content + real routing + i18n split** — complete.
  - Deleted `mockData.ts`, `exercises.ts`, `aiSimulationService.ts`, old
    catch-all route, all 13 old fitness view components.
  - `src/lib/store.ts` rewritten: `ViewId`/`VIEW_PATHS` cover the full
    wrestling route map (see below), `selectUser()` routes each role to its
    home view (athlete→dashboard, coach→team, doctor→health,
    federation→federation), drill runtime (`startDrill`/`tick`/`finishDrill`
    etc.) replaces the old fitness `mirror` runtime, `logWeight()` +
    `weightOverlay` let the demo do a live "log today's weight" flow without
    mutating the deterministic dataset, `useSyncView(view)` helper added —
    every route's `page.tsx` calls this once on mount so `view` matches the
    URL (the other half of `NavigationSync`).
  - `src/lib/format.ts` rewritten: `toFaDigits()`/`fmtNum()`/`fmtKg()`/
    `fmtPercent()`/`fmtClock()`/`fmtDate()`/`fmtRelativeDays()` — Persian
    numerals whenever `lang === "fa"`. **Use these for every displayed
    number, never raw template literals.**
  - `src/lib/i18n/` split into `core.ts` (Lang/useT/merge machinery,
    unchanged contract) + one file per domain, spread-merged in `core.ts`.
    Existing domains so far: `common.ts`, `nav.ts`, `landing.ts`, `login.ts`,
    `onboarding.ts`, `dashboard.ts`, `weight.ts`, `team.ts`, `health.ts`.
    **When adding a new page, add its domain file here and register the
    import + both spreads in `core.ts`** (easy to forget one of the two
    spreads — both `en` and `fa` need the entry).
  - `src/app/layout.tsx`: `<html lang="fa" dir="rtl">` by default now (no
    more LTR flash), added Vazirmatn font alongside Geist, mounted
    `<NavigationSync />` once at the root.
  - `src/components/shared/NavigationSync.tsx` (URL←→store bridge) +
    `src/app/(app)/layout.tsx` (auth guard: redirects to `/login` if no
    `activeUserId`, wraps children in `AppShell`). Every authenticated route
    lives under `src/app/(app)/<route>/page.tsx`.
  - `src/components/layout/AppShell.tsx` rewritten with role-scoped nav
    (`NAV_BY_ROLE`) and a `RoleSwitcher` (`src/components/shared/
    RoleSwitcher.tsx`) for quick role jumps mid-presentation (spec §7).
    `PublicShell.tsx` deleted (no longer needed — every route is either
    fullscreen pre-login or inside the authenticated shell).
  - `src/lib/wrestling/labels.ts` added: centralized Persian label maps
    (province, age category, style, role, session type, body region) —
    **use these instead of redefining a label map inline in a new view.**
- [x] Landing (`/`), Login (`/login`, profile picker grouped by role, no
      password), Onboarding (`/onboarding`, 4-step wizard: style → weight
      class → age category → province/club; demo-only, doesn't persist —
      "finish" just signs in as the newcomer persona to show the empty
      dashboard state).
- [x] Dashboard (`/dashboard`, athlete only — coach/doctor/federation each
      land on their own primary view instead, see below): weight/readiness/
      load/next-match cards, quick links, recent matches, newcomer empty
      state.
- [x] Weight management (`/weight`) — the spec's flagship page: stat row
      (current/gap/days/daily-rate), risk alert banner, Recharts weight-trend
      line chart with a target-class reference line (chart plotting area is
      deliberately kept `dir="ltr"` internally — numeric time series read the
      same regardless of UI language — while all surrounding text is RTL
      Persian), hydration protocol list, quick "log today's weight" form
      (<90s per spec §11) via the new `logWeight()` store action, recent
      entries list.
- [x] Team (`/team`, coach's home view — repurposed AdminDashboardView
      concept): roster table with weight/readiness/ACWR/injury columns per
      spec. Shows the 4 hero athletes per coach with real data; filler roster
      names (`FILLER_ATHLETE_NAMES`) are noted as "+N more without full demo
      data" rather than faked into the table — demo-honesty per spec §9.
- [x] Health (`/health`) — role-branched: athletes see their own injury
      history/RTP/skin-checks; doctors get a roster list (click an athlete →
      `focusAthleteId` in the store → detail panel) covering ALL 8 athletes
      (doctor isn't roster-restricted like a coach, per spec §7's role
      table). Added one recovered head-impact/concussion-protocol injury
      (asymmetry persona, Arash) so that UI path has real data to show.
      Coach and federation roles correctly excluded from `/health` nav —
      confidential medical stays doctor+athlete-only.
- [x] Verified with `bunx tsc --noEmit` after every file (clean throughout —
      the only remaining errors anywhere are the two pre-existing
      `examples/websocket/*` files, unrelated scaffold code, ignore them) and
      spot-checked routes with `curl` against the dev server + reviewed
      `dev.log` for SSR errors. **Note: the `claude-in-chrome` browser tool
      was not connected in this environment, so no actual visual/interactive
      browser verification has been done yet — only type-checking, server
      logs, and code review.** If you have browser access next session,
      actually click through the app (start with role picker → dashboard →
      weight → log a weight entry → team as coach → health as doctor) before
      trusting anything further than "it compiles."

## Done (continued — techniques/drill, match, assistant, tests/federation)

- [x] **Technique library + drill mode.** `/techniques` (grid + style
      filter) → `/techniques/[id]` (video/phases/mistakes + sets/reps/rest
      config → `startDrill()`) → `/drill` (fullscreen, `setInterval` tick
      loop calling `useApp().tick()`, live form score/tempo/rest countdown,
      surrogate video + scan-line overlay instead of camera) → on finish,
      store sets `view: "drill_summary"` and `/drill/summary` renders
      `lastDrillSummary` + RPE slider (`setDrillRpe`). `/drill` and
      `/drill/summary` live OUTSIDE the `(app)` route group (top-level
      `src/app/drill/...`) since they're fullscreen — each has its own
      inline auth-guard `useEffect` (copy this pattern for any other
      fullscreen route).
- [x] **Match analysis + tagger.** `/match` (list, scoped to
      athlete's-own-matches or coach's-roster-matches) → `/match/[id]` runs
      `runMatchAnalysisPipeline()` on mount showing 4 staged progress bars
      with confidence %, then renders score timeline, time-in-state
      breakdown (derived from event `state` field — a simplification, not
      true continuous-duration tracking, noted inline), a small deterministic
      (non-Math.random, LCG seeded by match id) mat heatmap, coach tags.
      `/match/tag` = standalone keyboard tagger (space=play/pause, 1-4=score
      types, r/b=corner) appending to a local (non-persisted) event list —
      doctor and federation roles correctly excluded from match nav (spec
      §7: doctor doesn't get "ارزیابی فنی و تاکتیکی").
- [x] **Assistant** `/assistant`. Full chat UI: message bubbles, animated
      tool-call chips (both mid-stream via `onToolCall` callback and
      retroactively attached to the assistant message), suggested-question
      starter chips per role, an athlete picker for coach/doctor roles
      (reuses the roster-list pattern from Health). Safety refusals from
      `assistantSimulation.ts` surface as normal assistant bubbles (not
      visually distinguished — fine for now, could add a warning style
      later).
- [x] **Tests + federation console.** `/tests`: athlete sees own battery
      (radar chart of z-scores + raw value table), coach/doctor get an
      athlete picker, **federation gets a National Norms reference table
      instead of any individual battery** (`NationalNormsTable` inside
      `TestsView.tsx`, using newly-exported `NATIONAL_NORMS` from
      `src/lib/mock/tests.ts`) — this was a deliberate fix: federation was
      in `/tests`' nav too, and without this branch it would have leaked (or
      at best silently hidden) individual athlete test data, violating the
      spec §7 aggregate-only rule. `/federation`: province aggregate table
      (`provinceAggregates()`) + talent pool (`talentPool()`) — no
      click-through to individual records, by design.
- [x] All four checked clean with `bunx tsc --noEmit` and spot-curled
      against the dev server (still no browser tool available this session —
      see the note further up, still applies to everything built since).

## Done (continued — remaining pages + first real browser click-through)

- [x] **The 5 pages this doc previously listed as still-`<ComingSoon>`**
      (`/plan`, `/body-composition`, `/reports`, `/devices`, `/platform`)
      were actually finished at the tail end of the session that wrote the
      "Ongoing / Next up" section below — the doc just never got updated
      after. `ComingSoon.tsx` has zero remaining references anywhere in
      `src/`. Don't re-do this work; it's real.
- [x] **First actual browser click-through across all 4 roles**, using the
      `claude-in-chrome` tool (unavailable in every prior session). Full
      route map hit for athlete/coach/doctor/federation. Found and fixed 3
      real bugs that `curl` + `tsc` had both missed, because none of them
      are visible without a live browser + interaction:
  1. **`/weight` crashed on load** (`Maximum update depth exceeded`) —
     `WeightView.tsx`'s `useApp((s) => s.weightOverlay[user.id] ?? [])`
     selector returned a fresh `[]` literal every store notification
     whenever the user had no overlay entries yet (true on first load for
     everyone). Zustand/`useSyncExternalStore` compares by reference, so
     that's an infinite render loop, not just a lint nit. Fixed with a
     module-level `EMPTY_OVERLAY` constant used as the fallback instead of
     `?? []`. **If you ever see "getSnapshot should be cached" from any
     other view, this is the pattern to grep for** (`?? []` / `?? {}`
     inside a `useApp((s) => ...)` selector).
  2. **Drill rep numbers were always `1`, every single rep, in every
     set** — `store.ts`'s `tick()` called `createTechniqueSimulator(...)`
     fresh on every tick (every second) instead of reusing one instance
     across the drill, so the generator's internal `repNumber` closure in
     `drillSimulation.ts` reset to 0 each time. Silent bug (no crash) until
     the recent-reps list rendered two `<Pill key={r.repNumber}>` both
     keyed `1`, which React flagged as a duplicate-key warning — that's
     what surfaced it. Also silently broke the fatigue-drift math the
     comment at the top of `drillSimulation.ts` claims exists, since
     fatigue depended on the never-incrementing `repNumber`. Fixed by
     having `store.ts` pass `repCount + 1` into `sim.next(repNumber)`
     explicitly (store already tracks `repCount` across ticks) instead of
     letting the simulator track it internally. Also added `i` to the Pill
     key as a second line of defense.
  3. **Hard-loading `/techniques/[id]` or `/match/[id]` directly redirected
     to the list page**, silently dropping the id — the exact "hard refresh
     breaks deep link" failure mode from the *old fitness app's* known
     issues, resurfacing here. Root cause: both detail pages call
     `useSyncView("techniques")` / `useSyncView("match")` (their section's
     `ViewId`, reused so `AppShell` nav highlighting stays correct on the
     detail page). `NavigationSync`'s store-subscribe effect pushes to
     `VIEW_PATHS[view]` any time `view` *changes value* — which it does on
     a fresh/hard load where the previous `view` wasn't already
     `"techniques"`/`"match"`. That push landed on `/techniques` or
     `/match`, clobbering the id in the URL. **Any future `[id]` detail
     page that reuses its parent section's `ViewId` will have this same
     bug** — fixed at the root in `NavigationSync.tsx` by skipping the
     push when the current pathname is already nested under the target
     (`current.startsWith(target + "/")`), rather than patching each page.
  - Not fixed, logged as an open gap instead of a unilateral call: a coach
    (or federation) hard-navigating to a page outside their role's nav —
    `/health`, `/reports`, etc. — gets a **blank page**, not a redirect or
    an "access restricted" message (the view components just `return null`
    for roles they don't handle). Not a crash, but real UX gap. Needs a
    product decision (redirect to the role's home view? show a message?)
    before someone codes it.
  - Everything else clicked cleanly: weight log-entry flow (chart updates,
    entries list appends), full drill lifecycle (start → tick → rest →
    quit-early → back to list), match analysis 4-stage pipeline + score
    timeline + heatmap, assistant tool-call chips + answer, tests
    radar/table for both individual and (federation) national-norms modes,
    device connect success state, team roster, federation province
    aggregates. No other console errors/exceptions across any role.

## Ongoing / Next up (in order)

- [ ] **Decide + implement the role-mismatch UX gap above** (blank page on
      out-of-role hard navigation) before calling any view "done" per spec
      §12.
- [ ] Mobile check, empty/loading/error states per view (spec §12 "definition
      of done" checklist — re-read before considering any page finished).
- [ ] Trigger the ~12% device-connect error state at least once and confirm
      it's visually distinct from the success state (only the success path
      was exercised this session).
- [ ] Let a full 3-set drill run to natural completion (only set 1 was
      exercised before quitting early this session) and check
      `/drill/summary` + the RPE slider.

## Gotchas / conventions to keep following

- No `Math.random()` outside `src/lib/sim/`. Everything else uses the `Rng`
  class / `rngFor()` from `src/lib/mock/seed.ts`.
- Every simulated capability needs a named seam (real function signature, in
  the right file) — never inline fake numbers in a component.
- `git remote -v` should stay empty. Don't add one, don't push, unless the
  user explicitly asks.
- Run `export PATH="$HOME/.bun/bin:$PATH"` before any `bun` command in a
  fresh shell — it's not persisted to this non-interactive session's PATH by
  default even though the installer added it to `~/.zshrc`.
