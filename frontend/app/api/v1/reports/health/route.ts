import { connection, NextResponse } from "next/server";
import { swarmStore } from "@/lib/swarmStore";

export async function GET(req: Request) {
  await connection();
  await swarmStore.ensureHydrated();
  const { searchParams } = new URL(req.url);
  const rawPeriod = searchParams.get("period");
  const period = rawPeriod === "monthly" || rawPeriod === "quarterly" ? rawPeriod : "eod";
  const report = await swarmStore.generateHealthReport(period);
  return NextResponse.json(report);
}
