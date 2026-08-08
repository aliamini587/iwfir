# Task 2 — i18n-writer

## Summary
Wrote the complete `/home/z/my-project/src/lib/i18n.ts` file, repositioning the product from "AI Mirror" to "Camera-Based AI Fitness Intelligence Platform".

## What was done
- Created full i18n.ts with **Lang** type (`"fa" | "en"`), **en** and **fa** translation objects, **useT()** hook, and **useLabels()** hook.
- All brand strings updated: EN brand = "Rostam", brandSub = "AI Fitness Intelligence", brandFull = "Rostam — Camera-Based AI Fitness Intelligence Platform". FA equivalents included.
- Nav section has all 8 required keys: dashboard, plan, train, bodyComposition, reports, business, capabilities, devices.
- Added all new sections: `bodyComposition`, `devices`, `appFooter`, `trainingModes`, `capabilities` (replacing roadmap).
- AI coaching insight keys and example values included for both languages (exact Farsi values from spec).
- Training mode labels and descriptions included for both languages (5 modes: phone_camera, webcam, gym_screen, smart_mirror, ai_training_zone).
- BIA/Body Composition section with segmental analysis labels, AI interpretation, body map, charts, and disclaimer.
- Used `LooseStrings<T>` utility type to handle `as const` literal string incompatibility between `en` and `fa`.
- **Forbidden words verified absent**: No MVP, roadmap (in user-facing strings), phase, planned (renamed to "scheduled"), future feature, coming soon, YOLO, MediaPipe, MoveNet, OpenPose. No Farsi equivalents of forbidden words.
- "Smart Mirror" and "آینه هوشمند" only appear as optional hardware/mode references, never as the main product name.
- TypeScript compilation passes with zero errors.

## Files changed
- `/home/z/my-project/src/lib/i18n.ts` — complete rewrite (1167 lines)

## Breaking changes / migration notes
- `plannedWorkouts` renamed to `scheduledWorkouts` (both EN and FA) to comply with forbidden-word rules.
- Any existing code referencing `t.training.plannedWorkouts` must update to `t.training.scheduledWorkouts`.