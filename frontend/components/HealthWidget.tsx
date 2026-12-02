"use client";

import { Activity, Bell, Droplets, FileText, Flame, HeartPulse, Moon, Upload } from "lucide-react";
import { useRef } from "react";
import type { HealthState } from "@/lib/types";

export function HealthWidget({
  health,
  onUploadXml,
  onAddWater,
  onOpenReport,
  onAskAgent,
}: {
  health: HealthState;
  onUploadXml: (file: File) => Promise<void>;
  onAddWater: (ml: number) => Promise<void>;
  onOpenReport: (period: "eod" | "monthly" | "quarterly") => Promise<void>;
  onAskAgent: (prompt: string) => void;
}) {
  const fileRef = useRef<HTMLInputElement>(null);
  const proteinPct = Math.min(100, Math.round((health.macros.protein_g / Math.max(1, health.macros.protein_target_g)) * 100));
  const kcalPct = Math.min(100, Math.round((health.macros.calories_current / Math.max(1, health.macros.calories_target)) * 100));
  const waterPct = Math.min(100, Math.round((health.water_ml / Math.max(1, health.water_target_ml)) * 100));

  // Semi-circular arc gauge math (180deg arc length ~ 125.66 for r=40)
  const arcLen = 125.66;
  const arcFill = Math.round((Math.min(100, health.recovery_score) / 100) * arcLen);

  return (
    <section className="stealth-card rounded-3xl p-5 flex flex-col justify-between gap-4">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <div className="h-9 w-9 rounded-xl bg-blue-50 border border-blue-200/70 flex items-center justify-center">
            <HeartPulse className="h-4 w-4 text-blue-600" />
          </div>
          <div>
            <h2 className="text-sm font-bold tracking-tight text-slate-900">Biometric & Diet Tracker</h2>
            <p className="text-[11px] font-mono text-slate-500">Apple Watch + AI Curator</p>
          </div>
        </div>
        <button
          onClick={() => fileRef.current?.click()}
          className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-[11px] font-semibold text-slate-700 hover:border-blue-500 hover:text-blue-600 transition-colors"
        >
          <Upload className="h-3 w-3" />
          Sync XML
        </button>
        <input
          ref={fileRef}
          type="file"
          accept=".xml"
          className="hidden"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) void onUploadXml(f);
            e.target.value = "";
          }}
        />
      </div>

      {/* Semi-Circular Arc Gauge (Dribbble Budget Tracker Style) */}
      <div className="rounded-2xl sub-tile p-4 flex flex-col items-center gap-3">
        <div className="relative w-44 h-24 flex items-end justify-center">
          <svg viewBox="0 0 100 56" className="w-44 h-24 overflow-visible">
            <path
              d="M 10 50 A 40 40 0 0 1 90 50"
              fill="none"
              stroke="rgba(148,163,184,0.22)"
              strokeWidth="9"
              strokeLinecap="round"
            />
            <path
              d="M 10 50 A 40 40 0 0 1 90 50"
              fill="none"
              stroke="url(#blueArcGrad)"
              strokeWidth="9"
              strokeLinecap="round"
              strokeDasharray={`${arcFill} ${arcLen}`}
            />
            <defs>
              <linearGradient id="blueArcGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#1D4ED8" />
                <stop offset="100%" stopColor="#60A5FA" />
              </linearGradient>
            </defs>
          </svg>
          <div className="absolute bottom-1 text-center">
            <div className="font-mono text-2xl font-extrabold text-slate-900">{health.recovery_score}%</div>
            <div className="text-[10px] font-medium text-slate-500 uppercase tracking-wider">Recovery Index</div>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-2 w-full">
          <div className="rounded-xl bg-white border border-slate-200 p-2 text-center">
            <span className="text-[10px] text-slate-500 flex items-center justify-center gap-1">
              <Activity className="h-2.5 w-2.5 text-blue-600" /> HRV
            </span>
            <div className="mt-0.5 font-mono text-xs font-bold text-slate-900">{health.hrv_ms}ms</div>
          </div>
          <div className="rounded-xl bg-white border border-slate-200 p-2 text-center">
            <span className="text-[10px] text-slate-500 flex items-center justify-center gap-1">
              <Moon className="h-2.5 w-2.5 text-indigo-500" /> Sleep
            </span>
            <div className="mt-0.5 font-mono text-xs font-bold text-slate-900">{health.sleep_hours}h</div>
          </div>
          <div className="rounded-xl bg-white border border-slate-200 p-2 text-center">
            <span className="text-[10px] text-slate-500 flex items-center justify-center gap-1">
              <Flame className="h-2.5 w-2.5 text-amber-500" /> RHR
            </span>
            <div className="mt-0.5 font-mono text-xs font-bold text-slate-900">{health.resting_hr_bpm}</div>
          </div>
        </div>
      </div>

      {/* Macro & Water Intake Bars */}
      <div className="space-y-2.5">
        <div>
          <div className="flex justify-between text-[11px] font-mono mb-1">
            <span className="text-slate-600 font-medium">Protein</span>
            <span className="text-blue-600 font-semibold">
              {health.macros.protein_g}g / {health.macros.protein_target_g}g
            </span>
          </div>
          <div className="h-2 w-full rounded-full bg-slate-100 overflow-hidden">
            <div className="h-full bg-blue-600 rounded-full transition-all" style={{ width: `${proteinPct}%` }} />
          </div>
        </div>
        <div>
          <div className="flex justify-between text-[11px] font-mono mb-1">
            <span className="text-slate-600 font-medium">Calories</span>
            <span className="text-indigo-600 font-semibold">
              {health.macros.calories_current} / {health.macros.calories_target} kcal
            </span>
          </div>
          <div className="h-2 w-full rounded-full bg-slate-100 overflow-hidden">
            <div className="h-full bg-indigo-500 rounded-full transition-all" style={{ width: `${kcalPct}%` }} />
          </div>
        </div>
        <div>
          <div className="flex items-center justify-between text-[11px] font-mono mb-1">
            <span className="text-slate-600 font-medium flex items-center gap-1">
              <Droplets className="h-3 w-3 text-sky-500" /> Water Intake
            </span>
            <div className="flex items-center gap-1.5">
              <span className="text-sky-600 font-semibold">
                {health.water_ml} / {health.water_target_ml}ml
              </span>
              <button
                onClick={() => void onAddWater(250)}
                className="px-2 py-0.5 rounded-full bg-sky-50 border border-sky-200 text-[10px] font-semibold text-sky-700 hover:bg-sky-100"
              >
                +250ml
              </button>
              <button
                onClick={() => void onAddWater(500)}
                className="px-2 py-0.5 rounded-full bg-sky-50 border border-sky-200 text-[10px] font-semibold text-sky-700 hover:bg-sky-100"
              >
                +500ml
              </button>
            </div>
          </div>
          <div className="h-2 w-full rounded-full bg-slate-100 overflow-hidden">
            <div className="h-full bg-sky-500 rounded-full transition-all" style={{ width: `${waterPct}%` }} />
          </div>
        </div>
      </div>

      {/* Reminders & Reports */}
      {health.reminders.length > 0 && (
        <div className="rounded-xl sub-tile p-2.5 space-y-1">
          <div className="flex items-center gap-1.5 text-[10px] font-mono uppercase tracking-wider text-slate-500">
            <Bell className="h-3 w-3 text-blue-600" /> Active Reminders
          </div>
          {health.reminders.slice(0, 2).map((r) => (
            <div key={r.id} className="flex items-center justify-between text-[11px]">
              <span className={r.done ? "line-through text-slate-400" : "text-slate-700"}>{r.title}</span>
              <span className="font-mono text-[10px] text-slate-500">{r.time_ist}</span>
            </div>
          ))}
        </div>
      )}

      {/* Curator Action Strip */}
      <div className="rounded-2xl sub-tile p-3 text-xs space-y-2">
        <div className="font-semibold text-slate-900">{health.training_readiness}</div>
        <p className="text-slate-500 leading-relaxed">{health.meal_plan_note}</p>
        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-200">
          <button
            onClick={() => onAskAgent("Create my Indian diet plan and hydration reminder for today")}
            className="text-[11px] font-semibold text-blue-600 hover:underline"
          >
            Ask AI Diet Curator →
          </button>
          <div className="flex items-center gap-1">
            <FileText className="h-3 w-3 text-slate-400" />
            {(["eod", "monthly", "quarterly"] as const).map((p) => (
              <button
                key={p}
                onClick={() => void onOpenReport(p)}
                className="px-2 py-0.5 rounded-full border border-slate-200 bg-white text-[10px] font-mono uppercase text-slate-600 hover:border-blue-500 hover:text-blue-600"
              >
                {p}
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
