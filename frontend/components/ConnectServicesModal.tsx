"use client";

import { CheckCircle2, Database, Plug, Trash2, X, AlertCircle } from "lucide-react";
import { useState } from "react";
import type { IntegrationStatus } from "@/lib/types";

export function ConnectServicesModal({
  open,
  status,
  onClose,
  onFlushDemo,
}: {
  open: boolean;
  status: IntegrationStatus | null;
  onClose: () => void;
  onFlushDemo: () => Promise<void>;
}) {
  const [confirmFlush, setConfirmFlush] = useState(false);

  if (!open) return null;

  const services = [
    {
      name: "Supabase (24/7 PostgreSQL)",
      connected: Boolean(status?.supabase),
      hint: "Set SUPABASE_URL + SUPABASE_SERVICE_ROLE_KEY in Vercel & run supabase/schema.sql",
    },
    {
      name: "Gemini AI (Diet, Quant & Chat)",
      connected: Boolean(status?.gemini_ai),
      hint: "Set GEMINI_API_KEY in Vercel Environment Variables",
    },
    {
      name: "Telegram Bot (EOD / Monthly / Sleep Alerts)",
      connected: Boolean(status?.telegram_notify),
      hint: "Set TELEGRAM_BOT_TOKEN + TELEGRAM_CHAT_ID for instant mobile reports",
    },
    {
      name: "Indian Market Feed (NSE / MCX / NFO)",
      connected: true,
      hint: status?.indian_market_feed ?? "Yahoo Finance India + TradeBuddy Quant",
    },
    {
      name: "Apple Health iOS Shortcut Webhook",
      connected: true,
      hint: "POST JSON to /api/v1/webhooks/health or upload export.xml",
    },
    {
      name: "Gmail / IMAP via n8n Webhook",
      connected: true,
      hint: "POST parsed email JSON to /api/v1/webhooks/email",
    },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 backdrop-blur-sm p-4">
      <div className="stealth-card rounded-2xl max-w-lg w-full p-6 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <Plug className="h-4 w-4 text-cyan-400" />
            <h3 className="text-sm font-semibold text-white">Connect Services & Live Data Monitor</h3>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-white">
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-2 max-h-80 overflow-y-auto pr-1">
          {services.map((s) => (
            <div key={s.name} className="rounded-xl sub-tile p-3 flex items-start justify-between gap-3">
              <div className="space-y-0.5">
                <div className="text-xs font-semibold text-white">{s.name}</div>
                <div className="text-[11px] font-mono text-slate-400">{s.hint}</div>
              </div>
              {s.connected ? (
                <span className="inline-flex items-center gap-1 text-[10px] font-mono text-emerald-400 shrink-0">
                  <CheckCircle2 className="h-3.5 w-3.5" /> Ready
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 text-[10px] font-mono text-amber-400 shrink-0">
                  <AlertCircle className="h-3.5 w-3.5" /> Env Needed
                </span>
              )}
            </div>
          ))}
        </div>

        {/* Flush Demo Data */}
        <div className="pt-3 border-t border-[#242A35] flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs text-slate-400">
            <Database className="h-3.5 w-3.5" />
            <span>Clear sample data for live production use</span>
          </div>
          {!confirmFlush ? (
            <button
              onClick={() => setConfirmFlush(true)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-rose-500/35 bg-rose-500/10 px-3 py-1.5 text-[11px] font-medium text-rose-300 hover:bg-rose-500/20"
            >
              <Trash2 className="h-3 w-3" /> Flush Demo Data
            </button>
          ) : (
            <div className="flex items-center gap-2">
              <button
                onClick={() => {
                  void onFlushDemo();
                  setConfirmFlush(false);
                  onClose();
                }}
                className="rounded-lg bg-rose-500 px-3 py-1.5 text-[11px] font-semibold text-white hover:bg-rose-600"
              >
                Confirm Flush
              </button>
              <button
                onClick={() => setConfirmFlush(false)}
                className="rounded-lg border border-[#242A35] px-2.5 py-1.5 text-[11px] text-slate-300"
              >
                Cancel
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
