import { NextResponse } from "next/server";
import { swarmStore } from "@/lib/swarmStore";

export async function POST() {
  const state = await swarmStore.flushDemoData();
  return NextResponse.json(state);
}
