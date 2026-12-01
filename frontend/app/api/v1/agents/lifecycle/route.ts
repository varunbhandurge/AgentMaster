import { NextResponse } from "next/server";
import { swarmStore } from "@/lib/swarmStore";

export const dynamic = "force-dynamic";

export async function GET() {
  return NextResponse.json(swarmStore.agents);
}
