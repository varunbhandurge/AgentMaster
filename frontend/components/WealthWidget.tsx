"use client";

import { TrendingUp, ShieldCheck, Check, X } from "lucide-react";
import type { ActionProposal, WealthState } from "@/lib/types";

export function WealthWidget({
  wealth,
  proposals,
  onResolveProposal,
  onAskAgent,
}: {
  wealth: WealthState;
  proposals: ActionProposal[];
  onResolveProposal: (id: string, decision: "APPROVED" | "REJECTED") => Promise<void>;
  onAskAgent: (prompt: string) => void;
}) {
  const pendingTrades = proposals.filter((p) => p.status === "PENDING");

  return (
    <section className="stealth-card rounded-2xl p-5 flex flex-col justify-between gap-4">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <div className="h-8 w-8 rounded-lg bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center">
            <TrendingUp className="h-4 w-4 text-emerald-400" />
          </div>
          <div>
            <h2 className="text-sm font-semibold tracking-tight text-white">Quantitative Market Agent</h2>
            <p className="text-[11px] font-mono text-emerald-400">{wealth.mode}</p>
          </div>
        </div>
        <button
          onClick={() => onAskAgent("Suggest a high-probability stock trade or portfolio rebalance")}
          className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1.5 text-[11px] font-medium text-emerald-300 hover:bg-emerald-500/20 transition-colors"
        >
          Run Signal
        </button>
      </div>

      {/* Portfolio Summary */}
      <div className="grid grid-cols-2 gap-2.5">
        <div className="rounded-xl bg-[#0C0E11] border border-[#242A35] p-3">
          <span className="text-[10px] uppercase tracking-wider text-slate-400">Net Worth</span>
          <div className="mt-1 font-mono text-lg font-bold text-white">
            ${wealth.portfolio_value.toLocaleString("en-US", { minimumFractionDigits: 2 })}
          </div>
          <span className="font-mono text-[11px] text-emerald-400">+{wealth.day_pnl_pct.toFixed(2)}% today</span>
        </div>
        <div className="rounded-xl bg-[#0C0E11] border border-[#242A35] p-3">
          <span className="text-[10px] uppercase tracking-wider text-slate-400">Dry Powder</span>
          <div className="mt-1 font-mono text-lg font-bold text-white">
            ${wealth.cash_available.toLocaleString("en-US", { minimumFractionDigits: 2 })}
          </div>
          <span className="font-mono text-[11px] text-slate-400">Alpaca Paper Ready</span>
        </div>
      </div>

      {/* Watchlist */}
      <div className="space-y-1.5">
        {wealth.watchlist.map((asset) => {
          const isPos = asset.change_pct >= 0;
          const badgeColor =
            asset.sentiment === "BULLISH"
              ? "text-emerald-300 bg-emerald-500/10 border-emerald-500/30"
              : asset.sentiment === "BEARISH"
                ? "text-rose-300 bg-rose-500/10 border-rose-500/30"
                : "text-slate-300 bg-slate-500/10 border-slate-500/30";
          return (
            <div
              key={asset.symbol}
              className="flex items-center justify-between rounded-lg bg-[#0C0E11] border border-[#242A35] px-3 py-2 text-xs"
            >
              <div className="flex items-center gap-2.5">
                <span className="font-mono font-bold text-white w-11">{asset.symbol}</span>
                <span className={`font-mono text-[10px] px-1.5 py-0.5 rounded border ${badgeColor}`}>
                  {asset.sentiment}
                </span>
                <span className="font-mono text-[11px] text-slate-400 hidden sm:inline">RSI {asset.rsi_14}</span>
              </div>
              <div className="text-right font-mono">
                <div className="text-white">${asset.price.toFixed(2)}</div>
                <div className={`text-[10px] ${isPos ? "text-emerald-400" : "text-rose-400"}`}>
                  {isPos ? "+" : ""}
                  {asset.change_pct.toFixed(2)}%
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* HITL Proposal Queue */}
      {pendingTrades.length > 0 && (
        <div className="rounded-xl border border-amber-500/30 bg-amber-500/5 p-3 space-y-2">
          <div className="flex items-center gap-1.5 text-[11px] font-semibold text-amber-300">
            <ShieldCheck className="h-3.5 w-3.5" />
            HITL Approval Required ({pendingTrades.length})
          </div>
          {pendingTrades.slice(0, 2).map((prop) => (
            <div key={prop.id} className="rounded-lg bg-[#0C0E11] border border-[#242A35] p-2.5 space-y-2">
              <div className="text-xs font-medium text-white">{prop.title}</div>
              <p className="text-[11px] text-slate-400 leading-snug">{prop.summary}</p>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => void onResolveProposal(prop.id, "APPROVED")}
                  className="inline-flex items-center gap-1 rounded-md bg-emerald-500/20 border border-emerald-500/40 px-2.5 py-1 text-[11px] font-medium text-emerald-300 hover:bg-emerald-500/30 transition-colors"
                >
                  <Check className="h-3 w-3" /> Approve
                </button>
                <button
                  onClick={() => void onResolveProposal(prop.id, "REJECTED")}
                  className="inline-flex items-center gap-1 rounded-md bg-rose-500/10 border border-rose-500/30 px-2.5 py-1 text-[11px] font-medium text-rose-300 hover:bg-rose-500/20 transition-colors"
                >
                  <X className="h-3 w-3" /> Reject
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
