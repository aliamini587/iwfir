import type { Lang } from "./i18n/core";

// ============================================================================
// Formatting helpers. Persian numerals are required everywhere in display
// text when lang === "fa" (spec §9: "۱۲۵ نه 125") — never render a raw
// number without going through one of these.
// ============================================================================

const FA_DIGITS = ["۰", "۱", "۲", "۳", "۴", "۵", "۶", "۷", "۸", "۹"];

export function toFaDigits(input: string | number): string {
  return String(input).replace(/[0-9]/g, (d) => FA_DIGITS[Number(d)]);
}

/** Format a number, switching to Persian numerals when lang is "fa". */
export function fmtNum(n: number, lang: Lang, fractionDigits = 0): string {
  const s = fractionDigits > 0 ? n.toFixed(fractionDigits) : Math.round(n).toString();
  return lang === "fa" ? toFaDigits(s) : s;
}

export function fmtKg(n: number, lang: Lang, fractionDigits = 1): string {
  return fmtNum(n, lang, fractionDigits);
}

export function fmtPercent(n: number, lang: Lang): string {
  return `${fmtNum(n, lang)}٪`;
}

export function fmtClock(sec: number, lang: Lang): string {
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  const mm = m.toString().padStart(2, "0");
  const ss = s.toString().padStart(2, "0");
  return lang === "fa" ? toFaDigits(`${mm}:${ss}`) : `${mm}:${ss}`;
}

export function fmtDate(iso: string, lang: Lang): string {
  const d = new Date(iso);
  if (lang === "fa") {
    return toFaDigits(
      new Intl.DateTimeFormat("fa-IR", { month: "short", day: "numeric" }).format(d)
    );
  }
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

export function fmtRelativeDays(iso: string, lang: Lang, fixedToday: string): string {
  const d = new Date(iso);
  const today = new Date(fixedToday);
  const diff = Math.round(
    (today.setHours(0, 0, 0, 0) - new Date(d).setHours(0, 0, 0, 0)) / 86400000
  );
  if (diff <= 0) return lang === "fa" ? "امروز" : "Today";
  if (diff === 1) return lang === "fa" ? "دیروز" : "Yesterday";
  return lang === "fa" ? `${toFaDigits(diff)} روز پیش` : `${diff} days ago`;
}

export function scoreColor(score: number): string {
  if (score >= 85) return "text-emerald-400";
  if (score >= 70) return "text-cyan-300";
  if (score >= 55) return "text-amber-300";
  return "text-rose-400";
}

export function scoreRing(score: number): string {
  if (score >= 85) return "stroke-emerald-400";
  if (score >= 70) return "stroke-cyan-300";
  if (score >= 55) return "stroke-amber-300";
  return "stroke-rose-400";
}

export function riskColor(level: "safe" | "watch" | "danger"): string {
  return level === "safe" ? "text-emerald-400" : level === "watch" ? "text-amber-300" : "text-rose-400";
}
