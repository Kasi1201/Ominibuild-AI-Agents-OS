"use client";

import React, { useState } from "react";
import { DashboardWrapper } from "@/components/layout/dashboard-wrapper";
import { GlassCard } from "@/components/ui/glass-card";
import { Shield, Users, Server, Radio, ShieldCheck, Play, AlertOctagon } from "lucide-react";

export default function AdminPage() {
  const [sandboxMode, setSandboxMode] = useState(true);
  const [rateLimiterActive, setRateLimiterActive] = useState(true);

  return (
    <DashboardWrapper>
      <div className="space-y-8">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-full bg-slate-200/50 dark:bg-slate-800/50 px-3 py-1 text-xs font-semibold text-red-500 mb-3 border">
            <Shield className="h-3.5 w-3.5" />
            <span>Root Authority Panel</span>
          </div>
          <h1 className="text-3xl font-bold tracking-tight">Admin Operations Control</h1>
          <p className="text-slate-500 mt-1.5">
            Configure global platform thresholds, check database statistics, and inspect active worker nodes.
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          {/* Admin status configs */}
          <div className="md:col-span-1 space-y-6">
            <GlassCard>
              <h3 className="text-lg font-bold mb-4">Worker State Toggles</h3>
              <div className="space-y-4">
                <div className="flex items-center justify-between border-b pb-3">
                  <div>
                    <h4 className="text-sm font-semibold">Mock Sandbox Failover</h4>
                    <p className="text-[10px] text-slate-400">Falls back to sandbox simulation if key validation fails</p>
                  </div>
                  <button
                    onClick={() => setSandboxMode(!sandboxMode)}
                    className={`rounded-full px-3 py-1 text-xs font-bold transition-all ${
                      sandboxMode ? "bg-emerald-500 text-white" : "bg-slate-200 dark:bg-slate-800 text-slate-400"
                    }`}
                  >
                    {sandboxMode ? "ENABLED" : "DISABLED"}
                  </button>
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="text-sm font-semibold">Dynamic Rate Limiting</h4>
                    <p className="text-[10px] text-slate-400">Enforces standard token limits per conversation</p>
                  </div>
                  <button
                    onClick={() => setRateLimiterActive(!rateLimiterActive)}
                    className={`rounded-full px-3 py-1 text-xs font-bold transition-all ${
                      rateLimiterActive ? "bg-emerald-500 text-white" : "bg-slate-200 dark:bg-slate-800 text-slate-400"
                    }`}
                  >
                    {rateLimiterActive ? "ENABLED" : "DISABLED"}
                  </button>
                </div>
              </div>
            </GlassCard>

            <GlassCard>
              <h3 className="text-lg font-bold mb-3">Database Counts</h3>
              <div className="space-y-3 font-semibold text-xs">
                {[
                  { label: "Registered Users", val: "1 (Default Sandbox)" },
                  { label: "Chat Threads", val: "Dynamic (SQLite)" },
                  { label: "RAG Vector Nodes", val: "Dynamic" },
                  { label: "API Key Enclaves", val: "Secure Encrypted" }
                ].map((stat, i) => (
                  <div key={i} className="flex justify-between border-b pb-2 last:border-0 last:pb-0">
                    <span className="text-slate-400">{stat.label}</span>
                    <span>{stat.val}</span>
                  </div>
                ))}
              </div>
            </GlassCard>
          </div>

          {/* Root Logs Grid */}
          <div className="md:col-span-2 space-y-6">
            <GlassCard>
              <h3 className="text-lg font-bold mb-4">Audited Platform Actions</h3>
              <div className="divide-y text-xs font-semibold">
                {[
                  { action: "Prisma Database Push", status: "SUCCESS", node: "worker-01", time: "Just Now" },
                  { action: "API Keys Obfuscation Sync", status: "SUCCESS", node: "worker-02", time: "10 mins ago" },
                  { action: "Knowledge Ingestion Chunking", status: "SUCCESS", node: "worker-01", time: "30 mins ago" },
                  { action: "Sandbox User Provisioned", status: "SUCCESS", node: "system-init", time: "1 hour ago" }
                ].map((log, idx) => (
                  <div key={idx} className="flex items-center justify-between py-3 first:pt-0 last:pb-0">
                    <div className="flex items-center gap-3">
                      <ShieldCheck className="h-4 w-4 text-emerald-500" />
                      <div>
                        <p className="font-bold">{log.action}</p>
                        <p className="text-[10px] text-slate-400">Node ID: {log.node}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <span className="inline-block rounded-full bg-emerald-500/10 px-2 py-0.5 text-[9px] font-bold text-emerald-500 border border-emerald-500/20">
                        {log.status}
                      </span>
                      <p className="text-[10px] text-slate-400 mt-1">{log.time}</p>
                    </div>
                  </div>
                ))}
              </div>
            </GlassCard>
          </div>
        </div>
      </div>
    </DashboardWrapper>
  );
}
