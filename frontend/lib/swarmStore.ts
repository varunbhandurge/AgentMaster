import {
  isSupabaseConfigured,
  loadStateFromSupabase,
  saveAgentsToSupabase,
  saveStateToSupabase,
} from "./supabase";
import type {
  ActionProposal,
  AgentLifecycleRecord,
  AgentResponse,
  HealthReport,
  InboxMessage,
  JobApplication,
  JobStage,
  SleepDecision,
  UserContextState,
  WatchlistAsset,
} from "./types";

const nowIso = () => new Date().toISOString();

function createInitialState(): UserContextState {
  return {
    health: {
      version_id: 1,
      recovery_score: 84,
      resting_hr_bpm: 54,
      hrv_ms: 68,
      sleep_hours: 7.6,
      sleep_quality: "Optimal",
      active_calories: 520,
      body_weight_kg: 76,
      workouts_summary: "Push/Pull Hypertrophy (45m)",
      medical_notes: "",
      water_ml: 1750,
      water_target_ml: 3500,
      training_readiness: "High Volume — Push/Pull Hypertrophy",
      meal_plan_note: "Post-workout: 180g tandoori chicken / paneer, 150g basmati rice, dal + cucumber salad.",
      reminders: [
        { id: "rem-1", title: "Drink 500ml electrolytes + water", time_ist: "16:30 IST", category: "HYDRATION", done: true },
        { id: "rem-2", title: "High-protein dinner (45g P)", time_ist: "20:30 IST", category: "MEAL", done: false },
        { id: "rem-3", title: "Wind-down & Apple Watch Sleep Mode", time_ist: "22:45 IST", category: "SLEEP", done: false },
      ],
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
          next_action: "System Architecture Round — Thu 2:00 PM IST",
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
          company: "Razorpay",
          role: "Senior Solutions BA",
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
          snippet: "Hi Varun, your technical architecture panel is confirmed for Thursday at 2:00 PM IST...",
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
        "Create a Next.js + Supabase case-study widget demonstrating how a TAM diagnoses API latency spikes and presents ROI to enterprise stakeholders.",
      portfolio_repo: "varunbhandurge/AgentMaster",
    },
    wealth: {
      version_id: 1,
      portfolio_value: 1485000.0,
      day_pnl_pct: 1.38,
      cash_available: 245000.0,
      mode: "PAPER_ADVISORY",
      watchlist: [
        {
          symbol: "RELIANCE.NS",
          name: "Reliance Industries",
          segment: "EQUITY",
          exchange: "NSE",
          price: 1294.5,
          change_pct: 1.45,
          rsi_14: 58.2,
          sentiment: "BULLISH",
          signal: "Breakout above 20-DMA — Accumulate",
        },
        {
          symbol: "TCS.NS",
          name: "Tata Consultancy Services",
          segment: "EQUITY",
          exchange: "NSE",
          price: 4182.0,
          change_pct: 0.72,
          rsi_14: 54.6,
          sentiment: "BULLISH",
          signal: "IT Momentum — Hold / Trail SL ₹4,090",
        },
        {
          symbol: "GOLDM",
          name: "Gold Mini (MCX)",
          segment: "COMMODITY",
          exchange: "MCX",
          price: 76420.0,
          change_pct: 0.88,
          rsi_14: 63.1,
          sentiment: "BULLISH",
          signal: "Safe-haven bid — Buy on dips near ₹75,900",
          fno_meta: "Lot: 100g • Expiry: 05 Dec",
        },
        {
          symbol: "CRUDEOIL",
          name: "Crude Oil (MCX)",
          segment: "COMMODITY",
          exchange: "MCX",
          price: 5845.0,
          change_pct: -0.94,
          rsi_14: 43.5,
          sentiment: "BEARISH",
          signal: "Resistance at ₹5,960 — Short/Avoid",
          fno_meta: "Lot: 100 bbl • Inventory Watch",
        },
        {
          symbol: "NIFTY 24500 CE",
          name: "NIFTY Weekly Call",
          segment: "FNO",
          exchange: "NFO",
          price: 142.8,
          change_pct: 18.4,
          rsi_14: 64.0,
          sentiment: "BULLISH",
          signal: "Bull Call Spread w/ 24700 CE — Max Risk ₹6,200",
          fno_meta: "OI: 42.1L • IV: 13.8% • Delta: 0.44",
        },
        {
          symbol: "BANKNIFTY 52000 PE",
          name: "BANKNIFTY Put Hedge",
          segment: "FNO",
          exchange: "NFO",
          price: 196.5,
          change_pct: -6.2,
          rsi_14: 41.2,
          sentiment: "NEUTRAL",
          signal: "Short Strangle / Hedge against RBI policy vol",
          fno_meta: "OI: 28.4L • IV: 15.1% • Delta: -0.32",
        },
      ],
    },
    pending_proposals: [
      {
        id: "prop-1",
        agent: "Quantitative Market Analysis Agent",
        action_type: "PLACE_ORDER",
        title: "NSE/NFO: NIFTY 24500-24700 Bull Call Spread (Paper)",
        summary: "TradeBuddy Quant: PCR 1.24, India VIX 13.8. Buy 1 Lot NIFTY 24500 CE @ ₹142.8, Sell 1 Lot 24700 CE @ ₹64.2.",
        payload: { exchange: "NFO", symbol: "NIFTY 24500 CE", side: "buy", qty: 25, order_type: "limit", limit_price: 142.8 },
        status: "PENDING",
        created_at: nowIso(),
      },
    ],
    audit_log: [],
  };
}

