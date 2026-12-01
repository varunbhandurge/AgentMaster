import type {
  ActionProposal,
  AgentLifecycleRecord,
  AgentResponse,
  InboxMessage,
  JobApplication,
  JobStage,
  SleepDecision,
  UserContextState,
} from "./types";

const nowIso = () => new Date().toISOString();

class SwarmMemoryStore {
  state: UserContextState = {
    health: {
      version_id: 1,
      recovery_score: 84,
      resting_hr_bpm: 54,
      hrv_ms: 68,
      sleep_hours: 7.6,
      sleep_quality: "Optimal",
      active_calories: 520,
      training_readiness: "High Volume — Push/Pull Hypertrophy",
      meal_plan_note: "High-protein post-workout bowl (+40g whey/oats) to hit 185g target.",
      macros: {
        calories_current: 1650,
        calories_target: 2350,
        protein_g: 148,
        protein_target_g: 185,
        carbs_g: 160,
        carbs_target_g: 230,
        fat_g: 46,
        fat_target_g: 70,
      },
      last_synced_at: nowIso(),
    },
    jobs: {
      version_id: 1,
      applications: [
        {
          id: "job-1",
          company: "Databricks",
          role: "Senior Technical Account Manager",
          stage: "Interview",
          source: "Greenhouse",
          updated_at: nowIso(),
          next_action: "System Architecture Round — Thu 2:00 PM",
        },
        {
          id: "job-2",
          company: "Snowflake",
          role: "Senior Business Analyst, GTM",
          stage: "Screening",
          source: "Workday",
          updated_at: nowIso(),
          next_action: "Recruiter Call Scheduled",
        },
        {
          id: "job-3",
          company: "Vercel",
          role: "Technical Account Manager",
          stage: "Applied",
          source: "Ashby",
          updated_at: nowIso(),
          next_action: "Awaiting ATS Review",
        },
        {
          id: "job-4",
          company: "Stripe",
          role: "Senior Solutions Analyst",
          stage: "Offer",
          source: "Lever",
          updated_at: nowIso(),
          next_action: "Review Comp Package",
        },
      ],
    },
    inbox: {
      version_id: 1,
      messages: [
        {
          id: "msg-1",
          sender: "talent@databricks.com",
          subject: "Interview Confirmation: Senior Technical Account Manager",
          snippet: "Hi Varun, your technical architecture panel is confirmed for Thursday at 2:00 PM...",
          category: "ATS_UPDATE",
          urgency: "HIGH",
          received_at: nowIso(),
          processed_by_job_tracker: true,
        },
        {
          id: "msg-2",
          sender: "no-reply@myworkday.com",
          subject: "Snowflake Application Update — Recruiter Screen",
          snippet: "Thank you for applying to Senior Business Analyst. A recruiter would like to connect...",
          category: "ATS_UPDATE",
          urgency: "HIGH",
          received_at: nowIso(),
          processed_by_job_tracker: true,
        },
        {
          id: "msg-3",
          sender: "recruiting@anthropic-partner.io",
          subject: "Urgent: Technical Account Manager Role (AI Platform)",
          snippet: "Saw your portfolio and TradeBuddy repo. Are you free for a 15-min intro this week?",
          category: "RECRUITER",
          urgency: "HIGH",
          received_at: nowIso(),
          processed_by_job_tracker: false,
        },
      ],
    },
    career: {
      version_id: 1,
      target_role: "Senior BA / Technical Account Manager",
      readiness_pct: 78,
      github_streak_days: 12,
      daily_quest_title: "Build an Executive SLA & Usage Telemetry Dashboard",
      daily_quest_brief:
        "Create a Next.js + SQLite case-study widget demonstrating how a TAM diagnoses API latency spikes and presents ROI to enterprise stakeholders.",
      portfolio_repo: "varun/tam-ai-portfolio",
    },
    wealth: {
      version_id: 1,
      portfolio_value: 148250.0,
      day_pnl_pct: 1.42,
      cash_available: 22400.0,
      mode: "PAPER_ADVISORY",
      watchlist: [
        { symbol: "NVDA", price: 138.4, change_pct: 2.15, rsi_14: 61.4, sentiment: "BULLISH", signal: "Momentum Breakout — Trail Stop" },
        { symbol: "MSFT", price: 428.9, change_pct: 0.68, rsi_14: 53.2, sentiment: "BULLISH", signal: "Accumulate on Pullback to 422" },
        { symbol: "SPY", price: 598.15, change_pct: 0.41, rsi_14: 58.0, sentiment: "NEUTRAL", signal: "Core Index — Target Weight 45%" },
        { symbol: "TSLA", price: 342.1, change_pct: -1.35, rsi_14: 44.8, sentiment: "BEARISH", signal: "High Volatility — Wait for Support" },
      ],
    },
    pending_proposals: [
      {
        id: "prop-1",
        agent: "Quantitative Market Analysis Agent",
        action_type: "PLACE_ORDER",
        title: "Rebalance: Buy 10 Shares MSFT (Paper)",
        summary: "FinGPT sentiment +0.74, RSI 53.2. Uses $4,289 from cash reserve to bring Tech allocation to target.",
        payload: { symbol: "MSFT", side: "buy", qty: 10, order_type: "limit", limit_price: 428.9 },
        status: "PENDING",
        created_at: nowIso(),
      },
    ],
    audit_log: [],
  };

