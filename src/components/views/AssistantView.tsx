"use client";

import * as React from "react";
import { useApp, useActiveUser } from "@/lib/store";
import { useT } from "@/lib/i18n";
import { GlassCard, SectionHeading } from "@/components/shared/primitives";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  runAssistantQuery,
  suggestedQuestions,
  type AssistantContext,
} from "@/lib/sim/assistantSimulation";
import type { AssistantMessage, AssistantToolCall } from "@/lib/types";
import { ATHLETES, coachRosterIds, getAthlete } from "@/lib/mock";
import { Bot, Send, ShieldAlert, Wrench, User } from "lucide-react";
import { cn } from "@/lib/utils";

export function AssistantView() {
  const t = useT();
  const user = useActiveUser();
  const focusAthleteId = useApp((s) => s.focusAthleteId);
  const setFocusAthlete = useApp((s) => s.setFocusAthlete);

  const [messages, setMessages] = React.useState<AssistantMessage[]>([]);
  const [input, setInput] = React.useState("");
  const [pendingCalls, setPendingCalls] = React.useState<AssistantToolCall[]>([]);
  const [busy, setBusy] = React.useState(false);
  const scrollRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, pendingCalls]);

  if (!user) return null;

  const pickerAthletes =
    user.role === "coach" ? coachRosterIds(user.id).map((id) => getAthlete(id)).filter(Boolean) : user.role === "doctor" ? ATHLETES : [];

  async function ask(text: string) {
    if (!text.trim() || busy || !user) return;
    const userMsg: AssistantMessage = { id: `m-${Date.now()}`, role: "user", text, timestamp: new Date().toISOString() };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setBusy(true);
    setPendingCalls([]);

    const ctx: AssistantContext = { role: user.role, userId: user.id, focusAthleteId: focusAthleteId ?? undefined };
    const result = await runAssistantQuery(text, ctx, (call) => setPendingCalls((prev) => [...prev, call]));

    const assistantMsg: AssistantMessage = {
      id: `m-${Date.now()}-a`,
      role: "assistant",
      text: result.text,
      toolCalls: result.toolCalls,
      timestamp: new Date().toISOString(),
    };
    setMessages((prev) => [...prev, assistantMsg]);
    setPendingCalls([]);
    setBusy(false);
  }

  return (
    <div className="flex h-[calc(100vh-8rem)] flex-col space-y-4">
      <SectionHeading title={t.assistant.title} description={t.assistant.subtitle} />

      {pickerAthletes.length > 0 ? (
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs text-muted-foreground">{t.assistant.athletePickerLabel}:</span>
          {pickerAthletes.map((a) => (
            <button
              key={a!.id}
              onClick={() => setFocusAthlete(a!.id)}
              className={cn(
                "rounded-full border px-3 py-1 text-xs font-medium transition-colors",
                focusAthleteId === a!.id
                  ? "border-emerald-400/40 bg-emerald-400/10 text-emerald-200"
                  : "border-white/10 bg-white/5 text-muted-foreground hover:bg-white/10"
              )}
            >
              {a!.name}
            </button>
          ))}
        </div>
      ) : null}

      <GlassCard className="flex flex-1 flex-col overflow-hidden p-0">
        <div ref={scrollRef} className="flex-1 space-y-4 overflow-y-auto p-4 fancy-scroll">
          {messages.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center gap-3 text-center">
              <span className="grid h-12 w-12 place-items-center rounded-full bg-emerald-400/10 text-emerald-300 ring-1 ring-emerald-400/20">
                <Bot className="h-6 w-6" />
              </span>
              <p className="text-sm font-medium">{t.assistant.emptyTitle}</p>
              <p className="max-w-sm text-xs text-muted-foreground">{t.assistant.emptyDesc}</p>
            </div>
          ) : (
            messages.map((m) => (
              <div key={m.id} className={cn("flex gap-2.5", m.role === "user" ? "justify-end" : "justify-start")}>
                {m.role === "assistant" ? (
                  <span className="mt-1 grid h-7 w-7 shrink-0 place-items-center rounded-full bg-emerald-400/10 text-emerald-300 ring-1 ring-emerald-400/20">
                    <Bot className="h-3.5 w-3.5" />
                  </span>
                ) : null}
                <div className={cn("max-w-[80%] space-y-2", m.role === "user" ? "items-end" : "items-start")}>
                  {m.toolCalls && m.toolCalls.length > 0 ? (
                    <div className="flex flex-wrap gap-1.5">
                      {m.toolCalls.map((c, i) => (
                        <span
                          key={i}
                          className="inline-flex items-center gap-1 rounded-md border border-cyan-400/20 bg-cyan-400/5 px-2 py-1 font-mono text-[10px] text-cyan-300"
                        >
                          <Wrench className="h-2.5 w-2.5" />
                          {c.name}({c.argsSummary})
                        </span>
                      ))}
                    </div>
                  ) : null}
                  <div
                    className={cn(
                      "rounded-2xl px-4 py-2.5 text-sm",
                      m.role === "user" ? "bg-emerald-400/10 text-foreground" : "bg-white/5 text-foreground"
                    )}
                  >
                    {m.text}
                  </div>
                </div>
                {m.role === "user" ? (
                  <span className="mt-1 grid h-7 w-7 shrink-0 place-items-center rounded-full bg-white/10 text-muted-foreground">
                    <User className="h-3.5 w-3.5" />
                  </span>
                ) : null}
              </div>
            ))
          )}

          {busy ? (
            <div className="flex items-center gap-2.5">
              <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-emerald-400/10 text-emerald-300 ring-1 ring-emerald-400/20">
                <Bot className="h-3.5 w-3.5" />
              </span>
              <div className="space-y-1.5">
                {pendingCalls.map((c, i) => (
                  <div
                    key={i}
                    className="inline-flex items-center gap-1 rounded-md border border-cyan-400/20 bg-cyan-400/5 px-2 py-1 font-mono text-[10px] text-cyan-300"
                  >
                    <Wrench className="h-2.5 w-2.5 animate-pulse" />
                    {c.name}({c.argsSummary})
                  </div>
                ))}
                {pendingCalls.length === 0 ? (
                  <div className="flex gap-1 rounded-2xl bg-white/5 px-4 py-2.5">
                    <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-muted-foreground [animation-delay:-0.3s]" />
                    <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-muted-foreground [animation-delay:-0.15s]" />
                    <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-muted-foreground" />
                  </div>
                ) : null}
              </div>
            </div>
          ) : null}
        </div>

        <div className="border-t border-white/10 p-3">
          {messages.length === 0 ? (
            <div className="mb-3 flex flex-wrap gap-2">
              {suggestedQuestions(user.role).map((q) => (
                <button
                  key={q}
                  onClick={() => ask(q)}
                  className="rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-xs text-muted-foreground transition-colors hover:bg-white/10 hover:text-foreground"
                >
                  {q}
                </button>
              ))}
            </div>
          ) : null}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              ask(input);
            }}
            className="flex items-center gap-2"
          >
            <Input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={t.assistant.placeholder}
              aria-label={t.assistant.placeholder}
              disabled={busy}
              className="flex-1"
            />
            <Button type="submit" disabled={busy || !input.trim()} size="icon" aria-label={t.assistant.send}>
              <Send className="h-4 w-4" />
            </Button>
          </form>
        </div>
      </GlassCard>

      <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
        <ShieldAlert className="h-3.5 w-3.5" />
        {t.assistant.refusedNote}
      </p>
    </div>
  );
}
