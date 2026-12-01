import { NextResponse } from "next/server";
import { swarmStore } from "@/lib/swarmStore";

export async function POST(req: Request) {
  const form = await req.formData();
  const file = form.get("file");
  if (!(file instanceof File)) {
    return NextResponse.json({ detail: "No XML file uploaded" }, { status: 400 });
  }
  const text = await file.text();
  const hrMatch = text.match(/HKQuantityTypeIdentifierRestingHeartRate[^>]*value="([\d.]+)"/);
  const hrvMatch = text.match(/HKQuantityTypeIdentifierHeartRateVariabilitySDNN[^>]*value="([\d.]+)"/);
  if (hrMatch) swarmStore.state.health.resting_hr_bpm = Math.round(Number(hrMatch[1]));
  if (hrvMatch) swarmStore.state.health.hrv_ms = Math.round(Number(hrvMatch[1]));
  swarmStore.state.health.last_synced_at = new Date().toISOString();
  swarmStore.touchAgent("fitness");
  return NextResponse.json({ health: swarmStore.state.health });
}
