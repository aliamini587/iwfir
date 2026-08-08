// ============================================================================
// Navigation labels — one entry per route, shared across AppShell / footer /
// mobile nav. Role-based visibility is decided in AppShell, not here.
// ============================================================================

export const fa = {
  nav: {
    dashboard: "داشبورد",
    weight: "مدیریت وزن",
    techniques: "کتابخانهٔ فنون",
    plan: "برنامهٔ تمرینی",
    match: "تحلیل مسابقه",
    health: "سلامت",
    tests: "تست‌ها",
    reports: "گزارش پیشرفت",
    bodyComposition: "ترکیب بدنی",
    nutrition: "تغذیه و کالری",
    team: "تیم",
    federation: "کنسول فدراسیون",
    assistant: "دستیار",
    devices: "دستگاه‌ها",
    platform: "نقشهٔ راه",
  },
} as const;

export const en = {
  nav: {
    dashboard: "Dashboard",
    weight: "Weight Management",
    techniques: "Technique Library",
    plan: "Training Plan",
    match: "Match Analysis",
    health: "Health",
    tests: "Tests",
    reports: "Progress Reports",
    bodyComposition: "Body Composition",
    nutrition: "Nutrition",
    team: "Team",
    federation: "Federation Console",
    assistant: "Assistant",
    devices: "Devices",
    platform: "Roadmap",
  },
} as const;
