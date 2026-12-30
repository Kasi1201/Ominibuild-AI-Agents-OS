"use client";

import React, { useState, useEffect, useRef } from "react";
import { DashboardWrapper } from "@/components/layout/dashboard-wrapper";
import { GlassCard } from "@/components/ui/glass-card";
import { motion, AnimatePresence } from "framer-motion";
import {
  MessageSquare,
  Plus,
  FolderPlus,
  Send,
  Sparkles,
  ChevronDown,
  Trash2,
  Edit2,
  Folder,
  ArrowRightLeft,
  Paperclip,
  Mic,
  MicOff,
  Volume2,
  VolumeX,
  Play,
  RotateCw,
  Search,
  Check,
  PanelLeftClose,
  PanelLeftOpen
} from "lucide-react";
import { AVAILABLE_MODELS, ModelDefinition } from "@/lib/ai/models";

interface Message {
  id: string;
  role: "user" | "assistant" | "system";
  content: string;
  type: string;
  createdAt: string;
}

interface Thread {
  id: string;
  title: string;
  model: string;
  folderId: string | null;
  isPinned: boolean;
}

interface Folder {
  id: string;
  name: string;
  threads: Thread[];
}

export default function ChatPage() {
  // Sidebar state
  const [folders, setFolders] = useState<Folder[]>([]);
  const [unassignedThreads, setUnassignedThreads] = useState<Thread[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);

  // Active chat state
  const [activeThreadId, setActiveThreadId] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [selectedModel, setSelectedModel] = useState<string>("gemini-2.5-flash");
  const [prompt, setPrompt] = useState("");
  const [isStreaming, setIsStreaming] = useState(false);

  // Parallel Model Comparison State
  const [isComparisonMode, setIsComparisonMode] = useState(false);
  const [comparisonModel, setComparisonModel] = useState<string>("claude-3-5-sonnet");
  const [comparisonMessages, setComparisonMessages] = useState<Message[]>([]);
  const [isComparisonStreaming, setIsComparisonStreaming] = useState(false);

  // UI state
  const [isVoiceInputActive, setIsVoiceInputActive] = useState(false);
  const [isAudioOutputActive, setIsAudioOutputActive] = useState(true);
  const [uploadedFiles, setUploadedFiles] = useState<{ name: string; type: string }[]>([]);
  const [editingThreadId, setEditingThreadId] = useState<string | null>(null);
  const [editingTitle, setEditingTitle] = useState("");

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const comparisonMessagesEndRef = useRef<HTMLDivElement>(null);

  // Load sidebar data on mount
  useEffect(() => {
    fetchThreadsAndFolders();
  }, []);

  // Fetch threads when activeThreadId changes
  useEffect(() => {
    if (activeThreadId) {
      fetchThreadMessages(activeThreadId);
    } else {
      setMessages([]);
      setComparisonMessages([]);
    }
  }, [activeThreadId]);

  // Scroll to bottom on messages update
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isStreaming]);

  useEffect(() => {
    comparisonMessagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [comparisonMessages, isComparisonStreaming]);

  const fetchThreadsAndFolders = async () => {
    try {
      const res = await fetch("/api/chat/threads");
      const data = await res.json();
      if (data.folders) setFolders(data.folders);
      if (data.unassignedThreads) setUnassignedThreads(data.unassignedThreads);
    } catch (err) {
      console.error("Error loading chat items:", err);
    }
  };

  const fetchThreadMessages = async (threadId: string) => {
    try {
      const res = await fetch(`/api/chat/threads/${threadId}`);
      const data = await res.json();
      if (data.messages) {
        setMessages(data.messages);
      }
    } catch (err) {
      console.error("Error fetching messages:", err);
    }
  };

  const createNewThread = async (folderId: string | null = null) => {
    try {
      const res = await fetch("/api/chat/threads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: "New Conversation",
          model: selectedModel,
          folderId
        })
      });
      const newThread = await res.json();
      setActiveThreadId(newThread.id);
      fetchThreadsAndFolders();
    } catch (err) {
      console.error("Error creating thread:", err);
    }
  };

  const createNewFolder = async () => {
    const name = window.prompt("Enter folder name:");
    if (!name) return;

    try {
      await fetch("/api/chat/folders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name })
      });
      fetchThreadsAndFolders();
    } catch (err) {
      console.error("Error creating folder:", err);
    }
  };

  const deleteThread = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!confirm("Are you sure you want to delete this conversation?")) return;

    try {
      await fetch(`/api/chat/threads/${id}`, { method: "DELETE" });
      if (activeThreadId === id) setActiveThreadId(null);
      fetchThreadsAndFolders();
    } catch (err) {
      console.error("Error deleting thread:", err);
    }
  };

  const startRenameThread = (thread: Thread, e: React.MouseEvent) => {
    e.stopPropagation();
    setEditingThreadId(thread.id);
    setEditingTitle(thread.title);
  };

  const saveRenameThread = async (id: string) => {
    if (!editingTitle.trim()) return;
    try {
      await fetch(`/api/chat/threads/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: editingTitle })
      });
      setEditingThreadId(null);
      fetchThreadsAndFolders();
    } catch (err) {
      console.error("Error renaming thread:", err);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const files = Array.from(e.target.files).map(f => ({
        name: f.name,
        type: f.name.split(".").pop() || "unknown"
      }));
      setUploadedFiles(prev => [...prev, ...files]);
    }
  };

  // Main Stream Sender
  const handleSendMessage = async () => {
    if (!prompt.trim() && uploadedFiles.length === 0) return;
    const userPrompt = prompt;
    setPrompt("");
    setUploadedFiles([]);

    // 1. Set user message in view immediately
    const tempUserMsg: Message = {
      id: Math.random().toString(),
      role: "user",
      content: userPrompt,
      type: "text",
      createdAt: new Date().toISOString()
    };
    setMessages(prev => [...prev, tempUserMsg]);
    setIsStreaming(true);

    if (isComparisonMode) {
      setComparisonMessages(prev => [...prev, tempUserMsg]);
      setIsComparisonStreaming(true);
    }

    let threadToUse = activeThreadId;

    try {
      // First model request stream setup
      const res = await fetch("/api/chat/stream", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          threadId: threadToUse,
          modelId: selectedModel,
          prompt: userPrompt
        })
      });

      if (!res.ok) throw new Error("Failed to start primary stream");

      const reader = res.body?.getReader();
      const decoder = new TextDecoder();
      let tempAssistantMsg: Message = {
        id: "temp-asst",
        role: "assistant",
        content: "",
        type: "text",
        createdAt: new Date().toISOString()
      };
      setMessages(prev => [...prev, tempAssistantMsg]);

      // Read SSE stream
      while (true) {
        const { value, done } = await reader!.read();
        if (done) break;

        const chunk = decoder.decode(value);
        const lines = chunk.split("\n");

        for (const line of lines) {
          if (line.startsWith("data: ")) {
            try {
              const data = JSON.parse(line.slice(6));
              if (data.type === "meta" && !threadToUse) {
                threadToUse = data.threadId;
                setActiveThreadId(data.threadId);
                fetchThreadsAndFolders();
              } else if (data.type === "token") {
                tempAssistantMsg.content += data.content;
                setMessages(prev =>
                  prev.map(m => (m.id === "temp-asst" ? { ...tempAssistantMsg } : m))
                );
              } else if (data.type === "complete") {
                tempAssistantMsg.id = data.messageId;
                setIsStreaming(false);
              }
            } catch (err) {
              // Parse error on incomplete chunk
            }
          }
        }
      }

      // Parallel model comparison trigger
      if (isComparisonMode) {
        const compRes = await fetch("/api/chat/stream", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            threadId: threadToUse,
            modelId: comparisonModel,
            prompt: userPrompt
          })
        });

        if (compRes.ok) {
          const compReader = compRes.body?.getReader();
          let compAssistantMsg: Message = {
            id: "comp-temp-asst",
            role: "assistant",
            content: "",
            type: "text",
            createdAt: new Date().toISOString()
          };
          setComparisonMessages(prev => [...prev, compAssistantMsg]);

          while (true) {
            const { value, done } = await compReader!.read();
            if (done) break;

            const chunk = decoder.decode(value);
            const lines = chunk.split("\n");

            for (const line of lines) {
              if (line.startsWith("data: ")) {
                try {
                  const data = JSON.parse(line.slice(6));
                  if (data.type === "token") {
                    compAssistantMsg.content += data.content;
                    setComparisonMessages(prev =>
                      prev.map(m => (m.id === "comp-temp-asst" ? { ...compAssistantMsg } : m))
                    );
                  } else if (data.type === "complete") {
                    setIsComparisonStreaming(false);
                  }
                } catch (e) {}
              }
            }
          }
        }
      }
    } catch (err: any) {
      console.error(err);
      setIsStreaming(false);
      setIsComparisonStreaming(false);
    }
  };

  // Helper to extract Chain of Thought <think> tags
  const renderMessageContent = (content: string) => {
    if (content.includes("<think>")) {
      const parts = content.split("</think>");
      const CoT = parts[0].replace("<think>", "").trim();
      const actualReply = parts[1] || "";

      return (
        <div className="space-y-4">
          <div className="rounded-xl border border-dashed border-primary-purple/20 bg-primary-purple/5 p-3.5 text-xs text-slate-500 dark:text-slate-400">
            <div className="flex items-center gap-1.5 font-bold mb-1.5 text-primary-purple">
              <Sparkles className="h-3.5 w-3.5 animate-pulse" />
              <span>Thinking Process (Reasoning CoT)</span>
            </div>
            <p className="whitespace-pre-wrap leading-relaxed">{CoT}</p>
          </div>
          <p className="whitespace-pre-wrap leading-relaxed">{actualReply}</p>
        </div>
      );
    }

    return <p className="whitespace-pre-wrap leading-relaxed">{content}</p>;
  };

  // Simulated Voice Input
  const toggleVoiceInput = () => {
    if (isVoiceInputActive) {
      setIsVoiceInputActive(false);
    } else {
      setIsVoiceInputActive(true);
      setPrompt("Transcribing simulated spoken user request... ");
      setTimeout(() => {
        setPrompt("Analyze the performance difference between DeepSeek R1 and Claude 3.5 Sonnet on math problems.");
        setIsVoiceInputActive(false);
      }, 2000);
    }
  };

  return (
    <DashboardWrapper>
      <div className="flex h-[calc(100vh-12rem)] overflow-hidden rounded-2xl border glass-panel shadow-sm">
        
        {/* Toggle Sidebar Button */}
        <div className="absolute top-24 left-24 z-50 md:block hidden">
          <button
            onClick={() => setIsSidebarOpen(!isSidebarOpen)}
            className="rounded-xl border bg-slate-100 dark:bg-slate-900 p-2 shadow-md hover:scale-105 transition-transform"
          >
            {isSidebarOpen ? <PanelLeftClose className="h-4.5 w-4.5" /> : <PanelLeftOpen className="h-4.5 w-4.5" />}
          </button>
        </div>

        {/* Chat List Sidebar */}
        <AnimatePresence initial={false}>
          {isSidebarOpen && (
            <motion.div
              initial={{ width: 0, opacity: 0 }}
              animate={{ width: 280, opacity: 1 }}
              exit={{ width: 0, opacity: 0 }}
              className="h-full border-r flex flex-col bg-slate-500/5 overflow-hidden"
            >
              <div className="p-4 space-y-3">
                <div className="flex gap-2">
                  <button
                    onClick={() => createNewThread(null)}
                    className="flex-1 flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-primary-blue to-primary-purple text-white px-4 py-2.5 text-sm font-semibold shadow-md hover:opacity-90 transition-opacity"
                  >
                    <Plus className="h-4 w-4" />
                    <span>New Chat</span>
                  </button>
                  <button
                    onClick={createNewFolder}
                    title="New Folder"
                    className="flex items-center justify-center rounded-xl border p-2.5 hover:bg-slate-200/50 dark:hover:bg-slate-800/50 transition-colors"
                  >
                    <FolderPlus className="h-4 w-4" />
                  </button>
                </div>

                <div className="relative">
                  <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                  <input
                    type="text"
                    placeholder="Search chats..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full rounded-xl border pl-9 pr-4 py-2 text-sm bg-slate-100/50 dark:bg-slate-900/50 focus:outline-none focus:ring-1 focus:ring-primary-purple"
                  />
                </div>
              </div>

              {/* Chat Thread Tree List */}
              <div className="flex-1 overflow-y-auto px-3 space-y-4">
                {/* Folders List */}
                <div className="space-y-2">
                  <h4 className="text-xs font-semibold text-slate-400 px-2 uppercase tracking-wider">Folders</h4>
                  {folders.map(folder => (
                    <div key={folder.id} className="space-y-1">
                      <div className="flex items-center gap-2 px-2 py-1.5 text-sm font-semibold text-slate-700 dark:text-slate-300">
                        <Folder className="h-4 w-4 text-primary-purple/70" />
                        <span>{folder.name}</span>
                      </div>
                      <div className="pl-4 border-l border-slate-300/30 space-y-1">
                        {folder.threads.map(thread => (
                          <div
                            key={thread.id}
                            onClick={() => setActiveThreadId(thread.id)}
                            className={`group flex items-center justify-between rounded-xl px-3 py-2 text-xs font-medium cursor-pointer transition-colors ${
                              activeThreadId === thread.id
                                ? "bg-slate-200/50 dark:bg-slate-800/80 text-primary-blue"
                                : "hover:bg-slate-200/30 dark:hover:bg-slate-800/30"
                            }`}
                          >
                            <span className="truncate pr-2">{thread.title}</span>
                            <div className="opacity-0 group-hover:opacity-100 flex gap-1 transition-opacity">
                              <Trash2
                                className="h-3 w-3 hover:text-red-500"
                                onClick={(e) => deleteThread(thread.id, e)}
                              />
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>

                {/* Unassigned Conversations */}
                <div className="space-y-1.5">
                  <h4 className="text-xs font-semibold text-slate-400 px-2 uppercase tracking-wider">Conversations</h4>
                  {unassignedThreads
                    .filter(t => t.title.toLowerCase().includes(searchQuery.toLowerCase()))
                    .map(thread => (
                      <div
                        key={thread.id}
                        onClick={() => setActiveThreadId(thread.id)}
                        className={`group flex items-center justify-between rounded-xl px-3 py-2.5 text-sm font-medium cursor-pointer transition-colors ${
                          activeThreadId === thread.id
                            ? "bg-slate-200/50 dark:bg-slate-800/80 text-primary-blue shadow-sm border border-slate-300/10"
                            : "hover:bg-slate-200/30 dark:hover:bg-slate-800/30"
                        }`}
                      >
                        <div className="flex items-center gap-2 overflow-hidden w-full">
                          <MessageSquare className="h-4 w-4 shrink-0 opacity-70" />
                          {editingThreadId === thread.id ? (
                            <input
                              type="text"
                              value={editingTitle}
                              onChange={(e) => setEditingTitle(e.target.value)}
                              onBlur={() => saveRenameThread(thread.id)}
                              onKeyDown={(e) => e.key === "Enter" && saveRenameThread(thread.id)}
                              onClick={(e) => e.stopPropagation()}
                              className="w-full bg-transparent border-b focus:outline-none focus:border-primary-purple text-sm"
                              autoFocus
                            />
                          ) : (
                            <span className="truncate">{thread.title}</span>
                          )}
                        </div>
                        <div className="opacity-0 group-hover:opacity-100 flex gap-1.5 shrink-0 transition-opacity">
                          <Edit2
                            className="h-3.5 w-3.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                            onClick={(e) => startRenameThread(thread, e)}
                          />
                          <Trash2
                            className="h-3.5 w-3.5 text-slate-400 hover:text-red-500"
                            onClick={(e) => deleteThread(thread.id, e)}
                          />
                        </div>
                      </div>
                    ))}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Chat Main Viewport */}
        <div className="flex-1 flex flex-col overflow-hidden relative">
          
          {/* Header Panel */}
          <div className="h-16 border-b flex items-center justify-between px-6 bg-slate-500/5 z-10">
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2 border rounded-xl px-3 py-1.5 bg-slate-100/50 dark:bg-slate-900/50">
                <ChevronDown className="h-4 w-4 text-slate-400" />
                <select
                  value={selectedModel}
                  onChange={(e) => setSelectedModel(e.target.value)}
                  className="bg-transparent text-xs font-bold focus:outline-none cursor-pointer"
                >
                  {AVAILABLE_MODELS.map(m => (
                    <option key={m.id} value={m.id} className="dark:bg-slate-950 dark:text-white">
                      {m.name} ({m.provider.toUpperCase()})
                    </option>
                  ))}
                </select>
              </div>

              {/* Compare Mode Toggle */}
              <button
                onClick={() => {
                  setIsComparisonMode(!isComparisonMode);
                  setComparisonMessages(messages);
                }}
                className={`flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition-all ${
                  isComparisonMode
                    ? "bg-primary-blue/15 border-primary-blue text-primary-blue"
                    : "hover:bg-slate-200/50 dark:hover:bg-slate-800/50"
                }`}
              >
                <ArrowRightLeft className="h-3.5 w-3.5" />
                <span>{isComparisonMode ? "Comparing: Active" : "Compare Models"}</span>
              </button>

              {isComparisonMode && (
                <div className="flex items-center gap-2 border rounded-xl px-3 py-1.5 bg-slate-100/50 dark:bg-slate-900/50 animate-pulse">
                  <select
                    value={comparisonModel}
                    onChange={(e) => setComparisonModel(e.target.value)}
                    className="bg-transparent text-xs font-bold focus:outline-none cursor-pointer text-primary-blue"
                  >
                    {AVAILABLE_MODELS.map(m => (
                      <option key={m.id} value={m.id} className="dark:bg-slate-950 dark:text-white">
                        {m.name}
                      </option>
                    ))}
                  </select>
                </div>
              )}
            </div>
            
            <div className="flex items-center gap-3">
              {/* Dummy Audio Toggle */}
              <button
                onClick={() => setIsAudioOutputActive(!isAudioOutputActive)}
                className="p-2 border rounded-xl hover:bg-slate-200/50 dark:hover:bg-slate-800/50 text-slate-500"
                title={isAudioOutputActive ? "Mute Output" : "Unmute Output"}
              >
                {isAudioOutputActive ? <Volume2 className="h-4 w-4 text-primary-blue" /> : <VolumeX className="h-4 w-4" />}
              </button>
            </div>
          </div>

          {/* Messages Area */}
          <div className="flex-1 flex overflow-hidden">
            
            {/* Primary Chat Box */}
            <div className={`h-full overflow-y-auto px-6 py-6 space-y-6 flex-1 transition-all duration-300 ${isComparisonMode ? "border-r border-slate-300/30" : ""}`}>
              {messages.length === 0 ? (
                <div className="flex flex-col h-full items-center justify-center text-center space-y-4">
                  <div className="h-16 w-16 flex items-center justify-center rounded-2xl gemini-gradient-bg shadow-lg">
                    <MessageSquare className="h-8 w-8 text-white" />
                  </div>
                  <h3 className="text-xl font-bold">Start a new workflow conversation</h3>
                  <p className="text-sm text-slate-500 max-w-sm">
                    Choose a model, type a prompt, or attach files to coordinate multi-model comparisons and agent tasks.
                  </p>
                </div>
              ) : (
                <div className="space-y-6">
                  {messages.map((msg, i) => (
                    <div
                      key={msg.id || i}
                      className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
                    >
                      <div
                        className={`max-w-2xl rounded-2xl px-5 py-3.5 shadow-sm text-sm border ${
                          msg.role === "user"
                            ? "bg-gradient-to-r from-primary-blue to-primary-purple text-white border-transparent"
                            : "glass-panel"
                        }`}
                      >
                        <div className="flex items-center justify-between text-[10px] font-bold opacity-60 mb-1.5 uppercase tracking-wider">
                          <span>{msg.role === "user" ? "User" : selectedModel.toUpperCase()}</span>
                          <span>{new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                        </div>
                        {msg.role === "user" ? (
                          <p className="whitespace-pre-wrap leading-relaxed">{msg.content}</p>
                        ) : (
                          renderMessageContent(msg.content)
                        )}
                      </div>
                    </div>
                  ))}
                  {isStreaming && (
                    <div className="flex justify-start">
                      <div className="glass-panel max-w-md rounded-2xl px-5 py-4 border animate-pulse">
                        <div className="flex items-center gap-2">
                          <Sparkles className="h-4 w-4 text-primary-purple animate-spin" />
                          <span className="text-xs font-semibold text-slate-500">Streaming tokens...</span>
                        </div>
                      </div>
                    </div>
                  )}
                  <div ref={messagesEndRef} />
                </div>
              )}
            </div>

            {/* Side-by-Side Comparison Box */}
            {isComparisonMode && (
              <div className="h-full overflow-y-auto px-6 py-6 space-y-6 flex-1 bg-slate-500/2">
                {comparisonMessages.length === 0 ? (
                  <div className="flex flex-col h-full items-center justify-center text-center text-slate-400">
                    <p className="text-xs font-semibold uppercase">Comparison Panel Active</p>
                    <p className="text-xs mt-1">Submit a prompt to stream outputs side-by-side.</p>
                  </div>
                ) : (
                  <div className="space-y-6">
                    {comparisonMessages.map((msg, i) => (
                      <div
                        key={i}
                        className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
                      >
                        <div
                          className={`max-w-2xl rounded-2xl px-5 py-3.5 shadow-sm text-sm border ${
                            msg.role === "user"
                              ? "bg-gradient-to-r from-primary-blue to-primary-purple text-white border-transparent"
                              : "glass-panel"
                          }`}
                        >
                          <div className="flex items-center justify-between text-[10px] font-bold opacity-60 mb-1.5 uppercase tracking-wider">
                            <span>{msg.role === "user" ? "User" : comparisonModel.toUpperCase()}</span>
                            <span>{new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                          </div>
                          {msg.role === "user" ? (
                            <p className="whitespace-pre-wrap leading-relaxed">{msg.content}</p>
                          ) : (
                            renderMessageContent(msg.content)
                          )}
                        </div>
                      </div>
                    ))}
                    {isComparisonStreaming && (
                      <div className="flex justify-start">
                        <div className="glass-panel max-w-md rounded-2xl px-5 py-4 border animate-pulse">
                          <div className="flex items-center gap-2">
                            <Sparkles className="h-4 w-4 text-primary-blue animate-spin" />
                            <span className="text-xs font-semibold text-slate-500">Streaming tokens...</span>
                          </div>
                        </div>
                      </div>
                    )}
                    <div ref={comparisonMessagesEndRef} />
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Upload Attachments Display */}
          {uploadedFiles.length > 0 && (
            <div className="px-6 py-2 border-t flex flex-wrap gap-2 bg-slate-100/40 dark:bg-slate-900/40">
              {uploadedFiles.map((file, i) => (
                <div key={i} className="flex items-center gap-2 rounded-lg border bg-white dark:bg-slate-950 px-3 py-1.5 text-xs font-medium">
                  <Paperclip className="h-3 w-3 text-slate-400" />
                  <span>{file.name}</span>
                  <button
                    onClick={() => setUploadedFiles(prev => prev.filter((_, idx) => idx !== i))}
                    className="text-red-500 hover:text-red-600 font-bold ml-1"
                  >
                    ×
                  </button>
                </div>
              ))}
            </div>
          )}

          {/* Footer Input Area */}
          <div className="p-4 border-t bg-slate-500/5">
            <div className="flex gap-2 items-end max-w-5xl mx-auto rounded-2xl border bg-white dark:bg-slate-950 p-2.5 shadow-md">
              <label className="cursor-pointer p-2 border rounded-xl hover:bg-slate-200/50 dark:hover:bg-slate-800/50 text-slate-500 shrink-0">
                <Paperclip className="h-4 w-4" />
                <input
                  type="file"
                  multiple
                  onChange={handleFileUpload}
                  className="hidden"
                />
              </label>

              <button
                type="button"
                onClick={toggleVoiceInput}
                className={`p-2 border rounded-xl hover:bg-slate-200/50 dark:hover:bg-slate-800/50 shrink-0 transition-colors ${
                  isVoiceInputActive ? "bg-red-500/10 border-red-500 text-red-500" : "text-slate-500"
                }`}
              >
                {isVoiceInputActive ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
              </button>

              <textarea
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    handleSendMessage();
                  }
                }}
                placeholder="Message OS or type goals..."
                rows={1}
                className="flex-1 max-h-32 min-h-[40px] px-3 py-2 text-sm bg-transparent border-0 focus:outline-none resize-none focus:ring-0 leading-relaxed"
              />

              <button
                onClick={handleSendMessage}
                disabled={isStreaming || (!prompt.trim() && uploadedFiles.length === 0)}
                className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-r from-primary-blue to-primary-purple text-white shadow-md hover:opacity-90 transition-opacity disabled:opacity-40 disabled:hover:opacity-40 shrink-0"
              >
                <Send className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </DashboardWrapper>
  );
}
