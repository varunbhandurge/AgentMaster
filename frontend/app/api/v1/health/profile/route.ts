import { NextResponse } from "next/server";
import { swarmStore } from "@/lib/swarmStore";

export async function POST(req: Request) {
  const body = (await req.json()) as {
    body_weight_kg?: number;
    workouts_summary?: string;
    medical_notes?: string;
    water_target_ml?: number;
  };
  await swarmStore.ensureHydrated();
  const health = await swarmStore.updateHealthProfile(body);
  return NextResponse.json({ health });
}
