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
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 lg:col-span-2">
      {/* Priority Inbox & Triage */}
      <section className="stealth-card rounded-3xl p-5 flex flex-col gap-3.5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div className="h-9 w-9 rounded-xl bg-blue-50 border border-blue-200/70 flex items-center justify-center">
              <Mail className="h-4 w-4 text-blue-600" />
            </div>
            <div>
              <h2 className="text-sm font-bold tracking-tight text-slate-900">Inbox & Triage Agent</h2>
              <p className="text-[11px] font-mono text-slate-500">Gmail / IMAP / n8n Webhook</p>
            </div>
          </div>
          <button
            onClick={() => void onSimulateWebhook()}
            className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-[11px] font-semibold text-slate-700 hover:border-blue-500 hover:text-blue-600 transition-colors"
          >
            Test n8n Webhook
          </button>
        </div>

        <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
          {messages.length === 0 ? (
            <div className="rounded-2xl sub-tile p-6 text-center text-xs text-slate-500">
              Inbox clear. Connect n8n Gmail/IMAP webhook to stream ATS & recruiter emails.
            </div>
          ) : (
            messages.map((m) => (
              <div key={m.id} className="rounded-2xl sub-tile p-3 space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[11px] font-semibold text-blue-600 truncate">{m.sender}</span>
                  <span
                    className={`font-mono text-[10px] px-2 py-0.5 rounded-full border shrink-0 ${
                      m.urgency === "HIGH"
                        ? "border-rose-200 bg-rose-50 text-rose-700"
                        : "border-slate-200 bg-white text-slate-600"
                    }`}
                  >
                    {m.category}
                  </span>
                </div>
                <div className="text-xs font-bold text-slate-900">{m.subject}</div>
                <p className="text-[11px] text-slate-500 line-clamp-2">{m.snippet}</p>
              </div>
            ))
          )}
        </div>
      </section>

      {/* Career & Vibecoding Mentor */}
      <section className="stealth-card rounded-3xl p-5 flex flex-col justify-between gap-3.5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div className="h-9 w-9 rounded-xl bg-blue-50 border border-blue-200/70 flex items-center justify-center">
              <Code2 className="h-4 w-4 text-blue-600" />
            </div>
            <div>
              <h2 className="text-sm font-bold tracking-tight text-slate-900">Vibecoding Mentor</h2>
              <p className="text-[11px] font-mono text-slate-500">{career.target_role}</p>
            </div>
          </div>
          <span className="font-mono text-[11px] px-2.5 py-1 rounded-full bg-blue-50 border border-blue-200 text-blue-700 font-semibold">
            {career.github_streak_days}d streak
          </span>
        </div>

        <div>
          <div className="flex justify-between text-[11px] font-mono mb-1">
            <span className="text-slate-600 font-medium">Role Readiness</span>
            <span className="text-blue-600 font-bold">{career.readiness_pct}%</span>
          </div>
          <div className="h-2 w-full rounded-full bg-slate-100 overflow-hidden">
            <div className="h-full bg-blue-600 rounded-full" style={{ width: `${career.readiness_pct}%` }} />
          </div>
        </div>

        <div className="rounded-2xl sub-tile p-3.5 space-y-1.5">
          <div className="flex items-center gap-1.5 text-[10px] font-mono font-bold text-blue-600 uppercase tracking-wider">
            <Sparkles className="h-3.5 w-3.5" />
            DAILY AI PROJECT QUEST
          </div>
          <div className="text-xs font-bold text-slate-900">{career.daily_quest_title}</div>
          <p className="text-[11px] text-slate-500 leading-relaxed">{career.daily_quest_brief}</p>
        </div>

        <button
          onClick={() => onAskAgent("Push my daily vibecoding case study to GitHub portfolio")}
          className="inline-flex items-center justify-center gap-2 rounded-full bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-600 transition-colors"
        >
          <GitPullRequest className="h-3.5 w-3.5" />
          Stage Portfolio PR ({career.portfolio_repo})
        </button>
      </section>
    </div>
  );
}
