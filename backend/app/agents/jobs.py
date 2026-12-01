from __future__ import annotations

import re
from app.agents.base import AgentResponse, BaseAgent
from app.state.store import JobApplication, JobStage, utc_now_iso


def infer_stage_from_text(text: str) -> JobStage:
    t = text.lower()
    if "offer" in t:
        return "Offer"
    if "interview" in t or "panel" in t or "schedule" in t:
        return "Interview"
    if "screen" in t or "intro" in t or "recruiter" in t or "connect" in t:
        return "Screening"
    if "unfortunately" in t or "not moving forward" in t or "rejected" in t:
        return "Rejected"
    return "Applied"


def infer_company_and_role(sender: str, subject: str) -> tuple[str, str]:
    # Lightweight heuristic modeled after varunsjobbot / JobSearchAgent patterns
    company_match = re.search(r"@([a-zA-Z0-9-]+)\.", sender)
    raw_company = company_match.group(1).capitalize() if company_match else "Unknown Co"
    if raw_company.lower() in ("myworkday", "greenhouse", "lever", "ashby", "gmail"):
        first_word = subject.split(" ")[0].strip(":-—")
        raw_company = first_word if len(first_word) > 2 else "Target Company"
    role = "Senior BA / TAM"
    if "account manager" in subject.lower():
        role = "Technical Account Manager"
    elif "business analyst" in subject.lower():
        role = "Senior Business Analyst"
    return raw_company, role


class JobsAgent(BaseAgent):
    name = "Job Application Tracker Agent"
    domain = "jobs"

    async def sync_from_inbox(self) -> list[JobApplication]:
        """Consumes unprocessed ATS/Recruiter emails and updates the Kanban board idempotently."""
        updated: list[JobApplication] = []
        async with self.store._lock:
            for msg in self.store._state.inbox.messages:
                if msg.category in ("ATS_UPDATE", "RECRUITER") and not msg.processed_by_job_tracker:
                    company, role = infer_company_and_role(msg.sender, msg.subject)
                    stage = infer_stage_from_text(f"{msg.subject} {msg.snippet}")
                    existing = next(
                        (a for a in self.store._state.jobs.applications if a.company.lower() == company.lower()),
                        None,
                    )
                    if existing:
                        existing.stage = stage
                        existing.updated_at = utc_now_iso()
                        existing.next_action = f"Synced from email: {msg.subject[:48]}"
                        updated.append(existing.model_copy(deep=True))
                    else:
                        new_app = JobApplication(
                            company=company,
                            role=role,
                            stage=stage,
                            source="Email Sync",
                            next_action=msg.subject[:50],
                        )
                        self.store._state.jobs.applications.insert(0, new_app)
                        updated.append(new_app.model_copy(deep=True))
                    msg.processed_by_job_tracker = True
            if updated:
                self.store._state.jobs.version_id += 1

        if updated:
            await self.store.log_event(self.name, "KANBAN_AUTO_SYNC", f"Synced {len(updated)} applications from Inbox")
            await self.store.broadcast("jobs_updated", {"count": len(updated)})
        return updated

    async def move_stage(self, job_id: str, stage: JobStage) -> JobApplication | None:
        moved: JobApplication | None = None
        async with self.store._lock:
            for app in self.store._state.jobs.applications:
                if app.id == job_id:
                    app.stage = stage
                    app.updated_at = utc_now_iso()
                    moved = app.model_copy(deep=True)
                    self.store._state.jobs.version_id += 1
                    break
        if moved:
            await self.store.log_event(self.name, "KANBAN_MOVE", f"{moved.company} -> {stage}")
            await self.store.broadcast("jobs_updated", moved.model_dump())
        return moved

    async def handle(self, query: str) -> AgentResponse:
        synced = await self.sync_from_inbox()
        snap = await self.store.snapshot()
        apps = snap.jobs.applications
        counts = {s: sum(1 for a in apps if a.stage == s) for s in ("Applied", "Screening", "Interview", "Offer", "Rejected")}
        msg = (
            f"**Job Funnel Status:** {len(apps)} total tracked — "
            f"Applied: **{counts['Applied']}** | Screening: **{counts['Screening']}** | "
            f"Interview: **{counts['Interview']}** | Offer: **{counts['Offer']}**."
        )
        if synced:
            msg += f"\n\nAuto-synced **{len(synced)}** update(s) from the Inbox Agent."
        return AgentResponse(
            agent_name=self.name,
            domain=self.domain,
            message=msg,
            insights=[f"Active Interviews: {counts['Interview']}", f"Offers: {counts['Offer']}"],
            state_updated=bool(synced),
        )
