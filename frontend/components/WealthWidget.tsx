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
    <section className="stealth-card rounded-3xl p-5 flex flex-col justify-between gap-4">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <div className="h-9 w-9 rounded-xl bg-blue-50 border border-blue-200/70 flex items-center justify-center">
            <TrendingUp className="h-4 w-4 text-blue-600" />
          </div>
          <div>
            <h2 className="text-sm font-bold tracking-tight text-slate-900">Indian Quant & TradeBuddy</h2>
            <p className="text-[11px] font-mono text-blue-600">NSE • MCX Commodities • NFO F&O</p>
          </div>
        </div>
        <div className="flex items-center gap-1.5">
          <button
            onClick={() => void onRefreshMarket()}
            className="rounded-full border border-slate-200 bg-slate-50 p-1.5 text-slate-600 hover:border-blue-500 hover:text-blue-600 transition-colors"
            title="Refresh Live NSE Quotes"
          >
            <RefreshCw className="h-3.5 w-3.5" />
          </button>
          <button
            onClick={() => onAskAgent("Suggest an Indian F&O or MCX trade setup")}
            className="rounded-full bg-blue-600 px-3 py-1.5 text-[11px] font-semibold text-white hover:bg-blue-700 transition-colors"
          >
            F&O Signal
          </button>
        </div>
      </div>

      {/* Portfolio Summary in INR */}
      <div className="grid grid-cols-2 gap-2.5">
        <div className="rounded-2xl sub-tile p-3.5">
          <span className="text-[10px] uppercase tracking-wider text-slate-500 font-semibold">Portfolio (INR)</span>
          <div className="mt-1 font-mono text-lg font-extrabold text-slate-900">
            ₹{wealth.portfolio_value.toLocaleString("en-IN")}
          </div>
          <span className="font-mono text-[11px] text-emerald-600 font-semibold">
            +{wealth.day_pnl_pct.toFixed(2)}% today
          </span>
        </div>
        <div className="rounded-2xl sub-tile p-3.5">
          <span className="text-[10px] uppercase tracking-wider text-slate-500 font-semibold">Margin / Cash</span>
          <div className="mt-1 font-mono text-lg font-extrabold text-slate-900">
            ₹{wealth.cash_available.toLocaleString("en-IN")}
          </div>
          <span className="font-mono text-[11px] text-slate-500">{wealth.mode}</span>
        </div>
      </div>

      {/* Segment Filter Pills */}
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
            className={`px-3 py-1 rounded-full font-mono text-[10px] font-semibold border transition-colors ${
              tab === key
                ? "border-blue-600 bg-blue-600 text-white"
                : "border-slate-200 bg-slate-50 text-slate-600 hover:border-blue-300"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Watchlist */}
      <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
        {filtered.length === 0 ? (
          <div className="text-center py-6 text-xs text-slate-500 rounded-2xl sub-tile">
            No Indian instruments loaded. Click Refresh.
          </div>
        ) : (
          filtered.map((asset) => {
            const isPos = asset.change_pct >= 0;
            const badgeColor =
              asset.sentiment === "BULLISH"
                ? "text-emerald-700 bg-emerald-50 border-emerald-200"
                : asset.sentiment === "BEARISH"
                  ? "text-rose-700 bg-rose-50 border-rose-200"
                  : "text-slate-600 bg-slate-100 border-slate-200";
            return (
              <div key={asset.symbol} className="rounded-2xl sub-tile px-3.5 py-2.5 text-xs space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="font-mono font-bold text-slate-900 truncate">{asset.symbol}</span>
                    <span className="font-mono text-[9px] px-1.5 py-0.5 rounded-full bg-white border border-slate-200 text-slate-600">
                      {asset.exchange}
                    </span>
                    <span className={`font-mono text-[9px] px-2 py-0.5 rounded-full border font-semibold ${badgeColor}`}>
                      {asset.sentiment}
                    </span>
                  </div>
                  <div className="text-right font-mono shrink-0">
                    <div className="font-bold text-slate-900">
                      {asset.price > 0 ? `₹${asset.price.toLocaleString("en-IN")}` : "Loading..."}
                    </div>
                    <div className={`text-[10px] font-semibold ${isPos ? "text-emerald-600" : "text-rose-600"}`}>
                      {isPos ? "+" : ""}
                      {asset.change_pct.toFixed(2)}%
                    </div>
                  </div>
                </div>
                <div className="flex items-center justify-between text-[10px] text-slate-500">
                  <span className="truncate">{asset.signal}</span>
                  {asset.fno_meta && <span className="font-mono text-blue-600 shrink-0 ml-2">{asset.fno_meta}</span>}
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* HITL Proposal Queue */}
      {pendingTrades.length > 0 && (
        <div className="rounded-2xl border border-amber-300 bg-amber-50/70 p-3 space-y-2">
          <div className="flex items-center gap-1.5 text-[11px] font-bold text-amber-800">
            <ShieldCheck className="h-3.5 w-3.5" />
            HITL Approval Required ({pendingTrades.length})
          </div>
          {pendingTrades.slice(0, 2).map((prop) => (
            <div key={prop.id} className="rounded-xl bg-white border border-amber-200 p-2.5 space-y-2">
              <div className="text-xs font-semibold text-slate-900">{prop.title}</div>
              <p className="text-[11px] text-slate-600 leading-snug">{prop.summary}</p>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => void onResolveProposal(prop.id, "APPROVED")}
                  className="inline-flex items-center gap-1 rounded-full bg-blue-600 px-3 py-1 text-[11px] font-semibold text-white hover:bg-blue-700"
                >
                  <Check className="h-3 w-3" /> Approve
                </button>
                <button
                  onClick={() => void onResolveProposal(prop.id, "REJECTED")}
                  className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-[11px] font-semibold text-slate-600 hover:bg-slate-100"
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
