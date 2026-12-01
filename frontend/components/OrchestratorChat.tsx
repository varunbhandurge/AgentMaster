"use client";

import { Bot, Send, Sparkles } from "lucide-react";
import { useState } from "react";
import type { AgentResponse } from "@/lib/types";

export interface ChatTurn {
  id: string;
  role: "user" | "assistant";
  content: string;
  agentName?: string;
  domain?: string;
  insights?: string[];
}

export function OrchestratorChat({
  turns,
  sending,
  onSend,
}: {
  turns: ChatTurn[];
  sending: boolean;
  onSend: (message: string) => Promise<void>;
}) {
  const [input, setInput] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = input.trim();
    if (!trimmed || sending) return;
    setInput("");
    await onSend(trimmed);
  };

  return (
    <aside className="stealth-card rounded-2xl p-4 flex flex-col h-[500px]">
      <div className="flex items-center justify-between pb-3 border-b border-[#242A35]">
        <div className="flex items-center gap-2.5">
          <div className="h-8 w-8 rounded-lg bg-[#D2FC00]/15 border border-[#D2FC00]/40 flex items-center justify-center">
            <Bot className="h-4 w-4 text-[#D2FC00]" />
          </div>
          <div>
            <h2 className="text-sm font-semibold text-white">General Orchestrator</h2>
            <p className="text-[11px] font-mono text-emerald-400 flex items-center gap-1.5">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
              Swarm Router Active
            </p>
          </div>
        </div>
        <Sparkles className="h-4 w-4 text-slate-500" />
      </div>

      {/* Quick Prompts */}
      <div className="flex flex-wrap gap-1.5 py-2.5 border-b border-[#242A35]">
        {[
          "Daily executive brief",
          "Workout & protein plan",
          "Scan urgent emails",
          "Suggest a trade",
        ].map((q) => (
          <button
            key={q}
            onClick={() => void onSend(q)}
            className="rounded-full border border-[#242A35] bg-[#0C0E11] px-2.5 py-1 text-[10px] font-mono text-slate-300 hover:border-[#D2FC00]/50 hover:text-[#D2FC00] transition-colors"
          >
            {q}
          </button>
        ))}
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto py-3 space-y-3 pr-1">
        {turns.map((t) => (
          <div
            key={t.id}
            className={`rounded-xl p-3 text-xs leading-relaxed ${
              t.role === "user"
                ? "bg-[#171A21] border border-[#242A35] text-white ml-6"
                : "bg-[#0C0E11] border border-[#242A35] text-slate-200 mr-2"
            }`}
          >
            {t.agentName && (
              <div className="mb-1.5 flex items-center justify-between">
                <span className="font-mono text-[10px] uppercase tracking-wider text-[#D2FC00]">
                  {t.agentName}
                </span>
                {t.domain && (
                  <span className="font-mono text-[10px] text-slate-500">#{t.domain}</span>
                )}
              </div>
            )}
            <div className="whitespace-pre-wrap">{t.content}</div>
            {t.insights && t.insights.length > 0 && (
              <div className="mt-2 pt-2 border-t border-[#242A35] flex flex-wrap gap-1.5">
                {t.insights.map((ins, i) => (
                  <span
                    key={i}
                    className="font-mono text-[10px] px-2 py-0.5 rounded bg-[#12151A] border border-[#242A35] text-slate-300"
                  >
                    {ins}
                  </span>
                ))}
              </div>
            )}
          </div>
        ))}
        {sending && (
          <div className="rounded-xl bg-[#0C0E11] border border-[#242A35] p-3 text-xs font-mono text-slate-400 animate-pulse">
            Orchestrator routing request across swarm...
          </div>
        )}
      </div>

      {/* Input */}
      <form onSubmit={(e) => void handleSubmit(e)} className="pt-3 border-t border-[#242A35] flex gap-2">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask about fitness, jobs, inbox, or markets..."
          className="flex-1 rounded-xl bg-[#0C0E11] border border-[#242A35] px-3 py-2 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-[#D2FC00]/30"
        />
        <button
          type="submit"
          disabled={sending || !input.trim()}
          className="rounded-xl bg-[#D2FC00] px-3 py-2 text-[#0C0E11] font-semibold hover:brightness-110 disabled:opacity-40 transition-all"
          aria-label="Send message"
        >
          <Send className="h-3.5 w-3.5" />
        </button>
      </form>
    </aside>
  );
}
