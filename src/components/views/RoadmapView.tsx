"use client";

import { useApp } from "@/lib/store";
import { useT } from "@/lib/i18n";
import { GlassCard, SectionHeading } from "@/components/shared/primitives";
import { Button } from "@/components/ui/button";
import { RotateCcw } from "lucide-react";

interface CapabilityRow {
  title: string;
  description: string;
}

const CAPABILITIES: CapabilityRow[] = [
  { title: "مدیریت وزن و هشدار کات خطرناک", description: "پایش وزن، محاسبهٔ آهنگ کات و پروتکل آب‌رسانی." },
  { title: "درل فن با ردیابی حرکت", description: "امتیاز فرم، عمق ورود و تمپو." },
  { title: "تحلیل مسابقه", description: "خط لولهٔ تحلیل از خواندن اسکوربورد تا طبقه‌بندی فن." },
  { title: "دستیار هوشمند", description: "پاسخ به سؤال‌های روزمرهٔ ورزشکار و مربی با ارجاع به عدد واقعی." },
  { title: "دستگاه‌های اندازه‌گیری (BIA، ترازو، ضربان‌سنج)", description: "اتصال و خواندن دستگاه‌های اندازه‌گیری." },
  { title: "کنسول فدراسیون و نُرم ملی", description: "تجمیع استانی، نُرم ملی و مخزن استعداد." },
  { title: "احراز هویت و نقش‌های واقعی", description: "ورود امن، مدیریت کاربران و سطوح دسترسی سازمانی." },
  { title: "اتصال دوربین واقعی و مدل بینایی ماشین", description: "ردیابی واقعی حرکت و داوری کمکی." },
];

export function RoadmapView() {
  const t = useT();
  const resetDemoData = useApp((s) => s.resetDemoData);

  return (
    <div className="space-y-6">
      <SectionHeading title={t.platform.title} description={t.platform.subtitle} />

      <div className="grid gap-3 sm:grid-cols-2">
        {CAPABILITIES.map((cap, i) => (
          <GlassCard key={i} className="p-5">
            <h3 className="text-sm font-semibold">{cap.title}</h3>
            <p className="mt-2 text-xs text-muted-foreground">{cap.description}</p>
          </GlassCard>
        ))}
      </div>

      <GlassCard className="flex flex-wrap items-center justify-between gap-3 p-5">
        <div>
          <p className="text-sm font-medium">{t.resetDemoData}</p>
          <p className="text-xs text-muted-foreground">{t.platform.resetConfirm}</p>
        </div>
        <Button
          variant="outline"
          onClick={() => {
            if (window.confirm(t.platform.resetConfirm)) resetDemoData();
          }}
          className="gap-1.5"
        >
          <RotateCcw className="h-4 w-4" />
          {t.platform.resetButton}
        </Button>
      </GlassCard>
    </div>
  );
}
