import { NextResponse } from "next/server";
import { swarmStore } from "@/lib/swarmStore";

export async function POST(req: Request, context: { params: Promise<{ proposalId: string }> }) {
  const { proposalId } = await context.params;
  const body = (await req.json()) as { decision: "APPROVED" | "REJECTED" };
  const prop = swarmStore.state.pending_proposals.find((p) => p.id === proposalId && p.status === "PENDING");
  if (!prop) return NextResponse.json({ detail: "Proposal not found" }, { status: 404 });
  prop.status = body.decision;
  return NextResponse.json(prop);
}
