import {
  AlertCircle,
  ArrowUp,
  Check,
  ChevronDown,
  ChevronUp,
  Copy,
  Download,
  FileText,
  Loader2,
  Menu,
  PanelLeftOpen,
  Plus,
  ShieldCheck,
  Upload,
  X,
} from 'lucide-react';
import React, { useEffect, useRef, useState } from 'react';
import { parseCitations } from '../lib/guardrails';
import type { ChatSession } from '../lib/types';
import { buildStudyNotesMarkdown, truncateTitle } from '../utils/storage';
import { LogoMark } from './LogoMark';
import { MarkdownContent } from './MarkdownContent';
import { PipelineView } from './PipelineView';
import { Sidebar } from './Sidebar';

interface WorkspaceProps {
  sessions: ChatSession[];
  activeChat: ChatSession;
  activeNav: 'chat' | 'pipeline';
  theme: 'light' | 'dark';
  isSending: boolean;
  isUploading: boolean;
  errorBanner: string | null;
  onDismissError: () => void;
  onNewChat: () => void;
  onSelectChat: (id: string) => void;
  onSelectNav: (nav: 'chat' | 'pipeline') => void;
  onTogglePin: (id: string) => void;
  onRenameChat: (id: string, title: string) => void;
  onDeleteChat: (id: string) => void;
  onClearHistory: () => void;
  onToggleTheme: () => void;
  onGoHome: () => void;
  onUploadFiles: (files: FileList) => void;
  onLoadSamplePdf: () => void;
  onRemoveFile: (fileName: string) => void;
  onSendMessage: (prompt: string) => void;
}

const QUICK_PROMPTS = [
  {
    title: 'Summarize attached PDF',
    prompt: 'Summarize attached PDF with page citations',
  },
  {
    title: 'Extract metrics & tables',
    prompt: 'Extract key metrics, dates & tables',
  },
  {
    title: 'Key conclusions & actions',
    prompt: 'Highlight key conclusions & action items',
  },
];

