import { connection, NextResponse } from "next/server";
import { isSupabaseConfigured } from "@/lib/supabase";

export async function GET() {
  await connection();
  return NextResponse.json({
    supabase: isSupabaseConfigured(),
    gemini_ai: Boolean(process.env.GEMINI_API_KEY || process.env.LLM_API_KEY),
    telegram_notify: Boolean(process.env.TELEGRAM_BOT_TOKEN && process.env.TELEGRAM_CHAT_ID),
    resend_email: Boolean(process.env.RESEND_API_KEY),
    indian_market_feed: "NSE / MCX / NFO (Yahoo Finance + TradeBuddy Quant)",
  });
}
