"use client";

import * as React from "react";
import { motion } from "framer-motion";
import {
  Activity,
  Scale,
  Swords,
  Video,
  HeartPulse,
  Landmark,
  Sparkles,
  ArrowLeft,
  Map as MapIcon,
} from "lucide-react";
import { useApp } from "@/lib/store";
import { useT, useLang } from "@/lib/i18n";
import { fmtNum } from "@/lib/format";
import { GlassCard, Pill, SectionHeading } from "@/components/shared/primitives";
import { LangToggle } from "@/components/shared/LangToggle";
import { Button } from "@/components/ui/button";
import { ATHLETES } from "@/lib/mock";
import { TECHNIQUES } from "@/lib/wrestling/techniques";
import { FREESTYLE_WEIGHT_CLASSES, GRECO_WEIGHT_CLASSES } from "@/lib/types";

const FEATURES = [
  { icon: Scale, titleKey: "feat1Title", descKey: "feat1Desc" },
  { icon: Swords, titleKey: "feat2Title", descKey: "feat2Desc" },
  { icon: Video, titleKey: "feat3Title", descKey: "feat3Desc" },
  { icon: HeartPulse, titleKey: "feat4Title", descKey: "feat4Desc" },
  { icon: Landmark, titleKey: "feat5Title", descKey: "feat5Desc" },
  { icon: Sparkles, titleKey: "feat6Title", descKey: "feat6Desc" },
] as const;

export function LandingView() {
  const go = useApp((s) => s.go);
  const t = useT();
  const lang = useLang();

  const stats = [
    { value: ATHLETES.length, label: t.landing.statAthletes },
    { value: TECHNIQUES.length, label: t.landing.statTechniques },
    { value: 4, label: t.landing.statRoles },
    { value: FREESTYLE_WEIGHT_CLASSES.length + GRECO_WEIGHT_CLASSES.length, label: t.landing.statWeightClasses },
  ];

  return (
    <div className="mirror-gradient grid-bg min-h-screen">
      <header className="mx-auto flex max-w-7xl items-center justify-between px-4 py-5 sm:px-6">
        <div className="flex items-center gap-2.5">
          <span className="relative grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-emerald-400/20 to-cyan-400/10 ring-1 ring-emerald-400/30">
            <Activity className="h-5 w-5 text-emerald-300" />
          </span>
          <div className="leading-tight">
            <p className="text-sm font-semibold tracking-tight">{t.brand}</p>
            <p className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground">{t.brandSub}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <LangToggle />
          <Button size="sm" onClick={() => go("login")} className="gap-1.5">
            {t.landing.ctaLogin}
            <ArrowLeft className="h-4 w-4 rtl:rotate-180" />
          </Button>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 pb-24 pt-10 sm:px-6">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: "easeOut" }}
          className="mx-auto max-w-3xl text-center"
        >
          <Pill tone="emerald" className="mx-auto">
            <Sparkles className="h-3 w-3" />
            {t.landing.aiBadge}
          </Pill>
          <h1 className="mt-6 text-balance text-4xl font-bold tracking-tight sm:text-5xl">
            <span className="neon-text text-emerald-300">{t.landing.heroTitle1}</span>
            <br />
            <span className="text-foreground">{t.landing.heroTitleHighlight}</span>
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-justify text-base text-muted-foreground sm:text-lg">
            {t.landing.heroDesc}
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Button size="lg" onClick={() => go("login")} className="gap-2">
              {t.landing.ctaLogin}
              <ArrowLeft className="h-4 w-4 rtl:rotate-180" />
            </Button>
            <Button size="lg" variant="outline" onClick={() => go("platform")} className="gap-2">
              <MapIcon className="h-4 w-4" />
              {t.landing.ctaRoadmap}
            </Button>
          </div>
          <p className="mt-4 text-xs text-muted-foreground">{t.landing.simulationNote}</p>
        </motion.div>

        <div className="mx-auto mt-14 grid max-w-4xl grid-cols-2 gap-3 sm:grid-cols-4">
          {stats.map((s, i) => (
            <GlassCard key={i} className="p-4 text-center">
              <p className="text-2xl font-semibold tabular-nums text-emerald-300 sm:text-3xl">
                {fmtNum(s.value, lang)}
              </p>
              <p className="mt-1 text-xs text-muted-foreground">{s.label}</p>
            </GlassCard>
          ))}
        </div>

        <div className="mx-auto mt-20 max-w-5xl">
          <SectionHeading
            eyebrow={t.landing.aiBadge}
            title={t.landing.featuresTitle}
            description={t.landing.featuresDesc}
            className="mx-auto text-center [&>p]:mx-auto"
          />
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map((f, i) => (
              <GlassCard key={i} className="p-5">
                <span className="grid h-10 w-10 place-items-center rounded-xl bg-emerald-400/10 text-emerald-300 ring-1 ring-emerald-400/20">
                  <f.icon className="h-5 w-5" />
                </span>
                <h3 className="mt-4 text-base font-semibold">{t.landing[f.titleKey]}</h3>
                <p className="mt-1.5 text-sm text-muted-foreground">{t.landing[f.descKey]}</p>
              </GlassCard>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}