  agents: AgentLifecycleRecord[] = [
    { agent_id: "orchestrator", agent_name: "General Orchestrator Agent", domain: "orchestrator", status: "ACTIVE", queue_depth: 0, idle_seconds: 0, idle_threshold_seconds: 86400, last_heartbeat_at: nowIso(), sleep_reason: null },
    { agent_id: "fitness", agent_name: "Fitness & Diet Curator Agent", domain: "health", status: "ACTIVE", queue_depth: 0, idle_seconds: 15, idle_threshold_seconds: 180, last_heartbeat_at: nowIso(), sleep_reason: null },
    { agent_id: "career", agent_name: "Career & Portfolio Agent", domain: "career", status: "ACTIVE", queue_depth: 0, idle_seconds: 20, idle_threshold_seconds: 240, last_heartbeat_at: nowIso(), sleep_reason: null },
    { agent_id: "inbox", agent_name: "Inbox & Triage Agent", domain: "inbox", status: "ACTIVE", queue_depth: 1, idle_seconds: 0, idle_threshold_seconds: 120, last_heartbeat_at: nowIso(), sleep_reason: null },
    { agent_id: "jobs", agent_name: "Job Application Tracker Agent", domain: "jobs", status: "ACTIVE", queue_depth: 0, idle_seconds: 10, idle_threshold_seconds: 180, last_heartbeat_at: nowIso(), sleep_reason: null },
    { agent_id: "quant", agent_name: "Quantitative Market Analysis Agent", domain: "wealth", status: "ACTIVE", queue_depth: 0, idle_seconds: 5, idle_threshold_seconds: 150, last_heartbeat_at: nowIso(), sleep_reason: null },
  ];

  touchAgent(agentId: string) {
    const rec = this.agents.find((a) => a.agent_id === agentId);
    if (rec) {
      rec.status = "ACTIVE";
      rec.idle_seconds = 0;
      rec.sleep_reason = null;
      rec.last_heartbeat_at = nowIso();
    }
  }

