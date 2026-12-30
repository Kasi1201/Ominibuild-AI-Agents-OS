"use client";

import React, { useState } from "react";
import { DashboardWrapper } from "@/components/layout/dashboard-wrapper";
import { GlassCard } from "@/components/ui/glass-card";
import { motion } from "framer-motion";
import {
  Bot,
  Terminal,
  Play,
  CheckCircle,
  HelpCircle,
  Clock,
  Sparkles,
  GitPullRequest,
  Search,
  Code2,
  FileSpreadsheet,
  AlertTriangle
} from "lucide-react";
import { AgentStep } from "@/lib/agents/orchestrator";

const AVAILABLE_AGENTS = [
  {
    type: "manager",
    name: "General Manager Agent",
    description: "Accepts broad goals, schedules complex workflows, and delegates sub-tasks to specialists.",
    icon: Bot,
    color: "text-blue-500 bg-blue-500/10 border-blue-500/20"
  },
  {
    type: "research",
    name: "Web Research Specialist",
    description: "Performs web crawling, fact-checking, and generates markdown intelligence reports inside the workspace.",
    icon: Search,
    color: "text-purple-500 bg-purple-500/10 border-purple-500/20"
  },
  {
    type: "developer",
    name: "Autonomous Coder Agent",
    description: "Drafts code files, executes javascript logic inside sandboxes, and debugs compilation errors.",
    icon: Code2,
    color: "text-emerald-500 bg-emerald-500/10 border-emerald-500/20"
  }
];

