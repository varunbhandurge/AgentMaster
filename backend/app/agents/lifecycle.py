from __future__ import annotations

import asyncio
from contextlib import suppress
from datetime import datetime, timezone
from typing import Literal

from pydantic import BaseModel, Field

from app.state.store import StateStore, utc_now_iso

AgentRuntimeStatus = Literal["ACTIVE", "IDLE_PENDING_SLEEP", "SLEEPING"]
SleepDecision = Literal["APPROVE_SLEEP", "DENY_SLEEP", "WAKE"]


class AgentLifecycleRecord(BaseModel):
    agent_id: str
    agent_name: str
    domain: str
    status: AgentRuntimeStatus = "ACTIVE"
    queue_depth: int = 0
    idle_seconds: int = 0
    idle_threshold_seconds: int = 300
    last_heartbeat_at: str = Field(default_factory=utc_now_iso)
    sleep_reason: str | None = None


class AgentLifecycleManager:
    """Manages 24/7 background agent loops, heartbeats, and Orchestrator-gated permission-to-sleep."""

    def __init__(self, store: StateStore) -> None:
        self.store = store
        self._lock = asyncio.Lock()
        self._task: asyncio.Task[None] | None = None
        self._agents: dict[str, AgentLifecycleRecord] = {
            "orchestrator": AgentLifecycleRecord(
                agent_id="orchestrator",
                agent_name="General Orchestrator Agent",
                domain="orchestrator",
                idle_threshold_seconds=86400,  # Always-on router
            ),
            "fitness": AgentLifecycleRecord(
                agent_id="fitness",
                agent_name="Fitness & Diet Curator Agent",
                domain="health",
                idle_threshold_seconds=180,
            ),
            "career": AgentLifecycleRecord(
                agent_id="career",
                agent_name="Career & Portfolio Agent",
                domain="career",
                idle_threshold_seconds=240,
            ),
            "inbox": AgentLifecycleRecord(
                agent_id="inbox",
                agent_name="Inbox & Triage Agent",
                domain="inbox",
                idle_threshold_seconds=120,
            ),
            "jobs": AgentLifecycleRecord(
                agent_id="jobs",
                agent_name="Job Application Tracker Agent",
                domain="jobs",
                idle_threshold_seconds=180,
            ),
            "quant": AgentLifecycleRecord(
                agent_id="quant",
                agent_name="Quantitative Market Analysis Agent",
                domain="wealth",
                idle_threshold_seconds=150,
            ),
        }

    def start(self) -> None:
        if self._task is None or self._task.done():
            self._task = asyncio.create_task(self._background_loop())

    async def stop(self) -> None:
        if self._task is not None:
            self._task.cancel()
            with suppress(asyncio.CancelledError):
                await self._task
            self._task = None

    async def _background_loop(self) -> None:
        """24/7 heartbeat & idle-detection loop."""
        while True:
            await asyncio.sleep(5)
            pending_notifications: list[AgentLifecycleRecord] = []
            async with self._lock:
                now = utc_now_iso()
                for rec in self._agents.values():
                    rec.last_heartbeat_at = now
                    if rec.status == "ACTIVE" and rec.agent_id != "orchestrator" and rec.queue_depth == 0:
                        rec.idle_seconds += 5
                        if rec.idle_seconds >= rec.idle_threshold_seconds:
                            rec.status = "IDLE_PENDING_SLEEP"
                            rec.sleep_reason = (
                                f"Task queue empty for {rec.idle_seconds}s. Requesting permission to enter low-compute sleep."
                            )
                            pending_notifications.append(rec.model_copy(deep=True))

            for rec in pending_notifications:
                await self.store.log_event(
                    "General Orchestrator Agent",
                    "SLEEP_PERMISSION_REQUESTED",
                    f"{rec.agent_name} requested permission to sleep.",
                )
                await self.store.broadcast("agent_sleep_requested", rec.model_dump())

    async def list_agents(self) -> list[AgentLifecycleRecord]:
        async with self._lock:
            return [r.model_copy(deep=True) for r in self._agents.values()]

    async def record_activity(self, agent_id: str) -> None:
        woke = False
        async with self._lock:
            rec = self._agents.get(agent_id)
            if rec:
                if rec.status == "SLEEPING":
                    woke = True
                rec.status = "ACTIVE"
                rec.idle_seconds = 0
                rec.sleep_reason = None
                rec.last_heartbeat_at = utc_now_iso()
        if woke:
            await self.store.log_event("General Orchestrator Agent", "AGENT_AUTO_WOKE", f"{agent_id} woke on new task")
            await self.store.broadcast("agent_lifecycle_updated", {"agent_id": agent_id, "status": "ACTIVE"})

    async def request_sleep(self, agent_id: str, reason: str | None = None) -> AgentLifecycleRecord | None:
        if agent_id == "orchestrator":
            return None
        updated: AgentLifecycleRecord | None = None
        async with self._lock:
            rec = self._agents.get(agent_id)
            if not rec:
                return None
            rec.status = "IDLE_PENDING_SLEEP"
            rec.sleep_reason = reason or "Task queue empty. Requesting user permission to enter low-compute sleep."
            rec.last_heartbeat_at = utc_now_iso()
            updated = rec.model_copy(deep=True)

        await self.store.log_event(
            "General Orchestrator Agent",
            "SLEEP_PERMISSION_REQUESTED",
            f"{updated.agent_name} requested permission to sleep.",
        )
        await self.store.broadcast("agent_sleep_requested", updated.model_dump())
        return updated

    async def resolve_sleep(self, agent_id: str, decision: SleepDecision) -> AgentLifecycleRecord | None:
        updated: AgentLifecycleRecord | None = None
        async with self._lock:
            rec = self._agents.get(agent_id)
            if not rec:
                return None
            if decision == "APPROVE_SLEEP" and agent_id != "orchestrator":
                rec.status = "SLEEPING"
                rec.sleep_reason = "Approved by user — low-compute idle mode."
            else:
                rec.status = "ACTIVE"
                rec.idle_seconds = 0
                rec.sleep_reason = None
            rec.last_heartbeat_at = utc_now_iso()
            updated = rec.model_copy(deep=True)

        await self.store.log_event("General Orchestrator Agent", f"AGENT_{decision}", updated.agent_name)
        await self.store.broadcast("agent_lifecycle_updated", updated.model_dump())
        return updated
