import { NextResponse } from "next/server";
import { swarmStore } from "@/lib/swarmStore";

export async function POST(req: Request) {
  const body = (await req.json()) as { message?: string };
  if (!body.message?.trim()) {
    return NextResponse.json({ detail: "Message cannot be empty" }, { status: 400 });
  }
  await swarmStore.ensureHydrated();
  return NextResponse.json(await swarmStore.routeChat(body.message));
}