  routeChat(message: string): AgentResponse {
    const m = message.toLowerCase();
    if (/workout|meal|macro|protein|sleep|hrv|health|diet|apple watch/.test(m)) {
      this.touchAgent("fitness");
      const h = this.state.health;
      const remP = Math.max(0, h.macros.protein_target_g - h.macros.protein_g);
      const remK = Math.max(0, h.macros.calories_target - h.macros.calories_current);
      return {
        agent_name: "Fitness & Diet Curator Agent",
        domain: "health",
        message: `**Fitness & Nutrition Brief:** Recovery **${h.recovery_score}%** (HRV \`${h.hrv_ms}ms\`, Sleep \`${h.sleep_hours}h\`). You have **${remK} kcal** and **${remP}g protein** remaining—recommended: 200g grilled salmon, 150g jasmine rice, roasted broccoli.`,
        insights: [`Recovery: ${h.recovery_score}%`, `Protein Left: ${remP}g`, h.training_readiness],
        proposal: null,
        state_updated: false,
      };
    }
    if (/inbox|email|gmail|imap|workday|urgent|triage/.test(m)) {
      this.touchAgent("inbox");
      const urgent = this.state.inbox.messages.filter((x) => x.urgency === "HIGH");
      return {
        agent_name: "Inbox & Triage Agent",
        domain: "inbox",
        message: `**Priority Inbox Triage:** Found **${urgent.length} high-priority** messages:\n` + urgent.slice(0, 4).map((x) => `- **[${x.category}]** \`${x.sender}\` — ${x.subject}`).join("\n"),
        insights: [`Urgent: ${urgent.length}`, `Unsynced: ${urgent.filter((x) => !x.processed_by_job_tracker).length}`],
        proposal: null,
        state_updated: false,
      };
    }
    if (/job|kanban|interview|application|offer|funnel|ats|sync/.test(m)) {
      this.touchAgent("jobs");
      const synced = this.syncJobsFromInbox();
      const apps = this.state.jobs.applications;
      const interviews = apps.filter((a) => a.stage === "Interview").length;
      return {
        agent_name: "Job Application Tracker Agent",
        domain: "jobs",
        message: `**Job Funnel Status:** Tracking **${apps.length}** applications (**${interviews}** active interviews).` + (synced.length ? ` Auto-synced **${synced.length}** update(s) from Inbox.` : ""),
        insights: [`Tracked: ${apps.length}`, `Interviews: ${interviews}`],
        proposal: null,
        state_updated: synced.length > 0,
      };
    }
    if (/career|vibecod|portfolio|github|tam|business analyst|project idea|push/.test(m)) {
      this.touchAgent("career");
      const c = this.state.career;
      if (/push|github|deploy|stage/.test(m)) {
        const proposal: ActionProposal = {
          id: `prop-${Date.now().toString(36)}`,
          agent: "Career & Portfolio Agent",
          action_type: "PUSH_GITHUB",
          title: `Push Portfolio Case Study to ${c.portfolio_repo}`,
          summary: `Scaffold '${c.daily_quest_title}' as an interactive Next.js case study and open a PR.`,
          payload: { repo: c.portfolio_repo, branch: "feat/sla-telemetry-case-study" },
          status: "PENDING",
          created_at: nowIso(),
        };
        this.state.pending_proposals.unshift(proposal);
        return {
          agent_name: "Career & Portfolio Agent",
          domain: "career",
          message: `**Portfolio PR Staged:** Prepared a GitHub PR proposal for \`${c.portfolio_repo}\`. Approve it in the proposal queue.`,
          insights: [`Target: ${c.target_role}`, `Streak: ${c.github_streak_days}d`],
          proposal,
          state_updated: true,
        };
      }
      return {
        agent_name: "Career & Portfolio Agent",
        domain: "career",
        message: `**Vibecoding Mentor (${c.target_role}):** Today's Quest is **${c.daily_quest_title}** — ${c.daily_quest_brief}`,
        insights: [`Readiness: ${c.readiness_pct}%`, `Streak: ${c.github_streak_days}d`],
        proposal: null,
        state_updated: false,
      };
    }
    if (/stock|market|trade|rebalance|nvda|msft|spy|alpaca|rsi|signal/.test(m)) {
      this.touchAgent("quant");
      const w = this.state.wealth;
      if (/rebalance|buy|trade|suggest|signal/.test(m)) {
        const target = w.watchlist[0];
        const proposal: ActionProposal = {
          id: `prop-${Date.now().toString(36)}`,
          agent: "Quantitative Market Analysis Agent",
          action_type: "PLACE_ORDER",
          title: `Paper Trade: Buy 5 Shares ${target.symbol}`,
          summary: `FinGPT/OSINT signal: ${target.sentiment} (RSI ${target.rsi_14}). Estimated notional: $${(target.price * 5).toFixed(2)}.`,
          payload: { symbol: target.symbol, side: "buy", qty: 5, order_type: "limit", limit_price: target.price },
          status: "PENDING",
          created_at: nowIso(),
        };
        this.state.pending_proposals.unshift(proposal);
        return {
          agent_name: "Quantitative Market Analysis Agent",
          domain: "wealth",
          message: `**Quant Proposal Generated (${w.mode}):** Staged limit buy for **5x ${target.symbol} @ $${target.price.toFixed(2)}**. Approve in the Wealth widget.`,
          insights: [`Portfolio: $${w.portfolio_value.toLocaleString()}`, `Signal: ${target.symbol} ${target.sentiment}`],
          proposal,
          state_updated: true,
        };
      }
      return {
        agent_name: "Quantitative Market Analysis Agent",
        domain: "wealth",
        message: `**Market Pulse:** Net Worth **$${w.portfolio_value.toLocaleString()}** (+${w.day_pnl_pct}% today) | Cash **$${w.cash_available.toLocaleString()}**.`,
        insights: [`Watchlist: ${w.watchlist.length} tickers`, `Mode: ${w.mode}`],
        proposal: null,
        state_updated: false,
      };
    }

    this.touchAgent("orchestrator");
    const interviews = this.state.jobs.applications.filter((a) => a.stage === "Interview").length;
    const pending = this.state.pending_proposals.filter((p) => p.status === "PENDING").length;
    return {
      agent_name: "General Orchestrator Agent",
      domain: "orchestrator",
      message: `**Executive Swarm Brief:**\n- **Health:** Recovery \`${this.state.health.recovery_score}%\` | Sleep \`${this.state.health.sleep_hours}h\`\n- **Career & Jobs:** \`${interviews}\` active interview(s) | Quest: *${this.state.career.daily_quest_title}*\n- **Wealth:** \`$${this.state.wealth.portfolio_value.toLocaleString()}\` | \`${pending}\` pending approval(s)`,
      insights: [`Recovery: ${this.state.health.recovery_score}%`, `Interviews: ${interviews}`, `Pending HITL: ${pending}`],
      proposal: null,
      state_updated: false,
    };
  }

