"use client";

import { useCallback, useEffect, useState } from "react";
import { Cpu, Moon, Plug, Radio, RefreshCw, Sparkles, Sun } from "lucide-react";
import { AgentActivityChartWidget } from "@/components/AgentActivityChartWidget";
import { AgentLifecyclePanel } from "@/components/AgentLifecyclePanel";
import { ConnectServicesModal } from "@/components/ConnectServicesModal";
import { HealthReportModal } from "@/components/HealthReportModal";
import { HealthWidget } from "@/components/HealthWidget";
import { InboxCareerWidget } from "@/components/InboxCareerWidget";
import { JobsKanbanWidget } from "@/components/JobsKanbanWidget";
import { OrchestratorChat, type ChatTurn } from "@/components/OrchestratorChat";
import { ToastBanner, type ToastItem } from "@/components/ToastBanner";
import { WealthWidget } from "@/components/WealthWidget";
import type {
  AgentLifecycleRecord,
  AgentResponse,
  HealthReport,
  IntegrationStatus,
  JobStage,
  SleepDecision,
  UserContextState,
} from "@/lib/types";

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "/api/v1";

export default function DashboardPage() {
  const [state, setState] = useState<UserContextState | null>(null);
  const [agents, setAgents] = useState<AgentLifecycleRecord[]>([]);
  const [integrations, setIntegrations] = useState<IntegrationStatus | null>(null);
  const [theme, setTheme] = useState<"dark" | "light">("light");
  const [connectOpen, setConnectOpen] = useState(false);
  const [activeReport, setActiveReport] = useState<HealthReport | null>(null);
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
        "Swarm online. Tracking Indian Markets (NSE/MCX/NFO), Apple Watch recovery & hydration, your Senior BA/TAM job funnel, and 24/7 sleep-gated agents.",
    },
  ]);

  useEffect(() => {
    const saved = typeof window !== "undefined" ? localStorage.getItem("agent_master_theme") : null;
    const initial = saved === "dark" ? "dark" : "light";
    setTheme(initial);
    document.documentElement.setAttribute("data-theme", initial);
  }, []);

  const toggleTheme = () => {
    const next = theme === "dark" ? "light" : "dark";
    setTheme(next);
    document.documentElement.setAttribute("data-theme", next);
    localStorage.setItem("agent_master_theme", next);
  };

  const pushToast = useCallback((title: string, tone: ToastItem["tone"] = "info") => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev, { id, title, tone }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4500);
  }, []);

  const fetchState = useCallback(async () => {
    try {
      const [stateRes, agentsRes, intRes] = await Promise.all([
        fetch(`${API_BASE}/state`, { cache: "no-store" }),
        fetch(`${API_BASE}/agents/lifecycle`, { cache: "no-store" }),
        fetch(`${API_BASE}/integrations/status`, { cache: "no-store" }),
      ]);
      if (!stateRes.ok) throw new Error("Failed to fetch state");
      setState((await stateRes.json()) as UserContextState);
      if (agentsRes.ok) setAgents((await agentsRes.json()) as AgentLifecycleRecord[]);
      if (intRes.ok) setIntegrations((await intRes.json()) as IntegrationStatus);
    } catch {
      pushToast("Unable to reach Swarm API.", "warning");
    }
  }, [pushToast]);

  useEffect(() => {
    void fetchState();
    const es = new EventSource(`${API_BASE}/stream`);
    es.onopen = () => setSseConnected(true);
    es.onmessage = (evt) => {
      try {
        const parsed = JSON.parse(evt.data) as { type: string };
        if (parsed.type !== "connected") void fetchState();
      } catch {
        // ignore keep-alive
      }
    };
    es.onerror = () => setSseConnected(false);
    return () => es.close();
  }, [fetchState]);

  const handleChat = async (message: string) => {
    setTurns((prev) => [...prev, { id: `u-${Date.now()}`, role: "user", content: message }]);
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
      if (data.proposal || data.state_updated) await fetchState();
      if (data.proposal) pushToast(`HITL Proposal staged: ${data.proposal.title}`, "info");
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

  const handleAddJob = async (company: string, role: string) => {
    const res = await fetch(`${API_BASE}/jobs`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ company, role }),
    });
    if (res.ok) {
      await fetchState();
      pushToast(`Added ${company} — ${role}`, "success");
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

  const handleAddWater = async (ml: number) => {
    const res = await fetch(`${API_BASE}/health/water`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ml }),
    });
    if (res.ok) {
      await fetchState();
      pushToast(`Logged +${ml}ml hydration`, "success");
    }
  };

  const handleSaveProfile = async (patch: { body_weight_kg?: number; workouts_summary?: string; medical_notes?: string }) => {
    const res = await fetch(`${API_BASE}/health/profile`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(patch),
    });
    if (res.ok) {
      await fetchState();
      pushToast("Saved anonymized health & medical profile", "success");
    }
  };

  const handleTriggerHydrationReminder = async () => {
    const res = await fetch(`${API_BASE}/cron/hydration-reminder`);
    if (res.ok) {
      const data = (await res.json()) as { sent: boolean; remaining_ml?: number };
      await fetchState();
      pushToast(
        data.sent ? "Telegram hydration reminder sent!" : `Hydration reminder logged (${data.remaining_ml ?? 0}ml left)`,
        data.sent ? "success" : "info",
      );
    }
  };

  const handleOpenReport = async (period: "eod" | "monthly" | "quarterly") => {
    const res = await fetch(`${API_BASE}/reports/health?period=${period}`);
    if (res.ok) {
      setActiveReport((await res.json()) as HealthReport);
    }
  };

  const handleRefreshMarket = async () => {
    const res = await fetch(`${API_BASE}/market/refresh`, { method: "POST" });
    if (res.ok) {
      await fetchState();
      pushToast("Refreshed Indian NSE/MCX quotes", "success");
    }
  };

  const handleFlushDemo = async () => {
    const res = await fetch(`${API_BASE}/state/flush`, { method: "POST" });
    if (res.ok) {
      await fetchState();
      pushToast("Demo data flushed. Ready for live data streams.", "info");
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

  const interviewsCount = state?.jobs.applications.filter((a) => a.stage === "Interview").length ?? 0;

  return (
    <div className="min-h-screen subtle-grid">
      {/* Floating Obsidian Pill Navbar (Dribbble Reference Style) */}
      <header className="sticky top-4 z-30 px-4 sm:px-6 flex justify-center">
        <div className="w-full max-w-[1440px] rounded-full bg-[#0A0D14] text-white px-4 py-2 shadow-2xl border border-white/10 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <div className="h-8 w-8 rounded-full bg-white text-[#0A0D14] flex items-center justify-center font-extrabold">
              <Cpu className="h-4 w-4" />
            </div>
            <span className="text-sm font-bold tracking-tight">Agent Master</span>
            <span className="hidden md:inline text-[11px] font-mono text-slate-400 pl-2 border-l border-white/10">
              Life • Career • Indian Wealth
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setConnectOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-full bg-white/10 hover:bg-white/15 px-3 py-1.5 text-xs font-medium text-slate-200 transition-colors"
            >
              <Plug className="h-3.5 w-3.5 text-blue-400" />
              <span className="hidden sm:inline">Services</span>
            </button>
            <button
              onClick={toggleTheme}
              className="inline-flex items-center gap-1.5 rounded-full bg-white/10 hover:bg-white/15 px-3 py-1.5 text-xs font-medium text-slate-200 transition-colors"
              title="Toggle Day / Night Mode"
            >
              {theme === "light" ? <Moon className="h-3.5 w-3.5 text-blue-300" /> : <Sun className="h-3.5 w-3.5 text-amber-400" />}
              <span className="hidden sm:inline">{theme === "light" ? "Night" : "Day"}</span>
            </button>
            <span className="hidden md:inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 border border-emerald-500/30 px-3 py-1 text-[11px] font-mono text-emerald-300">
              <Radio className="h-3 w-3" />
              {integrations?.supabase ? "Supabase 24/7" : sseConnected ? "Cloud Live" : "Ready"}
            </span>
            <button
              onClick={() => void fetchState()}
              className="inline-flex items-center gap-1.5 rounded-full bg-white text-[#0A0D14] px-3.5 py-1.5 text-xs font-bold hover:bg-blue-50 transition-colors"
            >
              <RefreshCw className="h-3 w-3" />
              <span className="hidden sm:inline">Sync</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Bento Grid + Right-Hand Dark AI Teammate Sidebar */}
      <main className="max-w-[1440px] mx-auto px-4 sm:px-6 py-8 grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 grid grid-cols-1 lg:grid-cols-2 gap-6 content-start">
          {/* Electric Blue Hero Executive Storyteller Card */}
          {state && (
            <div className="lg:col-span-2 hero-blue-card rounded-3xl p-6 text-white flex flex-wrap items-center justify-between gap-4">
              <div className="space-y-1.5 max-w-2xl">
                <div className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-[11px] font-mono">
                  <Sparkles className="h-3 w-3" /> 24/7 Autonomous Workspace
                </div>
                <h2 className="text-xl sm:text-2xl font-bold tracking-tight">
                  The workspace that ties your whole life, career & wealth together.
                </h2>
                <p className="text-xs sm:text-sm text-blue-100 leading-relaxed">
                  Recovery <strong className="text-white">{state.health.recovery_score}%</strong> • Hydration{" "}
                  <strong className="text-white">
                    {state.health.water_ml}/{state.health.water_target_ml}ml
                  </strong>{" "}
                  • <strong className="text-white">{interviewsCount}</strong> active interview(s) • Indian Portfolio{" "}
                  <strong className="text-white">₹{state.wealth.portfolio_value.toLocaleString("en-IN")}</strong>
                </p>
              </div>
              <button
                onClick={() => void handleChat("Give me my executive daily brief")}
                className="rounded-full bg-white text-blue-700 px-4 py-2 text-xs font-bold shadow-lg hover:bg-blue-50 transition-colors shrink-0"
              >
                Ask Orchestrator →
              </button>
            </div>
          )}

          {state ? (
            <>
              <AgentActivityChartWidget agents={agents} state={state} />
              <HealthWidget
                health={state.health}
                onUploadXml={handleUploadXml}
                onAddWater={handleAddWater}
                onSaveProfile={handleSaveProfile}
                onTriggerHydrationReminder={handleTriggerHydrationReminder}
                onOpenReport={handleOpenReport}
                onAskAgent={(p) => void handleChat(p)}
              />
              <WealthWidget
                wealth={state.wealth}
                proposals={state.pending_proposals}
                onResolveProposal={handleResolveProposal}
                onRefreshMarket={handleRefreshMarket}
                onAskAgent={(p) => void handleChat(p)}
              />
              <JobsKanbanWidget
                applications={state.jobs.applications}
                onMoveStage={handleMoveStage}
                onAddJob={handleAddJob}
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
            </div>
          )}
        </div>

        {/* Right Side: 24/7 Agent Swarm + Orchestrator Chat */}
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

      <ConnectServicesModal
        open={connectOpen}
        status={integrations}
        onClose={() => setConnectOpen(false)}
        onFlushDemo={handleFlushDemo}
      />
      <HealthReportModal report={activeReport} onClose={() => setActiveReport(null)} />
      <ToastBanner
        toasts={toasts}
        onDismiss={(id) => setToasts((prev) => prev.filter((t) => t.id !== id))}
      />
    </div>
  );
}