function createEmptyCleanState(): UserContextState {
  return {
    health: {
      version_id: 1,
      recovery_score: 0,
      resting_hr_bpm: 0,
      hrv_ms: 0,
      sleep_hours: 0,
      sleep_quality: "Awaiting Apple Health Sync",
      active_calories: 0,
      body_weight_kg: 0,
      workouts_summary: "No workouts synced yet",
      medical_notes: "",
      water_ml: 0,
      water_target_ml: 3500,
      training_readiness: "Upload Apple Health XML or connect iOS Shortcut",
      meal_plan_note: "No telemetry synced yet. Log water, weight, or medical notes.",
      reminders: [],
      macros: { calories_current: 0, calories_target: 2300, protein_g: 0, protein_target_g: 180, carbs_g: 0, carbs_target_g: 220, fat_g: 0, fat_target_g: 65 },
      last_synced_at: nowIso(),
    },
    jobs: { version_id: 1, applications: [] },
    inbox: { version_id: 1, messages: [] },
    career: {
      version_id: 1,
      target_role: "Senior BA / Technical Account Manager",
      readiness_pct: 0,
      github_streak_days: 0,
      daily_quest_title: "Connect GitHub / Ask Career Agent for Today's Quest",
      daily_quest_brief: "Use the Orchestrator Chat to generate your Senior BA / TAM project.",
      portfolio_repo: "varunbhandurge/AgentMaster",
    },
    wealth: {
      version_id: 1,
      portfolio_value: 0,
      day_pnl_pct: 0,
      cash_available: 0,
      mode: "PAPER_ADVISORY",
      watchlist: [
        { symbol: "^NSEI", name: "NIFTY 50 Index", segment: "FNO", exchange: "NSE", price: 0, change_pct: 0, rsi_14: 0, sentiment: "NEUTRAL", signal: "Live Yahoo Finance India Feed" },
        { symbol: "^NSEBANK", name: "BANK NIFTY Index", segment: "FNO", exchange: "NSE", price: 0, change_pct: 0, rsi_14: 0, sentiment: "NEUTRAL", signal: "Live Yahoo Finance India Feed" },
        { symbol: "RELIANCE.NS", name: "Reliance Industries", segment: "EQUITY", exchange: "NSE", price: 0, change_pct: 0, rsi_14: 0, sentiment: "NEUTRAL", signal: "Live NSE Feed" },
        { symbol: "TCS.NS", name: "Tata Consultancy Services", segment: "EQUITY", exchange: "NSE", price: 0, change_pct: 0, rsi_14: 0, sentiment: "NEUTRAL", signal: "Live NSE Feed" },
        { symbol: "GC=F", name: "Gold Futures (MCX Proxy)", segment: "COMMODITY", exchange: "MCX", price: 0, change_pct: 0, rsi_14: 0, sentiment: "NEUTRAL", signal: "Live Commodity Feed" },
        { symbol: "CL=F", name: "Crude Oil Futures (MCX Proxy)", segment: "COMMODITY", exchange: "MCX", price: 0, change_pct: 0, rsi_14: 0, sentiment: "NEUTRAL", signal: "Live Commodity Feed" },
      ],
    },
    pending_proposals: [],
    audit_log: [],
  };
}

