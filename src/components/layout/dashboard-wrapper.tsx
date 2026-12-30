"use client";

import React from "react";
import { Sidebar } from "./sidebar";
import { Sparkles, Terminal } from "lucide-react";

interface DashboardWrapperProps {
  children: React.ReactNode;
}

export function DashboardWrapper({ children }: DashboardWrapperProps) {
  return (
    <div className="min-h-screen">
      {/* Sidebar Navigation */}
      <Sidebar />

      {/* Main Content Area */}
      <div className="pl-20 md:pl-20 transition-all duration-300">
        <div className="mx-auto min-h-screen max-w-7xl px-4 py-6 md:px-8">
          
          {/* Top Sticky Header */}
          <header className="mb-8 flex items-center justify-between rounded-2xl glass-panel px-6 py-4 shadow-sm border">
            <div>
              <h1 className="text-sm font-semibold text-slate-500 dark:text-slate-400">Omni Agent OS</h1>
              <div className="flex items-center gap-1.5 mt-0.5">
                <div className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                <span className="text-xs font-medium text-slate-400 dark:text-slate-500">All Agents Sandbox Active</span>
              </div>
            </div>
            
            <div className="flex items-center gap-4">
              {/* Dummy Agent Activity Badge */}
              <div className="hidden sm:flex items-center gap-2 rounded-xl bg-primary-blue/10 dark:bg-primary-blue/20 px-3.5 py-1.5 border border-primary-blue/30 text-primary-blue text-xs font-semibold">
                <Terminal className="h-3.5 w-3.5" />
                <span>Orchestrator Idle</span>
              </div>

              {/* User Avatar */}
              <div className="h-9 w-9 rounded-xl border border-primary-purple/30 bg-gradient-to-tr from-primary-blue to-primary-purple p-[1px] shadow-md">
                <div className="flex h-full w-full items-center justify-center rounded-[10px] bg-slate-900 text-xs font-bold text-white">
                  K
                </div>
              </div>
            </div>
          </header>

          {/* Child Pages */}
          <main className="pb-12">{children}</main>
        </div>
      </div>
    </div>
  );
}
