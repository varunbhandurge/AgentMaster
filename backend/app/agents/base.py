from __future__ import annotations

from abc import ABC, abstractmethod
from pydantic import BaseModel, Field

from app.state.store import ActionProposal, StateStore


class AgentResponse(BaseModel):
    agent_name: str
    domain: str
    message: str
    insights: list[str] = Field(default_factory=list)
    proposal: ActionProposal | None = None
    state_updated: bool = False


class BaseAgent(ABC):
    name: str
    domain: str

    def __init__(self, state_store: StateStore) -> None:
        self.store = state_store

    @abstractmethod
    async def handle(self, query: str) -> AgentResponse:
        """Process a user or orchestrator request within this agent's domain."""
        raise NotImplementedError
