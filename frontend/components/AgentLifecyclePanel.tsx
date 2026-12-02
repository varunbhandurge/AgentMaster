"use client";

import { Moon, Power, Sun, Zap } from "lucide-react";
import type { AgentLifecycleRecord, SleepDecision } from "@/lib/types";

export function AgentLifecyclePanel({
  agents,
  onSleepDecision,
  onTriggerSleepRequest,
}: {
  agents: AgentLifecycleRecord[];
  onSleepDecision: (agentId: string, decision: SleepDecision) => Promise<void>;
  onTriggerSleepRequest: (agentId: string) => Promise<void>;
}) {
  const pendingSleep = agents.filter((a) => a.status === "IDLE_PENDING_SLEEP");

  return (
    <section className="stealth-card rounded-3xl p-5 flex flex-col gap-3.5">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <div className="h-9 w-9 rounded-xl bg-violet-50 border border-violet-200/80 flex items-center justify-center">
            <Zap className="h-4 w-4 text-[#7C5CFC]" />
          </div>
          <div>
            <h2 className="text-sm font-bold tracking-tight text-slate-900">24/7 Agent Swarm</h2>
            <p className="text-[11px] font-mono text-slate-500">Orchestrator Sleep Gatekeeper</p>
          </div>
        </div>
        {pendingSleep.length > 0 && (
          <span className="font-mono text-[10px] px-2.5 py-0.5 rounded-full bg-orange-50 border border-orange-200 text-[#F97316] font-semibold animate-pulse">
            {pendingSleep.length} Pending
          </span>
        )}
      </div>

      {/* Pending Sleep Permission Banners */}
      {pendingSleep.length > 0 && (
        <div className="space-y-2">
          {pendingSleep.map((agent) => (
            <div
              key={`sleep-${agent.agent_id}`}
              className="flex flex-wrap items-center justify-between gap-2.5 rounded-2xl border border-orange-200 bg-orange-50/70 px-3.5 py-2.5"
            >
              <div className="space-y-0.5">
                <div className="text-xs font-bold text-orange-900">
                  Sleep Request: {agent.agent_name}
                </div>
                <p className="text-[11px] text-orange-700">{agent.sleep_reason}</p>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => void onSleepDecision(agent.agent_id, "APPROVE_SLEEP")}
                  className="inline-flex items-center gap-1 rounded-full bg-[#7C5CFC] px-3 py-1 text-[10px] font-semibold text-white hover:opacity-90"
                >
                  <Moon className="h-3 w-3" /> Approve
                </button>
                <button
                  onClick={() => void onSleepDecision(agent.agent_id, "DENY_SLEEP")}
                  className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-white px-3 py-1 text-[10px] font-semibold text-slate-700 hover:bg-slate-50"
                >
                  <Sun className="h-3 w-3" /> Keep Awake
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Agent Roster Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2 gap-2.5">
        {agents.map((agent) => {
          const isSleeping = agent.status === "SLEEPING";
          const isPending = agent.status === "IDLE_PENDING_SLEEP";
          const badge = isSleeping
            ? "border-slate-200 bg-slate-100 text-slate-500"
            : isPending
              ? "border-orange-200 bg-orange-50 text-[#F97316]"
              : "border-emerald-200 bg-emerald-50 text-emerald-700";

          return (
            <div
              key={agent.agent_id}
              className="rounded-2xl sub-tile p-3 flex flex-col justify-between gap-2"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="text-xs font-bold text-slate-900 leading-tight">{agent.agent_name}</div>
                  <div className="font-mono text-[10px] text-slate-500 mt-0.5">
                    Queue: {agent.queue_depth} • Idle: {agent.idle_seconds}s
                  </div>
                </div>
                <span className={`font-mono text-[9px] px-2 py-0.5 rounded-full border font-semibold shrink-0 ${badge}`}>
                  {agent.status === "IDLE_PENDING_SLEEP" ? "PENDING" : agent.status}
                </span>
              </div>

              {agent.agent_id !== "orchestrator" && (
                <div className="flex items-center justify-end gap-2 pt-1.5 border-t border-slate-200">
                  {isSleeping ? (
                    <button
                      onClick={() => void onSleepDecision(agent.agent_id, "WAKE")}
                      className="inline-flex items-center gap-1 text-[10px] font-mono font-semibold text-[#7C5CFC] hover:underline"
                    >
                      <Power className="h-3 w-3" /> Wake
                    </button>
                  ) : (
                    !isPending && (
                      <button
                        onClick={() => void onTriggerSleepRequest(agent.agent_id)}
                        className="inline-flex items-center gap-1 text-[10px] font-mono text-slate-500 hover:text-[#F97316] transition-colors"
                      >
                        <Moon className="h-3 w-3" /> Request Sleep
                      </button>
                    )
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
