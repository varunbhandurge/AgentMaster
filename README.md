# Agent Master — Life, Career, & Wealth Multi-Agent Dashboard

A unified multi-agent personal operating system built with **Next.js (App Router)** and **FastAPI**.

## Architecture
- **General Orchestrator Agent:** Intent routing, cross-domain synthesis, and primary chat interface.
- **Fitness & Diet Curator Agent:** Streaming Apple Health XML + iOS Shortcut webhook ingestion, recovery scoring, and adaptive macro/training plans.
- **Career & Portfolio Agent ("Vibecoding Mentor"):** Tracks Senior BA / Technical Account Manager transition, daily AI project quests, and HITL-gated GitHub PR staging.
- **Inbox & Triage Agent:** Gmail / IMAP / n8n webhook ingestion, ATS/recruiter urgency scoring, and event emission.
- **Job Application Tracker Agent:** Consumes Inbox events to auto-update the centralized Kanban board.
- **Quantitative Market Analysis Agent:** Watchlist technicals, sentiment signals, and HITL-gated paper trade proposals.

## Quick Start

### 1. Backend (FastAPI)
```powershell
cd backend
uv sync
uv run uvicorn app.main:app --reload --port 8000
```

### 2. Frontend (Next.js)
```powershell
cd frontend
npm install
npm run dev
```
Open `http://localhost:3000`.
