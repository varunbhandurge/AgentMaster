"use client";

import { Bot, Send, Sparkles } from "lucide-react";
import { useState } from "react";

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
    <aside className="stealth-card rounded-3xl p-5 flex flex-col h-[500px]">
      <div className="flex items-center justify-between pb-3 border-b border-slate-200">
        <div className="flex items-center gap-2.5">
          <div className="h-9 w-9 rounded-xl bg-violet-50 border border-violet-200/80 flex items-center justify-center">
            <Bot className="h-4 w-4 text-[#7C5CFC]" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-slate-900">Agent Master AI</h2>
            <p className="text-[11px] font-mono text-emerald-600 flex items-center gap-1.5 font-medium">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
              Orchestrator Online
            </p>
          </div>
        </div>
        <Sparkles className="h-4 w-4 text-[#7C5CFC]" />
      </div>

      {/* Quick Prompts */}
      <div className="flex flex-wrap gap-1.5 py-2.5 border-b border-slate-200">
        {[
          "Executive brief",
          "Indian diet plan",
          "F&O trade setup",
          "Sync jobs",
        ].map((q) => (
          <button
            key={q}
            onClick={() => void onSend(q)}
            className="rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 text-[10px] font-mono font-medium text-slate-600 hover:border-[#7C5CFC] hover:text-[#7C5CFC] transition-colors"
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
            className={`rounded-2xl p-3 text-xs leading-relaxed ${
              t.role === "user"
                ? "bg-[#7C5CFC] text-white ml-8 shadow-sm"
                : "sub-tile text-slate-700 mr-2"
            }`}
          >
            {t.agentName && (
              <div className="mb-1 flex items-center justify-between">
                <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#7C5CFC]">
                  {t.agentName}
                </span>
                {t.domain && <span className="font-mono text-[10px] text-slate-400">#{t.domain}</span>}
              </div>
            )}
            <div className="whitespace-pre-wrap">{t.content}</div>
            {t.insights && t.insights.length > 0 && (
              <div className="mt-2 pt-2 border-t border-slate-200 flex flex-wrap gap-1.5">
                {t.insights.map((ins, i) => (
                  <span
                    key={i}
                    className="font-mono text-[10px] px-2 py-0.5 rounded-full bg-white border border-slate-200 text-slate-600"
                  >
                    {ins}
                  </span>
                ))}
              </div>
            )}
          </div>
        ))}
        {sending && (
          <div className="rounded-2xl sub-tile p-3 text-xs font-mono text-slate-500 animate-pulse">
            Orchestrator routing request across swarm...
          </div>
        )}
      </div>

      {/* Input */}
      <form onSubmit={(e) => void handleSubmit(e)} className="pt-3 border-t border-slate-200 flex gap-2">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask your AI teammate..."
          className="flex-1 rounded-full bg-slate-50 border border-slate-200 px-4 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#7C5CFC]/30"
        />
        <button
          type="submit"
          disabled={sending || !input.trim()}
          className="rounded-full bg-[#7C5CFC] px-3.5 py-2 text-white font-semibold hover:opacity-90 disabled:opacity-40 transition-all"
          aria-label="Send message"
        >
          <Send className="h-3.5 w-3.5" />
        </button>
      </form>
    </aside>
  );
}
