import { NextResponse } from "next/server";
import { swarmStore } from "@/lib/swarmStore";
import type { JobStage } from "@/lib/types";

export async function PATCH(req: Request, context: { params: Promise<{ jobId: string }> }) {
  const { jobId } = await context.params;
  const body = (await req.json()) as { stage: JobStage };
  const job = swarmStore.state.jobs.applications.find((j) => j.id === jobId);
  if (!job) return NextResponse.json({ detail: "Job not found" }, { status: 404 });
  job.stage = body.stage;
  job.updated_at = new Date().toISOString();
  swarmStore.touchAgent("jobs");
  return NextResponse.json(job);
}
