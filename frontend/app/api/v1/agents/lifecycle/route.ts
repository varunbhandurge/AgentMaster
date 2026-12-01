import { connection, NextResponse } from "next/server";
import { swarmStore } from "@/lib/swarmStore";

export async function GET() {
  await connection();
  return NextResponse.json(swarmStore.agents);
}
