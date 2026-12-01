import { NextResponse } from "next/server";
import { swarmStore } from "@/lib/swarmStore";

export async function POST(req: Request) {
  const body = (await req.json()) as { sender: string; subject: string; snippet: string };
  await swarmStore.ensureHydrated();
  return NextResponse.json(await swarmStore.ingestEmail(body.sender, body.subject, body.snippet));
}
