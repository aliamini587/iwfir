"use client";

import * as React from "react";
import { useApp } from "@/lib/store";
import type { Lang } from "@/lib/i18n";
import { Globe } from "lucide-react";
import { cn } from "@/lib/utils";

function getLanguages(lang: Lang): { code: Lang; label: string; native: string }[] {
  if (lang === "fa") {
    return [
      { code: "fa", label: "فارسی", native: "فارسی" },
      { code: "en", label: "انگلیسی", native: "انگلیسی" },
    ];
  }

  return [
    { code: "fa", label: "Farsi", native: "فارسی" },
    { code: "en", label: "English", native: "EN" },
  ];
}

export function LangToggle({ className }: { className?: string }) {
  const lang = useApp((s) => s.lang);
  const setLang = useApp((s) => s.setLang);
  const [open, setOpen] = React.useState(false);
  const ref = React.useRef<HTMLDivElement>(null);
  const languages = React.useMemo(() => getLanguages(lang), [lang]);

  // Close on outside click
  React.useEffect(() => {
    function handle(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handle);
    return () => document.removeEventListener("mousedown", handle);
  }, []);

  // Sync <html dir/lang> with the store
  React.useEffect(() => {
    document.documentElement.dir = lang === "fa" ? "rtl" : "ltr";
    document.documentElement.lang = lang;
  }, [lang]);

  const current = languages.find((l) => l.code === lang) ?? languages[0];

  return (
    <div ref={ref} className={cn("relative", className)}>
      <button
        onClick={() => setOpen((o) => !o)}
        className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/5 px-2.5 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:bg-white/10 hover:text-foreground"
      >
        <Globe className="h-3.5 w-3.5" />
        <span>{current.native}</span>
      </button>

      {open ? (
        <div className="absolute end-0 top-full z-50 mt-1 min-w-[130px] overflow-hidden rounded-lg border border-white/10 bg-neutral-900/95 py-1 shadow-xl backdrop-blur-xl">
          {languages.map((l) => (
            <button
              key={l.code}
              onClick={() => {
                setLang(l.code);
                setOpen(false);
              }}
              className={cn(
                "flex w-full items-center gap-2.5 px-3 py-2 text-left text-sm transition-colors",
                lang === l.code
                  ? "bg-white/10 text-foreground"
                  : "text-muted-foreground hover:bg-white/5 hover:text-foreground"
              )}
            >
              <span className="font-medium">{l.native}</span>
              <span className="text-xs text-muted-foreground/70">{l.label}</span>
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}
