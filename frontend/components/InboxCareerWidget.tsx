"use client";

import { Code2, Mail, Sparkles, GitPullRequest } from "lucide-react";
import type { CareerState, InboxMessage } from "@/lib/types";

export function InboxCareerWidget({
  messages,
  career,
  onSimulateWebhook,
  onAskAgent,
}: {
  messages: InboxMessage[];
  career: CareerState;
  onSimulateWebhook: () => Promise<void>;
  onAskAgent: (prompt: string) => void;
}) {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 lg:col-span-2">
      {/* Priority Inbox & Triage */}
      <section className="stealth-card rounded-2xl p-5 flex flex-col gap-3.5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div className="h-8 w-8 rounded-lg bg-amber-500/10 border border-amber-500/30 flex items-center justify-center">
              <Mail className="h-4 w-4 text-amber-400" />
            </div>
            <div>
              <h2 className="text-sm font-semibold tracking-tight text-white">Inbox & Triage Agent</h2>
              <p className="text-[11px] font-mono text-slate-400">Gmail / IMAP / n8n Webhook</p>
            </div>
          </div>
          <button
            onClick={() => void onSimulateWebhook()}
            className="rounded-lg border border-[#242A35] bg-[#171A21] px-2.5 py-1.5 text-[11px] font-medium text-slate-200 hover:border-amber-400/50 hover:text-amber-300 transition-colors"
          >
            Test n8n Webhook
          </button>
        </div>

        <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
          {messages.map((m) => (
            <div key={m.id} className="rounded-xl bg-[#0C0E11] border border-[#242A35] p-3 space-y-1">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-[11px] text-amber-300 truncate">{m.sender}</span>
                <span
                  className={`font-mono text-[10px] px-1.5 py-0.5 rounded border shrink-0 ${
                    m.urgency === "HIGH"
                      ? "border-rose-500/40 bg-rose-500/10 text-rose-300"
                      : "border-[#242A35] bg-[#171A21] text-slate-400"
                  }`}
                >
                  {m.category}
                </span>
              </div>
              <div className="text-xs font-medium text-white">{m.subject}</div>
              <p className="text-[11px] text-slate-400 line-clamp-2">{m.snippet}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Career & Vibecoding Mentor */}
      <section className="stealth-card rounded-2xl p-5 flex flex-col justify-between gap-3.5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div className="h-8 w-8 rounded-lg bg-violet-500/10 border border-violet-500/30 flex items-center justify-center">
              <Code2 className="h-4 w-4 text-violet-400" />
            </div>
            <div>
              <h2 className="text-sm font-semibold tracking-tight text-white">Vibecoding Mentor</h2>
              <p className="text-[11px] font-mono text-slate-400">{career.target_role}</p>
            </div>
          </div>
          <span className="font-mono text-[11px] px-2 py-1 rounded-lg bg-violet-500/10 border border-violet-500/30 text-violet-300">
            {career.github_streak_days}d streak
          </span>
        </div>

        <div>
          <div className="flex justify-between text-[11px] font-mono mb-1">
            <span className="text-slate-300">Role Readiness</span>
            <span className="text-violet-300">{career.readiness_pct}%</span>
          </div>
          <div className="h-1.5 w-full rounded-full bg-[#0C0E11] overflow-hidden">
            <div className="h-full bg-violet-400 rounded-full" style={{ width: `${career.readiness_pct}%` }} />
          </div>
        </div>

        <div className="rounded-xl bg-[#0C0E11] border border-[#242A35] p-3.5 space-y-2">
          <div className="flex items-center gap-1.5 text-[11px] font-mono text-[#D2FC00]">
            <Sparkles className="h-3.5 w-3.5" />
            DAILY AI PROJECT QUEST
          </div>
          <div className="text-xs font-semibold text-white">{career.daily_quest_title}</div>
          <p className="text-[11px] text-slate-400 leading-relaxed">{career.daily_quest_brief}</p>
        </div>

        <button
          onClick={() => onAskAgent("Push my daily vibecoding case study to GitHub portfolio")}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-violet-500/30 bg-violet-500/10 px-3 py-2 text-xs font-medium text-violet-200 hover:bg-violet-500/20 transition-colors"
        >
          <GitPullRequest className="h-3.5 w-3.5" />
          Stage Portfolio PR ({career.portfolio_repo})
        </button>
      </section>
    </div>
  );
}