export function Workspace({
  sessions,
  activeChat,
  activeNav,
  theme,
  isSending,
  isUploading,
  errorBanner,
  onDismissError,
  onNewChat,
  onSelectChat,
  onSelectNav,
  onTogglePin,
  onRenameChat,
  onDeleteChat,
  onClearHistory,
  onToggleTheme,
  onGoHome,
  onUploadFiles,
  onLoadSamplePdf,
  onRemoveFile,
  onSendMessage,
}: WorkspaceProps) {
  const [sidebarOpenDesktop, setSidebarOpenDesktop] = useState(true);
  const [sidebarOpenMobile, setSidebarOpenMobile] = useState(false);
  const [input, setInput] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [showEvidence, setShowEvidence] = useState(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const scrollEndRef = useRef<HTMLDivElement | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  useEffect(() => {
    scrollEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [activeChat.messages.length, isSending]);

  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${Math.min(el.scrollHeight, 160)}px`;
  }, [input]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      onUploadFiles(e.target.files);
      e.target.value = '';
    }
  };

  const handleSubmit = (e?: React.FormEvent) => {
    e?.preventDefault();
    const trimmed = input.trim();
    if (!trimmed || isSending) return;
    setInput('');
    onSendMessage(trimmed);
  };

  const handleCopy = async (id: string, content: string) => {
    try {
      await navigator.clipboard.writeText(content);
      setCopiedId(id);
      setTimeout(() => setCopiedId((prev) => (prev === id ? null : prev)), 1800);
    } catch {
      // Ignore clipboard failures
    }
  };

  const handleExportNotes = () => {
    const md = buildStudyNotesMarkdown(activeChat);
    const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${(activeChat.title || 'documind-notes').replace(/[^a-z0-9-_]+/gi, '_').toLowerCase()}.md`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const totalPages = activeChat.files.reduce((sum, f) => sum + f.pageCount, 0);

  return (
    <div className="flex h-screen overflow-hidden bg-[#F7F1EB] text-[#140D10] dark:bg-[#0C090A] dark:text-[#FAF5F0]">
      <input
        ref={fileInputRef}
        type="file"
        accept=".pdf,application/pdf"
        multiple
        className="hidden"
        onChange={handleFileChange}
      />

      <Sidebar
        sessions={sessions}
        activeChatId={activeChat.id}
        activeNav={activeNav}
        theme={theme}
        isOpenDesktop={sidebarOpenDesktop}
        isOpenMobile={sidebarOpenMobile}
        activeFileCount={activeChat.files.length}
        onCloseMobile={() => setSidebarOpenMobile(false)}
        onCollapseDesktop={() => setSidebarOpenDesktop(false)}
        onNewChat={() => {
          onNewChat();
          setSidebarOpenMobile(false);
        }}
        onSelectChat={(id) => {
          onSelectChat(id);
          setSidebarOpenMobile(false);
        }}
        onSelectNav={(nav) => {
          onSelectNav(nav);
          setSidebarOpenMobile(false);
        }}
        onTogglePin={onTogglePin}
        onRenameChat={onRenameChat}
        onDeleteChat={onDeleteChat}
        onClearHistory={onClearHistory}
        onToggleTheme={onToggleTheme}
        onGoHome={onGoHome}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        {/* Clean Minimal Workspace Header */}
        <header className="flex h-14 shrink-0 items-center justify-between gap-4 border-b border-[#E2D4C8] bg-[#FAF5F0]/85 px-4 backdrop-blur-sm dark:border-[#34232B] dark:bg-[#110B0D]/90">
          <div className="flex min-w-0 items-center gap-2.5">
            <button
              type="button"
              onClick={() => setSidebarOpenMobile(true)}
              aria-label="Open navigation menu"
              className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg text-[#524249] hover:bg-[#EFE4DB] md:hidden dark:text-[#D5C1C8] dark:hover:bg-[#24181D]"
            >
              <Menu className="h-5 w-5" aria-hidden="true" />
            </button>

            {!sidebarOpenDesktop && (
              <button
                type="button"
                onClick={() => setSidebarOpenDesktop(true)}
                aria-label="Expand sidebar"
                className="hidden h-9 w-9 cursor-pointer items-center justify-center rounded-lg text-[#524249] hover:bg-[#EFE4DB] md:flex dark:text-[#D5C1C8] dark:hover:bg-[#24181D]"
              >
                <PanelLeftOpen className="h-4 w-4" aria-hidden="true" />
              </button>
            )}

            <div className="flex min-w-0 items-baseline gap-2">
              <span className="truncate font-display text-sm font-semibold text-[#140D10] dark:text-[#FAF5F0]">
                {activeNav === 'pipeline' ? 'Document Pipeline' : truncateTitle(activeChat.title, 36)}
              </span>
              {activeChat.files.length > 0 && (
                <span className="hidden truncate font-mono text-xs text-[#8E364F] tabular-nums sm:inline dark:text-[#D98299]">
                  · {activeChat.files.length} PDF{activeChat.files.length === 1 ? '' : 's'} · {totalPages} pages
                </span>
              )}
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <span className="hidden items-center gap-1 font-mono text-[11px] text-[#6E5B62] lg:inline-flex dark:text-[#A69098]">
              <ShieldCheck className="h-3.5 w-3.5 text-[#8E364F] dark:text-[#D98299]" aria-hidden="true" />
              <span>Guardrails Active</span>
            </span>

            {activeChat.messages.length > 0 && (
              <button
                type="button"
                onClick={handleExportNotes}
                className="inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-lg border border-[#DFCFC2] bg-[#FAF5F0] px-3 py-1.5 text-xs font-medium text-[#4A1220] transition-colors hover:bg-[#EFE4DB] dark:border-[#34232B] dark:bg-[#1C1318] dark:text-[#FAF5F0] dark:hover:bg-[#2A1D23]"
              >
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                <span className="hidden sm:inline">Export Notes</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={isUploading}
              className="inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-lg bg-[#6B1D2F] px-3 py-1.5 text-xs font-medium text-[#FAF5F0] transition-colors hover:bg-[#4A1220] disabled:opacity-60 dark:bg-[#C46B82] dark:text-[#0C090A] dark:hover:bg-[#D98299]"
            >
              {isUploading ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
              ) : (
                <Upload className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              <span>Attach PDF</span>
            </button>
          </div>
        </header>

        {/* Error Notice */}
        {errorBanner && (
          <div className="mx-auto w-full max-w-3xl px-4 pt-3 sm:px-6">
            <div
              role="alert"
              className="flex items-center justify-between gap-3 rounded-xl border border-red-300 bg-red-50 px-4 py-2.5 text-sm text-red-900 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-200"
            >
              <div className="flex items-center gap-2">
                <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{errorBanner}</span>
              </div>
              <button
                type="button"
                onClick={onDismissError}
                aria-label="Dismiss error"
                className="cursor-pointer rounded p-1 hover:bg-red-100 dark:hover:bg-red-900/50"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        )}

        {/* Main Viewport */}
        {activeNav === 'pipeline' ? (
          <div className="flex-1 overflow-y-auto">
            <PipelineView
              files={activeChat.files}
              chunkCount={activeChat.chunks.length}
              onUploadClick={() => fileInputRef.current?.click()}
              onLoadSample={onLoadSamplePdf}
              onRemoveFile={onRemoveFile}
            />
          </div>
        ) : (
          <>
            <div className="flex-1 overflow-y-auto">
              {activeChat.messages.length === 0 ? (
                /* Document RAG Empty State */
                <div className="mx-auto flex min-h-full max-w-2xl flex-col items-center justify-center px-6 py-12 text-center">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-[#E2D4C8] bg-[#FAF5F0] text-[#6B1D2F] shadow-xs dark:border-[#34232B] dark:bg-[#1C1318] dark:text-[#D98299]">
                    <LogoMark size={26} />
                  </div>

                  <h1 className="mt-5 font-display text-2xl font-semibold tracking-tight text-[#140D10] sm:text-3xl dark:text-[#FAF5F0]">
                    What document should we analyze?
                  </h1>
                  <p className="mt-2 max-w-md text-sm text-[#524249] dark:text-[#D5C1C8]">
                    Attach PDFs below to summarize sections, extract tables, and verify every claim
                    with page citations powered by Gemini.
                  </p>

                  {activeChat.files.length === 0 && (
                    <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        disabled={isUploading}
                        className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-[#6B1D2F] bg-[#6B1D2F] px-4 py-2 text-xs font-medium text-[#FAF5F0] transition-colors hover:bg-[#4A1220] dark:border-[#C46B82] dark:bg-[#C46B82] dark:text-[#0C090A] dark:hover:bg-[#D98299]"
                      >
                        <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Upload PDF(s)</span>
                      </button>
                      <button
                        type="button"
                        onClick={onLoadSamplePdf}
                        className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-[#C46B82]/45 bg-[#F5E6EA] px-4 py-2 text-xs font-medium text-[#6B1D2F] transition-colors hover:bg-[#EED7DE] dark:border-[#D98299]/35 dark:bg-[#6B1D2F]/35 dark:text-[#F4CBD5] dark:hover:bg-[#6B1D2F]/50"
                      >
                        <FileText className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Load Sample Report PDF</span>
                      </button>
                    </div>
                  )}

                  {/* Prompt Starter Cards */}
                  <div className="mt-8 grid w-full gap-3 sm:grid-cols-3">
                    {QUICK_PROMPTS.map((item) => (
                      <button
                        key={item.title}
                        type="button"
                        onClick={() => onSendMessage(item.prompt)}
                        className="flex cursor-pointer flex-col justify-between rounded-xl border border-[#E2D4C8] bg-[#FAF5F0] p-4 text-left transition-all hover:-translate-y-0.5 hover:border-[#8E364F] hover:bg-white dark:border-[#34232B] dark:bg-[#161013] dark:hover:border-[#D98299] dark:hover:bg-[#1C1318]"
                      >
                        <div className="font-display text-sm font-semibold text-[#140D10] dark:text-[#FAF5F0]">
                          {item.title}
                        </div>
                        <div className="mt-1.5 text-xs leading-relaxed text-[#6E5B62] dark:text-[#A69098]">
                          {item.prompt}
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                /* Conversation Stream */
                <div className="mx-auto w-full max-w-3xl space-y-6 px-4 py-6 sm:px-6">
                  {activeChat.messages.map((msg) => {
                    if (msg.role === 'user') {
                      return (
                        <div key={msg.id} className="flex justify-end">
                          <div className="max-w-[82%] rounded-2xl bg-[#6B1D2F] px-4 py-3 text-[15px] leading-relaxed text-[#FAF5F0] dark:bg-[#4A1220] dark:text-[#FAF5F0]">
                            {msg.content}
                          </div>
                        </div>
                      );
                    }

                    const citations = msg.sources ? parseCitations(msg.sources) : [];

                    return (
                      <div key={msg.id} className="flex items-start gap-3.5">
                        <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-[#E2D4C8] bg-[#FAF5F0] text-[#6B1D2F] dark:border-[#34232B] dark:bg-[#1C1318] dark:text-[#D98299]">
                          <LogoMark size={15} />
                        </div>

                        <div className="min-w-0 flex-1 rounded-2xl border border-[#E5D7CB] bg-[#FAF5F0] p-4 sm:p-5 dark:border-[#34232B] dark:bg-[#161013]">
                          <MarkdownContent content={msg.content} />

                          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[#E6D9CE] pt-2.5 dark:border-[#2C1D24]">
                            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#6E5B62] dark:text-[#A69098]">
                              {citations.length > 0 && (
                                <span className="font-mono text-[#6B1D2F] dark:text-[#D98299]">
                                  Sources:{' '}
                                  {citations
                                    .map((c) =>
                                      c.pages.length > 0
                                        ? `${truncateTitle(c.sourceFile, 24)} (p. ${c.pages.join(', ')})`
                                        : c.sourceFile,
                                    )
                                    .join(' · ')}
                                </span>
                              )}
                              {msg.guardrailStatus && (
                                <span className="text-[#78656C] dark:text-[#968088]">
                                  {citations.length > 0 ? '· ' : ''}
                                  {msg.guardrailStatus}
                                </span>
                              )}
                            </div>

                            <button
                              type="button"
                              onClick={() => handleCopy(msg.id, msg.content)}
                              className="inline-flex cursor-pointer items-center gap-1 rounded-md px-2 py-1 text-xs text-[#6E5B62] transition-colors hover:bg-[#EFE4DB] hover:text-[#140D10] dark:text-[#A69098] dark:hover:bg-[#24181D] dark:hover:text-[#FAF5F0]"
                            >
                              {copiedId === msg.id ? (
                                <>
                                  <Check className="h-3.5 w-3.5 text-[#8E364F] dark:text-[#D98299]" aria-hidden="true" />
                                  <span>Copied</span>
                                </>
                              ) : (
                                <>
                                  <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                                  <span>Copy</span>
                                </>
                              )}
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}

                  {isSending && (
                    <div className="flex items-start gap-3.5">
                      <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-[#E2D4C8] bg-[#FAF5F0] text-[#6B1D2F] dark:border-[#34232B] dark:bg-[#1C1318] dark:text-[#D98299]">
                        <LogoMark size={15} />
                      </div>
                      <div className="flex items-center gap-2 py-1.5 text-sm text-[#8E364F] dark:text-[#D98299]">
                        <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                        <span>Screening prompt & analyzing documents...</span>
                      </div>
                    </div>
                  )}

                  {activeChat.lastEvidence.length > 0 && !isSending && (
                    <div className="border-t border-[#E2D4C8] pt-3 dark:border-[#34232B]">
                      <button
                        type="button"
                        onClick={() => setShowEvidence((v) => !v)}
                        className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-medium text-[#8E364F] transition-colors hover:text-[#4A1220] dark:text-[#D98299] dark:hover:text-[#FAF5F0]"
                      >
                        {showEvidence ? (
                          <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
                        ) : (
                          <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
                        )}
                        <span>
                          {showEvidence
                            ? 'Hide retrieved page evidence'
                            : `Inspect ${activeChat.lastEvidence.length} retrieved evidence passages`}
                        </span>
                      </button>

                      {showEvidence && (
                        <div className="mt-3 space-y-2.5">
                          {activeChat.lastEvidence.map((ev) => (
                            <div
                              key={ev.id}
                              className="rounded-xl border border-[#E2D4C8] bg-[#FAF5F0] p-3.5 text-xs dark:border-[#34232B] dark:bg-[#161013]"
                            >
                              <div className="font-mono font-medium text-[#8E364F] dark:text-[#D98299]">
                                {ev.sourceFile} · Page {ev.page + 1}
                              </div>
                              <p className="mt-1.5 whitespace-pre-line leading-relaxed text-[#4E3E44] dark:text-[#D5C1C8]">
                                {ev.content}
                              </p>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}

                  <div ref={scrollEndRef} />
                </div>
              )}
            </div>

            {/* Bottom Floating Composer */}
            <div className="shrink-0 bg-[#F7F1EB] px-4 pt-2 pb-4 sm:px-6 dark:bg-[#0C090A]">
              <div className="mx-auto max-w-3xl">
                {activeChat.files.length > 0 && (
                  <div className="mb-2 flex flex-wrap items-center gap-2">
                    {activeChat.files.map((f) => (
                      <div
                        key={f.name}
                        className="inline-flex items-center gap-2 rounded-lg border border-[#C46B82]/40 bg-[#F5E6EA] px-2.5 py-1 text-xs text-[#140D10] dark:border-[#D98299]/35 dark:bg-[#6B1D2F]/35 dark:text-[#FAF5F0]"
                      >
                        <FileText className="h-3.5 w-3.5 text-[#8E364F] dark:text-[#D98299]" aria-hidden="true" />
                        <span className="max-w-[180px] truncate font-medium">{f.name}</span>
                        <span className="font-mono text-[11px] text-[#6B1D2F] tabular-nums dark:text-[#F0B6C5]">
                          {f.pageCount}p
                        </span>
                        <button
                          type="button"
                          onClick={() => onRemoveFile(f.name)}
                          aria-label={`Remove ${f.name}`}
                          className="cursor-pointer rounded p-0.5 text-[#6E5B62] hover:bg-[#E7CCD4] hover:text-[#140D10] dark:text-[#D5C1C8] dark:hover:bg-[#8E364F]/40 dark:hover:text-white"
                        >
                          <X className="h-3 w-3" aria-hidden="true" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                <form
                  onSubmit={handleSubmit}
                  className="flex items-end gap-2 rounded-2xl border border-[#DFCFC2] bg-[#FAF5F0] p-2 shadow-xs transition-colors focus-within:border-[#8E364F] dark:border-[#34232B] dark:bg-[#161013] dark:focus-within:border-[#D98299]"
                >
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={isUploading}
                    aria-label="Attach PDF documents"
                    title="Attach PDF documents"
                    className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-xl text-[#524249] transition-colors hover:bg-[#EFE4DB] hover:text-[#140D10] disabled:opacity-50 dark:text-[#D5C1C8] dark:hover:bg-[#24181D] dark:hover:text-white"
                  >
                    {isUploading ? (
                      <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                    ) : (
                      <Plus className="h-5 w-5" aria-hidden="true" />
                    )}
                  </button>

                  <textarea
                    ref={textareaRef}
                    rows={1}
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && !e.shiftKey) {
                        e.preventDefault();
                        handleSubmit();
                      }
                    }}
                    placeholder="Ask about your attached PDFs..."
                    aria-label="Message DocuMind AI"
                    className="max-h-40 min-h-10 flex-1 resize-none bg-transparent py-2 text-[15px] leading-snug text-[#140D10] placeholder:text-[#78656C] focus:outline-none dark:text-[#FAF5F0] dark:placeholder:text-[#968088]"
                  />

                  <button
                    type="submit"
                    disabled={!input.trim() || isSending}
                    aria-label="Send message"
                    className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-xl bg-[#6B1D2F] text-[#FAF5F0] transition-opacity hover:bg-[#4A1220] disabled:cursor-not-allowed disabled:opacity-30 dark:bg-[#C46B82] dark:text-[#0C090A] dark:hover:bg-[#D98299]"
                  >
                    <ArrowUp className="h-4 w-4" aria-hidden="true" />
                  </button>
                </form>

                <p className="mt-2 text-center text-[11px] text-[#78656C] dark:text-[#968088]">
                  Security guardrails active · Answers are verified against attached PDF pages.
                </p>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