export default function AgentsPage() {
  const [selectedAgent, setSelectedAgent] = useState("manager");
  const [goal, setGoal] = useState("");
  const [logs, setLogs] = useState<string[]>([]);
  const [stepsList, setStepsList] = useState<AgentStep[]>([]);
  const [isRunning, setIsRunning] = useState(false);

  const startAgentWorkflow = async () => {
    if (!goal.trim()) return;

    setIsRunning(true);
    setLogs([]);
    setStepsList([]);

    try {
      const res = await fetch("/api/agents/run", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          goal,
          agentType: selectedAgent
        })
      });

      if (!res.ok) throw new Error("Failed to initialize agent loop");

      const reader = res.body?.getReader();
      const decoder = new TextDecoder();

      while (true) {
        const { value, done } = await reader!.read();
        if (done) break;

        const chunk = decoder.decode(value);
        const lines = chunk.split("\n");

        for (const line of lines) {
          if (line.startsWith("data: ")) {
            try {
              const data = JSON.parse(line.slice(6));
              if (data.log) {
                setLogs(prev => [...prev, data.log]);
              }
              if (data.steps) {
                setStepsList(data.steps);
              }
            } catch (err) {}
          }
        }
      }
    } catch (e: any) {
      setLogs(prev => [...prev, `[CRITICAL ERROR]: ${e.message}`]);
    } finally {
      setIsRunning(false);
    }
  };

  const getStepStatusIcon = (status: string) => {
    switch (status) {
      case "completed":
        return <CheckCircle className="h-4.5 w-4.5 text-emerald-500 shrink-0" />;
      case "running":
        return <Clock className="h-4.5 w-4.5 text-primary-blue animate-spin shrink-0" />;
      case "failed":
        return <AlertTriangle className="h-4.5 w-4.5 text-red-500 shrink-0" />;
      default:
        return <HelpCircle className="h-4.5 w-4.5 text-slate-400 dark:text-slate-500 shrink-0" />;
    }
  };

  return (
    <DashboardWrapper>
      <div className="space-y-8">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-full bg-slate-200/50 dark:bg-slate-800/50 px-3 py-1 text-xs font-semibold text-primary-blue mb-3 border">
            <GitPullRequest className="h-3.5 w-3.5" />
            <span>Multi-Agent Task Orchestrator</span>
          </div>
          <h1 className="text-3xl font-bold tracking-tight">Autonomous Agent Workspace</h1>
          <p className="text-slate-500 mt-1.5">
            Configure agent workflows, delegate tasks to specialists, and track step-by-step reasoning in real-time.
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          {/* Left Config Panel */}
          <div className="md:col-span-1 space-y-6">
            <GlassCard>
              <h3 className="text-lg font-bold mb-4">Select Specialist Agent</h3>
              <div className="space-y-3">
                {AVAILABLE_AGENTS.map((agent) => {
                  const Icon = agent.icon;
                  const isSelected = selectedAgent === agent.type;
                  return (
                    <div
                      key={agent.type}
                      onClick={() => !isRunning && setSelectedAgent(agent.type)}
                      className={`group cursor-pointer rounded-xl border p-4 transition-all ${
                        isSelected
                          ? "bg-slate-200/50 dark:bg-slate-800/70 border-primary-blue"
                          : isRunning
                          ? "opacity-50 cursor-not-allowed"
                          : "hover:bg-slate-200/20 dark:hover:bg-slate-800/20"
                      }`}
                    >
                      <div className="flex gap-3">
                        <div className={`rounded-xl p-2 shrink-0 border ${agent.color}`}>
                          <Icon className="h-5 w-5" />
                        </div>
                        <div>
                          <h4 className="text-sm font-bold">{agent.name}</h4>
                          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                            {agent.description}
                          </p>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </GlassCard>

            <GlassCard>
              <h3 className="text-lg font-bold mb-3">Define Agent Goal</h3>
              <textarea
                value={goal}
                onChange={(e) => setGoal(e.target.value)}
                placeholder="e.g. Research core specs of DeepSeek R1 and create report.md"
                disabled={isRunning}
                className="w-full rounded-xl border p-3 text-sm min-h-[120px] bg-slate-100/30 dark:bg-slate-900/30 focus:outline-none focus:ring-1 focus:ring-primary-blue resize-none"
              />
              <button
                onClick={startAgentWorkflow}
                disabled={isRunning || !goal.trim()}
                className="w-full mt-4 flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-primary-blue to-primary-purple text-white py-3 text-sm font-semibold shadow-md hover:opacity-90 transition-opacity disabled:opacity-40"
              >
                {isRunning ? (
                  <>
                    <Clock className="h-4 w-4 animate-spin" />
                    <span>Delegating...</span>
                  </>
                ) : (
                  <>
                    <Play className="h-4 w-4" />
                    <span>Launch Agent Loop</span>
                  </>
                )}
              </button>
            </GlassCard>
          </div>

          {/* Right Execution Monitor Console */}
          <div className="md:col-span-2 space-y-6">
            {/* Steps Checklist Card */}
            <GlassCard>
              <div className="flex items-center gap-2 mb-4">
                <Sparkles className="h-5 w-5 text-primary-purple animate-pulse" />
                <h3 className="text-lg font-bold">Execution Plan Checklist</h3>
              </div>

              {stepsList.length === 0 ? (
                <div className="py-6 text-center text-slate-400 dark:text-slate-500 text-sm">
                  Waiting to generate plan checklist...
                </div>
              ) : (
                <div className="divide-y border rounded-xl overflow-hidden bg-slate-100/10 dark:bg-slate-900/10">
                  {stepsList.map((step) => (
                    <div key={step.step} className="flex items-center justify-between p-4 text-sm font-medium">
                      <div className="flex items-center gap-3">
                        {getStepStatusIcon(step.status)}
                        <span>
                          Step {step.step}: {step.description}
                        </span>
                      </div>
                      {step.toolToUse && (
                        <div className="rounded-lg bg-slate-200/50 dark:bg-slate-800 px-2.5 py-1 text-xs text-slate-500 dark:text-slate-400 border border-slate-300/20 font-mono">
                          {step.toolToUse}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </GlassCard>

            {/* Live Terminal Console Card */}
            <GlassCard className="flex-1 flex flex-col min-h-[300px]">
              <div className="flex items-center gap-2 mb-4">
                <Terminal className="h-5 w-5 text-slate-400" />
                <h3 className="text-lg font-bold">Execution Log Console</h3>
              </div>

              <div className="flex-1 rounded-xl bg-black border border-slate-800 p-4 font-mono text-xs text-emerald-400 h-64 overflow-y-auto space-y-2 leading-relaxed shadow-inner">
                {logs.length === 0 ? (
                  <span className="text-slate-600 block">SYSTEM IDLE: Trigger a goal to initiate stdout stream...</span>
                ) : (
                  logs.map((log, idx) => (
                    <div key={idx} className="block border-b border-slate-900/40 pb-1">
                      <span className="text-slate-500 font-bold shrink-0 select-none mr-2">$</span>
                      <span>{log}</span>
                    </div>
                  ))
                )}
              </div>
            </GlassCard>
          </div>
        </div>
      </div>
    </DashboardWrapper>
  );
}
