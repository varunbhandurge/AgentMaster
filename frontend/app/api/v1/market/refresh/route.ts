import { NextResponse } from "next/server";
import { swarmStore } from "@/lib/swarmStore";

export async function POST() {
  await swarmStore.ensureHydrated();
  const watchlist = await swarmStore.refreshIndianMarketQuotes();
  return NextResponse.json({ watchlist });
}
