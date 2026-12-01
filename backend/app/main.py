from __future__ import annotations

import asyncio
from contextlib import asynccontextmanager
import json
from typing import Literal

from fastapi import FastAPI, File, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse
from pydantic import BaseModel

from app.agents.lifecycle import AgentLifecycleManager, SleepDecision
from app.agents.orchestrator import GeneralOrchestrator
from app.config import settings
from app.ingestion.apple_health import (
    HealthWebhookPayload,
    apply_health_update,
    parse_apple_health_xml_stream,
)
from app.state.store import JobStage, store

orchestrator = GeneralOrchestrator(store)
lifecycle = AgentLifecycleManager(store)


@asynccontextmanager
async def lifespan(_app: FastAPI):
    lifecycle.start()
    try:
        yield
    finally:
        await lifecycle.stop()


app = FastAPI(title=settings.app_name, version="0.1.0", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class ChatRequest(BaseModel):
    message: str


class EmailWebhookPayload(BaseModel):
    sender: str
    subject: str
    snippet: str
    auto_sync_jobs: bool = True


class MoveJobRequest(BaseModel):
    stage: JobStage


class ResolveProposalRequest(BaseModel):
    decision: Literal["APPROVED", "REJECTED"]


class SleepDecisionRequest(BaseModel):
    decision: SleepDecision


@app.get("/healthz")
async def healthz() -> dict[str, str]:
    return {"status": "ok", "service": settings.app_name}


@app.get(f"{settings.api_prefix}/state")
async def get_state():
    return await store.snapshot()


@app.get(f"{settings.api_prefix}/stream")
async def sse_stream():
    queue = store.subscribe()

    async def event_generator():
        try:
            yield f"data: {json.dumps({'type': 'connected'})}\n\n"
            while True:
                try:
                    event = await asyncio.wait_for(queue.get(), timeout=20.0)
                    yield f"data: {json.dumps(event)}\n\n"
                except asyncio.TimeoutError:
                    yield ": keep-alive\n\n"
        finally:
            store.unsubscribe(queue)

    return StreamingResponse(event_generator(), media_type="text/event-stream")


@app.post(f"{settings.api_prefix}/chat")
async def chat(req: ChatRequest):
    if not req.message.strip():
        raise HTTPException(status_code=400, detail="Message cannot be empty")
    resp = await orchestrator.handle_chat(req.message)
    domain_to_agent = {
        "health": "fitness",
        "career": "career",
        "inbox": "inbox",
        "jobs": "jobs",
        "wealth": "quant",
        "orchestrator": "orchestrator",
    }
    await lifecycle.record_activity(domain_to_agent.get(resp.domain, "orchestrator"))
    return resp


@app.post(f"{settings.api_prefix}/webhooks/email")
async def email_webhook(payload: EmailWebhookPayload):
    await lifecycle.record_activity("inbox")
    msg = await orchestrator.inbox.ingest_email(payload.sender, payload.subject, payload.snippet)
    synced_jobs = []
    if payload.auto_sync_jobs and msg.category in ("ATS_UPDATE", "RECRUITER"):
        await lifecycle.record_activity("jobs")
        synced_jobs = await orchestrator.jobs.sync_from_inbox()
    return {"email": msg, "synced_jobs": synced_jobs}


@app.post(f"{settings.api_prefix}/webhooks/health")
async def health_webhook(payload: HealthWebhookPayload):
    await lifecycle.record_activity("fitness")
    updated = await apply_health_update(store, payload)
    return {"health": updated}


@app.post(f"{settings.api_prefix}/health/upload-xml")
async def upload_health_xml(file: UploadFile = File(...)):
    raw = await file.read()
    parsed = parse_apple_health_xml_stream(raw)
    updated = await apply_health_update(
        store,
        HealthWebhookPayload(
            resting_hr_bpm=int(parsed["resting_hr_bpm"]),
            hrv_ms=int(parsed["hrv_ms"]),
            active_calories=int(parsed["active_calories"]),
        ),
    )
    return {"parsed": parsed, "health": updated}


@app.patch(f"{settings.api_prefix}/jobs/{{job_id}}/stage")
async def move_job_stage(job_id: str, req: MoveJobRequest):
    moved = await orchestrator.jobs.move_stage(job_id, req.stage)
    if not moved:
        raise HTTPException(status_code=404, detail="Job application not found")
    return moved


@app.post(f"{settings.api_prefix}/proposals/{{proposal_id}}/resolve")
async def resolve_proposal(proposal_id: str, req: ResolveProposalRequest):
    resolved = await store.resolve_proposal(proposal_id, req.decision)
    if not resolved:
        raise HTTPException(status_code=404, detail="Pending proposal not found")
    return resolved


@app.get(f"{settings.api_prefix}/agents/lifecycle")
async def get_agents_lifecycle():
    return await lifecycle.list_agents()


@app.post(f"{settings.api_prefix}/agents/{{agent_id}}/request-sleep")
async def trigger_agent_sleep_request(agent_id: str):
    rec = await lifecycle.request_sleep(agent_id)
    if not rec:
        raise HTTPException(status_code=404, detail="Agent not found or cannot sleep")
    return rec


@app.post(f"{settings.api_prefix}/agents/{{agent_id}}/sleep-decision")
async def resolve_agent_sleep(agent_id: str, req: SleepDecisionRequest):
    rec = await lifecycle.resolve_sleep(agent_id, req.decision)
    if not rec:
        raise HTTPException(status_code=404, detail="Agent not found")
    return rec
