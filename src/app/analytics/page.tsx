"use client";

import React, { useState, useEffect } from "react";
import { DashboardWrapper } from "@/components/layout/dashboard-wrapper";
import { GlassCard } from "@/components/ui/glass-card";
import { BarChart3, TrendingUp, Cpu, DollarSign, Activity, Clock } from "lucide-react";

interface SummaryData {
  totalRequests: number;
  totalTokens: number;
  totalCost: number;
  avgLatency: number;
}

interface RecentLog {
  id: string;
  model: string;
  path: string;
  promptTokens: number;
  completionTokens: number;
  cost: number;
  latency: number;
  createdAt: string;
}

interface ModelUsage {
  model: string;
  count: number;
}

export default function AnalyticsPage() {
  const [summary, setSummary] = useState<SummaryData>({
    totalRequests: 0,
    totalTokens: 0,
    totalCost: 0,
    avgLatency: 0
  });
  const [logs, setLogs] = useState<RecentLog[]>([]);
  const [modelSplit, setModelSplit] = useState<ModelUsage[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchAnalytics();
  }, []);

  const fetchAnalytics = async () => {
    try {
      const res = await fetch("/api/analytics");
      const data = await res.json();
      if (data.summary) setSummary(data.summary);
      if (data.recentLogs) setLogs(data.recentLogs);
      if (data.modelSplit) setModelSplit(data.modelSplit);
    } catch (e) {
      console.error("Error fetching analytics:", e);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <DashboardWrapper>
      <div className="space-y-8">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-full bg-slate-200/50 dark:bg-slate-800/50 px-3 py-1 text-xs font-semibold text-primary-purple mb-3 border">
            <BarChart3 className="h-3.5 w-3.5" />
            <span>Usage Insights</span>
          </div>
          <h1 className="text-3xl font-bold tracking-tight">System Analytics</h1>
          <p className="text-slate-500 mt-1.5">
            Monitor API throughput, token budgets, response costs, and provider latencies in real-time.
          </p>
        </div>

        {/* Stats Grid */}
        <div className="grid gap-6 grid-cols-2 lg:grid-cols-4">
          {[
            { label: "Total Requests", val: summary.totalRequests, icon: Activity, color: "text-blue-500 bg-blue-500/10" },
            { label: "Tokens Processed", val: summary.totalTokens.toLocaleString(), icon: Cpu, color: "text-purple-500 bg-purple-500/10" },
            { label: "Total Cost Model", val: `$${summary.totalCost.toFixed(5)}`, icon: DollarSign, color: "text-amber-500 bg-amber-500/10" },
            { label: "Avg Latency", val: `${summary.avgLatency}ms`, icon: Clock, color: "text-emerald-500 bg-emerald-500/10" }
          ].map((card, idx) => {
            const Icon = card.icon;
            return (
              <GlassCard key={idx} interactive>
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">{card.label}</span>
                  <div className={`rounded-xl p-2 border border-slate-300/15 ${card.color}`}>
                    <Icon className="h-4.5 w-4.5" />
                  </div>
                </div>
                <div className="mt-4">
                  <h3 className="text-2xl font-bold">{isLoading ? "---" : card.val}</h3>
                </div>
              </GlassCard>
            );
          })}
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          {/* Model Split Chart Mock/List */}
          <GlassCard className="md:col-span-1">
            <h3 className="text-lg font-bold mb-4">Model Usage Split</h3>
            <div className="space-y-4">
              {isLoading || modelSplit.length === 0 ? (
                <div className="text-center text-xs text-slate-400 py-6">
                  No active model logs recorded in database.
                </div>
              ) : (
                modelSplit.map((split, i) => {
                  const percent = Math.min(100, Math.round((split.count / summary.totalRequests) * 100));
                  return (
                    <div key={i} className="space-y-1.5">
                      <div className="flex justify-between text-xs font-semibold">
                        <span className="truncate pr-2">{split.model}</span>
                        <span>{split.count} calls ({percent}%)</span>
                      </div>
                      <div className="h-2 w-full bg-slate-200/50 dark:bg-slate-800 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-gradient-to-r from-primary-blue to-primary-purple rounded-full"
                          style={{ width: `${percent}%` }}
                        />
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </GlassCard>

          {/* Recent API logs Table */}
          <GlassCard className="md:col-span-2">
            <h3 className="text-lg font-bold mb-4">Audit Logs / Latency Records</h3>
            <div className="overflow-x-auto">
              {isLoading || logs.length === 0 ? (
                <div className="text-center text-xs text-slate-400 py-6">
                  No api calls logged.
                </div>
              ) : (
                <table className="w-full text-left text-xs font-semibold">
                  <thead>
                    <tr className="border-b text-slate-400 font-bold uppercase tracking-wider pb-2">
                      <th className="pb-3">Timestamp</th>
                      <th className="pb-3">Model</th>
                      <th className="pb-3">Tokens</th>
                      <th className="pb-3">Cost</th>
                      <th className="pb-3">Latency</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y">
                    {logs.map((log) => (
                      <tr key={log.id}>
                        <td className="py-3 text-slate-500">
                          {new Date(log.createdAt).toLocaleTimeString()}
                        </td>
                        <td className="py-3 truncate max-w-[100px] font-bold">{log.model}</td>
                        <td className="py-3 font-mono">
                          {(log.promptTokens + log.completionTokens).toLocaleString()}
                        </td>
                        <td className="py-3 font-mono text-slate-500">
                          ${log.cost.toFixed(5)}
                        </td>
                        <td className="py-3 text-emerald-500 font-bold">
                          {log.latency}ms
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </GlassCard>
        </div>
      </div>
    </DashboardWrapper>
  );
}
