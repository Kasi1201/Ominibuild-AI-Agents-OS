"use client";

import React, { useState } from "react";
import { DashboardWrapper } from "@/components/layout/dashboard-wrapper";
import { GlassCard } from "@/components/ui/glass-card";
import { Folder, FileCode, FileText, Download, Eye, Trash2, ShieldAlert } from "lucide-react";

export default function FilesPage() {
  const [files, setFiles] = useState([
    { name: "fizzbuzz.js", type: "javascript", size: "264 B", path: "/workspace/fizzbuzz.js", date: "Just Now" },
    { name: "research_report.md", type: "markdown", size: "1.2 KB", path: "/workspace/research_report.md", date: "5 mins ago" },
    { name: "project_memo.md", type: "markdown", size: "845 B", path: "/workspace/project_memo.md", date: "15 mins ago" }
  ]);

  const viewFile = (filename: string) => {
    alert(`Viewing ${filename}: Simulated content sandbox display.`);
  };

  const downloadFile = (filename: string) => {
    alert(`Downloading ${filename}: Simulated sandbox workspace file pipe.`);
  };

  const deleteFile = (idx: number) => {
    setFiles(prev => prev.filter((_, i) => i !== idx));
  };

  return (
    <DashboardWrapper>
      <div className="space-y-8">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-full bg-slate-200/50 dark:bg-slate-800/50 px-3 py-1 text-xs font-semibold text-primary-blue mb-3 border">
            <Folder className="h-3.5 w-3.5" />
            <span>Workspace Disk</span>
          </div>
          <h1 className="text-3xl font-bold tracking-tight">File Workspace Explorer</h1>
          <p className="text-slate-500 mt-1.5">
            Inspect, edit, and download assets compiled by code executors, document chunkers, and autonomous agents.
          </p>
        </div>

        <GlassCard>
          <div className="flex items-center gap-2 mb-6">
            <ShieldAlert className="h-5 w-5 text-amber-500" />
            <h3 className="text-lg font-bold">Workspace File Assets</h3>
          </div>

          <div className="overflow-x-auto min-h-[300px]">
            {files.length === 0 ? (
              <div className="flex flex-col h-full items-center justify-center text-center text-slate-400 py-12">
                <Folder className="h-10 w-10 text-slate-300 dark:text-slate-700 mb-2" />
                <p className="text-sm font-semibold">No files in sandbox workspace</p>
                <p className="text-xs max-w-xs mt-1">
                  Run an autonomous developer or writer agent to compile outputs.
                </p>
              </div>
            ) : (
              <table className="w-full text-left text-sm font-medium border-collapse">
                <thead>
                  <tr className="border-b text-slate-400 text-xs font-bold uppercase tracking-wider">
                    <th className="pb-3 pr-4">File Name</th>
                    <th className="pb-3 pr-4">Type</th>
                    <th className="pb-3 pr-4">Disk Size</th>
                    <th className="pb-3 pr-4">Created Time</th>
                    <th className="pb-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {files.map((file, idx) => (
                    <tr key={idx} className="group">
                      <td className="py-4 pr-4 flex items-center gap-2.5 font-bold">
                        {file.type === "javascript" ? (
                          <FileCode className="h-4.5 w-4.5 text-yellow-500" />
                        ) : (
                          <FileText className="h-4.5 w-4.5 text-primary-purple" />
                        )}
                        <span>{file.name}</span>
                      </td>
                      <td className="py-4 pr-4 uppercase text-xs">{file.type}</td>
                      <td className="py-4 pr-4 font-mono text-xs text-slate-400">{file.size}</td>
                      <td className="py-4 pr-4 text-slate-400">{file.date}</td>
                      <td className="py-4 text-right">
                        <div className="flex justify-end gap-1.5">
                          <button
                            onClick={() => viewFile(file.name)}
                            className="p-1.5 border rounded-lg text-slate-400 hover:text-primary-blue hover:border-primary-blue/30 transition-all"
                            title="Preview Content"
                          >
                            <Eye className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => downloadFile(file.name)}
                            className="p-1.5 border rounded-lg text-slate-400 hover:text-emerald-500 hover:border-emerald-500/30 transition-all"
                            title="Download"
                          >
                            <Download className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => deleteFile(idx)}
                            className="p-1.5 border rounded-lg text-slate-400 hover:text-red-500 hover:border-red-500/30 transition-all"
                            title="Delete"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </GlassCard>
      </div>
    </DashboardWrapper>
  );
}
