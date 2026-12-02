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
    <section className="stealth-card rounded-3xl p-5 flex flex-col gap-4 lg:col-span-2">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="h-9 w-9 rounded-xl bg-blue-50 border border-blue-200/70 flex items-center justify-center">
            <Briefcase className="h-4 w-4 text-blue-600" />
          </div>
          <div>
            <h2 className="text-sm font-bold tracking-tight text-slate-900">Job Application Funnel & Kanban</h2>
            <p className="text-[11px] font-mono text-slate-500">
              Auto-synced with Inbox & Triage Agent ({applications.length} tracked)
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setAdding((v) => !v)}
            className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-[11px] font-semibold text-slate-700 hover:border-blue-500 hover:text-blue-600 transition-colors"
          >
            <Plus className="h-3 w-3" /> Add Job
          </button>
          <button
            onClick={onSyncInbox}
            className="inline-flex items-center gap-1.5 rounded-full bg-blue-600 px-3.5 py-1.5 text-[11px] font-semibold text-white hover:bg-blue-700 transition-colors"
          >
            Sync From Inbox
            <ArrowRight className="h-3 w-3" />
          </button>
        </div>
      </div>

      {adding && (
        <form onSubmit={(e) => void submitJob(e)} className="flex flex-wrap gap-2 rounded-2xl sub-tile p-3">
          <input
            value={company}
            onChange={(e) => setCompany(e.target.value)}
            placeholder="Company (e.g. Razorpay)"
            className="flex-1 min-w-[140px] rounded-xl bg-white border border-slate-200 px-3 py-1.5 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/30"
          />
          <input
            value={role}
            onChange={(e) => setRole(e.target.value)}
            placeholder="Role (e.g. Senior BA / TAM)"
            className="flex-1 min-w-[160px] rounded-xl bg-white border border-slate-200 px-3 py-1.5 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/30"
          />
          <button type="submit" className="rounded-xl bg-blue-600 px-4 py-1.5 text-xs font-semibold text-white hover:bg-blue-700">
            Save
          </button>
        </form>
      )}

      {/* Funnel Conversion Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
        {STAGES.map((stage) => {
          const count = applications.filter((a) => a.stage === stage).length;
          return (
            <div key={`metric-${stage}`} className="rounded-2xl sub-tile px-3.5 py-2.5 flex items-center justify-between">
              <span className="text-[11px] font-semibold text-slate-600">{stage}</span>
              <span className="font-mono text-sm font-extrabold text-blue-600">{count}</span>
            </div>
          );
        })}
      </div>

      {/* Kanban Columns */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3">
        {STAGES.map((stage) => {
          const items = applications.filter((a) => a.stage === stage);
          return (
            <div key={stage} className="rounded-2xl sub-tile p-3 flex flex-col gap-2.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-700">{stage}</span>
                <span className="font-mono text-[11px] px-2 py-0.5 rounded-full bg-white border border-slate-200 text-slate-600">
                  {items.length}
                </span>
              </div>

              <div className="space-y-2">
                {items.length === 0 ? (
                  <div className="text-[11px] text-slate-400 py-4 text-center border border-dashed border-slate-200 rounded-xl">
                    No applications
                  </div>
                ) : (
                  items.map((job) => (
                    <div
                      key={job.id}
                      className="rounded-xl bg-white border border-slate-200 p-2.5 space-y-1.5 hover:border-blue-400 transition-colors shadow-xs"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <span className="text-xs font-bold text-slate-900 leading-tight">{job.company}</span>
                        <span className="text-[10px] font-mono text-blue-600 shrink-0">{job.source}</span>
                      </div>
                      <p className="text-[11px] text-slate-600 leading-snug">{job.role}</p>
                      <select
                        value={job.stage}
                        onChange={(e) => void onMoveStage(job.id, e.target.value as JobStage)}
                        className="w-full mt-1 rounded-lg bg-slate-50 border border-slate-200 px-2 py-1 text-[10px] font-mono text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500/30"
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
