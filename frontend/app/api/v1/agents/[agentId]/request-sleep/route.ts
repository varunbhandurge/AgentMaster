import { NextResponse } from "next/server";
import { swarmStore } from "@/lib/swarmStore";

export async function POST(_req: Request, context: { params: Promise<{ agentId: string }> }) {
  const { agentId } = await context.params;
  const rec = swarmStore.agents.find((a) => a.agent_id === agentId);
  if (!rec || agentId === "orchestrator") {
    return NextResponse.json({ detail: "Agent not found or cannot sleep" }, { status: 404 });
  }
  rec.status = "IDLE_PENDING_SLEEP";
  rec.sleep_reason = "Task queue empty. Requesting user permission to enter low-compute sleep.";
  rec.last_heartbeat_at = new Date().toISOString();
  return NextResponse.json(rec);
}
