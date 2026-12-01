import { connection, NextResponse } from "next/server";
import { swarmStore } from "@/lib/swarmStore";

export async function GET() {
  await connection();
  await swarmStore.ensureHydrated();
  return NextResponse.json(swarmStore.state);
}
