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
    <section className="obsidian-ai-card rounded-3xl p-4 flex flex-col gap-3 text-white">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <div className="h-8 w-8 rounded-xl bg-blue-600/25 border border-blue-500/40 flex items-center justify-center">
            <Zap className="h-4 w-4 text-blue-400" />
          </div>
          <div>
            <h2 className="text-xs font-bold tracking-tight text-white">24/7 Agent Swarm</h2>
            <p className="text-[10px] font-mono text-slate-400">Orchestrator Sleep Gatekeeper</p>
          </div>
        </div>
        {pendingSleep.length > 0 && (
          <span className="font-mono text-[10px] px-2.5 py-0.5 rounded-full bg-amber-500/20 border border-amber-400/40 text-amber-300 animate-pulse">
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
              className="flex flex-wrap items-center justify-between gap-2.5 rounded-2xl border border-amber-500/40 bg-amber-500/10 px-3.5 py-2.5"
            >
              <div className="space-y-0.5">
                <div className="text-xs font-semibold text-amber-200">
                  Sleep Request: {agent.agent_name}
                </div>
                <p className="text-[10px] text-amber-100/80">{agent.sleep_reason}</p>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => void onSleepDecision(agent.agent_id, "APPROVE_SLEEP")}
                  className="inline-flex items-center gap-1 rounded-full bg-blue-600 px-3 py-1 text-[10px] font-semibold text-white hover:bg-blue-500"
                >
                  <Moon className="h-3 w-3" /> Approve
                </button>
                <button
                  onClick={() => void onSleepDecision(agent.agent_id, "DENY_SLEEP")}
                  className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-[10px] font-medium text-slate-200 hover:bg-white/10"
                >
                  <Sun className="h-3 w-3" /> Keep Awake
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Agent Roster Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2 gap-2">
        {agents.map((agent) => {
          const isSleeping = agent.status === "SLEEPING";
          const isPending = agent.status === "IDLE_PENDING_SLEEP";
          const badge = isSleeping
            ? "border-slate-700 bg-slate-800/60 text-slate-400"
            : isPending
              ? "border-amber-500/40 bg-amber-500/15 text-amber-300"
              : "border-emerald-500/40 bg-emerald-500/15 text-emerald-300";

          return (
            <div
              key={agent.agent_id}
              className="rounded-2xl bg-white/[0.04] border border-white/[0.08] p-2.5 flex flex-col justify-between gap-2"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="text-[11px] font-semibold text-white leading-tight">{agent.agent_name}</div>
                  <div className="font-mono text-[9px] text-slate-400 mt-0.5">
                    Queue: {agent.queue_depth} • Idle: {agent.idle_seconds}s
                  </div>
                </div>
                <span className={`font-mono text-[9px] px-2 py-0.5 rounded-full border shrink-0 ${badge}`}>
                  {agent.status === "IDLE_PENDING_SLEEP" ? "PENDING" : agent.status}
                </span>
              </div>

              {agent.agent_id !== "orchestrator" && (
                <div className="flex items-center justify-end gap-2 pt-1 border-t border-white/[0.06]">
                  {isSleeping ? (
                    <button
                      onClick={() => void onSleepDecision(agent.agent_id, "WAKE")}
                      className="inline-flex items-center gap-1 text-[10px] font-mono text-emerald-300 hover:underline"
                    >
                      <Power className="h-3 w-3" /> Wake
                    </button>
                  ) : (
                    !isPending && (
                      <button
                        onClick={() => void onTriggerSleepRequest(agent.agent_id)}
                        className="inline-flex items-center gap-1 text-[10px] font-mono text-slate-400 hover:text-amber-300 transition-colors"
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
