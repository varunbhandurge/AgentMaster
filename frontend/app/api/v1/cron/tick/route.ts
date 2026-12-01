import { NextResponse } from "next/server";
import { swarmStore } from "@/lib/swarmStore";

export const dynamic = "force-dynamic";

export async function GET() {
  const now = new Date().toISOString();
  const pendingSleep: string[] = [];
  for (const agent of swarmStore.agents) {
    agent.last_heartbeat_at = now;
    if (agent.status === "ACTIVE" && agent.agent_id !== "orchestrator" && agent.queue_depth === 0) {
      agent.idle_seconds += 900; // 15m cron tick
      if (agent.idle_seconds >= agent.idle_threshold_seconds) {
        agent.status = "IDLE_PENDING_SLEEP";
        agent.sleep_reason = `Idle for ${agent.idle_seconds}s during 24/7 cloud check. Requesting permission to sleep.`;
        pendingSleep.push(agent.agent_id);
      }
    }
  }
  return NextResponse.json({ status: "ok", ticked_at: now, pending_sleep: pendingSleep });
}
