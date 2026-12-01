"use client";

import { Activity, Flame, HeartPulse, Moon, Upload } from "lucide-react";
import { useRef } from "react";
import type { HealthState } from "@/lib/types";

export function HealthWidget({
  health,
  onUploadXml,
  onAskAgent,
}: {
  health: HealthState;
  onUploadXml: (file: File) => Promise<void>;
  onAskAgent: (prompt: string) => void;
}) {
  const fileRef = useRef<HTMLInputElement>(null);
  const proteinPct = Math.min(100, Math.round((health.macros.protein_g / health.macros.protein_target_g) * 100));
  const kcalPct = Math.min(100, Math.round((health.macros.calories_current / health.macros.calories_target) * 100));

  return (
    <section className="stealth-card rounded-2xl p-5 flex flex-col justify-between gap-4">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <div className="h-8 w-8 rounded-lg bg-[#D2FC00]/10 border border-[#D2FC00]/30 flex items-center justify-center">
            <HeartPulse className="h-4 w-4 text-[#D2FC00]" />
          </div>
          <div>
            <h2 className="text-sm font-semibold tracking-tight text-white">Fitness & Diet Curator</h2>
            <p className="text-[11px] font-mono text-slate-400">Apple Watch Telemetry</p>
          </div>
        </div>
        <button
          onClick={() => fileRef.current?.click()}
          className="inline-flex items-center gap-1.5 rounded-lg border border-[#242A35] bg-[#171A21] px-2.5 py-1.5 text-[11px] font-medium text-slate-200 hover:border-[#D2FC00]/50 hover:text-[#D2FC00] transition-colors"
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
      <div className="flex items-center gap-3.5 rounded-xl bg-[#0C0E11]/90 border border-white/[0.06] p-3">
        <div className="relative h-16 w-16 shrink-0 flex items-center justify-center">
          <svg className="h-16 w-16 -rotate-90" viewBox="0 0 64 64">
            <circle cx="32" cy="32" r="26" fill="none" stroke="#1E232D" strokeWidth="6" />
            <circle
              cx="32"
              cy="32"
              r="26"
              fill="none"
              stroke="#D2FC00"
              strokeWidth="6"
              strokeLinecap="round"
              strokeDasharray={`${Math.round((health.recovery_score / 100) * 163.36)} 163.36`}
            />
          </svg>
          <span className="absolute font-mono text-sm font-bold text-[#D2FC00]">{health.recovery_score}%</span>
        </div>
        <div className="grid grid-cols-3 gap-2 flex-1">
          <div className="rounded-lg bg-[#12151A] border border-white/[0.05] p-2">
            <span className="text-[10px] uppercase tracking-wider text-slate-400 flex items-center gap-1">
              <Activity className="h-2.5 w-2.5 text-emerald-400" /> HRV
            </span>
            <div className="mt-0.5 font-mono text-sm font-bold text-white">{health.hrv_ms}ms</div>
          </div>
          <div className="rounded-lg bg-[#12151A] border border-white/[0.05] p-2">
            <span className="text-[10px] uppercase tracking-wider text-slate-400 flex items-center gap-1">
              <Moon className="h-2.5 w-2.5 text-cyan-400" /> Sleep
            </span>
            <div className="mt-0.5 font-mono text-sm font-bold text-white">{health.sleep_hours}h</div>
          </div>
          <div className="rounded-lg bg-[#12151A] border border-white/[0.05] p-2">
            <span className="text-[10px] uppercase tracking-wider text-slate-400 flex items-center gap-1">
              <Flame className="h-2.5 w-2.5 text-amber-400" /> RHR
            </span>
            <div className="mt-0.5 font-mono text-sm font-bold text-white">{health.resting_hr_bpm}</div>
          </div>
        </div>
      </div>

      {/* Macro Bars */}
      <div className="space-y-2.5">
        <div>
          <div className="flex justify-between text-[11px] font-mono mb-1">
            <span className="text-slate-300">Protein</span>
            <span className="text-[#D2FC00]">
              {health.macros.protein_g}g / {health.macros.protein_target_g}g
            </span>
          </div>
          <div className="h-1.5 w-full rounded-full bg-[#0C0E11] overflow-hidden">
            <div className="h-full bg-[#D2FC00] rounded-full transition-all" style={{ width: `${proteinPct}%` }} />
          </div>
        </div>
        <div>
          <div className="flex justify-between text-[11px] font-mono mb-1">
            <span className="text-slate-300">Calories</span>
            <span className="text-emerald-400">
              {health.macros.calories_current} / {health.macros.calories_target} kcal
            </span>
          </div>
          <div className="h-1.5 w-full rounded-full bg-[#0C0E11] overflow-hidden">
            <div className="h-full bg-emerald-400 rounded-full transition-all" style={{ width: `${kcalPct}%` }} />
          </div>
        </div>
      </div>

      {/* Agent Prescription */}
      <div className="rounded-xl bg-[#0C0E11]/90 border border-[#242A35] p-3 text-xs space-y-1.5">
        <div className="font-medium text-white">{health.training_readiness}</div>
        <p className="text-slate-400 leading-relaxed">{health.meal_plan_note}</p>
        <button
          onClick={() => onAskAgent("Adjust my workout and meal plan for today based on recovery")}
          className="text-[11px] font-mono text-[#D2FC00] hover:underline pt-0.5"
        >
          Ask Curator for Dinner & Training Plan →
        </button>
      </div>
    </section>
  );
}
