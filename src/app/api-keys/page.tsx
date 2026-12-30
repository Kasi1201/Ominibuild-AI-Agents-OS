"use client";

import React, { useState, useEffect } from "react";
import { DashboardWrapper } from "@/components/layout/dashboard-wrapper";
import { GlassCard } from "@/components/ui/glass-card";
import { Key, Eye, EyeOff, Save, Trash2, CheckCircle, HelpCircle, ShieldCheck } from "lucide-react";

const PROVIDERS = [
  { id: "gemini", name: "Google Gemini API Key", placeholder: "AIzaSy..." },
  { id: "openai", name: "OpenAI GPT API Key", placeholder: "sk-proj-..." },
  { id: "anthropic", name: "Anthropic Claude API Key", placeholder: "sk-ant-..." },
  { id: "deepseek", name: "DeepSeek API Key", placeholder: "sk-..." },
  { id: "groq", name: "Groq API Key", placeholder: "gsk_..." }
];

export default function ApiKeysPage() {
  const [activeProviders, setActiveProviders] = useState<string[]>([]);
  const [keyInputs, setKeyInputs] = useState<Record<string, string>>({});
  const [visibility, setVisibility] = useState<Record<string, boolean>>({});
  const [isSaving, setIsSaving] = useState<string | null>(null);

  useEffect(() => {
    fetchActiveKeys();
  }, []);

  const fetchActiveKeys = async () => {
    try {
      const res = await fetch("/api/keys");
      const data = await res.json();
      if (data.activeProviders) {
        setActiveProviders(data.activeProviders);
      }
    } catch (e) {
      console.error(e);
    }
  };

  const saveKey = async (provider: string) => {
    const keyValue = keyInputs[provider];
    if (!keyValue) return;

    setIsSaving(provider);
    try {
      const res = await fetch("/api/keys", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          provider,
          name: provider,
          keyVal: keyValue
        })
      });
      if (res.ok) {
        setKeyInputs(prev => ({ ...prev, [provider]: "" }));
        fetchActiveKeys();
      }
    } catch (e) {
      console.error(e);
    } finally {
      setIsSaving(null);
    }
  };

  const deleteKey = async (provider: string) => {
    if (!confirm(`Are you sure you want to delete the key for ${provider}?`)) return;

    try {
      const res = await fetch(`/api/keys?provider=${provider}`, { method: "DELETE" });
      if (res.ok) {
        fetchActiveKeys();
      }
    } catch (e) {
      console.error(e);
    }
  };

  const toggleVisibility = (provider: string) => {
    setVisibility(prev => ({ ...prev, [provider]: !prev[provider] }));
  };

  return (
    <DashboardWrapper>
      <div className="space-y-8">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-full bg-slate-200/50 dark:bg-slate-800/50 px-3 py-1 text-xs font-semibold text-primary-blue mb-3 border">
            <Key className="h-3.5 w-3.5" />
            <span>Encrypted API Vault</span>
          </div>
          <h1 className="text-3xl font-bold tracking-tight">API Key Vault</h1>
          <p className="text-slate-500 mt-1.5">
            Store credentials locally to run live provider model queries. Missing keys will fall back to simulation mode automatically.
          </p>
        </div>

        <div className="max-w-3xl space-y-6">
          <GlassCard className="p-8 space-y-6">
            <div className="flex items-center gap-3 border-b pb-4">
              <ShieldCheck className="h-6 w-6 text-emerald-500" />
              <div>
                <h3 className="text-lg font-bold">Secure Local Key Storage</h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Keys are stored in SQLite/dev.db and obfuscated before save. Credentials never leave the local backend engine.
                </p>
              </div>
            </div>

            <div className="space-y-6">
              {PROVIDERS.map((provider) => {
                const isActive = activeProviders.includes(provider.id);
                return (
                  <div key={provider.id} className="grid gap-4 md:grid-cols-3 items-center border-b pb-6 last:border-0 last:pb-0">
                    <div>
                      <h4 className="text-sm font-bold">{provider.name}</h4>
                      <div className="flex items-center gap-1.5 mt-1.5">
                        {isActive ? (
                          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/10 px-2 py-0.5 text-[10px] font-bold text-emerald-500 border border-emerald-500/20">
                            <CheckCircle className="h-2.5 w-2.5" />
                            <span>Active / Live Config</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/10 px-2 py-0.5 text-[10px] font-bold text-amber-500 border border-amber-500/20">
                            <HelpCircle className="h-2.5 w-2.5" />
                            <span>Simulation Sandbox</span>
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="md:col-span-2 flex gap-2">
                      <div className="relative flex-1">
                        <input
                          type={visibility[provider.id] ? "text" : "password"}
                          placeholder={isActive ? "••••••••••••••••••••••••••••••••" : provider.placeholder}
                          value={keyInputs[provider.id] || ""}
                          onChange={(e) => setKeyInputs(prev => ({ ...prev, [provider.id]: e.target.value }))}
                          className="w-full rounded-xl border pl-4 pr-10 py-2.5 text-sm bg-slate-100/30 dark:bg-slate-900/30 focus:outline-none focus:ring-1 focus:ring-primary-blue"
                        />
                        <button
                          type="button"
                          onClick={() => toggleVisibility(provider.id)}
                          className="absolute right-3 top-3 text-slate-400 hover:text-slate-600"
                        >
                          {visibility[provider.id] ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                        </button>
                      </div>

                      <div className="flex gap-1.5">
                        <button
                          onClick={() => saveKey(provider.id)}
                          disabled={isSaving === provider.id || !keyInputs[provider.id]}
                          className="flex items-center justify-center rounded-xl bg-gradient-to-r from-primary-blue to-primary-purple text-white px-4 py-2.5 text-sm font-semibold shadow-md hover:opacity-90 disabled:opacity-40"
                          title="Save Key"
                        >
                          <Save className="h-4 w-4" />
                        </button>
                        {isActive && (
                          <button
                            onClick={() => deleteKey(provider.id)}
                            className="flex items-center justify-center rounded-xl border border-red-500/30 text-red-500 hover:bg-red-500/10 px-4 py-2.5 text-sm font-semibold"
                            title="Delete Key"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </GlassCard>
        </div>
      </div>
    </DashboardWrapper>
  );
}
