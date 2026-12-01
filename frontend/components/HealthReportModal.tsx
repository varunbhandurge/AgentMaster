"use client";

import { FileText, Send, X } from "lucide-react";
import type { HealthReport } from "@/lib/types";

export function HealthReportModal({
  report,
  onClose,
}: {
  report: HealthReport | null;
  onClose: () => void;
}) {
  if (!report) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 backdrop-blur-sm p-4">
      <div className="stealth-card rounded-2xl max-w-lg w-full p-6 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <FileText className="h-4 w-4 text-emerald-400" />
            <div>
              <h3 className="text-sm font-semibold text-white">{report.title}</h3>
              <p className="text-[10px] font-mono text-slate-400">
                Period: {report.period.toUpperCase()} • {new Date(report.generated_at).toLocaleString()}
              </p>
            </div>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-white">
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="rounded-xl sub-tile p-4 text-xs text-slate-200 whitespace-pre-wrap leading-relaxed max-h-72 overflow-y-auto">
          {report.summary_markdown}
        </div>

        <div className="flex items-center justify-between text-[11px] font-mono text-slate-400 pt-2 border-t border-[#242A35]">
          <span className="flex items-center gap-1.5">
            <Send className="h-3 w-3 text-cyan-400" />
            Delivery: {report.delivered_via}
          </span>
          <button
            onClick={onClose}
            className="rounded-lg border border-[#242A35] px-3 py-1 text-slate-200 hover:border-white/30"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
