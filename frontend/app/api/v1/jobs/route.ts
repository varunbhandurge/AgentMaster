import { NextResponse } from "next/server";
import { swarmStore } from "@/lib/swarmStore";
import type { JobStage } from "@/lib/types";

export async function POST(req: Request) {
  const body = (await req.json()) as { company?: string; role?: string; stage?: JobStage; source?: string };
  if (!body.company?.trim() || !body.role?.trim()) {
    return NextResponse.json({ detail: "Company and role are required" }, { status: 400 });
  }
  await swarmStore.ensureHydrated();
  const job = await swarmStore.addJobApplication(
    body.company.trim(),
    body.role.trim(),
    body.stage ?? "Applied",
    body.source ?? "Manual",
  );
  return NextResponse.json(job);
}
