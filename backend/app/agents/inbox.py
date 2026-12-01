from __future__ import annotations

from app.agents.base import AgentResponse, BaseAgent
from app.state.store import InboxMessage, utc_now_iso


HIGH_PRIORITY_DOMAINS = ("workday", "greenhouse", "lever", "ashby", "recruiting", "talent")


def classify_email(sender: str, subject: str, snippet: str) -> tuple[str, str]:
    text = f"{sender} {subject} {snippet}".lower()
    is_ats = any(k in text for k in ("workday", "greenhouse", "lever", "ashby", "application", "interview", "offer"))
    is_recruiter = any(k in text for k in ("recruiter", "recruiting", "talent", "hiring"))
    if is_ats:
        return "ATS_UPDATE", "HIGH"
    if is_recruiter:
        return "RECRUITER", "HIGH"
    if any(k in text for k in ("market", "earnings", "fed", "alpaca", "nvda", "spy")):
        return "MARKET_ALERT", "MEDIUM"
    return "GENERAL", "LOW"


class InboxAgent(BaseAgent):
    name = "Inbox & Triage Agent"
    domain = "inbox"

    async def ingest_email(self, sender: str, subject: str, snippet: str) -> InboxMessage:
        category, urgency = classify_email(sender, subject, snippet)
        msg = InboxMessage(
            sender=sender,
            subject=subject,
            snippet=snippet,
            category=category,  # type: ignore[arg-type]
            urgency=urgency,  # type: ignore[arg-type]
            received_at=utc_now_iso(),
            processed_by_job_tracker=False,
        )
        async with self.store._lock:
            self.store._state.inbox.messages.insert(0, msg)
            self.store._state.inbox.version_id += 1
        await self.store.log_event(self.name, "EMAIL_TRIAGED", f"[{urgency}] {subject}")
        await self.store.broadcast("inbox_updated", msg.model_dump())
        return msg

    async def handle(self, query: str) -> AgentResponse:
        snap = await self.store.snapshot()
        urgent = [m for m in snap.inbox.messages if m.urgency == "HIGH"]
        unprocessed = [m for m in urgent if not m.processed_by_job_tracker]

        lines = [f"- **[{m.category}]** `{m.sender}` — {m.subject}" for m in urgent[:5]]
        msg = (
            f"**Priority Inbox Triage:** Found **{len(urgent)} high-priority** messages "
            f"({len(unprocessed)} awaiting Job Tracker sync):\n" + ("\n".join(lines) if lines else "Inbox clear.")
        )
        await self.store.log_event(self.name, "INBOX_SCAN", f"{len(urgent)} urgent items surfaced")
        return AgentResponse(
            agent_name=self.name,
            domain=self.domain,
            message=msg,
            insights=[f"Urgent Emails: {len(urgent)}", f"Pending Kanban Sync: {len(unprocessed)}"],
        )
