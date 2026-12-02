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
    <aside className="obsidian-ai-card rounded-3xl p-4 flex flex-col h-[500px] text-white">
      <div className="flex items-center justify-between pb-3 border-b border-white/[0.08]">
        <div className="flex items-center gap-2.5">
          <div className="h-8 w-8 rounded-xl bg-blue-600/25 border border-blue-500/40 flex items-center justify-center">
            <Bot className="h-4 w-4 text-blue-400" />
          </div>
          <div>
            <h2 className="text-xs font-bold text-white">Agent Master AI</h2>
            <p className="text-[10px] font-mono text-emerald-400 flex items-center gap-1.5">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
              Orchestrator Online
            </p>
          </div>
        </div>
        <Sparkles className="h-4 w-4 text-blue-400" />
      </div>

      {/* Quick Prompts */}
      <div className="flex flex-wrap gap-1.5 py-2.5 border-b border-white/[0.08]">
        {[
          "Executive brief",
          "Indian diet plan",
          "F&O trade setup",
          "Sync jobs",
        ].map((q) => (
          <button
            key={q}
            onClick={() => void onSend(q)}
            className="rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-1 text-[10px] font-mono text-slate-300 hover:border-blue-400 hover:text-blue-300 transition-colors"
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
                ? "bg-blue-600 text-white ml-8"
                : "bg-white/[0.05] border border-white/[0.08] text-slate-200 mr-2"
            }`}
          >
            {t.agentName && (
              <div className="mb-1 flex items-center justify-between">
                <span className="font-mono text-[10px] uppercase tracking-wider text-blue-400">
                  {t.agentName}
                </span>
                {t.domain && <span className="font-mono text-[10px] text-slate-500">#{t.domain}</span>}
              </div>
            )}
            <div className="whitespace-pre-wrap">{t.content}</div>
            {t.insights && t.insights.length > 0 && (
              <div className="mt-2 pt-2 border-t border-white/[0.08] flex flex-wrap gap-1.5">
                {t.insights.map((ins, i) => (
                  <span
                    key={i}
                    className="font-mono text-[10px] px-2 py-0.5 rounded-full bg-white/[0.06] border border-white/10 text-slate-300"
                  >
                    {ins}
                  </span>
                ))}
              </div>
            )}
          </div>
        ))}
        {sending && (
          <div className="rounded-2xl bg-white/[0.05] border border-white/[0.08] p-3 text-xs font-mono text-slate-400 animate-pulse">
            Orchestrator routing request across swarm...
          </div>
        )}
      </div>

      {/* Input */}
      <form onSubmit={(e) => void handleSubmit(e)} className="pt-3 border-t border-white/[0.08] flex gap-2">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask your AI teammate..."
          className="flex-1 rounded-full bg-white/[0.06] border border-white/10 px-4 py-2 text-xs text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/40"
        />
        <button
          type="submit"
          disabled={sending || !input.trim()}
          className="rounded-full bg-white px-3.5 py-2 text-slate-900 font-semibold hover:bg-blue-50 disabled:opacity-40 transition-all"
          aria-label="Send message"
        >
          <Send className="h-3.5 w-3.5" />
        </button>
      </form>
    </aside>
  );
}
