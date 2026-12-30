"use client";

import React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { DashboardWrapper } from "@/components/layout/dashboard-wrapper";
import { GlassCard } from "@/components/ui/glass-card";
import {
  MessageSquare,
  Bot,
  BookOpen,
  ArrowRight,
  TrendingUp,
  Cpu,
  DollarSign,
  Layers,
  Sparkles
} from "lucide-react";

export default function Home() {
  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0 },
  };

  return (
    <DashboardWrapper>
      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="show"
        className="space-y-8"
      >
        {/* Welcome Section */}
        <motion.div variants={itemVariants} className="text-center md:text-left">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-slate-200/50 dark:bg-slate-800/50 px-3 py-1 text-xs font-semibold text-primary-purple mb-4 border border-slate-300/30">
            <Sparkles className="h-3.5 w-3.5" />
            <span>Introducing Gemini-Powered Agentic Architecture</span>
          </div>
          <h1 className="text-4xl font-extrabold tracking-tight md:text-5xl lg:text-6xl">
            Welcome to the <span className="gemini-gradient-text">Omni Agent OS</span>
          </h1>
          <p className="mt-4 max-w-2xl text-lg text-slate-600 dark:text-slate-400">
            A state-of-the-art operating system that coordinates multi-model chats, autonomous specialist agents, memory storage, and complex tool executions.
          </p>
        </motion.div>

        {/* Quick Stats Grid */}
        <motion.div
          variants={itemVariants}
          className="grid gap-6 grid-cols-2 lg:grid-cols-4"
        >
          {[
            { label: "Token Processing", val: "1.2M", desc: "Total token pool usage", icon: Cpu, color: "text-blue-500" },
            { label: "Requests Handled", val: "1,248", desc: "+12.4% vs last week", icon: TrendingUp, color: "text-emerald-500" },
            { label: "Cost Allocated", val: "$14.85", desc: "Across 6 AI APIs", icon: DollarSign, color: "text-amber-500" },
            { label: "Active Agents", val: "7/7", desc: "Ready for delegation", icon: Layers, color: "text-purple-500" },
          ].map((stat, i) => {
            const Icon = stat.icon;
            return (
              <GlassCard key={i} className="flex flex-col justify-between" interactive>
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-slate-500 dark:text-slate-400">{stat.label}</span>
                  <div className={`rounded-lg bg-slate-100 dark:bg-slate-800/80 p-2 ${stat.color}`}>
                    <Icon className="h-4.5 w-4.5" />
                  </div>
                </div>
                <div className="mt-4">
                  <h3 className="text-2xl font-bold">{stat.val}</h3>
                  <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">{stat.desc}</p>
                </div>
              </GlassCard>
            );
          })}
        </motion.div>

        {/* Action Widgets */}
        <motion.div
          variants={itemVariants}
          className="grid gap-6 md:grid-cols-3"
        >
          <GlassCard className="flex flex-col h-64 justify-between" interactive>
            <div className="space-y-4">
              <div className="h-10 w-10 flex items-center justify-center rounded-xl bg-blue-500/10 dark:bg-blue-500/20 text-blue-500 border border-blue-500/20">
                <MessageSquare className="h-5 w-5" />
              </div>
              <h2 className="text-xl font-bold">Chat Sandbox</h2>
              <p className="text-sm text-slate-500 dark:text-slate-400">
                Stream multi-turn responses, parallel compare outputs from Gemini, GPT-4, and Claude, and generate detailed replies.
              </p>
            </div>
            <Link
              href="/chat"
              className="mt-6 flex items-center gap-2 text-sm font-semibold text-blue-500 hover:text-blue-600 transition-colors group"
            >
              <span>Launch Chat</span>
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </Link>
          </GlassCard>

          <GlassCard className="flex flex-col h-64 justify-between" interactive>
            <div className="space-y-4">
              <div className="h-10 w-10 flex items-center justify-center rounded-xl bg-purple-500/10 dark:bg-purple-500/20 text-purple-500 border border-purple-500/20">
                <Bot className="h-5 w-5" />
              </div>
              <h2 className="text-xl font-bold">Autonomous Agents</h2>
              <p className="text-sm text-slate-500 dark:text-slate-400">
                Spawn specialist sub-agents (Writer, Developer, Web Researcher) to cooperatively solve goals with full trace history logs.
              </p>
            </div>
            <Link
              href="/agents"
              className="mt-6 flex items-center gap-2 text-sm font-semibold text-purple-500 hover:text-purple-600 transition-colors group"
            >
              <span>Assemble Agents</span>
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </Link>
          </GlassCard>

          <GlassCard className="flex flex-col h-64 justify-between" interactive>
            <div className="space-y-4">
              <div className="h-10 w-10 flex items-center justify-center rounded-xl bg-cyan-500/10 dark:bg-cyan-500/20 text-cyan-500 border border-cyan-500/20">
                <BookOpen className="h-5 w-5" />
              </div>
              <h2 className="text-xl font-bold">Knowledge Base RAG</h2>
              <p className="text-sm text-slate-500 dark:text-slate-400">
                Upload PDFs, spreadsheets, and files to index chunks and retrieve evolutionarily grounded factual context for queries.
              </p>
            </div>
            <Link
              href="/knowledge"
              className="mt-6 flex items-center gap-2 text-sm font-semibold text-cyan-500 hover:text-cyan-600 transition-colors group"
            >
              <span>Index Documents</span>
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </Link>
          </GlassCard>
        </motion.div>

        {/* Model Support Section */}
        <motion.div variants={itemVariants}>
          <GlassCard className="p-8">
            <h2 className="text-2xl font-bold text-center md:text-left mb-6">Connected Models & Providers</h2>
            <div className="grid gap-6 grid-cols-2 md:grid-cols-5 text-center">
              {[
                { name: "Google Gemini", type: "Multimodal Pro & Flash", status: "Active" },
                { name: "OpenAI GPT-4", type: "Omni Reasoning Model", status: "Active" },
                { name: "Anthropic Claude", type: "Sonnet & Haiku 3.5", status: "Active" },
                { name: "DeepSeek R1", type: "Deep Reasoning Engine", status: "Active" },
                { name: "Grok 3", type: "Real-time X Integrator", status: "Active" },
              ].map((model, idx) => (
                <div key={idx} className="rounded-xl border bg-slate-200/20 dark:bg-slate-800/20 p-4 transition-all duration-200 hover:bg-slate-200/40 dark:hover:bg-slate-800/40">
                  <h4 className="text-sm font-bold">{model.name}</h4>
                  <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">{model.type}</p>
                  <span className="inline-block mt-3 rounded-full bg-emerald-500/10 px-2.5 py-0.5 text-xs font-semibold text-emerald-500 border border-emerald-500/25">
                    {model.status}
                  </span>
                </div>
              ))}
            </div>
          </GlassCard>
        </motion.div>
      </motion.div>
    </DashboardWrapper>
  );
}
