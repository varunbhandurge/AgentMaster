from __future__ import annotations

import asyncio
from datetime import datetime, timezone
from typing import Any, Literal
from uuid import uuid4

from pydantic import BaseModel, Field


def utc_now_iso() -> str:
    return datetime.now(timezone.utc).isoformat()


# --- Domain State Models ---

class MacroTargets(BaseModel):
    calories_current: int = 1650
    calories_target: int = 2350
    protein_g: int = 148
    protein_target_g: int = 185
    carbs_g: int = 160
    carbs_target_g: int = 230
    fat_g: int = 46
    fat_target_g: int = 70


class HealthState(BaseModel):
    version_id: int = 1
    recovery_score: int = 84
    resting_hr_bpm: int = 54
    hrv_ms: int = 68
    sleep_hours: float = 7.6
    sleep_quality: str = "Optimal"
    active_calories: int = 520
    training_readiness: str = "High Volume — Push/Pull Hypertrophy"
    meal_plan_note: str = "High-protein post-workout bowl (+40g whey/oats) to hit 185g target."
    macros: MacroTargets = Field(default_factory=MacroTargets)
    last_synced_at: str = Field(default_factory=utc_now_iso)


JobStage = Literal["Applied", "Screening", "Interview", "Offer", "Rejected"]


class JobApplication(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid4())[:8])
    company: str
    role: str
    stage: JobStage = "Applied"
    source: str = "Workday"
    updated_at: str = Field(default_factory=utc_now_iso)
    next_action: str = ""


class JobsState(BaseModel):
    version_id: int = 1
    applications: list[JobApplication] = Field(
        default_factory=lambda: [
            JobApplication(
                id="job-1",
                company="Databricks",
                role="Senior Technical Account Manager",
                stage="Interview",
                source="Greenhouse",
                next_action="System Architecture Round — Thu 2:00 PM",
            ),
            JobApplication(
                id="job-2",
                company="Snowflake",
                role="Senior Business Analyst, GTM",
                stage="Screening",
                source="Workday",
                next_action="Recruiter Call Scheduled",
            ),
            JobApplication(
                id="job-3",
                company="Vercel",
                role="Technical Account Manager",
                stage="Applied",
                source="Ashby",
                next_action="Awaiting ATS Review",
            ),
            JobApplication(
                id="job-4",
                company="Stripe",
                role="Senior Solutions Analyst",
                stage="Offer",
                source="Lever",
                next_action="Review Comp Package",
            ),
        ]
    )


class InboxMessage(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid4())[:8])
    sender: str
    subject: str
    snippet: str
    category: Literal["ATS_UPDATE", "RECRUITER", "MARKET_ALERT", "GENERAL"] = "GENERAL"
    urgency: Literal["HIGH", "MEDIUM", "LOW"] = "MEDIUM"
    received_at: str = Field(default_factory=utc_now_iso)
    processed_by_job_tracker: bool = False


class InboxState(BaseModel):
    version_id: int = 1
    messages: list[InboxMessage] = Field(
        default_factory=lambda: [
            InboxMessage(
                id="msg-1",
                sender="talent@databricks.com",
                subject="Interview Confirmation: Senior Technical Account Manager",
                snippet="Hi Varun, your technical architecture panel is confirmed for Thursday at 2:00 PM...",
                category="ATS_UPDATE",
                urgency="HIGH",
                processed_by_job_tracker=True,
            ),
            InboxMessage(
                id="msg-2",
                sender="no-reply@myworkday.com",
                subject="Snowflake Application Update — Recruiter Screen",
                snippet="Thank you for applying to Senior Business Analyst. A recruiter would like to connect...",
                category="ATS_UPDATE",
                urgency="HIGH",
                processed_by_job_tracker=True,
            ),
            InboxMessage(
                id="msg-3",
                sender="recruiting@anthropic-partner.io",
                subject="Urgent: Technical Account Manager Role (AI Platform)",
                snippet="Saw your portfolio and TradeBuddy repo. Are you free for a 15-min intro this week?",
                category="RECRUITER",
                urgency="HIGH",
                processed_by_job_tracker=False,
            ),
        ]
    )


class CareerState(BaseModel):
    version_id: int = 1
    target_role: str = "Senior BA / Technical Account Manager"
    readiness_pct: int = 78
    github_streak_days: int = 12
    daily_quest_title: str = "Build an Executive SLA & Usage Telemetry Dashboard"
    daily_quest_brief: str = (
        "Create a Next.js + SQLite case-study widget demonstrating how a TAM diagnoses "
        "API latency spikes and presents ROI to enterprise stakeholders."
    )
    portfolio_repo: str = "varun/tam-ai-portfolio"


class WatchlistAsset(BaseModel):
    symbol: str
    price: float
    change_pct: float
    rsi_14: float
    sentiment: Literal["BULLISH", "NEUTRAL", "BEARISH"]
    signal: str


