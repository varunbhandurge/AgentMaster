import { NextResponse } from "next/server";
import { swarmStore } from "@/lib/swarmStore";
import type { SleepDecision } from "@/lib/types";

export async function POST(req: Request, context: { params: Promise<{ agentId: string }> }) {
  const { agentId } = await context.params;
  const body = (await req.json()) as { decision: SleepDecision };
  await swarmStore.ensureHydrated();
  const updated = await swarmStore.resolveSleep(agentId, body.decision);
  if (!updated) return NextResponse.json({ detail: "Agent not found" }, { status: 404 });
  return NextResponse.json(updated);
}
