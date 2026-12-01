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

  return (
    <section className="stealth-card rounded-2xl p-5 flex flex-col justify-between gap-4">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <div className="h-8 w-8 rounded-lg bg-[#D2FC00]/15 border border-[#D2FC00]/35 flex items-center justify-center">
            <HeartPulse className="h-4 w-4 text-[#D2FC00]" />
          </div>
          <div>
            <h2 className="text-sm font-semibold tracking-tight text-white">Fitness, Diet & Hydration</h2>
            <p className="text-[11px] font-mono text-slate-400">Apple Watch + AI Curator</p>
          </div>
        </div>
        <button
          onClick={() => fileRef.current?.click()}
          className="inline-flex items-center gap-1.5 rounded-lg border border-[#242A35] bg-[#171A21] px-2.5 py-1.5 text-[11px] font-medium text-slate-200 hover:border-[#D2FC00]/50 transition-colors"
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

      {/* Recovery Ring & Telemetry Strip */}
      <div className="flex items-center gap-3.5 rounded-xl sub-tile p-3">
        <div className="relative h-16 w-16 shrink-0 flex items-center justify-center">
          <svg className="h-16 w-16 -rotate-90" viewBox="0 0 64 64">
            <circle cx="32" cy="32" r="26" fill="none" stroke="rgba(148,163,184,0.2)" strokeWidth="6" />
            <circle
              cx="32"
              cy="32"
              r="26"
              fill="none"
              stroke="#10B981"
              strokeWidth="6"
              strokeLinecap="round"
              strokeDasharray={`${Math.round((health.recovery_score / 100) * 163.36)} 163.36`}
            />
          </svg>
          <span className="absolute font-mono text-sm font-bold text-emerald-400">{health.recovery_score}%</span>
        </div>
        <div className="grid grid-cols-3 gap-2 flex-1">
          <div className="rounded-lg bg-[#12151A] border border-[#242A35] p-2">
            <span className="text-[10px] uppercase tracking-wider text-slate-400 flex items-center gap-1">
              <Activity className="h-2.5 w-2.5 text-emerald-400" /> HRV
            </span>
            <div className="mt-0.5 font-mono text-sm font-bold text-white">{health.hrv_ms}ms</div>
          </div>
          <div className="rounded-lg bg-[#12151A] border border-[#242A35] p-2">
            <span className="text-[10px] uppercase tracking-wider text-slate-400 flex items-center gap-1">
              <Moon className="h-2.5 w-2.5 text-cyan-400" /> Sleep
            </span>
            <div className="mt-0.5 font-mono text-sm font-bold text-white">{health.sleep_hours}h</div>
          </div>
          <div className="rounded-lg bg-[#12151A] border border-[#242A35] p-2">
            <span className="text-[10px] uppercase tracking-wider text-slate-400 flex items-center gap-1">
              <Flame className="h-2.5 w-2.5 text-amber-400" /> RHR
            </span>
            <div className="mt-0.5 font-mono text-sm font-bold text-white">{health.resting_hr_bpm}</div>
          </div>
        </div>
      </div>

      {/* Macro & Water Intake Bars */}
      <div className="space-y-2.5">
        <div>
          <div className="flex justify-between text-[11px] font-mono mb-1">
            <span className="text-slate-300">Protein</span>
            <span className="text-emerald-400">
              {health.macros.protein_g}g / {health.macros.protein_target_g}g
            </span>
          </div>
          <div className="h-1.5 w-full rounded-full bg-[#0C0E11] overflow-hidden">
            <div className="h-full bg-emerald-400 rounded-full transition-all" style={{ width: `${proteinPct}%` }} />
          </div>
        </div>
        <div>
          <div className="flex justify-between text-[11px] font-mono mb-1">
            <span className="text-slate-300">Calories</span>
            <span className="text-amber-400">
              {health.macros.calories_current} / {health.macros.calories_target} kcal
            </span>
          </div>
          <div className="h-1.5 w-full rounded-full bg-[#0C0E11] overflow-hidden">
            <div className="h-full bg-amber-400 rounded-full transition-all" style={{ width: `${kcalPct}%` }} />
          </div>
        </div>
        <div>
          <div className="flex items-center justify-between text-[11px] font-mono mb-1">
            <span className="text-slate-300 flex items-center gap-1">
              <Droplets className="h-3 w-3 text-cyan-400" /> Water Intake
            </span>
            <div className="flex items-center gap-1.5">
              <span className="text-cyan-400">
                {health.water_ml} / {health.water_target_ml}ml
              </span>
              <button
                onClick={() => void onAddWater(250)}
                className="px-1.5 py-0.5 rounded bg-cyan-500/15 border border-cyan-500/30 text-[10px] text-cyan-300 hover:bg-cyan-500/25"
              >
                +250ml
              </button>
              <button
                onClick={() => void onAddWater(500)}
                className="px-1.5 py-0.5 rounded bg-cyan-500/15 border border-cyan-500/30 text-[10px] text-cyan-300 hover:bg-cyan-500/25"
              >
                +500ml
              </button>
            </div>
          </div>
          <div className="h-1.5 w-full rounded-full bg-[#0C0E11] overflow-hidden">
            <div className="h-full bg-cyan-400 rounded-full transition-all" style={{ width: `${waterPct}%` }} />
          </div>
        </div>
      </div>

      {/* Reminders & Reports */}
      {health.reminders.length > 0 && (
        <div className="rounded-xl sub-tile p-2.5 space-y-1">
          <div className="flex items-center gap-1.5 text-[10px] font-mono uppercase tracking-wider text-slate-400">
            <Bell className="h-3 w-3 text-amber-400" /> Active Reminders
          </div>
          {health.reminders.slice(0, 2).map((r) => (
            <div key={r.id} className="flex items-center justify-between text-[11px]">
              <span className={r.done ? "line-through text-slate-500" : "text-slate-200"}>{r.title}</span>
              <span className="font-mono text-[10px] text-slate-400">{r.time_ist}</span>
            </div>
          ))}
        </div>
      )}

      {/* Agent Prescription + Report Triggers */}
      <div className="rounded-xl sub-tile p-3 text-xs space-y-2">
        <div className="font-medium text-white">{health.training_readiness}</div>
        <p className="text-slate-400 leading-relaxed">{health.meal_plan_note}</p>
        <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-[#242A35]">
          <button
            onClick={() => onAskAgent("Create my Indian diet plan and hydration reminder for today")}
            className="text-[11px] font-mono text-emerald-400 hover:underline"
          >
            Ask AI Diet Curator →
          </button>
          <div className="flex items-center gap-1">
            <FileText className="h-3 w-3 text-slate-400" />
            {(["eod", "monthly", "quarterly"] as const).map((p) => (
              <button
                key={p}
                onClick={() => void onOpenReport(p)}
                className="px-2 py-0.5 rounded border border-[#242A35] bg-[#12151A] text-[10px] font-mono uppercase text-slate-300 hover:border-emerald-400/50"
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