class ActionProposal(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid4())[:8])
    agent: str
    action_type: Literal["PLACE_ORDER", "PUSH_GITHUB", "UPDATE_KANBAN", "SEND_EMAIL_REPLY"]
    title: str
    summary: str
    payload: dict[str, Any] = Field(default_factory=dict)
    status: Literal["PENDING", "APPROVED", "REJECTED"] = "PENDING"
    created_at: str = Field(default_factory=utc_now_iso)


class WealthState(BaseModel):
    version_id: int = 1
    portfolio_value: float = 148250.00
    day_pnl_pct: float = 1.42
    cash_available: float = 22400.00
    mode: Literal["PAPER_ADVISORY", "LIVE_GATED"] = "PAPER_ADVISORY"
    watchlist: list[WatchlistAsset] = Field(
        default_factory=lambda: [
            WatchlistAsset(
                symbol="NVDA",
                price=138.40,
                change_pct=2.15,
                rsi_14=61.4,
                sentiment="BULLISH",
                signal="Momentum Breakout — Hold / Trail Stop",
            ),
            WatchlistAsset(
                symbol="MSFT",
                price=428.90,
                change_pct=0.68,
                rsi_14=53.2,
                sentiment="BULLISH",
                signal="Accumulate on Pullback to 422",
            ),
            WatchlistAsset(
                symbol="SPY",
                price=598.15,
                change_pct=0.41,
                rsi_14=58.0,
                sentiment="NEUTRAL",
                signal="Core Index — Rebalance Weight 45%",
            ),
            WatchlistAsset(
                symbol="TSLA",
                price=342.10,
                change_pct=-1.35,
                rsi_14=44.8,
                sentiment="BEARISH",
                signal="High Volatility — Wait for Support",
            ),
        ]
    )


class UserContextState(BaseModel):
    health: HealthState = Field(default_factory=HealthState)
    jobs: JobsState = Field(default_factory=JobsState)
    inbox: InboxState = Field(default_factory=InboxState)
    career: CareerState = Field(default_factory=CareerState)
    wealth: WealthState = Field(default_factory=WealthState)
    pending_proposals: list[ActionProposal] = Field(
        default_factory=lambda: [
            ActionProposal(
                id="prop-1",
                agent="Quantitative Market Analysis Agent",
                action_type="PLACE_ORDER",
                title="Rebalance: Buy 10 Shares MSFT (Paper)",
                summary="FinGPT sentiment +0.74, RSI 53.2. Uses $4,289 from cash reserve to bring Tech allocation to target.",
                payload={"symbol": "MSFT", "side": "buy", "qty": 10, "order_type": "limit", "limit_price": 428.90},
            )
        ]
    )
    audit_log: list[dict[str, Any]] = Field(default_factory=list)


class StateStore:
    """Thread/async-safe centralized user state with domain write-isolation & SSE broadcast."""

    def __init__(self) -> None:
        self._state = UserContextState()
        self._lock = asyncio.Lock()
        self._subscribers: set[asyncio.Queue[dict[str, Any]]] = set()

    async def snapshot(self) -> UserContextState:
        async with self._lock:
            return self._state.model_copy(deep=True)

    def subscribe(self) -> asyncio.Queue[dict[str, Any]]:
        q: asyncio.Queue[dict[str, Any]] = asyncio.Queue(maxsize=100)
        self._subscribers.add(q)
        return q

    def unsubscribe(self, q: asyncio.Queue[dict[str, Any]]) -> None:
        self._subscribers.discard(q)

    async def broadcast(self, event_type: str, data: dict[str, Any]) -> None:
        payload = {"type": event_type, "timestamp": utc_now_iso(), "data": data}
        dead: list[asyncio.Queue[dict[str, Any]]] = []
        for q in self._subscribers:
            try:
                q.put_nowait(payload)
            except asyncio.QueueFull:
                dead.append(q)
        for q in dead:
            self._subscribers.discard(q)

    async def log_event(self, agent: str, action: str, detail: str) -> None:
        async with self._lock:
            self._state.audit_log.insert(
                0,
                {"id": str(uuid4())[:8], "agent": agent, "action": action, "detail": detail, "at": utc_now_iso()},
            )
            self._state.audit_log = self._state.audit_log[:50]

    async def add_proposal(self, proposal: ActionProposal) -> ActionProposal:
        async with self._lock:
            self._state.pending_proposals.insert(0, proposal)
        await self.broadcast("proposal_created", proposal.model_dump())
        return proposal

    async def resolve_proposal(self, proposal_id: str, decision: Literal["APPROVED", "REJECTED"]) -> ActionProposal | None:
        resolved: ActionProposal | None = None
        async with self._lock:
            for prop in self._state.pending_proposals:
                if prop.id == proposal_id and prop.status == "PENDING":
                    prop.status = decision
                    resolved = prop.model_copy(deep=True)
                    break
        if resolved:
            await self.log_event(resolved.agent, f"PROPOSAL_{decision}", resolved.title)
            await self.broadcast("proposal_resolved", resolved.model_dump())
        return resolved


store = StateStore()
