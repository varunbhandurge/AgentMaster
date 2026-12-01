from __future__ import annotations

from app.agents.base import AgentResponse
from app.agents.career import CareerAgent
from app.agents.fitness import FitnessAgent
from app.agents.inbox import InboxAgent
from app.agents.jobs import JobsAgent
from app.agents.quant import QuantAgent
from app.state.store import StateStore


class GeneralOrchestrator:
    """Routes user intent to specialized domain agents and synthesizes cross-domain responses."""

    def __init__(self, state_store: StateStore) -> None:
        self.store = state_store
        self.fitness = FitnessAgent(state_store)
        self.career = CareerAgent(state_store)
        self.inbox = InboxAgent(state_store)
        self.jobs = JobsAgent(state_store)
        self.quant = QuantAgent(state_store)

    def _route_domain(self, message: str) -> str:
        m = message.lower()
        if any(k in m for k in ("workout", "meal", "macro", "protein", "sleep", "hrv", "health", "diet", "apple watch")):
            return "health"
        if any(k in m for k in ("inbox", "email", "gmail", "imap", "workday", "urgent", "triage")):
            return "inbox"
        if any(k in m for k in ("job", "kanban", "interview", "application", "offer", "funnel", "ats")):
            return "jobs"
        if any(k in m for k in ("career", "vibecod", "portfolio", "github", "tam", "business analyst", "project idea")):
            return "career"
        if any(k in m for k in ("stock", "market", "trade", "rebalance", "nvda", "msft", "spy", "alpaca", "rsi", "portfolio")):
            return "wealth"
        return "orchestrator"

    async def handle_chat(self, message: str) -> AgentResponse:
        domain = self._route_domain(message)

        if domain == "health":
            return await self.fitness.handle(message)
        if domain == "inbox":
            return await self.inbox.handle(message)
        if domain == "jobs":
            return await self.jobs.handle(message)
        if domain == "career":
            return await self.career.handle(message)
        if domain == "wealth":
            return await self.quant.handle(message)

        # Cross-domain executive brief when user asks a general question
        snap = await self.store.snapshot()
        interviews = sum(1 for a in snap.jobs.applications if a.stage == "Interview")
        urgent_emails = sum(1 for m in snap.inbox.messages if m.urgency == "HIGH")
        pending_props = sum(1 for p in snap.pending_proposals if p.status == "PENDING")

        brief = (
            "**Executive Swarm Brief:**\n"
            f"- **Health:** Recovery `{snap.health.recovery_score}%` | Sleep `{snap.health.sleep_hours}h` | {snap.health.training_readiness}\n"
            f"- **Career & Jobs:** `{interviews}` active interview(s) | `{urgent_emails}` urgent inbox item(s) | Quest: *{snap.career.daily_quest_title}*\n"
            f"- **Wealth:** Portfolio `${snap.wealth.portfolio_value:,.2f}` (`{snap.wealth.day_pnl_pct:+.2f}%`) | `{pending_props}` pending HITL proposal(s)\n\n"
            "Ask me about your **macros/workouts**, **urgent emails/Kanban**, **vibecoding quest**, or **market trades**."
        )
        await self.store.log_event("General Orchestrator Agent", "EXECUTIVE_BRIEF", "Synthesized cross-domain state")
        return AgentResponse(
            agent_name="General Orchestrator Agent",
            domain="orchestrator",
            message=brief,
            insights=[
                f"Recovery: {snap.health.recovery_score}%",
                f"Active Interviews: {interviews}",
                f"Pending Approvals: {pending_props}",
            ],
        )
