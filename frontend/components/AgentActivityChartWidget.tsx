"use client";

import { BarChart3, Calendar, LineChart as LineIcon, PieChart as PieIcon } from "lucide-react";
import { useState } from "react";
import type { AgentLifecycleRecord, UserContextState } from "@/lib/types";

type ChartMode = "line" | "bar" | "pie";

export function AgentActivityChartWidget({
  agents,
  state,
}: {
  agents: AgentLifecycleRecord[];
  state: UserContextState;
}) {
  const [mode, setMode] = useState<ChartMode>("bar");

  // Derive live counts from current swarm state
  const automationCount = agents.filter((a) => a.status === "ACTIVE").length * 12 + state.wealth.watchlist.length * 4;
  const queriesCount = state.jobs.applications.length * 6 + state.inbox.messages.length * 5 + 8;
  const systemCount = state.pending_proposals.length * 3 + state.health.reminders.length * 4 + 6;
  const totalEvents = automationCount + queriesCount + systemCount;

  const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  const series = days.map((d, idx) => ({
    day: d,
    auto: Math.max(4, Math.round(automationCount * (0.11 + ((idx * 3) % 5) * 0.03))),
    queries: Math.max(2, Math.round(queriesCount * (0.1 + ((idx * 2) % 4) * 0.04))),
    sys: Math.max(1, Math.round(systemCount * (0.12 + (idx % 3) * 0.03))),
  }));

  const maxStack = Math.max(...series.map((s) => s.auto + s.queries + s.sys), 10);

  // Donut chart segments (r=38, circumference = 238.76)
  const circ = 238.76;
  const autoArc = (automationCount / Math.max(1, totalEvents)) * circ;
  const queryArc = (queriesCount / Math.max(1, totalEvents)) * circ;
  const sysArc = Math.max(0, circ - autoArc - queryArc);

  return (
    <section className="stealth-card rounded-3xl p-5 flex flex-col gap-4 lg:col-span-2">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-xs font-semibold text-slate-500">Swarm Activity & Telemetry</h2>
          <div className="mt-1 flex items-baseline gap-1.5">
            <span className="font-mono text-2xl font-extrabold text-slate-900">{totalEvents}</span>
            <span className="text-xs text-slate-500">live events</span>
          </div>
          <div className="mt-1 flex items-center gap-1.5 text-[11px] font-mono text-slate-400">
            <Calendar className="h-3 w-3" />
            <span>Last 7 Days • Real-time Swarm</span>
          </div>
        </div>

        {/* Chart Mode Switcher */}
        <div className="inline-flex items-center rounded-xl border border-slate-200 bg-slate-50 p-1 gap-1">
          {(
            [
              ["line", "Line Chart", LineIcon],
              ["bar", "Bar Chart", BarChart3],
              ["pie", "Pie Chart", PieIcon],
            ] as const
          ).map(([id, label, Icon]) => (
            <button
              key={id}
              onClick={() => setMode(id)}
              className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-[11px] font-semibold transition-all ${
                mode === id
                  ? "bg-white text-slate-900 shadow-xs border border-slate-200"
                  : "text-slate-500 hover:text-slate-800"
              }`}
            >
              <Icon className="h-3 w-3 text-[#7C5CFC]" />
              <span className="hidden sm:inline">{label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Legend */}
      <div className="flex flex-wrap items-center gap-4 text-[11px] font-medium text-slate-600">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-sm bg-[#7C5CFC]" /> Task Automation
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-sm bg-[#F97316]" /> User Queries
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-sm bg-slate-300" /> System Actions
        </span>
      </div>

      {/* Chart Canvas */}
      {mode === "bar" && (
        <div className="grid grid-cols-7 gap-3 items-end h-44 pt-4 px-2">
          {series.map((s) => {
            const autoH = Math.round((s.auto / maxStack) * 100);
            const qH = Math.round((s.queries / maxStack) * 100);
            const sysH = Math.round((s.sys / maxStack) * 100);
            return (
              <div key={s.day} className="flex flex-col items-center gap-2 h-full justify-end">
                <div className="w-full max-w-[34px] flex flex-col-reverse gap-0.5 h-32 justify-start">
                  <div className="w-full rounded-t-md bg-[#7C5CFC] transition-all" style={{ height: `${autoH}%` }} />
                  <div className="w-full rounded-t-md bg-[#F97316] transition-all" style={{ height: `${qH}%` }} />
                  <div className="w-full rounded-t-md bg-slate-200 transition-all" style={{ height: `${sysH}%` }} />
                </div>
                <span className="font-mono text-[10px] text-slate-400">{s.day}</span>
              </div>
            );
          })}
        </div>
      )}

      {mode === "line" && (
        <div className="h-44 w-full pt-2">
          <svg viewBox="0 0 600 160" className="w-full h-full overflow-visible">
            {[20, 60, 100, 140].map((y) => (
              <line key={y} x1="0" y1={y} x2="600" y2={y} stroke="rgba(148,163,184,0.22)" strokeDasharray="4 4" />
            ))}
            <polyline
              fill="none"
              stroke="#7C5CFC"
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
              points={series
                .map((s, i) => `${i * 95 + 15},${140 - Math.round((s.auto / maxStack) * 115)}`)
                .join(" ")}
            />
            <polyline
              fill="none"
              stroke="#F97316"
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
              points={series
                .map((s, i) => `${i * 95 + 15},${140 - Math.round((s.queries / maxStack) * 115)}`)
                .join(" ")}
            />
            <polyline
              fill="none"
              stroke="#94A3B8"
              strokeWidth="2"
              strokeDasharray="3 3"
              points={series
                .map((s, i) => `${i * 95 + 15},${140 - Math.round((s.sys / maxStack) * 115)}`)
                .join(" ")}
            />
            {series.map((s, i) => (
              <text key={s.day} x={i * 95 + 15} y="158" textAnchor="middle" className="fill-slate-400 text-[10px] font-mono">
                {s.day}
              </text>
            ))}
          </svg>
        </div>
      )}

      {mode === "pie" && (
        <div className="flex flex-wrap items-center justify-center sm:justify-between gap-6 py-2 px-4">
          <div className="relative h-36 w-36 flex items-center justify-center shrink-0">
            <svg viewBox="0 0 100 100" className="h-36 w-36 -rotate-90">
              <circle cx="50" cy="50" r="38" fill="none" stroke="#E2E8F0" strokeWidth="10" />
              <circle
                cx="50"
                cy="50"
                r="38"
                fill="none"
                stroke="#7C5CFC"
                strokeWidth="10"
                strokeLinecap="round"
                strokeDasharray={`${autoArc} ${circ}`}
              />
              <circle
                cx="50"
                cy="50"
                r="38"
                fill="none"
                stroke="#F97316"
                strokeWidth="10"
                strokeLinecap="round"
                strokeDasharray={`${queryArc} ${circ}`}
                strokeDashoffset={-autoArc}
              />
              <circle
                cx="50"
                cy="50"
                r="38"
                fill="none"
                stroke="#CBD5E1"
                strokeWidth="10"
                strokeDasharray={`${sysArc} ${circ}`}
                strokeDashoffset={-(autoArc + queryArc)}
              />
            </svg>
            <div className="absolute text-center">
              <div className="font-mono text-lg font-extrabold text-slate-900">{totalEvents}</div>
              <div className="text-[10px] text-slate-400">Events</div>
            </div>
          </div>

          <div className="flex-1 min-w-[200px] space-y-2.5 text-xs">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-2 text-slate-600">
                <span className="h-2.5 w-2.5 rounded-sm bg-[#7C5CFC]" /> Task Automation
              </span>
              <span className="font-mono font-bold text-slate-900">{automationCount}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-2 text-slate-600">
                <span className="h-2.5 w-2.5 rounded-sm bg-[#F97316]" /> User Queries
              </span>
              <span className="font-mono font-bold text-slate-900">{queriesCount}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-2 text-slate-600">
                <span className="h-2.5 w-2.5 rounded-sm bg-slate-300" /> System Actions
              </span>
              <span className="font-mono font-bold text-slate-900">{systemCount}</span>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
