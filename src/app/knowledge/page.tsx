"use client";

import React, { useState, useEffect } from "react";
import { DashboardWrapper } from "@/components/layout/dashboard-wrapper";
import { GlassCard } from "@/components/ui/glass-card";
import {
  BookOpen,
  Upload,
  Search,
  Trash2,
  Database,
  CheckCircle,
  Clock,
  AlertCircle,
  FileText,
  HelpCircle,
  GitBranch,
  Sparkles
} from "lucide-react";

interface DocItem {
  id: string;
  name: string;
  fileType: string;
  fileSize: number;
  tokenCount: number;
  status: string;
  createdAt: string;
}

interface SearchResult {
  value: string;
  similarity: number;
}

export default function KnowledgePage() {
  const [documents, setDocuments] = useState<DocItem[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<SearchResult[]>([]);
  const [isSearching, setIsSearching] = useState(false);

  // Ingestion form state
  const [docName, setDocName] = useState("");
  const [docContent, setDocContent] = useState("");
  const [docType, setDocType] = useState("txt");
  const [isUploading, setIsUploading] = useState(false);

  useEffect(() => {
    fetchDocuments();
  }, []);

  const fetchDocuments = async () => {
    try {
      const res = await fetch("/api/knowledge");
      const data = await res.json();
      if (data.documents) setDocuments(data.documents);
    } catch (e) {
      console.error("Error loading documents:", e);
    }
  };

  const handleIndexDocument = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!docName.trim() || !docContent.trim()) return;

    setIsUploading(true);
    try {
      const res = await fetch("/api/knowledge", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: docName,
          content: docContent,
          fileType: docType
        })
      });
      if (res.ok) {
        setDocName("");
        setDocContent("");
        fetchDocuments();
      }
    } catch (err) {
      console.error("Index failure:", err);
    } finally {
      setIsUploading(false);
    }
  };

  const handleDeleteDocument = async (id: string) => {
    if (!confirm("Are you sure you want to delete this document and remove its embeddings from database?")) return;

    try {
      await fetch(`/api/knowledge?id=${id}`, { method: "DELETE" });
      fetchDocuments();
    } catch (e) {
      console.error(e);
    }
  };

  const handleSemanticSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;

    setIsSearching(true);
    setSearchResults([]);
    try {
      const res = await fetch(`/api/knowledge?query=${encodeURIComponent(searchQuery)}`);
      const data = await res.json();
      if (data.results) {
        setSearchResults(data.results);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsSearching(false);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "indexed":
        return (
          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/10 border border-emerald-500/25 px-2.5 py-0.5 text-xs font-semibold text-emerald-500">
            <CheckCircle className="h-3 w-3" />
            <span>Indexed</span>
          </span>
        );
      case "indexing":
        return (
          <span className="inline-flex items-center gap-1 rounded-full bg-blue-500/10 border border-blue-500/25 px-2.5 py-0.5 text-xs font-semibold text-blue-500 animate-pulse">
            <Clock className="h-3 w-3 animate-spin" />
            <span>Chunking</span>
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1 rounded-full bg-red-500/10 border border-red-500/25 px-2.5 py-0.5 text-xs font-semibold text-red-500">
            <AlertCircle className="h-3 w-3" />
            <span>Failed</span>
          </span>
        );
    }
  };

  return (
    <DashboardWrapper>
      <div className="space-y-8">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-full bg-slate-200/50 dark:bg-slate-800/50 px-3 py-1 text-xs font-semibold text-primary-purple mb-3 border">
            <Database className="h-3.5 w-3.5" />
            <span>RAG Embedding System</span>
          </div>
          <h1 className="text-3xl font-bold tracking-tight">Knowledge Base & Memory</h1>
          <p className="text-slate-500 mt-1.5">
            Ingest structured files, compile vector databases, and perform semantic RAG retrieval tests.
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          {/* Left panel uploader zone */}
          <div className="space-y-6">
            <GlassCard>
              <div className="flex items-center gap-2 mb-4">
                <Upload className="h-5 w-5 text-slate-400" />
                <h3 className="text-lg font-bold">Ingest Document</h3>
              </div>

              <form onSubmit={handleIndexDocument} className="space-y-4">
                <div className="grid gap-4 grid-cols-3">
                  <div className="col-span-2">
                    <label className="text-xs font-bold text-slate-400 uppercase">Document Name</label>
                    <input
                      type="text"
                      value={docName}
                      onChange={(e) => setDocName(e.target.value)}
                      placeholder="e.g. specs_report.md"
                      className="w-full mt-1.5 rounded-xl border px-3 py-2 text-sm bg-slate-100/30 dark:bg-slate-900/30 focus:outline-none focus:ring-1 focus:ring-primary-purple"
                      required
                    />
                  </div>
                  <div>
                    <label className="text-xs font-bold text-slate-400 uppercase">Type</label>
                    <select
                      value={docType}
                      onChange={(e) => setDocType(e.target.value)}
                      className="w-full mt-1.5 rounded-xl border px-3 py-2.5 text-sm bg-slate-100/30 dark:bg-slate-900/30 dark:text-white focus:outline-none focus:ring-1 focus:ring-primary-purple cursor-pointer"
                    >
                      <option value="txt">TXT</option>
                      <option value="md">Markdown</option>
                      <option value="csv">CSV</option>
                      <option value="pdf">PDF</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-400 uppercase">Document Body Text</label>
                  <textarea
                    value={docContent}
                    onChange={(e) => setDocContent(e.target.value)}
                    placeholder="Paste or write document text blocks here for sliding window chunking..."
                    rows={8}
                    className="w-full mt-1.5 rounded-xl border p-3.5 text-sm bg-slate-100/30 dark:bg-slate-900/30 focus:outline-none focus:ring-1 focus:ring-primary-purple resize-none leading-relaxed"
                    required
                  />
                </div>

                <button
                  type="submit"
                  disabled={isUploading || !docName.trim() || !docContent.trim()}
                  className="w-full flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-primary-blue to-primary-purple text-white py-3 text-sm font-semibold shadow-md hover:opacity-90 transition-opacity disabled:opacity-40"
                >
                  {isUploading ? (
                    <>
                      <Clock className="h-4 w-4 animate-spin" />
                      <span>Chunking & Vector Ingesting...</span>
                    </>
                  ) : (
                    <>
                      <Database className="h-4 w-4" />
                      <span>Index & Store in Memory</span>
                    </>
                  )}
                </button>
              </form>
            </GlassCard>

            {/* Semantic search tester */}
            <GlassCard>
              <div className="flex items-center gap-2 mb-4">
                <Search className="h-5 w-5 text-slate-400" />
                <h3 className="text-lg font-bold">RAG Retrieval Tester</h3>
              </div>

              <form onSubmit={handleSemanticSearch} className="flex gap-2">
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Ask a semantic query to test RAG similarity..."
                  className="flex-1 rounded-xl border px-3 py-2 text-sm bg-slate-100/30 dark:bg-slate-900/30 focus:outline-none focus:ring-1 focus:ring-primary-purple"
                />
                <button
                  type="submit"
                  disabled={isSearching || !searchQuery.trim()}
                  className="rounded-xl border bg-slate-100 dark:bg-slate-900 px-4 py-2 text-sm font-semibold hover:bg-slate-200/50 dark:hover:bg-slate-800/50 disabled:opacity-40"
                >
                  Query Vector
                </button>
              </form>

              <div className="mt-4 space-y-3">
                {searchResults.length === 0 ? (
                  <div className="text-center text-xs text-slate-400 py-3">
                    Query matches will display here with Cosine Similarity scores.
                  </div>
                ) : (
                  searchResults.map((res, i) => (
                    <div key={i} className="rounded-xl border bg-slate-500/5 p-3.5 space-y-2">
                      <div className="flex items-center justify-between text-[10px] font-bold text-slate-500">
                        <span className="flex items-center gap-1 text-primary-purple">
                          <Sparkles className="h-3 w-3" />
                          <span>Vector Match #{i + 1}</span>
                        </span>
                        <span>Cosine Similarity: {(res.similarity * 100).toFixed(2)}%</span>
                      </div>
                      <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                        {res.value}
                      </p>
                    </div>
                  ))
                )}
              </div>
            </GlassCard>
          </div>

          {/* Right panel documents list */}
          <GlassCard className="flex flex-col h-full overflow-hidden">
            <div className="flex items-center gap-2 mb-6">
              <BookOpen className="h-5 w-5 text-slate-400" />
              <h3 className="text-lg font-bold">Document Library</h3>
            </div>

            <div className="flex-1 overflow-x-auto min-h-[350px]">
              {documents.length === 0 ? (
                <div className="flex flex-col h-full items-center justify-center text-center text-slate-400 p-8">
                  <FileText className="h-10 w-10 text-slate-300 dark:text-slate-700 mb-2" />
                  <p className="text-sm font-semibold">No documents indexed</p>
                  <p className="text-xs max-w-xs mt-1">
                    Upload metadata chunks using the ingest form to compile search vectors.
                  </p>
                </div>
              ) : (
                <table className="w-full text-left text-sm font-medium border-collapse">
                  <thead>
                    <tr className="border-b text-slate-400 text-xs font-bold uppercase tracking-wider">
                      <th className="pb-3 pr-4">Name</th>
                      <th className="pb-3 pr-4">Type</th>
                      <th className="pb-3 pr-4">Tokens</th>
                      <th className="pb-3 pr-4">Status</th>
                      <th className="pb-3 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y">
                    {documents.map((doc) => (
                      <tr key={doc.id} className="group">
                        <td className="py-4 pr-4 truncate max-w-[150px] font-bold">{doc.name}</td>
                        <td className="py-4 pr-4 uppercase text-xs">{doc.fileType}</td>
                        <td className="py-4 pr-4 font-mono text-xs">{doc.tokenCount.toLocaleString()}</td>
                        <td className="py-4 pr-4">{getStatusBadge(doc.status)}</td>
                        <td className="py-4 text-right">
                          <button
                            onClick={() => handleDeleteDocument(doc.id)}
                            className="p-1.5 border rounded-lg text-slate-400 hover:text-red-500 hover:border-red-500/30 transition-all"
                            title="Delete"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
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
