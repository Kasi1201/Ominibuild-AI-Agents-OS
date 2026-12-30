"use client";

import React, { useState } from "react";
import { DashboardWrapper } from "@/components/layout/dashboard-wrapper";
import { GlassCard } from "@/components/ui/glass-card";
import { Settings, User, Sliders, Cpu, Save } from "lucide-react";

export default function SettingsPage() {
  const [userName, setUserName] = useState("Sandbox Developer");
  const [userEmail, setUserEmail] = useState("sandbox@omniagent.os");
  const [defaultModel, setDefaultModel] = useState("gemini-2.5-flash");
  const [sysPrompt, setSysPrompt] = useState("You are Antigravity, the ultimate Multi-Agent Operating System coordinator.");

  return (
    <DashboardWrapper>
      <div className="space-y-8">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-full bg-slate-200/50 dark:bg-slate-800/50 px-3 py-1 text-xs font-semibold text-primary-blue mb-3 border">
            <Settings className="h-3.5 w-3.5" />
            <span>Workspace Preferences</span>
          </div>
          <h1 className="text-3xl font-bold tracking-tight">System Settings</h1>
          <p className="text-slate-500 mt-1.5">
            Configure active profiles, model priority routing, and default LLM system prompts.
          </p>
        </div>

        <div className="max-w-3xl space-y-6">
          <GlassCard className="p-8 space-y-6">
            <div className="flex items-center gap-3 border-b pb-4">
              <User className="h-5 w-5 text-slate-400" />
              <h3 className="text-lg font-bold">Profile Identity</h3>
            </div>
            
            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <label className="text-xs font-bold text-slate-400 uppercase">Developer Name</label>
                <input
                  type="text"
                  value={userName}
                  onChange={(e) => setUserName(e.target.value)}
                  className="w-full mt-1.5 rounded-xl border px-3 py-2 text-sm bg-slate-100/30 dark:bg-slate-900/30 focus:outline-none focus:ring-1 focus:ring-primary-blue"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-slate-400 uppercase">Email Address</label>
                <input
                  type="email"
                  value={userEmail}
                  onChange={(e) => setUserEmail(e.target.value)}
                  className="w-full mt-1.5 rounded-xl border px-3 py-2 text-sm bg-slate-100/30 dark:bg-slate-900/30 focus:outline-none focus:ring-1 focus:ring-primary-blue"
                />
              </div>
            </div>
          </GlassCard>

          <GlassCard className="p-8 space-y-6">
            <div className="flex items-center gap-3 border-b pb-4">
              <Sliders className="h-5 w-5 text-slate-400" />
              <h3 className="text-lg font-bold">Routing Priorities</h3>
            </div>

            <div className="space-y-4">
              <div>
                <label className="text-xs font-bold text-slate-400 uppercase">Fallback Chat Model</label>
                <select
                  value={defaultModel}
                  onChange={(e) => setDefaultModel(e.target.value)}
                  className="w-full mt-1.5 rounded-xl border px-3 py-2.5 text-sm bg-slate-100/30 dark:bg-slate-900/30 dark:text-white focus:outline-none focus:ring-1 focus:ring-primary-blue cursor-pointer"
                >
                  <option value="gemini-2.5-flash">Gemini 2.5 Flash</option>
                  <option value="gemini-2.5-pro">Gemini 2.5 Pro</option>
                  <option value="claude-3-5-sonnet">Claude 3.5 Sonnet</option>
                </select>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-400 uppercase">Primary Orchestrator Instructions</label>
                <textarea
                  value={sysPrompt}
                  onChange={(e) => setSysPrompt(e.target.value)}
                  rows={4}
                  className="w-full mt-1.5 rounded-xl border p-3.5 text-sm bg-slate-100/30 dark:bg-slate-900/30 focus:outline-none focus:ring-1 focus:ring-primary-blue resize-none leading-relaxed"
                />
              </div>
            </div>

            <div className="flex justify-end pt-4 border-t">
              <button
                onClick={() => alert("Settings saved successfully!")}
                className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-primary-blue to-primary-purple text-white px-5 py-2.5 text-sm font-semibold shadow-md hover:opacity-90 transition-opacity"
              >
                <Save className="h-4 w-4" />
                <span>Save Configuration</span>
              </button>
            </div>
          </GlassCard>
        </div>
      </div>
    </DashboardWrapper>
  );
}
