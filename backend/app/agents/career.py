from __future__ import annotations

from app.agents.base import AgentResponse, BaseAgent
from app.state.store import ActionProposal


class CareerAgent(BaseAgent):
    name = "Career & Portfolio Agent"
    domain = "career"

    async def handle(self, query: str) -> AgentResponse:
        snap = await self.store.snapshot()
        c = snap.career
        q = query.lower()

        # Cross-domain awareness: adapt project complexity to recovery score
        recovery = snap.health.recovery_score
        scope_note = (
            "Recovery is high—ideal for a 90-minute deep-work architecture sprint."
            if recovery >= 75
            else "Recovery is moderate—scope today's vibecoding to a focused 30-minute UI polish."
        )

        proposal: ActionProposal | None = None
        if "push" in q or "github" in q or "deploy" in q or "portfolio" in q:
            proposal = ActionProposal(
                agent=self.name,
                action_type="PUSH_GITHUB",
                title=f"Push Portfolio Case Study to {c.portfolio_repo}",
                summary=f"Scaffold '{c.daily_quest_title}' as an interactive Next.js case study and open a PR.",
                payload={"repo": c.portfolio_repo, "branch": "feat/sla-telemetry-case-study"},
            )
            await self.store.add_proposal(proposal)
            msg = (
                f"**Portfolio Push Staged:** I've prepared a GitHub PR proposal for `{c.portfolio_repo}` "
                f"featuring *{c.daily_quest_title}*. Approve the proposal card to push."
            )
        else:
            msg = (
                f"**Vibecoding Mentor ({c.target_role} — {c.readiness_pct}% Ready):**\n"
                f"Today's Quest: **{c.daily_quest_title}** — {c.daily_quest_brief}\n\n"
                f"*{scope_note}*"
            )

        await self.store.log_event(self.name, "CAREER_GUIDANCE", c.daily_quest_title)
        return AgentResponse(
            agent_name=self.name,
            domain=self.domain,
            message=msg,
            insights=[
                f"Target: {c.target_role} ({c.readiness_pct}%)",
                f"GitHub Streak: {c.github_streak_days} days",
                scope_note,
            ],
            proposal=proposal,
        )
