'use client';

import React, { useState, useRef, useEffect, useMemo, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import {
  Send,
  Square,
  RefreshCw,
  AlertCircle,
  Copy,
  Check,
  Plus,
  Trash2,
  Menu,
  X,
  Edit2
} from 'lucide-react';
import { AdvisorMarkdown } from '@/components/advisor/AdvisorMarkdown';
import {
  ChatMessage,
  ConversationSession,
  WELCOME_MESSAGE,
  loadStoredSessions,
  saveStoredSessions,
  saveActiveSessionId,
  createNewSession,
  generateTopicTitle
} from '@/lib/advisorHistory';

function formatSessionDate(timestamp: number): string {
  const diff = Date.now() - timestamp;
  const minutes = Math.floor(diff / 60000);
  const hours = Math.floor(diff / 3600000);
  const days = Math.floor(diff / 86400000);

  if (minutes < 1) return 'Just now';
  if (minutes < 60) return `${minutes}m ago`;
  if (hours < 24) return `${hours}h ago`;
  if (days < 7) return `${days}d ago`;
  return new Date(timestamp).toLocaleDateString([], { month: 'short', day: 'numeric' });
}

function AdvisorTerminal() {
  const searchParams = useSearchParams();
  const initialQuery = searchParams.get('q');
  const queryTriggered = useRef(false);
  const abortControllerRef = useRef<AbortController | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const messagesScrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Conversation sessions state
  const [sessions, setSessions] = useState<ConversationSession[]>([]);
  const [activeSessionId, setActiveSessionId] = useState<string>('');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [editingTitleId, setEditingTitleId] = useState<string | null>(null);
  const [editingTitleValue, setEditingTitleValue] = useState('');
  const [copiedMsgId, setCopiedMsgId] = useState<string | null>(null);

  // Chat message & input state
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [activeModel, setActiveModel] = useState<string>('gemini-pro-latest');
  const [confirmClearOpen, setConfirmClearOpen] = useState(false);

  // Always start on a fresh chat with greeting on open, while preserving previous chats in history
  useEffect(() => {
    const { sessions: loadedSessions } = loadStoredSessions();
    const previousChats = loadedSessions.filter(s => s.messages?.some(m => m.role === 'user'));
    const fresh = createNewSession();
    const nextSessions = [fresh, ...previousChats];
    setSessions(nextSessions);
    setActiveSessionId(fresh.id);
    saveStoredSessions(nextSessions);
    saveActiveSessionId(fresh.id);
  }, []);

  // Find active session
  const activeSession = useMemo(() => {
    return sessions.find(s => s.id === activeSessionId) || sessions[0] || createNewSession();
  }, [sessions, activeSessionId]);

  const messages = useMemo(() => {
    return activeSession.messages || [WELCOME_MESSAGE];
  }, [activeSession.messages]);

  // Helper to update current session messages
  const updateActiveMessages = (newMessages: ChatMessage[]) => {
    setSessions(prev => {
      const updated = prev.map(s => {
        if (s.id === activeSession.id) {
          return {
            ...s,
            updatedAt: Date.now(),
            messages: newMessages
          };
        }
        return s;
      });
      saveStoredSessions(updated);
      return updated;
    });
  };

  // Scroll ONLY the internal chat list (never the page window under the fixed navbar)
  useEffect(() => {
    const container = messagesScrollRef.current;
    if (!container) return;
    if (messages.length > 1 || isLoading) {
      container.scrollTo({ top: container.scrollHeight, behavior: 'smooth' });
    }
  }, [messages, isLoading]);

  // Handle URL query param on first load
  useEffect(() => {
    if (initialQuery && !queryTriggered.current && sessions.length > 0) {
      queryTriggered.current = true;
      handleSubmit(initialQuery);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialQuery, sessions.length]);

  // New Chat Handler
  const handleNewChat = () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    setIsLoading(false);
    const hasCurrentUserMsg = activeSession.messages?.some(m => m.role === 'user');
    if (!hasCurrentUserMsg) {
      setInput('');
      setIsSidebarOpen(false);
      setTimeout(() => inputRef.current?.focus(), 100);
      return;
    }
    const newSession = createNewSession();
    setSessions(prev => {
      const historyOnly = prev.filter(s => s.messages?.some(m => m.role === 'user'));
      const updated = [newSession, ...historyOnly];
      saveStoredSessions(updated);
      return updated;
    });
    setActiveSessionId(newSession.id);
    saveActiveSessionId(newSession.id);
    setInput('');
    setIsSidebarOpen(false);
    setTimeout(() => inputRef.current?.focus(), 100);
  };

  // Switch Chat Handler
  const handleSelectSession = (id: string) => {
    if (id === activeSessionId) return;
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    setIsLoading(false);
    setActiveSessionId(id);
    saveActiveSessionId(id);
    setIsSidebarOpen(false);
  };

  // Delete Chat Handler
  const handleDeleteSession = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (abortControllerRef.current && id === activeSessionId) {
      abortControllerRef.current.abort();
      setIsLoading(false);
    }

    setSessions(prev => {
      const remaining = prev.filter(s => s.id !== id);
      if (remaining.length === 0) {
        const fresh = createNewSession();
        saveStoredSessions([fresh]);
        setActiveSessionId(fresh.id);
        saveActiveSessionId(fresh.id);
        return [fresh];
      }
      saveStoredSessions(remaining);
      if (id === activeSessionId) {
        setActiveSessionId(remaining[0].id);
        saveActiveSessionId(remaining[0].id);
      }
      return remaining;
    });
  };

  // Clear All Sessions Handler
  const handleClearAllSessions = () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    setIsLoading(false);
    const fresh = createNewSession();
    setSessions([fresh]);
    saveStoredSessions([fresh]);
    setActiveSessionId(fresh.id);
    saveActiveSessionId(fresh.id);
    setConfirmClearOpen(false);
    setIsSidebarOpen(false);
  };

  // Rename Session Handler
  const handleSaveRename = (id: string) => {
    if (!editingTitleValue.trim()) {
      setEditingTitleId(null);
      return;
    }
    setSessions(prev => {
      const updated = prev.map(s => s.id === id ? { ...s, title: editingTitleValue.trim(), isTitleManual: true } : s);
      saveStoredSessions(updated);
      return updated;
    });
    setEditingTitleId(null);
  };

  // Copy Message to Clipboard
  const handleCopyMessage = async (msgId: string, content: string) => {
    try {
      await navigator.clipboard.writeText(content);
      setCopiedMsgId(msgId);
      setTimeout(() => setCopiedMsgId(null), 2000);
    } catch (err) {
      console.error('Failed to copy text:', err);
    }
  };

  // Stop Generation Handler
  const handleStopGeneration = () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }
    setIsLoading(false);

    // Stop streaming flag on active assistant message
    setSessions(prev => {
      const updated = prev.map(s => {
        if (s.id === activeSession.id) {
          const newMsgs = s.messages.map(m => {
            if (m.isStreaming) {
              return {
                ...m,
                isStreaming: false,
                content: m.content || '*(Generation paused by user)*'
              };
            }
            return m;
          });
          return { ...s, messages: newMsgs };
        }
        return s;
      });
      saveStoredSessions(updated);
      return updated;
    });
  };

  // Reset current session messages to welcome
  const handleResetSession = () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }
    setIsLoading(false);
    updateActiveMessages([WELCOME_MESSAGE]);
  };

  // Main Submit Handler (Streaming + Tool Execution + Error Recovery)
  const handleSubmit = async (textToSend?: string, isRegenerate = false) => {
    const query = textToSend || input;
    if (!query.trim() || (isLoading && !isRegenerate)) return;

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      content: query.trim(),
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    const assistantMsgId = `assistant-${Date.now()}`;
    const initialAssistantMsg: ChatMessage = {
      id: assistantMsgId,
      role: 'assistant',
      content: '',
      isStreaming: true,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    // Calculate updated messages list
    let updatedMsgs: ChatMessage[];
    if (isRegenerate) {
      const lastAssistantIdx = messages.map(m => m.role).lastIndexOf('assistant');
      if (lastAssistantIdx !== -1) {
        updatedMsgs = [...messages.slice(0, lastAssistantIdx), initialAssistantMsg];
      } else {
        updatedMsgs = [...messages, initialAssistantMsg];
      }
    } else {
      updatedMsgs = [...messages, userMsg, initialAssistantMsg];
    }

    const resolvedTitle = activeSession.isTitleManual
      ? activeSession.title
      : generateTopicTitle(updatedMsgs);

    setSessions(prev => {
      const updated = prev.map(s => {
        if (s.id === activeSession.id) {
          return {
            ...s,
            title: resolvedTitle,
            updatedAt: Date.now(),
            messages: updatedMsgs
          };
        }
        return s;
      });
      saveStoredSessions(updated);
      return updated;
    });
    if (!textToSend) setInput('');
    setIsLoading(true);

    const abortController = new AbortController();
    abortControllerRef.current = abortController;

    try {
      // Read user's local watchlist IDs if present
      let watchlistIds: string[] | undefined;
      try {
        const savedWatchlist = localStorage.getItem('hotware_watchlist');
        if (savedWatchlist) watchlistIds = JSON.parse(savedWatchlist);
      } catch (e) { }

      // Build bounded history for multi-turn context
      const historyPayload = (isRegenerate ? updatedMsgs.slice(0, -1) : [...messages, userMsg])
        .filter(m => !m.isError)
        .map(m => ({
          role: m.role,
          content: m.content
        }));

      const res = await fetch('/api/advisor/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: historyPayload,
          stream: true,
          watchlistIds
        }),
        signal: abortController.signal
      });

      if (res.status === 429) {
        let errJson: any = {};
        try { errJson = await res.json(); } catch (e) { }
        const retrySec = errJson.retryAfterSeconds || 15;
        throw new Error(`API Rate Limit Active: You have exceeded the request quota (${errJson.currentUsage || 25} requests/min). Please wait ${retrySec} seconds before submitting your next prompt.`);
      }

      if (!res.ok) {
        throw new Error(`API communication failed (HTTP ${res.status}): ${await res.text() || 'Service unavailable'}`);
      }

      if (!res.body) {
        throw new Error('Streaming connection could not be established.');
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let accumulatedText = '';
      let detectedModel = 'gpt-4o-mini';
      let isCached = false;
      let fallbackReason = '';
      let tokenCount = 0;
      let buffer = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop() || '';

        for (const line of lines) {
          const trimmed = line.trim();
          if (trimmed.startsWith('data: ')) {
            const jsonStr = trimmed.slice(6);
            if (jsonStr === '[DONE]') continue;
            try {
              const data = JSON.parse(jsonStr);

              // Transparent fallback notice
              if (data.type === 'fallback_notice') {
                fallbackReason = data.message || `Switched to ${data.modelUsed}`;
              }

              // Cached response notice
              if (data.cached) {
                isCached = true;
              }

              // Usage tokens
              if (data.usage?.totalTokens) {
                tokenCount = data.usage.totalTokens;
              }

              // Token chunks
              if (data.text) {
                accumulatedText += data.text;
                if (data.model) detectedModel = data.model;

                setSessions(prev => {
                  const updated = prev.map(s => {
                    if (s.id === activeSession.id) {
                      const newM = s.messages.map(m => {
                        if (m.id === assistantMsgId) {
                          return {
                            ...m,
                            content: accumulatedText,
                            modelUsed: detectedModel,
                            requestedModel: 'gpt-4o-mini',
                            isCached,
                            tokens: tokenCount,
                            fallbackReason,
                          };
                        }
                        return m;
                      });
                      return { ...s, messages: newM };
                    }
                    return s;
                  });
                  return updated;
                });
              }

              // Completion event
              if (data.done) {
                if (data.modelUsed) detectedModel = data.modelUsed;
                if (data.usage?.totalTokens) tokenCount = data.usage.totalTokens;
                if (data.cached) isCached = true;
                setActiveModel(detectedModel);
              }
            } catch (e) {
              // Ignore partial JSON chunks
            }
          }
        }
      }

      // Finalize message state
      setSessions(prev => {
        const updated = prev.map(s => {
          if (s.id === activeSession.id) {
            const newM = s.messages.map(m => {
              if (m.id === assistantMsgId) {
                return {
                  ...m,
                  content: accumulatedText || 'Hardware telemetry query completed.',
                  modelUsed: detectedModel,
                  requestedModel: 'gpt-4o-mini',
                  isStreaming: false,
                  isCached,
                  tokens: tokenCount,
                  fallbackReason,
                };
              }
              return m;
            });
            return { ...s, messages: newM };
          }
          return s;
        });
        saveStoredSessions(updated);
        return updated;
      });

    } catch (err: any) {
      if (err.name === 'AbortError') {
        // Handled cleanly by handleStopGeneration; do not set error state
        return;
      }

      console.error('[AI Advisor Client Error]:', err);
      const isOffline = typeof navigator !== 'undefined' && !navigator.onLine;
      const errorDetail = isOffline
        ? 'Network offline. Your device appears disconnected from the internet.'
        : err.message || 'Stream connection closed before completion.';

      setSessions(prev => {
        const updated = prev.map(s => {
          if (s.id === activeSession.id) {
            const newM = s.messages.map(m => {
              if (m.id === assistantMsgId) {
                return {
                  ...m,
                  content: `### ⚠ Advisor Telemetry Communication Warning\n\n${errorDetail}\n\n*Hotware backend automatic retry is available below.*`,
                  isStreaming: false,
                  isError: true
                };
              }
              return m;
            });
            return { ...s, messages: newM };
          }
          return s;
        });
        saveStoredSessions(updated);
        return updated;
      });
    } finally {
      setIsLoading(false);
      abortControllerRef.current = null;
    }
  };

  // Retry previous question
  const handleRetry = (msgIndex: number) => {
    const precedingUserMsg = messages[msgIndex - 1];
    if (precedingUserMsg && precedingUserMsg.role === 'user') {
      const filtered = messages.filter((_, idx) => idx !== msgIndex);
      updateActiveMessages(filtered);
      handleSubmit(precedingUserMsg.content, true);
    }
  };

  // Regenerate response
  const handleRegenerate = (msgIndex: number) => {
    const precedingUserMsg = messages[msgIndex - 1];
    if (precedingUserMsg && precedingUserMsg.role === 'user') {
      handleSubmit(precedingUserMsg.content, true);
    }
  };

  return (
    <div className="w-full px-3 sm:px-4 py-2 sm:py-6 flex items-center justify-center min-h-[calc(100dvh-84px)] sm:min-h-[calc(100vh-96px)]">
      {/* Compact Small Centered Chatbot Window */}
      <div className="w-full max-w-[540px] h-[calc(100dvh-108px)] min-h-[420px] sm:h-[580px] rounded-2xl sm:rounded-3xl liquid-glass-elevated border border-border-glass-bright shadow-glass-lg flex flex-col overflow-hidden relative">

        {/* Slide-Over History Drawer (Hidden until toggled for ultra-clean UI) */}
        {isSidebarOpen && (
          <>
            <div
              onClick={() => setIsSidebarOpen(false)}
              className="absolute inset-0 bg-black/25 dark:bg-black/60 backdrop-blur-[2px] z-30 transition-opacity"
            />
            <aside className="absolute inset-y-0 left-0 w-[256px] max-w-[82%] z-40 bg-elevated border-r border-border-glass shadow-glass-lg p-3.5 flex flex-col">
              <div className="flex items-center justify-between pb-3 mb-3 border-b border-border-subtle">
                <span className="text-xs font-mono font-bold text-ink-primary">
                  Chat History ({sessions.filter(s => s.messages?.some(m => m.role === 'user') || s.id === activeSession.id).length})
                </span>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => setConfirmClearOpen(true)}
                    title="Clear All Chats"
                    className="w-7 h-7 rounded-lg hover:bg-subtle flex items-center justify-center text-ink-muted hover:text-rose-500 transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsSidebarOpen(false)}
                    title="Close History"
                    className="w-7 h-7 rounded-lg hover:bg-subtle flex items-center justify-center text-ink-muted hover:text-ink-primary transition-colors cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <button
                type="button"
                onClick={handleNewChat}
                className="w-full mb-3 py-2 px-3 rounded-xl bg-[#00ff88]/10 hover:bg-[#00ff88]/20 border border-[#00ff88]/35 text-signal-green text-xs font-mono font-semibold flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>New Chat</span>
              </button>

              {confirmClearOpen && (
                <div className="mb-3 p-2.5 rounded-xl bg-rose-500/10 border border-rose-500/35 text-[11px] font-mono space-y-2">
                  <p className="text-rose-600 dark:text-rose-300 font-semibold text-[11px]">Delete All Chats?</p>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={handleClearAllSessions}
                      className="flex-1 px-2.5 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white font-semibold text-[10px] cursor-pointer transition-colors"
                    >
                      Clear
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmClearOpen(false)}
                      className="flex-1 px-2.5 py-1.5 rounded-lg bg-subtle hover:bg-surface border border-border-glass text-ink-primary font-semibold text-[10px] cursor-pointer transition-colors"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              )}

              <div className="flex-1 overflow-y-auto space-y-1.5 scrollbar-thin">
                {sessions
                  .filter(s => s.messages?.some(m => m.role === 'user') || s.id === activeSession.id)
                  .map(s => {
                  const isActive = s.id === activeSession.id;
                  const isEditing = editingTitleId === s.id;
                  return (
                    <div
                      key={s.id}
                      onClick={() => handleSelectSession(s.id)}
                      className={`group p-2.5 rounded-xl text-left cursor-pointer transition-all border ${isActive
                        ? 'bg-subtle border-[#00ff88]/40'
                        : 'border-transparent hover:bg-subtle'
                        }`}
                    >
                      {isEditing ? (
                        <div className="flex items-center gap-1" onClick={e => e.stopPropagation()}>
                          <input
                            type="text"
                            value={editingTitleValue}
                            onChange={e => setEditingTitleValue(e.target.value)}
                            onKeyDown={e => {
                              if (e.key === 'Enter') handleSaveRename(s.id);
                              if (e.key === 'Escape') setEditingTitleId(null);
                            }}
                            autoFocus
                            className="w-full text-[11px] font-mono bg-surface border border-[#00ff88] rounded px-1.5 py-0.5 text-ink-primary focus:outline-none"
                          />
                          <button type="button" onClick={() => handleSaveRename(s.id)} className="text-[#00ff88] p-0.5 cursor-pointer">
                            <Check className="w-3 h-3" />
                          </button>
                        </div>
                      ) : (
                        <div className="flex items-center justify-between gap-1">
                          <div className="min-w-0 flex-1">
                            <p className={`text-[11px] font-mono truncate ${isActive ? 'text-ink-primary font-semibold' : 'text-ink-secondary'}`}>
                              {s.title}
                            </p>
                            <span className="text-[9px] font-mono text-ink-muted">{formatSessionDate(s.updatedAt)}</span>
                          </div>
                          <div className="flex items-center gap-0.5 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity">
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                setEditingTitleId(s.id);
                                setEditingTitleValue(s.title);
                              }}
                              className="p-0.5 text-ink-muted hover:text-ink-primary cursor-pointer"
                            >
                              <Edit2 className="w-2.5 h-2.5" />
                            </button>
                            <button
                              type="button"
                              onClick={(e) => handleDeleteSession(s.id, e)}
                              className="p-0.5 text-ink-muted hover:text-rose-400 cursor-pointer"
                            >
                              <Trash2 className="w-2.5 h-2.5" />
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </aside>
          </>
        )}

        {/* Compact Chatbot Header */}
        <div className="px-4 py-3 border-b border-border-subtle flex items-center justify-between gap-2 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={() => setIsSidebarOpen(true)}
              className="w-8 h-8 rounded-full liquid-glass-pill hover:border-[#00ff88]/40 text-ink-secondary hover:text-ink-primary flex items-center justify-center cursor-pointer shrink-0"
              title="Chat History"
            >
              <Menu className="w-4 h-4" />
            </button>

            <div className="min-w-0">
              <h1 className="text-xs sm:text-sm font-sans font-semibold text-ink-primary truncate">
                {activeSession.title === 'New Chat' || activeSession.title === 'New Hardware Consultation' ? 'HW-AI Assistant' : activeSession.title}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">

            <button
              type="button"
              onClick={handleNewChat}
              title="New Chat"
              className="w-8 h-8 rounded-full liquid-glass-pill hover:border-[#00ff88]/40 text-[#00ff88] flex items-center justify-center cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Clean Scrollable Message Area */}
        <div ref={messagesScrollRef} className="flex-1 overflow-y-auto px-4 py-4 space-y-3 scrollbar-thin scrollbar-thumb-border-subtle">
          {messages.map((msg, idx) => (
            <div
              key={msg.id}
              className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}
            >
              <div
                className={`rounded-2xl px-3.5 py-2.5 text-xs sm:text-[13px] font-sans leading-relaxed transition-all ${msg.role === 'user'
                  ? 'max-w-[82%] bg-[#00ff88]/15 border border-[#00ff88]/30 text-ink-primary rounded-br-sm'
                  : 'max-w-[92%] bg-subtle border border-border-subtle text-ink-primary rounded-bl-sm'
                  }`}
              >
                {msg.role === 'assistant' ? (
                  <div>
                    {msg.content ? (
                      <div>
                        <AdvisorMarkdown content={msg.content} />
                        {msg.isStreaming && (
                          <span className="inline-block w-1.5 h-3.5 bg-[#00ff88] ml-1 animate-pulse align-middle rounded-sm" />
                        )}
                      </div>
                    ) : (
                      <div className="flex items-center gap-2 text-ink-muted py-0.5 text-xs">
                        <span className="flex items-center gap-1">
                          {[0, 1, 2].map(dot => (
                            <span
                              key={dot}
                              className="w-1.5 h-1.5 rounded-full bg-[#00ff88] animate-bounce"
                              style={{ animationDelay: `${dot * 0.14}s` }}
                            />
                          ))}
                        </span>
                        <span>Thinking...</span>
                      </div>
                    )}

                    {/* Error Retry */}
                    {msg.isError && (
                      <div className="mt-2 pt-2 border-t border-border-subtle flex items-center justify-between gap-2">
                        <span className="flex items-center gap-1.5 text-rose-400 text-[11px]">
                          <AlertCircle className="w-3.5 h-3.5" /> Connection Issue
                        </span>
                        <button
                          type="button"
                          onClick={() => handleRetry(idx)}
                          className="px-2.5 py-1 rounded-full bg-[#00ff88]/15 text-[#00ff88] border border-[#00ff88]/35 text-[11px] font-mono flex items-center gap-1 cursor-pointer"
                        >
                          <RefreshCw className="w-3 h-3" /> Retry
                        </button>
                      </div>
                    )}

                    {/* Subtle Copy / Regenerate on non-welcome assistant replies */}
                    {!msg.isStreaming && msg.content && msg.id !== 'welcome' && (
                      <div className="mt-2 pt-1.5 border-t border-border-subtle flex items-center justify-end gap-1.5 text-[10px] font-mono">
                        <button
                          type="button"
                          onClick={() => handleCopyMessage(msg.id, msg.content)}
                          className="px-2 py-0.5 rounded hover:bg-surface text-ink-muted hover:text-ink-primary flex items-center gap-1 cursor-pointer"
                        >
                          {copiedMsgId === msg.id ? <Check className="w-3 h-3 text-[#00ff88]" /> : <Copy className="w-3 h-3" />}
                          <span>{copiedMsgId === msg.id ? 'Copied' : 'Copy'}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleRegenerate(idx)}
                          disabled={isLoading}
                          className="px-2 py-0.5 rounded hover:bg-surface text-ink-muted hover:text-ink-primary flex items-center gap-1 cursor-pointer disabled:opacity-40"
                        >
                          <RefreshCw className="w-3 h-3" />
                          <span>Retry</span>
                        </button>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="whitespace-pre-wrap">{msg.content}</div>
                )}
              </div>
            </div>
          ))}

          <div ref={messagesEndRef} />
        </div>

        {/* Compact Bottom Input Pill */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSubmit();
          }}
          className="p-3 border-t border-border-subtle bg-surface shrink-0"
        >
          <div className="relative flex items-center">
            <input
              ref={inputRef}
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask Anything About CPUs, GPUs, Laptops Or Builds..."
              disabled={isLoading}
              className="w-full min-h-[42px] liquid-glass-pill pl-4 pr-12 py-2 text-xs sm:text-sm font-sans text-ink-primary placeholder-ink-muted focus:outline-none focus:border-[#00ff88]/60"
            />

            {isLoading ? (
              <button
                type="button"
                onClick={handleStopGeneration}
                className="absolute right-1.5 w-8 h-8 rounded-full bg-rose-500/20 hover:bg-rose-500/30 border border-rose-500/50 text-rose-400 flex items-center justify-center transition-all cursor-pointer"
                title="Stop"
              >
                <Square className="w-3 h-3 fill-current" />
              </button>
            ) : (
              <button
                type="submit"
                disabled={!input.trim()}
                className="absolute right-1.5 w-8 h-8 rounded-full bg-[#00ff88] hover:bg-[#00ff88]/90 text-black flex items-center justify-center disabled:opacity-30 transition-all cursor-pointer"
                title="Send"
              >
                <Send className="w-3.5 h-3.5 text-black" />
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}

export default function AdvisorPage() {
  return (
    <Suspense fallback={<div className="p-10 text-center font-mono text-xs text-ink-muted">Loading AI Hardware Advisor...</div>}>
      <AdvisorTerminal />
    </Suspense>
  );
}
