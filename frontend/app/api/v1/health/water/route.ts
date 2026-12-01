import { NextResponse } from "next/server";
import { swarmStore } from "@/lib/swarmStore";

export async function POST(req: Request) {
  const body = (await req.json()) as { ml?: number };
  const ml = typeof body.ml === "number" ? body.ml : 250;
  await swarmStore.ensureHydrated();
  const health = await swarmStore.addWater(ml);
  return NextResponse.json(health);
}
