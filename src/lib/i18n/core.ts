import { useApp } from "@/lib/store";
import { en as commonEn, fa as commonFa } from "./common";
import { en as navEn, fa as navFa } from "./nav";
import { en as landingEn, fa as landingFa } from "./landing";
import { en as loginEn, fa as loginFa } from "./login";
import { en as onboardingEn, fa as onboardingFa } from "./onboarding";
import { en as dashboardEn, fa as dashboardFa } from "./dashboard";
import { en as weightEn, fa as weightFa } from "./weight";
import { en as teamEn, fa as teamFa } from "./team";
import { en as healthEn, fa as healthFa } from "./health";
import { en as techniquesEn, fa as techniquesFa } from "./techniques";
import { en as matchEn, fa as matchFa } from "./match";
import { en as assistantEn, fa as assistantFa } from "./assistant";
import { en as testsEn, fa as testsFa } from "./tests";
import { en as federationEn, fa as federationFa } from "./federation";
import { en as planEn, fa as planFa } from "./plan";
import { en as bodyCompositionEn, fa as bodyCompositionFa } from "./bodyComposition";
import { en as reportsEn, fa as reportsFa } from "./reports";
import { en as devicesEn, fa as devicesFa } from "./devices";
import { en as platformEn, fa as platformFa } from "./platform";
import { en as nutritionEn, fa as nutritionFa } from "./nutrition";

// ============================================================================
// i18n core — merges every domain module into one translation object and
// exposes useT(). Domain modules live one-per-file under src/lib/i18n/ (see
// build spec §4: the original 1744-line i18n.ts had to be split). Add a new
// domain by creating `src/lib/i18n/<domain>.ts` exporting `en`/`fa` objects,
// then spread it into the merges below.
// ============================================================================

export type Lang = "fa" | "en";

export const en = {
  ...commonEn,
  ...navEn,
  ...landingEn,
  ...loginEn,
  ...onboardingEn,
  ...dashboardEn,
  ...weightEn,
  ...teamEn,
  ...healthEn,
  ...techniquesEn,
  ...matchEn,
  ...assistantEn,
  ...testsEn,
  ...federationEn,
  ...planEn,
  ...bodyCompositionEn,
  ...reportsEn,
  ...devicesEn,
  ...platformEn,
  ...nutritionEn,
};

export const fa = {
  ...commonFa,
  ...navFa,
  ...landingFa,
  ...loginFa,
  ...onboardingFa,
  ...dashboardFa,
  ...weightFa,
  ...teamFa,
  ...healthFa,
  ...techniquesFa,
  ...matchFa,
  ...assistantFa,
  ...testsFa,
  ...federationFa,
  ...planFa,
  ...bodyCompositionFa,
  ...reportsFa,
  ...devicesFa,
  ...platformFa,
  ...nutritionFa,
};

// Allows fa/en to diverge slightly in shape (e.g. a function vs string)
// while still type-checking against the canonical `en` shape.
type LooseStrings<T> = T extends (...args: infer A) => infer R
  ? (...args: A) => R
  : T extends string
    ? string
    : T extends readonly (infer U)[]
      ? LooseStrings<U>[]
      : T extends object
        ? { readonly [K in keyof T]: LooseStrings<T[K]> }
        : T;

export type Translations = LooseStrings<typeof en>;

export function useT(): Translations {
  const lang = useApp((s) => s.lang);
  return lang === "en" ? (en as Translations) : (fa as Translations);
}

export function useLang(): Lang {
  return useApp((s) => s.lang);
}
