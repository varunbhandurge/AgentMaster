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
    <section className="stealth-card rounded-2xl p-4 flex flex-col gap-3">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <div className="h-7 w-7 rounded-lg bg-[#D2FC00]/10 border border-[#D2FC00]/30 flex items-center justify-center">
            <Zap className="h-3.5 w-3.5 text-[#D2FC00]" />
          </div>
          <div>
            <h2 className="text-xs font-semibold tracking-tight text-white">
              24/7 Agent Swarm
            </h2>
            <p className="text-[10px] font-mono text-slate-400">
              Orchestrator Sleep Gatekeeper
            </p>
          </div>
        </div>
        {pendingSleep.length > 0 && (
          <span className="font-mono text-[10px] px-2 py-0.5 rounded-full bg-amber-500/15 border border-amber-500/40 text-amber-300 animate-pulse">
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
              className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-500/40 bg-amber-500/10 px-4 py-3"
            >
              <div className="space-y-0.5">
                <div className="text-xs font-semibold text-amber-200">
                  Permission to Sleep: {agent.agent_name}
                </div>
                <p className="text-[11px] text-amber-100/80">{agent.sleep_reason}</p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => void onSleepDecision(agent.agent_id, "APPROVE_SLEEP")}
                  className="inline-flex items-center gap-1 rounded-lg bg-[#D2FC00] px-3 py-1.5 text-[11px] font-semibold text-[#0C0E11] hover:brightness-110 transition-all"
                >
                  <Moon className="h-3 w-3" /> Approve Sleep
                </button>
                <button
                  onClick={() => void onSleepDecision(agent.agent_id, "DENY_SLEEP")}
                  className="inline-flex items-center gap-1 rounded-lg border border-[#242A35] bg-[#12151A] px-3 py-1.5 text-[11px] font-medium text-slate-200 hover:border-white/30 transition-colors"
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
            ? "border-slate-600/40 bg-slate-800/40 text-slate-400"
            : isPending
              ? "border-amber-500/40 bg-amber-500/10 text-amber-300"
              : "border-emerald-500/40 bg-emerald-500/10 text-emerald-300";

          return (
            <div
              key={agent.agent_id}
              className="rounded-xl bg-[#0C0E11] border border-[#242A35] p-3 flex flex-col justify-between gap-2"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="text-xs font-semibold text-white">{agent.agent_name}</div>
                  <div className="font-mono text-[10px] text-slate-500">
                    Queue: {agent.queue_depth} • Idle: {agent.idle_seconds}s
                  </div>
                </div>
                <span className={`font-mono text-[10px] px-2 py-0.5 rounded-full border shrink-0 ${badge}`}>
                  {agent.status === "IDLE_PENDING_SLEEP" ? "PENDING" : agent.status}
                </span>
              </div>

              {agent.agent_id !== "orchestrator" && (
                <div className="flex items-center justify-end gap-2 pt-1 border-t border-[#242A35]">
                  {isSleeping ? (
                    <button
                      onClick={() => void onSleepDecision(agent.agent_id, "WAKE")}
                      className="inline-flex items-center gap-1 text-[10px] font-mono text-emerald-300 hover:underline"
                    >
                      <Power className="h-3 w-3" /> Wake Agent
                    </button>
                  ) : (
                    !isPending && (
                      <button
                        onClick={() => void onTriggerSleepRequest(agent.agent_id)}
                        className="inline-flex items-center gap-1 text-[10px] font-mono text-slate-400 hover:text-amber-300 transition-colors"
                      >
                        <Moon className="h-3 w-3" /> Simulate Idle Sleep Prompt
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