  syncJobsFromInbox(): JobApplication[] {
    const synced: JobApplication[] = [];
    for (const msg of this.state.inbox.messages) {
      if ((msg.category === "ATS_UPDATE" || msg.category === "RECRUITER") && !msg.processed_by_job_tracker) {
        const domainMatch = msg.sender.match(/@([a-zA-Z0-9-]+)\./);
        const company = domainMatch ? domainMatch[1].charAt(0).toUpperCase() + domainMatch[1].slice(1) : "Target Co";
        const text = `${msg.subject} ${msg.snippet}`.toLowerCase();
        const stage: JobStage = text.includes("offer")
          ? "Offer"
          : text.includes("interview") || text.includes("panel")
            ? "Interview"
            : text.includes("screen") || text.includes("intro")
              ? "Screening"
              : "Applied";
        const app: JobApplication = {
          id: `job-${Date.now().toString(36)}`,
          company,
          role: "Technical Account Manager",
          stage,
          source: "Email Sync",
          updated_at: nowIso(),
          next_action: msg.subject.slice(0, 48),
        };
        this.state.jobs.applications.unshift(app);
        msg.processed_by_job_tracker = true;
        synced.push(app);
      }
    }
    return synced;
  }

  ingestEmail(sender: string, subject: string, snippet: string) {
    this.touchAgent("inbox");
    const t = `${sender} ${subject} ${snippet}`.toLowerCase();
    const category: InboxMessage["category"] = /workday|greenhouse|lever|ashby|interview|offer/.test(t)
      ? "ATS_UPDATE"
      : /recruiter|recruiting|talent/.test(t)
        ? "RECRUITER"
        : "GENERAL";
    const urgency: InboxMessage["urgency"] = category === "GENERAL" ? "LOW" : "HIGH";
    const msg: InboxMessage = {
      id: `msg-${Date.now().toString(36)}`,
      sender,
      subject,
      snippet,
      category,
      urgency,
      received_at: nowIso(),
      processed_by_job_tracker: false,
    };
    this.state.inbox.messages.unshift(msg);
    const synced = category !== "GENERAL" ? this.syncJobsFromInbox() : [];
    return { email: msg, synced_jobs: synced };
  }

  resolveSleep(agentId: string, decision: SleepDecision) {
    const rec = this.agents.find((a) => a.agent_id === agentId);
    if (!rec) return null;
    if (decision === "APPROVE_SLEEP" && agentId !== "orchestrator") {
      rec.status = "SLEEPING";
      rec.sleep_reason = "Approved by user — low-compute idle mode.";
    } else {
      rec.status = "ACTIVE";
      rec.idle_seconds = 0;
      rec.sleep_reason = null;
    }
    rec.last_heartbeat_at = nowIso();
    return rec;
  }
}

const globalForSwarm = globalThis as unknown as { swarmStore?: SwarmMemoryStore };
export const swarmStore = globalForSwarm.swarmStore ?? new SwarmMemoryStore();
if (!globalForSwarm.swarmStore) globalForSwarm.swarmStore = swarmStore;
