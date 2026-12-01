"use client";

import { Briefcase, ArrowRight, Plus } from "lucide-react";
import { useState } from "react";
import type { JobApplication, JobStage } from "@/lib/types";

const STAGES: JobStage[] = ["Applied", "Screening", "Interview", "Offer"];

export function JobsKanbanWidget({
  applications,
  onMoveStage,
  onAddJob,
  onSyncInbox,
}: {
  applications: JobApplication[];
  onMoveStage: (jobId: string, stage: JobStage) => Promise<void>;
  onAddJob: (company: string, role: string) => Promise<void>;
  onSyncInbox: () => void;
}) {
  const [adding, setAdding] = useState(false);
  const [company, setCompany] = useState("");
  const [role, setRole] = useState("");

  const submitJob = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!company.trim() || !role.trim()) return;
    await onAddJob(company.trim(), role.trim());
    setCompany("");
    setRole("");
    setAdding(false);
  };
  return (
    <section className="stealth-card rounded-2xl p-5 flex flex-col gap-4 lg:col-span-2">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="h-8 w-8 rounded-lg bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center">
            <Briefcase className="h-4 w-4 text-cyan-400" />
          </div>
          <div>
            <h2 className="text-sm font-semibold tracking-tight text-white">Job Application Funnel & Kanban</h2>
            <p className="text-[11px] font-mono text-slate-400">
              Auto-synced with Inbox & Triage Agent ({applications.length} tracked)
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setAdding((v) => !v)}
            className="inline-flex items-center gap-1 rounded-lg border border-[#242A35] bg-[#12151A] px-2.5 py-1.5 text-[11px] font-medium text-slate-200 hover:border-cyan-400/50 transition-colors"
          >
            <Plus className="h-3 w-3" /> Add Job
          </button>
          <button
            onClick={onSyncInbox}
            className="inline-flex items-center gap-1.5 rounded-lg border border-cyan-500/30 bg-cyan-500/10 px-3 py-1.5 text-[11px] font-medium text-cyan-300 hover:bg-cyan-500/20 transition-colors"
          >
            Sync From Inbox
            <ArrowRight className="h-3 w-3" />
          </button>
        </div>
      </div>

      {adding && (
        <form onSubmit={(e) => void submitJob(e)} className="flex flex-wrap gap-2 rounded-xl sub-tile p-3">
          <input
            value={company}
            onChange={(e) => setCompany(e.target.value)}
            placeholder="Company (e.g. Razorpay)"
            className="flex-1 min-w-[140px] rounded-lg bg-[#12151A] border border-[#242A35] px-2.5 py-1.5 text-xs text-white focus:outline-none focus:ring-2 focus:ring-cyan-500/30"
          />
          <input
            value={role}
            onChange={(e) => setRole(e.target.value)}
            placeholder="Role (e.g. Senior BA / TAM)"
            className="flex-1 min-w-[160px] rounded-lg bg-[#12151A] border border-[#242A35] px-2.5 py-1.5 text-xs text-white focus:outline-none focus:ring-2 focus:ring-cyan-500/30"
          />
          <button type="submit" className="rounded-lg bg-cyan-500 px-3 py-1.5 text-xs font-semibold text-slate-950 hover:brightness-110">
            Save
          </button>
        </form>
      )}

      {/* Funnel Conversion Strip */}
      <div className="grid grid-cols-4 gap-2">
        {STAGES.map((stage) => {
          const count = applications.filter((a) => a.stage === stage).length;
          return (
            <div key={`metric-${stage}`} className="rounded-xl bg-[#0C0E11]/90 border border-white/[0.06] px-3 py-2 flex items-center justify-between">
              <span className="text-[10px] uppercase tracking-wider text-slate-400">{stage}</span>
              <span className="font-mono text-sm font-bold text-cyan-300">{count}</span>
            </div>
          );
        })}
      </div>

      {/* Kanban Columns */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3">
        {STAGES.map((stage) => {
          const items = applications.filter((a) => a.stage === stage);
          return (
            <div key={stage} className="rounded-xl bg-[#0C0E11] border border-[#242A35] p-3 flex flex-col gap-2.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-200">{stage}</span>
                <span className="font-mono text-[11px] px-2 py-0.5 rounded-full bg-[#171A21] border border-[#242A35] text-slate-300">
                  {items.length}
                </span>
              </div>

              <div className="space-y-2">
                {items.length === 0 ? (
                  <div className="text-[11px] text-slate-500 py-4 text-center border border-dashed border-[#242A35] rounded-lg">
                    No applications
                  </div>
                ) : (
                  items.map((job) => (
                    <div
                      key={job.id}
                      className="rounded-lg bg-[#12151A] border border-[#242A35] p-2.5 space-y-1.5 hover:border-cyan-500/40 transition-colors"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <span className="text-xs font-semibold text-white leading-tight">{job.company}</span>
                        <span className="text-[10px] font-mono text-cyan-400 shrink-0">{job.source}</span>
                      </div>
                      <p className="text-[11px] text-slate-300 leading-snug">{job.role}</p>
                      {job.next_action && (
                        <p className="text-[10px] font-mono text-slate-400 truncate" title={job.next_action}>
                          {job.next_action}
                        </p>
                      )}
                      <select
                        value={job.stage}
                        onChange={(e) => void onMoveStage(job.id, e.target.value as JobStage)}
                        className="w-full mt-1 rounded bg-[#0C0E11] border border-[#242A35] px-2 py-1 text-[10px] font-mono text-slate-300 focus:outline-none focus:ring-2 focus:ring-cyan-500/30"
                        aria-label={`Move ${job.company} stage`}
                      >
                        {["Applied", "Screening", "Interview", "Offer", "Rejected"].map((s) => (
                          <option key={s} value={s}>
                            Stage: {s}
                          </option>
                        ))}
                      </select>
                    </div>
                  ))
                )}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
