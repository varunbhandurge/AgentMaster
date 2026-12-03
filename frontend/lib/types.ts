export type JobStage = "Applied" | "Screening" | "Interview" | "Offer" | "Rejected";

export interface MacroTargets {
  calories_current: number;
  calories_target: number;
  protein_g: number;
  protein_target_g: number;
  carbs_g: number;
  carbs_target_g: number;
  fat_g: number;
  fat_target_g: number;
}

export interface HealthReminder {
  id: string;
  title: string;
  time_ist: string;
  category: "HYDRATION" | "MEAL" | "WORKOUT" | "SLEEP";
  done: boolean;
}

export interface HealthState {
  version_id: number;
  recovery_score: number;
  resting_hr_bpm: number;
  hrv_ms: number;
  sleep_hours: number;
  sleep_quality: string;
  active_calories: number;
  body_weight_kg: number;
  workouts_summary: string;
  medical_notes: string;
  water_ml: number;
  water_target_ml: number;
  training_readiness: string;
  meal_plan_note: string;
  reminders: HealthReminder[];
  macros: MacroTargets;
  last_synced_at: string;
}

export interface JobApplication {
  id: string;
  company: string;
  role: string;
  stage: JobStage;
  source: string;
  updated_at: string;
  next_action: string;
}

export interface InboxMessage {
  id: string;
  sender: string;
  subject: string;
  snippet: string;
  category: "ATS_UPDATE" | "RECRUITER" | "MARKET_ALERT" | "GENERAL";
  urgency: "HIGH" | "MEDIUM" | "LOW";
  received_at: string;
  processed_by_job_tracker: boolean;
}

export interface CareerState {
  version_id: number;
  target_role: string;
  readiness_pct: number;
  github_streak_days: number;
  daily_quest_title: string;
  daily_quest_brief: string;
  portfolio_repo: string;
}

export interface WatchlistAsset {
  symbol: string;
  name: string;
  segment: "EQUITY" | "COMMODITY" | "FNO";
  exchange: "NSE" | "MCX" | "NFO";
  price: number;
  change_pct: number;
  rsi_14: number;
  sentiment: "BULLISH" | "NEUTRAL" | "BEARISH";
  signal: string;
  fno_meta?: string;
}

export interface ActionProposal {
  id: string;
  agent: string;
  action_type: "PLACE_ORDER" | "PUSH_GITHUB" | "UPDATE_KANBAN" | "SEND_EMAIL_REPLY";
  title: string;
  summary: string;
  payload: Record<string, unknown>;
  status: "PENDING" | "APPROVED" | "REJECTED";
  created_at: string;
}

export interface WealthState {
  version_id: number;
  portfolio_value: number;
  day_pnl_pct: number;
  cash_available: number;
  mode: "PAPER_ADVISORY" | "LIVE_GATED";
  watchlist: WatchlistAsset[];
}

export interface UserContextState {
  health: HealthState;
  jobs: { version_id: number; applications: JobApplication[] };
  inbox: { version_id: number; messages: InboxMessage[] };
  career: CareerState;
  wealth: WealthState;
  pending_proposals: ActionProposal[];
  audit_log: Array<{ id: string; agent: string; action: string; detail: string; at: string }>;
}

export interface AgentResponse {
  agent_name: string;
  domain: string;
  message: string;
  insights: string[];
  proposal: ActionProposal | null;
  state_updated: boolean;
}

export type AgentRuntimeStatus = "ACTIVE" | "IDLE_PENDING_SLEEP" | "SLEEPING";
export type SleepDecision = "APPROVE_SLEEP" | "DENY_SLEEP" | "WAKE";

export interface AgentLifecycleRecord {
  agent_id: string;
  agent_name: string;
  domain: string;
  status: AgentRuntimeStatus;
  queue_depth: number;
  idle_seconds: number;
  idle_threshold_seconds: number;
  last_heartbeat_at: string;
  sleep_reason: string | null;
}

export interface HealthReport {
  period: "eod" | "monthly" | "quarterly";
  title: string;
  generated_at: string;
  delivered_via: string;
  highlights: string[];
  summary_markdown: string;
}

export interface IntegrationStatus {
  supabase: boolean;
  gemini_ai: boolean;
  telegram_notify: boolean;
  resend_email: boolean;
  indian_market_feed: string;
}
