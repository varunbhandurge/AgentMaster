"use client";

import { CheckCircle2, Info, X, AlertTriangle } from "lucide-react";

export interface ToastItem {
  id: string;
  title: string;
  tone: "success" | "info" | "warning";
}

export function ToastBanner({
  toasts,
  onDismiss,
}: {
  toasts: ToastItem[];
  onDismiss: (id: string) => void;
}) {
  if (toasts.length === 0) return null;

  return (
    <div className="fixed bottom-5 left-5 z-50 flex flex-col gap-2 max-w-sm">
      {toasts.map((t) => {
        const icon =
          t.tone === "success" ? (
            <CheckCircle2 className="h-4 w-4 text-[#D2FC00] shrink-0" />
          ) : t.tone === "warning" ? (
            <AlertTriangle className="h-4 w-4 text-amber-400 shrink-0" />
          ) : (
            <Info className="h-4 w-4 text-cyan-400 shrink-0" />
          );
        return (
          <div
            key={t.id}
            className="flex items-center gap-3 rounded-xl border border-[#242A35] bg-[#12151A]/95 px-4 py-3 text-xs text-slate-100 shadow-2xl backdrop-blur-md"
          >
            {icon}
            <span className="flex-1 leading-relaxed">{t.title}</span>
            <button
              onClick={() => onDismiss(t.id)}
              className="text-slate-400 hover:text-white transition-colors"
              aria-label="Dismiss notification"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
