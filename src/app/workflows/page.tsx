"use client";

import React from "react";
import { DashboardWrapper } from "@/components/layout/dashboard-wrapper";
import { GlassCard } from "@/components/ui/glass-card";
import { GitBranch, Play, Plus, Sparkles, CheckCircle2, ChevronRight } from "lucide-react";

export default function WorkflowsPage() {
  const pipelines = [
    {
      name: "Research Intelligence Loop",
      description: "Combines Web Researcher API with Writer Specialist to auto-compile deep-dive reports.",
      stages: ["Crawler Agent", "RAG Vector Check", "Writer Specialist"],
      status: "Configured"
    },
    {
      name: "Autonomous Sandbox Coder",
      description: "Launches Developer Agent to write logic, evaluate in code sandbox, and iterate on console logs.",
      stages: ["Coder Agent", "Safe VM Runner", "Reviewer Agent"],
      status: "Configured"
    },
    {
      name: "CSV Data Analytics Flow",
      description: "Processes CSV spreadsheet tables, executes mathematical counts, and saves a markdown memo.",
      stages: ["Data Parser", "Stats Calculator", "File Generator"],
      status: "Ready"
    }
  ];

  return (
    <DashboardWrapper>
      <div className="space-y-8">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-full bg-slate-200/50 dark:bg-slate-800/50 px-3 py-1 text-xs font-semibold text-primary-purple mb-3 border">
            <GitBranch className="h-3.5 w-3.5" />
            <span>Structured Orchestration</span>
          </div>
          <h1 className="text-3xl font-bold tracking-tight">Agentic Workflows</h1>
          <p className="text-slate-500 mt-1.5">
            Chain model prompts, custom tool configurations, and specialized agents into reusable automated pipelines.
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          <div className="md:col-span-2 space-y-6">
            {pipelines.map((flow, idx) => (
              <GlassCard key={idx} className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6" interactive>
                <div className="space-y-3">
                  <div className="flex items-center gap-2">
                    <h3 className="text-lg font-bold">{flow.name}</h3>
                    <span className="inline-flex items-center rounded-full bg-emerald-500/10 px-2 py-0.5 text-[10px] font-semibold text-emerald-500 border border-emerald-500/20">
                      {flow.status}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 max-w-lg">{flow.description}</p>
                  
                  {/* Stages Timeline */}
                  <div className="flex flex-wrap items-center gap-2 pt-2">
                    {flow.stages.map((stage, sIdx) => (
                      <React.Fragment key={sIdx}>
                        {sIdx > 0 && <ChevronRight className="h-3.5 w-3.5 text-slate-400" />}
                        <div className="rounded-xl border bg-slate-100 dark:bg-slate-900/50 px-3 py-1 text-xs font-bold text-slate-600 dark:text-slate-400">
                          {stage}
                        </div>
                      </React.Fragment>
                    ))}
                  </div>
                </div>

                <button
                  onClick={() => alert(`Launching ${flow.name} pipeline workflow...`)}
                  className="flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-primary-blue to-primary-purple text-white px-4 py-2.5 text-sm font-semibold shadow-md hover:opacity-90 transition-opacity shrink-0 w-full md:w-auto"
                >
                  <Play className="h-4 w-4" />
                  <span>Execute</span>
                </button>
              </GlassCard>
            ))}
          </div>

          {/* Quick Creator card */}
          <div className="md:col-span-1">
            <GlassCard className="h-full flex flex-col justify-between">
              <div className="space-y-4">
                <div className="h-10 w-10 flex items-center justify-center rounded-xl bg-purple-500/10 dark:bg-purple-500/20 text-purple-500 border border-purple-500/20">
                  <Sparkles className="h-5 w-5" />
                </div>
                <h3 className="text-lg font-bold">Assemble Custom Pipeline</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                  Design bespoke sequential tasks by selecting provider models, hooking execution steps, and mapping output vectors.
                </p>
              </div>

              <button
                onClick={() => alert("Launching pipeline editor sandbox...")}
                className="mt-6 w-full flex items-center justify-center gap-2 rounded-xl border border-dashed border-primary-purple/35 text-primary-purple py-3 text-sm font-semibold hover:bg-primary-purple/5 transition-all"
              >
                <Plus className="h-4 w-4" />
                <span>Create Pipeline</span>
              </button>
            </GlassCard>
          </div>
        </div>
      </div>
    </DashboardWrapper>
  );
}
