"use client";

import { useCallback, useEffect, useState } from "react";
import { Cpu, Radio, RefreshCw } from "lucide-react";
import { AgentLifecyclePanel } from "@/components/AgentLifecyclePanel";
import { HealthWidget } from "@/components/HealthWidget";
import { InboxCareerWidget } from "@/components/InboxCareerWidget";
import { JobsKanbanWidget } from "@/components/JobsKanbanWidget";
import { OrchestratorChat, type ChatTurn } from "@/components/OrchestratorChat";
import { ToastBanner, type ToastItem } from "@/components/ToastBanner";
import { WealthWidget } from "@/components/WealthWidget";
import type {
  AgentLifecycleRecord,
  AgentResponse,
  JobStage,
  SleepDecision,
  UserContextState,
} from "@/lib/types";

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "/api/v1";

export default function DashboardPage() {
  const [state, setState] = useState<UserContextState | null>(null);
  const [agents, setAgents] = useState<AgentLifecycleRecord[]>([]);
  const [sseConnected, setSseConnected] = useState(false);
  const [sending, setSending] = useState(false);
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const [turns, setTurns] = useState<ChatTurn[]>([
    {
      id: "welcome",
      role: "assistant",
      agentName: "General Orchestrator Agent",
      domain: "orchestrator",
      content:
        "Swarm online. All 6 domain agents are connected to your centralized UserContextState. Ask me for an executive brief, macro/training adjustments, inbox triage, or market signals.",
    },
  ]);

  const pushToast = useCallback((title: string, tone: ToastItem["tone"] = "info") => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev, { id, title, tone }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4500);
  }, []);

  const fetchState = useCallback(async () => {
    try {
      const [stateRes, agentsRes] = await Promise.all([
        fetch(`${API_BASE}/state`, { cache: "no-store" }),
        fetch(`${API_BASE}/agents/lifecycle`, { cache: "no-store" }),
      ]);
      if (!stateRes.ok) throw new Error("Failed to fetch state");
      const data = (await stateRes.json()) as UserContextState;
      setState(data);
      if (agentsRes.ok) {
        setAgents((await agentsRes.json()) as AgentLifecycleRecord[]);
      }
    } catch {
      pushToast("Backend unreachable on :8000 — start FastAPI to enable live sync.", "warning");
    }
  }, [pushToast]);

  useEffect(() => {
    void fetchState();
    const es = new EventSource(`${API_BASE}/stream`);
    es.onopen = () => setSseConnected(true);
    es.onmessage = (evt) => {
      try {
        const parsed = JSON.parse(evt.data) as { type: string };
        if (parsed.type !== "connected") {
          void fetchState();
        }
      } catch {
        // ignore keep-alive
      }
    };
    es.onerror = () => setSseConnected(false);
    return () => es.close();
  }, [fetchState]);

  const handleChat = async (message: string) => {
    const userTurn: ChatTurn = { id: `u-${Date.now()}`, role: "user", content: message };
    setTurns((prev) => [...prev, userTurn]);
    setSending(true);
    try {
      const res = await fetch(`${API_BASE}/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message }),
      });
      if (!res.ok) throw new Error("Chat error");
      const data = (await res.json()) as AgentResponse;
      setTurns((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: "assistant",
          content: data.message,
          agentName: data.agent_name,
          domain: data.domain,
          insights: data.insights,
        },
      ]);
      if (data.proposal || data.state_updated) {
        await fetchState();
      }
      if (data.proposal) {
        pushToast(`HITL Proposal staged: ${data.proposal.title}`, "info");
      }
    } catch {
      pushToast("Could not reach Orchestrator API.", "warning");
    } finally {
      setSending(false);
    }
  };

  const handleMoveStage = async (jobId: string, stage: JobStage) => {
    const res = await fetch(`${API_BASE}/jobs/${jobId}/stage`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ stage }),
    });
    if (res.ok) {
      await fetchState();
      pushToast(`Moved application to ${stage}`, "success");
    }
  };

  const handleResolveProposal = async (id: string, decision: "APPROVED" | "REJECTED") => {
    const res = await fetch(`${API_BASE}/proposals/${id}/resolve`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ decision }),
    });
    if (res.ok) {
      await fetchState();
      pushToast(`Proposal ${decision.toLowerCase()}.`, decision === "APPROVED" ? "success" : "info");
    }
  };

  const handleUploadXml = async (file: File) => {
    const form = new FormData();
    form.append("file", file);
    const res = await fetch(`${API_BASE}/health/upload-xml`, { method: "POST", body: form });
    if (res.ok) {
      await fetchState();
      pushToast(`Synced Apple Health XML (${file.name})`, "success");
    } else {
      pushToast("Failed to parse Apple Health XML", "warning");
    }
  };

  const handleSimulateWebhook = async () => {
    const res = await fetch(`${API_BASE}/webhooks/email`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        sender: "recruiting@cloudflare-ats.com",
        subject: "Cloudflare Technical Account Manager — Interview Invite",
        snippet: "Hi Varun, we would love to schedule a technical panel for the TAM role.",
        auto_sync_jobs: true,
      }),
    });
    if (res.ok) {
      await fetchState();
      pushToast("n8n Webhook: Email triaged & synced to Kanban!", "success");
    }
  };

  const handleSleepDecision = async (agentId: string, decision: SleepDecision) => {
    const res = await fetch(`${API_BASE}/agents/${agentId}/sleep-decision`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ decision }),
    });
    if (res.ok) {
      await fetchState();
      pushToast(`Agent ${agentId}: ${decision.replace("_", " ").toLowerCase()}`, "info");
    }
  };

  const handleTriggerSleepRequest = async (agentId: string) => {
    const res = await fetch(`${API_BASE}/agents/${agentId}/request-sleep`, { method: "POST" });
    if (res.ok) {
      await fetchState();
      pushToast(`Sleep permission requested by ${agentId}`, "warning");
    }
  };

  return (
    <div className="min-h-screen bg-[#090B0F] ambient-mesh text-slate-100">
      {/* Top Executive Command Bar */}
      <header className="border-b border-white/[0.07] bg-[#090B0F]/85 backdrop-blur-xl sticky top-0 z-30">
        <div className="max-w-[1600px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-xl bg-[#D2FC00]/15 border border-[#D2FC00]/40 flex items-center justify-center shadow-[0_0_20px_-4px_rgba(210,252,0,0.35)]">
              <Cpu className="h-4 w-4 text-[#D2FC00]" />
            </div>
            <div>
              <h1 className="text-sm sm:text-base font-bold tracking-tight text-white">
                AGENT MASTER <span className="text-[#D2FC00]">OS</span>
              </h1>
              <p className="text-[11px] font-mono text-slate-400 hidden sm:block">
                Life • Career • Wealth Multi-Agent Swarm
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            {state && (
              <div className="hidden md:flex items-center gap-2 mr-2">
                <span className="font-mono text-[11px] px-2.5 py-1 rounded-full bg-white/[0.03] border border-white/[0.07] text-slate-300">
                  Recovery <strong className="text-[#D2FC00]">{state.health.recovery_score}%</strong>
                </span>
                <span className="font-mono text-[11px] px-2.5 py-1 rounded-full bg-white/[0.03] border border-white/[0.07] text-slate-300">
                  Net Worth <strong className="text-emerald-400">${(state.wealth.portfolio_value / 1000).toFixed(1)}k</strong>
                </span>
              </div>
            )}
            <span
              className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-mono ${
                sseConnected
                  ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-300"
                  : "border-cyan-500/30 bg-cyan-500/10 text-cyan-300"
              }`}
            >
              <Radio className="h-3 w-3" />
              {API_BASE.startsWith("/") ? "Cloud Swarm Live" : sseConnected ? "SSE Live" : "Connecting"}
            </span>
            <button
              onClick={() => void fetchState()}
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/[0.08] bg-[#12151A] px-3 py-1.5 text-xs font-medium text-slate-200 hover:border-[#D2FC00]/40 transition-colors"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Refresh
            </button>
          </div>
        </div>
      </header>

      {/* Main Bento Grid + Orchestrator Drawer */}
      <main className="max-w-[1600px] mx-auto px-4 sm:px-6 py-6 grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-8 grid grid-cols-1 lg:grid-cols-2 gap-5 content-start">
          {state ? (
            <>
              <HealthWidget
                health={state.health}
                onUploadXml={handleUploadXml}
                onAskAgent={(p) => void handleChat(p)}
              />
              <WealthWidget
                wealth={state.wealth}
                proposals={state.pending_proposals}
                onResolveProposal={handleResolveProposal}
                onAskAgent={(p) => void handleChat(p)}
              />
              <JobsKanbanWidget
                applications={state.jobs.applications}
                onMoveStage={handleMoveStage}
                onSyncInbox={() => void handleChat("Sync my job applications from inbox")}
              />
              <InboxCareerWidget
                messages={state.inbox.messages}
                career={state.career}
                onSimulateWebhook={handleSimulateWebhook}
                onAskAgent={(p) => void handleChat(p)}
              />
            </>
          ) : (
            <div className="lg:col-span-2 stealth-card rounded-2xl p-10 text-center space-y-2">
              <div className="text-sm font-semibold text-white">Initializing Centralized User State...</div>
              <p className="text-xs font-mono text-slate-400">
                Ensure FastAPI is running on <code className="text-[#D2FC00]">http://localhost:8000</code>
              </p>
            </div>
          )}
        </div>

        <div className="lg:col-span-4 flex flex-col gap-5">
          {agents.length > 0 && (
            <AgentLifecyclePanel
              agents={agents}
              onSleepDecision={handleSleepDecision}
              onTriggerSleepRequest={handleTriggerSleepRequest}
            />
          )}
          <OrchestratorChat turns={turns} sending={sending} onSend={handleChat} />
        </div>
      </main>

      <ToastBanner
        toasts={toasts}
        onDismiss={(id) => setToasts((prev) => prev.filter((t) => t.id !== id))}
      />
    </div>
  );
}
