import { NextResponse } from "next/server";
import { swarmStore } from "@/lib/swarmStore";

export async function POST(req: Request) {
  const body = (await req.json()) as { sender: string; subject: string; snippet: string };
  return NextResponse.json(swarmStore.ingestEmail(body.sender, body.subject, body.snippet));
}