async function callPrivateAI(prompt: string, anonymizedContext: string): Promise<string | null> {
  // 1. Optional 100% local/private Ollama endpoint
  const ollamaUrl = process.env.OLLAMA_BASE_URL;
  if (ollamaUrl) {
    try {
      const res = await fetch(`${ollamaUrl}/api/generate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: process.env.OLLAMA_MODEL || "llama3.1",
          prompt: `${anonymizedContext}\n\nRequest: ${prompt}`,
          stream: false,
        }),
      });
      if (res.ok) {
        const data = (await res.json()) as { response?: string };
        if (data.response) return data.response;
      }
    } catch {
      // fallback to Gemini if configured
    }
  }

  // 2. Gemini API (Paid tier = zero training on user data; no PII sent)
  const apiKey = process.env.GEMINI_API_KEY || process.env.LLM_API_KEY;
  if (!apiKey) return null;
  try {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ role: "user", parts: [{ text: `${anonymizedContext}\n\nRequest: ${prompt}` }] }],
          generationConfig: { temperature: 0.4, maxOutputTokens: 500 },
        }),
      },
    );
    if (!res.ok) return null;
    const data = (await res.json()) as { candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }> };
    return data.candidates?.[0]?.content?.parts?.[0]?.text ?? null;
  } catch {
    return null;
  }
}

class SwarmMemoryStore {
  state: UserContextState = createEmptyCleanState();
  initializedFromDb = false;
  quotesFetched = false;

  agents: AgentLifecycleRecord[] = [
    { agent_id: "orchestrator", agent_name: "General Orchestrator Agent", domain: "orchestrator", status: "ACTIVE", queue_depth: 0, idle_seconds: 0, idle_threshold_seconds: 86400, last_heartbeat_at: nowIso(), sleep_reason: null },
    { agent_id: "fitness", agent_name: "Fitness & Diet Curator Agent", domain: "health", status: "ACTIVE", queue_depth: 0, idle_seconds: 15, idle_threshold_seconds: 180, last_heartbeat_at: nowIso(), sleep_reason: null },
    { agent_id: "career", agent_name: "Career & Portfolio Agent", domain: "career", status: "ACTIVE", queue_depth: 0, idle_seconds: 20, idle_threshold_seconds: 240, last_heartbeat_at: nowIso(), sleep_reason: null },
    { agent_id: "inbox", agent_name: "Inbox & Triage Agent", domain: "inbox", status: "ACTIVE", queue_depth: 1, idle_seconds: 0, idle_threshold_seconds: 120, last_heartbeat_at: nowIso(), sleep_reason: null },
    { agent_id: "jobs", agent_name: "Job Application Tracker Agent", domain: "jobs", status: "ACTIVE", queue_depth: 0, idle_seconds: 10, idle_threshold_seconds: 180, last_heartbeat_at: nowIso(), sleep_reason: null },
    { agent_id: "quant", agent_name: "Quantitative Market Analysis Agent", domain: "wealth", status: "ACTIVE", queue_depth: 0, idle_seconds: 5, idle_threshold_seconds: 150, last_heartbeat_at: nowIso(), sleep_reason: null },
  ];

  async ensureHydrated() {
    if (!this.initializedFromDb && isSupabaseConfigured()) {
      const remote = await loadStateFromSupabase();
      if (remote) this.state = remote;
      this.initializedFromDb = true;
    }
    if (!this.quotesFetched) {
      this.quotesFetched = true;
      await this.refreshIndianMarketQuotes();
    }
  }

  async persist() {
    if (isSupabaseConfigured()) {
      await Promise.all([saveStateToSupabase(this.state), saveAgentsToSupabase(this.agents)]);
    }
  }

  touchAgent(agentId: string) {
    const rec = this.agents.find((a) => a.agent_id === agentId);
    if (rec) {
      rec.status = "ACTIVE";
      rec.idle_seconds = 0;
      rec.sleep_reason = null;
      rec.last_heartbeat_at = nowIso();
    }
  }

  async refreshIndianMarketQuotes(): Promise<WatchlistAsset[]> {
    this.touchAgent("quant");
    await Promise.all(
      this.state.wealth.watchlist.map(async (asset) => {
        try {
          const res = await fetch(`https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(asset.symbol)}?range=5d&interval=1d`, {
            cache: "no-store",
            headers: { "User-Agent": "Mozilla/5.0" },
          });
          if (!res.ok) return;
          const json = (await res.json()) as {
            chart?: { result?: Array<{ meta?: { regularMarketPrice?: number; chartPreviousClose?: number } }> };
          };
          const meta = json.chart?.result?.[0]?.meta;
          if (meta?.regularMarketPrice) {
            const prev = meta.chartPreviousClose ?? meta.regularMarketPrice;
            asset.price = Number(meta.regularMarketPrice.toFixed(2));
            asset.change_pct = Number((((asset.price - prev) / prev) * 100).toFixed(2));
            asset.sentiment = asset.change_pct > 0.3 ? "BULLISH" : asset.change_pct < -0.3 ? "BEARISH" : "NEUTRAL";
          }
        } catch {
          // retain last known quote
        }
      }),
    );
    await this.persist();
    return this.state.wealth.watchlist;
  }

  async addJobApplication(company: string, role: string, stage: JobStage = "Applied", source = "Manual") {
    this.touchAgent("jobs");
    const job: JobApplication = {
      id: `job-${Date.now().toString(36)}`,
      company,
      role,
      stage,
      source,
      updated_at: nowIso(),
      next_action: "Added by user",
    };
    this.state.jobs.applications.unshift(job);
    await this.persist();
    return job;
  }

  async addWater(ml: number) {
    this.touchAgent("fitness");
    this.state.health.water_ml = Math.max(0, this.state.health.water_ml + ml);
    this.state.health.last_synced_at = nowIso();
    await this.persist();
    return this.state.health;
  }

  async sendTelegram(text: string): Promise<boolean> {
    const tgToken = process.env.TELEGRAM_BOT_TOKEN;
    const tgChat = process.env.TELEGRAM_CHAT_ID;
    if (!tgToken || !tgChat) return false;
    try {
      const res = await fetch(`https://api.telegram.org/bot${tgToken}/sendMessage`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ chat_id: tgChat, text }),
      });
      return res.ok;
    } catch {
      return false;
    }
  }

  async updateHealthProfile(patch: Partial<{
    body_weight_kg: number;
    workouts_summary: string;
    medical_notes: string;
    resting_hr_bpm: number;
    hrv_ms: number;
    sleep_hours: number;
    active_calories: number;
    water_target_ml: number;
  }>) {
    this.touchAgent("fitness");
    const h = this.state.health;
    if (typeof patch.body_weight_kg === "number") h.body_weight_kg = patch.body_weight_kg;
    if (typeof patch.workouts_summary === "string") h.workouts_summary = patch.workouts_summary;
    if (typeof patch.medical_notes === "string") h.medical_notes = patch.medical_notes;
    if (typeof patch.resting_hr_bpm === "number") h.resting_hr_bpm = patch.resting_hr_bpm;
    if (typeof patch.hrv_ms === "number") h.hrv_ms = patch.hrv_ms;
    if (typeof patch.sleep_hours === "number") {
      h.sleep_hours = patch.sleep_hours;
      h.sleep_quality = patch.sleep_hours >= 7.2 ? "Optimal" : "Moderate";
    }
    if (typeof patch.active_calories === "number") h.active_calories = patch.active_calories;
    if (typeof patch.water_target_ml === "number") h.water_target_ml = patch.water_target_ml;

    if (h.hrv_ms > 0 || h.sleep_hours > 0) {
      const hrvComp = Math.min(50, Math.max(15, Math.round(h.hrv_ms * 0.7)));
      const sleepComp = Math.min(50, Math.max(15, Math.round((h.sleep_hours / 8) * 50)));
      h.recovery_score = Math.min(100, hrvComp + sleepComp);
    }
    h.last_synced_at = nowIso();
    await this.persist();
    return h;
  }

  async generateHealthReport(period: "eod" | "monthly" | "quarterly"): Promise<HealthReport> {
    this.touchAgent("fitness");
    const h = this.state.health;
    const hydrationPct = h.water_target_ml ? Math.round((h.water_ml / h.water_target_ml) * 100) : 0;
    const proteinPct = h.macros.protein_target_g ? Math.round((h.macros.protein_g / h.macros.protein_target_g) * 100) : 0;
    const titleMap = {
      eod: "End-of-Day (EOD) Health & Recovery Report",
      monthly: "Monthly Biometric & Nutrition Trend Report",
      quarterly: "Quarterly Metabolic & Performance Review",
    };
    const highlights = [
      `Recovery Score: ${h.recovery_score}% (${h.sleep_quality})`,
      `Body Weight: ${h.body_weight_kg || "Unset"} kg | Sleep: ${h.sleep_hours}h | HRV: ${h.hrv_ms}ms | RHR: ${h.resting_hr_bpm} bpm`,
      `Workouts: ${h.workouts_summary}`,
      `Hydration: ${h.water_ml}ml / ${h.water_target_ml}ml (${hydrationPct}%)`,
      `Protein Compliance: ${h.macros.protein_g}g / ${h.macros.protein_target_g}g (${proteinPct}%)`,
      ...(h.medical_notes ? [`Medical Notes: ${h.medical_notes}`] : []),
    ];

    const aiSummary = await callPrivateAI(
      `Generate a concise ${period.toUpperCase()} health, workout, hydration & Indian diet report based on anonymized metrics: ${highlights.join("; ")}.`,
      "You are the Fitness & Diet Curator Agent. Analyze anonymized biometrics, body weight, workouts, sleep, water intake, and medical markers only. Give actionable, concise bullet points.",
    );

    const summary_markdown =
      aiSummary ??
      `### ${titleMap[period]}\n` +
        highlights.map((x) => `- ${x}`).join("\n") +
        `\n\n**Curator Recommendation:** ${
          hydrationPct < 80
            ? "Increase water intake by 500ml before 21:00 IST."
            : "Hydration on track."
        } ${h.meal_plan_note}`;

    const sentTg = await this.sendTelegram(summary_markdown);
    const delivered_via = sentTg
      ? "Telegram Bot"
      : "Dashboard Preview (Set TELEGRAM_BOT_TOKEN & TELEGRAM_CHAT_ID for auto-send)";

    return {
      period,
      title: titleMap[period],
      generated_at: nowIso(),
      delivered_via,
      highlights,
      summary_markdown,
    };
  }

  async routeChat(message: string): Promise<AgentResponse> {
    const m = message.toLowerCase();
    if (/workout|meal|macro|protein|sleep|hrv|health|diet|water|hydrat|apple watch/.test(m)) {
      this.touchAgent("fitness");
      const h = this.state.health;
      const remP = Math.max(0, h.macros.protein_target_g - h.macros.protein_g);
      const remK = Math.max(0, h.macros.calories_target - h.macros.calories_current);
      const remW = Math.max(0, h.water_target_ml - h.water_ml);
      const aiMsg = await callPrivateAI(
        message,
        `You are the Fitness & Diet Curator Agent. Anonymized metrics (no PII): Weight=${h.body_weight_kg}kg, Recovery=${h.recovery_score}%, HRV=${h.hrv_ms}ms, Sleep=${h.sleep_hours}h, Workouts="${h.workouts_summary}", MedicalNotes="${h.medical_notes || "None"}", Remaining kcal=${remK}, Remaining protein=${remP}g, Remaining water=${remW}ml. Prefer Indian/high-protein meal options.`,
      );
      return {
        agent_name: "Fitness & Diet Curator Agent",
        domain: "health",
        message:
          aiMsg ??
          `**Fitness & Diet Plan:** Recovery **${h.recovery_score}%** | Water left **${remW}ml** | Remaining **${remK} kcal** & **${remP}g protein**. Recommended Indian dinner: 200g tandoori chicken or paneer bhurji, 2 phulkas / 120g jeera rice, cucumber raita.`,
        insights: [`Recovery: ${h.recovery_score}%`, `Protein Left: ${remP}g`, `Water Left: ${remW}ml`],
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
        message:
          urgent.length > 0
            ? `**Priority Inbox Triage:** Found **${urgent.length} high-priority** messages:\n` +
              urgent.slice(0, 4).map((x) => `- **[${x.category}]** \`${x.sender}\` — ${x.subject}`).join("\n")
            : "**Inbox Clear:** No urgent ATS or recruiter emails in queue.",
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
      if (synced.length) await this.persist();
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
        await this.persist();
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
    if (/stock|market|trade|rebalance|nifty|banknifty|reliance|tcs|gold|crude|mcx|fno|f&o|option|signal/.test(m)) {
      this.touchAgent("quant");
      const w = this.state.wealth;
      if (/rebalance|buy|trade|suggest|signal|option|fno/.test(m)) {
        const fno = w.watchlist.find((a) => a.segment === "FNO") ?? w.watchlist[0];
        if (!fno) {
          return {
            agent_name: "Quantitative Market Analysis Agent",
            domain: "wealth",
            message: "**No Watchlist Data:** Demo data was flushed. Add NSE/MCX/NFO symbols or connect Zerodha Kite/Yahoo Finance.",
            insights: ["Watchlist Empty"],
            proposal: null,
            state_updated: false,
          };
        }
        const proposal: ActionProposal = {
          id: `prop-${Date.now().toString(36)}`,
          agent: "Quantitative Market Analysis Agent",
          action_type: "PLACE_ORDER",
          title: `Indian ${fno.exchange}: ${fno.symbol} (${w.mode})`,
          summary: `TradeBuddy Quant: ${fno.signal}. Price ₹${fno.price.toLocaleString("en-IN")} | RSI ${fno.rsi_14}.`,
          payload: { exchange: fno.exchange, symbol: fno.symbol, side: "buy", qty: fno.segment === "FNO" ? 25 : 10, limit_price: fno.price },
          status: "PENDING",
          created_at: nowIso(),
        };
        this.state.pending_proposals.unshift(proposal);
        await this.persist();
        return {
          agent_name: "Quantitative Market Analysis Agent",
          domain: "wealth",
          message: `**Indian Market Signal (${fno.exchange}):** Staged **${fno.symbol} @ ₹${fno.price.toLocaleString("en-IN")}**. ${fno.signal}. Approve in the Wealth widget.`,
          insights: [`Portfolio: ₹${w.portfolio_value.toLocaleString("en-IN")}`, `${fno.exchange}: ${fno.sentiment}`],
          proposal,
          state_updated: true,
        };
      }
      return {
        agent_name: "Quantitative Market Analysis Agent",
        domain: "wealth",
        message: `**Indian Market Pulse (NSE/MCX/NFO):** Net Worth **₹${w.portfolio_value.toLocaleString("en-IN")}** (+${w.day_pnl_pct}% today) | Cash **₹${w.cash_available.toLocaleString("en-IN")}**.`,
        insights: [`Tracked: ${w.watchlist.length} Indian instruments`, `Mode: ${w.mode}`],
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
      message: `**Executive Swarm Brief:**\n- **Health:** Recovery \`${this.state.health.recovery_score}%\` | Water \`${this.state.health.water_ml}/${this.state.health.water_target_ml}ml\`\n- **Career & Jobs:** \`${interviews}\` active interview(s) | Quest: *${this.state.career.daily_quest_title}*\n- **Indian Wealth:** \`₹${this.state.wealth.portfolio_value.toLocaleString("en-IN")}\` | \`${pending}\` pending approval(s)`,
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

  async ingestEmail(sender: string, subject: string, snippet: string) {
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
    await this.persist();
    return { email: msg, synced_jobs: synced };
  }

  async resolveSleep(agentId: string, decision: SleepDecision) {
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
    await this.persist();
    return rec;
  }

  async flushDemoData() {
    this.state = createEmptyCleanState();
    await this.persist();
    return this.state;
  }
}

const globalForSwarm = globalThis as unknown as { swarmStore?: SwarmMemoryStore };
export const swarmStore = globalForSwarm.swarmStore ?? new SwarmMemoryStore();
if (!globalForSwarm.swarmStore) globalForSwarm.swarmStore = swarmStore;
