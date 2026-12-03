import { NextResponse } from "next/server";
import { swarmStore } from "@/lib/swarmStore";

export async function POST(req: Request) {
  const body = (await req.json()) as {
    resting_hr_bpm?: number;
    hrv_ms?: number;
    sleep_hours?: number;
    active_calories?: number;
    body_weight_kg?: number;
    workouts_summary?: string;
    medical_notes?: string;
  };
  await swarmStore.ensureHydrated();
  const health = await swarmStore.updateHealthProfile(body);
  return NextResponse.json({ health });
}
