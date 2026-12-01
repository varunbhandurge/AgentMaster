"use client";

import { Check, RefreshCw, ShieldCheck, TrendingUp, X } from "lucide-react";
import { useState } from "react";
import type { ActionProposal, WealthState } from "@/lib/types";

export function WealthWidget({
  wealth,
  proposals,
  onResolveProposal,
  onRefreshMarket,
  onAskAgent,
}: {
  wealth: WealthState;
  proposals: ActionProposal[];
  onResolveProposal: (id: string, decision: "APPROVED" | "REJECTED") => Promise<void>;
  onRefreshMarket: () => Promise<void>;
  onAskAgent: (prompt: string) => void;
}) {
  const [tab, setTab] = useState<"ALL" | "EQUITY" | "COMMODITY" | "FNO">("ALL");
  const pendingTrades = proposals.filter((p) => p.status === "PENDING");
  const filtered = tab === "ALL" ? wealth.watchlist : wealth.watchlist.filter((a) => a.segment === tab);

  return (
    <section className="stealth-card rounded-2xl p-5 flex flex-col justify-between gap-4">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <div className="h-8 w-8 rounded-lg bg-emerald-500/15 border border-emerald-500/35 flex items-center justify-center">
            <TrendingUp className="h-4 w-4 text-emerald-400" />
          </div>
          <div>
            <h2 className="text-sm font-semibold tracking-tight text-white">Indian Quant & TradeBuddy</h2>
            <p className="text-[11px] font-mono text-emerald-400">NSE • MCX Commodities • NFO F&O</p>
          </div>
        </div>
        <div className="flex items-center gap-1.5">
          <button
            onClick={() => void onRefreshMarket()}
            className="rounded-lg border border-[#242A35] bg-[#12151A] p-1.5 text-slate-300 hover:text-emerald-400 transition-colors"
            title="Refresh Live NSE Quotes"
          >
            <RefreshCw className="h-3.5 w-3.5" />
          </button>
          <button
            onClick={() => onAskAgent("Suggest an Indian F&O or MCX trade setup")}
            className="rounded-lg border border-emerald-500/35 bg-emerald-500/10 px-2.5 py-1.5 text-[11px] font-medium text-emerald-300 hover:bg-emerald-500/20 transition-colors"
          >
            F&O Signal
          </button>
        </div>
      </div>

      {/* Portfolio Summary in INR */}
      <div className="grid grid-cols-2 gap-2.5">
        <div className="rounded-xl sub-tile p-3">
          <span className="text-[10px] uppercase tracking-wider text-slate-400">Portfolio (INR)</span>
          <div className="mt-1 font-mono text-lg font-bold text-white">
            ₹{wealth.portfolio_value.toLocaleString("en-IN")}
          </div>
          <span className="font-mono text-[11px] text-emerald-400">+{wealth.day_pnl_pct.toFixed(2)}% today</span>
        </div>
        <div className="rounded-xl sub-tile p-3">
          <span className="text-[10px] uppercase tracking-wider text-slate-400">Margin / Cash</span>
          <div className="mt-1 font-mono text-lg font-bold text-white">
            ₹{wealth.cash_available.toLocaleString("en-IN")}
          </div>
          <span className="font-mono text-[11px] text-slate-400">{wealth.mode}</span>
        </div>
      </div>

      {/* Segment Filter Tabs */}
      <div className="flex items-center gap-1.5">
        {(
          [
            ["ALL", "All"],
            ["EQUITY", "NSE Stocks"],
            ["COMMODITY", "MCX"],
            ["FNO", "F&O"],
          ] as const
        ).map(([key, label]) => (
          <button
            key={key}
            onClick={() => setTab(key)}
            className={`px-2.5 py-1 rounded-lg font-mono text-[10px] border transition-colors ${
              tab === key
                ? "border-emerald-500/40 bg-emerald-500/15 text-emerald-300"
                : "border-[#242A35] bg-[#12151A] text-slate-400 hover:text-white"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Watchlist */}
      <div className="space-y-1.5 max-h-56 overflow-y-auto pr-1">
        {filtered.length === 0 ? (
          <div className="text-center py-6 text-xs text-slate-400 rounded-xl sub-tile">
            No Indian instruments loaded. Click Refresh or connect Zerodha Kite / Yahoo Finance.
          </div>
        ) : (
          filtered.map((asset) => {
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
                className="rounded-lg sub-tile px-3 py-2 text-xs space-y-1"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="font-mono font-bold text-white truncate">{asset.symbol}</span>
                    <span className="font-mono text-[9px] px-1.5 py-0.5 rounded bg-[#171A21] border border-[#242A35] text-slate-400">
                      {asset.exchange}
                    </span>
                    <span className={`font-mono text-[9px] px-1.5 py-0.5 rounded border ${badgeColor}`}>
                      {asset.sentiment}
                    </span>
                  </div>
                  <div className="text-right font-mono shrink-0">
                    <div className="text-white">₹{asset.price.toLocaleString("en-IN")}</div>
                    <div className={`text-[10px] ${isPos ? "text-emerald-400" : "text-rose-400"}`}>
                      {isPos ? "+" : ""}
                      {asset.change_pct.toFixed(2)}%
                    </div>
                  </div>
                </div>
                <div className="flex items-center justify-between text-[10px] text-slate-400">
                  <span className="truncate">{asset.signal}</span>
                  {asset.fno_meta && <span className="font-mono text-cyan-400 shrink-0 ml-2">{asset.fno_meta}</span>}
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* HITL Proposal Queue */}
      {pendingTrades.length > 0 && (
        <div className="rounded-xl border border-amber-500/35 bg-amber-500/10 p-3 space-y-2">
          <div className="flex items-center gap-1.5 text-[11px] font-semibold text-amber-300">
            <ShieldCheck className="h-3.5 w-3.5" />
            HITL Approval Required ({pendingTrades.length})
          </div>
          {pendingTrades.slice(0, 2).map((prop) => (
            <div key={prop.id} className="rounded-lg sub-tile p-2.5 space-y-2">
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
