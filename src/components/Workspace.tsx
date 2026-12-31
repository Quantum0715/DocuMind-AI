import {
  AlertCircle,
  ArrowRight,
  ArrowUp,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Copy,
  Download,
  FileText,
  FileUp,
  Loader2,
  Menu,
  PanelLeftOpen,
  Paperclip,
  Sparkles,
  X,
} from 'lucide-react';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { parseCitations } from '../lib/guardrails';
import { buildDocumentSuggestions, getDocumentPreviewExcerpt } from '../lib/rag';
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
  onRemoveFile: (fileName: string) => void;
  onSendMessage: (prompt: string) => void;
}

function cleanDocumentHeadline(fileName: string): string {
  return fileName.replace(/\.pdf$/i, '').replace(/[_-]+/g, ' ').trim() || fileName;
}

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
  onRemoveFile,
  onSendMessage,
}: WorkspaceProps) {
  const [sidebarOpenDesktop, setSidebarOpenDesktop] = useState(true);
  const [sidebarOpenMobile, setSidebarOpenMobile] = useState(false);
  const [input, setInput] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [expandedSourcesIds, setExpandedSourcesIds] = useState<Record<string, boolean>>({});
  const [selectedPreviewFile, setSelectedPreviewFile] = useState<string | null>(null);
  const [mobilePreviewOpen, setMobilePreviewOpen] = useState(false);
  const [isDraggingFiles, setIsDraggingFiles] = useState(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const scrollEndRef = useRef<HTMLDivElement | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const dragDepthRef = useRef(0);

  useEffect(() => {
    scrollEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [activeChat.messages.length, isSending]);

  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${Math.min(el.scrollHeight, 152)}px`;
  }, [input]);

  useEffect(() => {
    if (activeChat.files.length === 0) {
      setSelectedPreviewFile(null);
      setMobilePreviewOpen(false);
      return;
    }
    const stillExists = activeChat.files.some((f) => f.name === selectedPreviewFile);
    if (!stillExists) {
      setSelectedPreviewFile(activeChat.files[0].name);
    }
  }, [activeChat.files, selectedPreviewFile]);

  const activePreviewFile =
    activeChat.files.find((f) => f.name === selectedPreviewFile) ?? activeChat.files[0] ?? null;

  const activePreviewExcerpt = useMemo(() => {
    if (!activePreviewFile) return null;
    return getDocumentPreviewExcerpt(activePreviewFile.name, activeChat.chunks, 340);
  }, [activePreviewFile, activeChat.chunks]);

  const smartSuggestions = useMemo(
    () => buildDocumentSuggestions(activeChat.files, activeChat.chunks),
    [activeChat.files, activeChat.chunks],
  );

  const lastAssistantMessageId = useMemo(() => {
    for (let i = activeChat.messages.length - 1; i >= 0; i -= 1) {
      if (activeChat.messages[i].role === 'assistant') {
        return activeChat.messages[i].id;
      }
    }
    return null;
  }, [activeChat.messages]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      onUploadFiles(e.target.files);
      e.target.value = '';
    }
  };

  const triggerFilePicker = () => {
    if (!isUploading) {
      fileInputRef.current?.click();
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

  const toggleMessageSources = (id: string) => {
    setExpandedSourcesIds((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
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

  const hasFileTransfer = (e: React.DragEvent) =>
    Array.from(e.dataTransfer?.types ?? []).includes('Files');

  const handleDragEnter = (e: React.DragEvent) => {
    if (!hasFileTransfer(e)) return;
    e.preventDefault();
    e.stopPropagation();
    dragDepthRef.current += 1;
    setIsDraggingFiles(true);
  };

  const handleDragOver = (e: React.DragEvent) => {
    if (!hasFileTransfer(e)) return;
    e.preventDefault();
    e.stopPropagation();
    e.dataTransfer.dropEffect = 'copy';
  };

  const handleDragLeave = (e: React.DragEvent) => {
    if (!hasFileTransfer(e)) return;
    e.preventDefault();
    e.stopPropagation();
    dragDepthRef.current = Math.max(0, dragDepthRef.current - 1);
    if (dragDepthRef.current === 0) {
      setIsDraggingFiles(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    if (!hasFileTransfer(e)) return;
    e.preventDefault();
    e.stopPropagation();
    dragDepthRef.current = 0;
    setIsDraggingFiles(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0 && !isUploading) {
      onUploadFiles(e.dataTransfer.files);
    }
  };

  const totalPages = activeChat.files.reduce((sum, f) => sum + f.pageCount, 0);
  const totalChunks = activeChat.chunks.length;
  const hasFiles = activeChat.files.length > 0;

  return (
    <div className="flex h-screen overflow-hidden bg-[#FAF5F0] text-[#140D10] dark:bg-[#0C090A] dark:text-[#FAF5F0]">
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

      {/* Main Workspace Surface with Hero-Matched Atmospheric Backdrop & Drag-and-Drop Support */}
      <div
        onDragEnter={handleDragEnter}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className="relative flex min-w-0 flex-1 flex-col overflow-hidden bg-gradient-to-b from-[#FAF2F4] via-[#FAF5F0] to-[#F7ECEF] dark:from-[#150A0E] dark:via-[#0C090A] dark:to-[#12080C]"
      >
        {/* Subtle Layered Ambient Light Blooms */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
          <div className="animate-orb-a absolute -top-28 -left-24 h-[26rem] w-[26rem] rounded-full bg-radial from-[#F4CBD5]/48 via-[#D98299]/18 to-transparent blur-[110px] dark:from-[#8E2941]/34 dark:via-[#6B1D2F]/18" />
          <div className="animate-orb-b absolute -right-24 bottom-12 h-[24rem] w-[24rem] rounded-full bg-radial from-[#D98299]/28 via-[#F5E0E6]/30 to-transparent blur-[115px] dark:from-[#9E425B]/24 dark:via-[#4A1220]/16" />
          <div className="absolute inset-0 opacity-35 bg-hero-dot-texture [mask-image:radial-gradient(ellipse_at_50%_35%,black_25%,transparent_80%)]" />
        </div>

        {/* Full-Workspace Drag-and-Drop Overlay */}
        {isDraggingFiles && (
          <div
            aria-live="polite"
            className="pointer-events-none absolute inset-3 z-50 flex items-center justify-center rounded-3xl border-2 border-dashed border-[#9E425B] bg-[#FAF2F4]/90 backdrop-blur-md transition-all dark:border-[#E79EB2] dark:bg-[#190D12]/90"
          >
            <div className="flex flex-col items-center px-6 text-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#6B1D2F] text-[#FAF5F0] shadow-[0_14px_34px_-8px_rgba(107,29,47,0.55)] dark:bg-[#D98299] dark:text-[#140D10]">
                <FileUp className="h-6 w-6" aria-hidden="true" />
              </div>
              <p className="mt-4 font-display text-2xl font-semibold text-[#1D1015] dark:text-[#FAF5F0]">
                Drop PDF files to index
              </p>
              <p className="mt-1 text-sm text-[#524249] dark:text-[#D5C1C8]">
                Pages are parsed and prepared for citation-backed answers immediately.
              </p>
            </div>
          </div>
        )}

        {/* Clean Minimal Header (No duplicate Attach PDF button, No Guardrails clutter) */}
        <header className="relative z-20 flex h-14 shrink-0 items-center justify-between gap-4 border-b border-[#E7D4DC]/80 bg-[#FAF5F0]/80 px-4 backdrop-blur-md sm:px-6 dark:border-[#342029]/90 dark:bg-[#110B0D]/85">
          <div className="flex min-w-0 items-center gap-2.5">
            <button
              type="button"
              onClick={() => setSidebarOpenMobile(true)}
              aria-label="Open navigation menu"
              className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg text-[#524249] hover:bg-[#F1E2E8] md:hidden dark:text-[#D5C1C8] dark:hover:bg-[#24181D]"
            >
              <Menu className="h-5 w-5" aria-hidden="true" />
            </button>

            {!sidebarOpenDesktop && (
              <button
                type="button"
                onClick={() => setSidebarOpenDesktop(true)}
                aria-label="Expand sidebar"
                className="hidden h-9 w-9 cursor-pointer items-center justify-center rounded-lg text-[#524249] hover:bg-[#F1E2E8] md:flex dark:text-[#D5C1C8] dark:hover:bg-[#24181D]"
              >
                <PanelLeftOpen className="h-4 w-4" aria-hidden="true" />
              </button>
            )}

            <div className="flex min-w-0 items-baseline gap-2.5">
              <span className="truncate font-display text-base font-semibold tracking-tight text-[#1D1015] dark:text-[#FAF5F0]">
                {activeNav === 'pipeline' ? 'Document Pipeline' : truncateTitle(activeChat.title, 36)}
              </span>

              {hasFiles && (
                <span className="hidden truncate text-xs font-medium text-[#8E364F] tabular-nums sm:inline dark:text-[#E79EB2]">
                  · {activeChat.files.length} PDF{activeChat.files.length === 1 ? '' : 's'} · {totalPages}{' '}
                  page{totalPages === 1 ? '' : 's'} · {totalChunks} chunk{totalChunks === 1 ? '' : 's'}
                </span>
              )}
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            {isUploading && (
              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#8E364F] dark:text-[#E79EB2]">
                <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                <span className="hidden sm:inline">Indexing PDF...</span>
              </span>
            )}

            {activeChat.messages.length > 0 && activeNav === 'chat' && (
              <button
                type="button"
                onClick={handleExportNotes}
                className="inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-full border border-[#DFC2CC] bg-[#FCF8F6] px-3.5 py-1.5 text-xs font-medium text-[#6B1D2F] shadow-2xs transition-colors hover:border-[#9E425B] hover:bg-[#F7E5EC] dark:border-[#432934] dark:bg-[#1C1318] dark:text-[#F4CBD5] dark:hover:bg-[#2A1920]"
              >
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                <span className="hidden sm:inline">Export Notes</span>
              </button>
            )}
          </div>
        </header>

        {/* Error Alert Banner */}
        {errorBanner && (
          <div className="relative z-20 mx-auto w-full max-w-4xl px-4 pt-3 sm:px-6">
            <div
              role="alert"
              className="flex items-center justify-between gap-3 rounded-2xl border border-red-300 bg-red-50/95 px-4 py-2.5 text-sm text-red-900 shadow-xs dark:border-red-900/60 dark:bg-red-950/60 dark:text-red-200"
            >
              <div className="flex items-center gap-2">
                <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{errorBanner}</span>
              </div>
              <button
                type="button"
                onClick={onDismissError}
                aria-label="Dismiss error"
                className="cursor-pointer rounded-lg p-1 hover:bg-red-100 dark:hover:bg-red-900/50"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        )}

        {/* Active View Switch */}
        {activeNav === 'pipeline' ? (
          <div className="relative z-10 min-h-0 flex-1 overflow-y-auto">
            <PipelineView
              files={activeChat.files}
              chunkCount={activeChat.chunks.length}
              isUploading={isUploading}
              onUploadClick={triggerFilePicker}
              onBackToWorkspace={() => onSelectNav('chat')}
              onRemoveFile={onRemoveFile}
            />
          </div>
        ) : (
          <div className="relative z-10 flex min-h-0 flex-1 flex-col overflow-hidden">
            {!hasFiles ? (
              /* State A: No PDFs Attached Yet — Interactive Drag-and-Drop Stage + Integrated Chat */
              <>
                <div className="min-h-0 flex-1 overflow-y-auto">
                  {activeChat.messages.length === 0 ? (
                    <div className="mx-auto flex min-h-full max-w-2xl flex-col items-center justify-center px-5 py-8 sm:px-8">
                      <div className="text-center">
                        <div className="inline-flex items-center gap-2 text-xs font-medium tracking-[0.06em] text-[#8E364F] dark:text-[#E79EB2]">
                          <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Document-Grounded Intelligence</span>
                        </div>
                        <h1 className="mt-2.5 font-display text-3xl font-bold tracking-tight text-[#1D1015] sm:text-4xl dark:text-[#FAF5F0]">
                          Upload a document to{' '}
                          <span className="hero-word-gradient italic">begin analyzing.</span>
                        </h1>
                        <p className="mx-auto mt-2.5 max-w-lg text-sm leading-relaxed text-[#524249] dark:text-[#D5C1C8]">
                          Your PDFs are parsed page by page so every summary, metric, and answer comes
                          with verifiable citations.
                        </p>
                      </div>

                      {/* Interactive Drag-and-Drop Upload Area */}
                      <div
                        role="button"
                        tabIndex={0}
                        onClick={triggerFilePicker}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            triggerFilePicker();
                          }
                        }}
                        aria-label="Drag and drop PDF files here or press Enter to browse"
                        className="group relative mt-7 w-full cursor-pointer overflow-hidden rounded-3xl border border-dashed border-[#CFA3B2] bg-[#FCF8F6]/85 p-8 text-center shadow-[0_20px_50px_-28px_rgba(107,29,47,0.28)] backdrop-blur-md transition-all duration-300 hover:-translate-y-0.5 hover:border-[#9E425B] hover:bg-[#FCF8F6] hover:shadow-[0_26px_60px_-24px_rgba(158,66,91,0.36)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#9E425B] sm:p-10 dark:border-[#4F313D] dark:bg-[#161013]/85 dark:hover:border-[#D98299] dark:hover:bg-[#1B1317]"
                      >
                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-0 bg-radial from-[#F4CBD5]/30 via-transparent to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100 dark:from-[#9E425B]/20"
                        />

                        <div className="relative flex flex-col items-center">
                          <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-[#E7D4DC] bg-gradient-to-br from-[#FAF5F0] to-[#F6E4EA] text-[#6B1D2F] shadow-xs transition-transform duration-300 group-hover:scale-105 dark:border-[#4A2B36] dark:from-[#26161C] dark:to-[#190F13] dark:text-[#E79EB2]">
                            {isUploading ? (
                              <Loader2 className="h-6 w-6 animate-spin" aria-hidden="true" />
                            ) : (
                              <FileUp className="h-6 w-6" aria-hidden="true" />
                            )}
                          </div>

                          <h2 className="mt-4 font-display text-xl font-semibold text-[#1D1015] dark:text-[#FAF5F0]">
                            {isUploading
                              ? 'Extracting pages & building index...'
                              : 'Drag & drop PDF files here'}
                          </h2>
                          <p className="mt-1.5 max-w-md text-xs leading-relaxed text-[#6B505A] sm:text-sm dark:text-[#C5B0B8]">
                            Click anywhere in this zone to select PDFs from your device and unlock
                            smart suggestions, page previews, and cited Q&A.
                          </p>

                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              triggerFilePicker();
                            }}
                            disabled={isUploading}
                            className="mt-5 inline-flex cursor-pointer items-center gap-2 rounded-full bg-[#6B1D2F] px-5 py-2.5 text-xs font-semibold text-[#FAF5F0] shadow-[0_10px_24px_-10px_rgba(107,29,47,0.55)] transition-all hover:bg-[#4A1220] disabled:opacity-60 dark:bg-[#D98299] dark:text-[#140D10] dark:hover:bg-[#E79EB2]"
                          >
                            <Paperclip className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>{isUploading ? 'Processing PDFs...' : 'Choose PDF Files'}</span>
                          </button>

                          <p className="mt-4 text-[11px] font-medium text-[#8E364F] tabular-nums dark:text-[#D98299]">
                            Up to 10 PDFs · 50 MB each · Hybrid BM25 + Semantic Retrieval
                          </p>
                        </div>
                      </div>
                    </div>
                  ) : (
                    /* Existing conversation when no PDFs remain attached */
                    <div className="mx-auto w-full max-w-3xl space-y-6 px-4 py-6 sm:px-6">
                      <div
                        role="button"
                        tabIndex={0}
                        onClick={triggerFilePicker}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            triggerFilePicker();
                          }
                        }}
                        className="flex cursor-pointer items-center justify-between gap-4 rounded-2xl border border-dashed border-[#CFA3B2] bg-[#FCF8F6]/85 px-4 py-3 text-xs transition-colors hover:border-[#9E425B] dark:border-[#4F313D] dark:bg-[#161013]/85 dark:hover:border-[#D98299]"
                      >
                        <div className="flex items-center gap-3 text-[#524249] dark:text-[#D5C1C8]">
                          <FileUp className="h-4 w-4 shrink-0 text-[#8E364F] dark:text-[#E79EB2]" aria-hidden="true" />
                          <span>Drop a PDF here or browse to ground upcoming responses with page citations.</span>
                        </div>
                        <span className="shrink-0 font-semibold text-[#6B1D2F] dark:text-[#F4CBD5]">
                          Browse
                        </span>
                      </div>

                      {renderMessageStream()}
                      <div ref={scrollEndRef} />
                    </div>
                  )}
                </div>

                {renderComposerBar('Ask a question or drop a PDF...')}
              </>
            ) : (
              /* State B: Balanced Two-Column RAG Document Intelligence Workspace */
              <div className="grid min-h-0 flex-1 grid-cols-1 overflow-hidden lg:grid-cols-[348px_1fr] xl:grid-cols-[376px_1fr]">
                {/* Left Document Intelligence & Preview Pane (Desktop lg+) */}
                <aside
                  aria-label="Uploaded document preview and status"
                  className="hidden min-h-0 flex-col border-r border-[#E7D4DC]/80 bg-[#FCF8F6]/80 backdrop-blur-md lg:flex dark:border-[#342029]/90 dark:bg-[#130C0F]/85"
                >
                  <div className="flex items-center justify-between border-b border-[#EFE0E6] px-5 py-3.5 dark:border-[#2C1A22]">
                    <div>
                      <h2 className="font-display text-base font-semibold text-[#1D1015] dark:text-[#FAF5F0]">
                        Document Workspace
                      </h2>
                      <p className="text-[11px] font-medium text-[#755A63] tabular-nums dark:text-[#B9A4AC]">
                        {activeChat.files.length} PDF{activeChat.files.length === 1 ? '' : 's'} · {totalPages}{' '}
                        page{totalPages === 1 ? '' : 's'} · {totalChunks} chunk{totalChunks === 1 ? '' : 's'}
                      </p>
                    </div>
                  </div>

                  {/* Processing Notice */}
                  {isUploading && (
                    <div className="mx-4 mt-3 flex items-center gap-2 rounded-xl border border-[#DFBAC6] bg-[#F9E6EC]/85 px-3 py-2 text-xs font-medium text-[#6B1D2F] dark:border-[#4F2A38] dark:bg-[#2B151D] dark:text-[#F4CBD5]">
                      <Loader2 className="h-3.5 w-3.5 shrink-0 animate-spin" aria-hidden="true" />
                      <span>Parsing pages & updating search chunks…</span>
                    </div>
                  )}

                  {/* Attached Documents List */}
                  <div className="min-h-0 flex-1 space-y-4 overflow-y-auto p-4">
                    <div className="space-y-2">
                      {activeChat.files.map((file) => {
                        const isSelected = activePreviewFile?.name === file.name;
                        const isIndexed = file.status === 'Indexed';

                        return (
                          <div
                            key={file.name}
                            onClick={() => setSelectedPreviewFile(file.name)}
                            role="button"
                            tabIndex={0}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter' || e.key === ' ') {
                                e.preventDefault();
                                setSelectedPreviewFile(file.name);
                              }
                            }}
                            className={`group relative cursor-pointer rounded-2xl border p-3.5 transition-all focus:outline-none ${
                              isSelected
                                ? 'border-[#9E425B] bg-[#FAF2F5] shadow-[0_10px_24px_-16px_rgba(107,29,47,0.38)] dark:border-[#D98299]/70 dark:bg-[#211218]'
                                : 'border-[#EAD8DF] bg-[#FAF5F0]/75 hover:border-[#C46B82]/70 hover:bg-[#FCF8F6] dark:border-[#342029] dark:bg-[#191014]/80 dark:hover:border-[#7A4456]'
                            }`}
                          >
                            <div className="flex items-start justify-between gap-2">
                              <div className="flex min-w-0 items-start gap-2.5">
                                <div
                                  className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl ${
                                    isSelected
                                      ? 'bg-[#6B1D2F] text-[#FAF5F0] dark:bg-[#D98299] dark:text-[#140D10]'
                                      : 'bg-[#F5E6EA] text-[#8E364F] dark:bg-[#2B1820] dark:text-[#E79EB2]'
                                  }`}
                                >
                                  <FileText className="h-4 w-4" aria-hidden="true" />
                                </div>

                                <div className="min-w-0">
                                  <div
                                    title={file.name}
                                    className="truncate text-xs font-semibold text-[#1D1015] dark:text-[#FAF5F0]"
                                  >
                                    {file.name}
                                  </div>
                                  <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] text-[#6B505A] tabular-nums dark:text-[#B9A4AC]">
                                    <span>{file.pageCount}p</span>
                                    <span aria-hidden="true">·</span>
                                    <span>
                                      {file.chunkCount} chunk{file.chunkCount === 1 ? '' : 's'}
                                    </span>
                                    <span aria-hidden="true">·</span>
                                    <span>{file.sizeLabel}</span>
                                  </div>
                                  <div className="mt-1.5 inline-flex items-center gap-1 text-[11px] font-medium text-[#8E364F] dark:text-[#E79EB2]">
                                    <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                                    <span>
                                      {isUploading
                                        ? 'Updating'
                                        : isIndexed
                                          ? 'Indexed & Ready'
                                          : 'Empty PDF'}
                                    </span>
                                  </div>
                                </div>
                              </div>

                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  onRemoveFile(file.name);
                                }}
                                aria-label={`Remove ${file.name}`}
                                className="flex h-6 w-6 shrink-0 cursor-pointer items-center justify-center rounded-lg text-[#78656C] transition-colors hover:bg-[#F3D8E1] hover:text-[#6B1D2F] dark:text-[#A69098] dark:hover:bg-[#3A1E29] dark:hover:text-[#F4CBD5]"
                              >
                                <X className="h-3.5 w-3.5" aria-hidden="true" />
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    {/* Extracted Document Preview Box */}
                    {activePreviewFile && (
                      <div className="rounded-2xl border border-[#EAD8DF] bg-[#FAF5F0] p-4 dark:border-[#342029] dark:bg-[#191014]">
                        <div className="flex items-center justify-between gap-2 border-b border-[#EFE0E6] pb-2.5 dark:border-[#2C1A22]">
                          <div className="flex min-w-0 items-center gap-1.5 text-xs font-semibold text-[#6B1D2F] dark:text-[#F4CBD5]">
                            <BookOpen className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                            <span className="truncate">Document Preview</span>
                          </div>
                          {activePreviewExcerpt && (
                            <span className="shrink-0 text-[11px] font-medium text-[#8E364F] tabular-nums dark:text-[#D98299]">
                              Page {activePreviewExcerpt.page}
                            </span>
                          )}
                        </div>

                        {activePreviewExcerpt ? (
                          <p className="mt-2.5 text-xs leading-relaxed text-[#4E3B42] dark:text-[#DFCFD5]">
                            {activePreviewExcerpt.excerpt}
                          </p>
                        ) : (
                          <p className="mt-2.5 text-xs italic text-[#75626A] dark:text-[#A9949D]">
                            No readable text passages detected on page 1 of this file.
                          </p>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Quiet Retrieval Status Footer */}
                  <div className="border-t border-[#EFE0E6] px-4 py-3 text-[11px] text-[#755A63] dark:border-[#2C1A22] dark:text-[#A9949D]">
                    Drop additional PDFs anywhere · Hybrid BM25 + TF-IDF Top-6
                  </div>
                </aside>

                {/* Right Grounded Conversation & Smart Suggestions Pane */}
                <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
                  {/* Mobile & Tablet Compact Document Bar (< lg) */}
                  <div className="border-b border-[#E7D4DC]/80 bg-[#FCF8F6]/85 px-4 py-2.5 backdrop-blur-sm lg:hidden dark:border-[#342029] dark:bg-[#140D10]/85">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex min-w-0 flex-1 items-center gap-2 overflow-x-auto">
                        {activeChat.files.map((file) => {
                          const isSelected = activePreviewFile?.name === file.name;
                          return (
                            <div
                              key={`mob-${file.name}`}
                              className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs transition-colors ${
                                isSelected
                                  ? 'border-[#9E425B] bg-[#F9E6EC] text-[#4A1220] dark:border-[#D98299]/60 dark:bg-[#3A1B26] dark:text-[#FAF5F0]'
                                  : 'border-[#E2D4C8] bg-[#FAF5F0] text-[#524249] dark:border-[#34232B] dark:bg-[#1C1318] dark:text-[#D5C1C8]'
                              }`}
                            >
                              <button
                                type="button"
                                onClick={() => setSelectedPreviewFile(file.name)}
                                className="flex max-w-[140px] cursor-pointer items-center gap-1.5 truncate font-medium"
                              >
                                <FileText className="h-3 w-3 shrink-0 text-[#8E364F] dark:text-[#D98299]" aria-hidden="true" />
                                <span className="truncate">{file.name}</span>
                              </button>
                              <span className="text-[10px] text-[#8E364F] tabular-nums dark:text-[#E79EB2]">
                                {file.pageCount}p
                              </span>
                              <button
                                type="button"
                                onClick={() => onRemoveFile(file.name)}
                                aria-label={`Remove ${file.name}`}
                                className="cursor-pointer rounded-full p-0.5 text-[#75626A] hover:text-[#6B1D2F] dark:text-[#B9A4AC] dark:hover:text-[#F4CBD5]"
                              >
                                <X className="h-3 w-3" aria-hidden="true" />
                              </button>
                            </div>
                          );
                        })}
                      </div>

                      <button
                        type="button"
                        onClick={() => setMobilePreviewOpen((v) => !v)}
                        className="inline-flex shrink-0 cursor-pointer items-center gap-1 text-xs font-medium text-[#8E364F] dark:text-[#E79EB2]"
                      >
                        <span>{mobilePreviewOpen ? 'Hide' : 'Preview'}</span>
                        {mobilePreviewOpen ? (
                          <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
                        ) : (
                          <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
                        )}
                      </button>
                    </div>

                    {mobilePreviewOpen && activePreviewExcerpt && (
                      <div className="mt-2.5 rounded-xl border border-[#EAD8DF] bg-[#FAF5F0] p-3 text-xs dark:border-[#342029] dark:bg-[#191014]">
                        <div className="font-semibold text-[#6B1D2F] tabular-nums dark:text-[#F4CBD5]">
                          {activePreviewFile?.name} · Page {activePreviewExcerpt.page} Excerpt
                        </div>
                        <p className="mt-1 leading-relaxed text-[#4E3B42] dark:text-[#DFCFD5]">
                          {activePreviewExcerpt.excerpt}
                        </p>
                      </div>
                    )}
                  </div>

                  {/* Conversation or Ready-to-Ask Smart Suggestions View */}
                  <div className="min-h-0 flex-1 overflow-y-auto">
                    {activeChat.messages.length === 0 ? (
                      <div className="mx-auto flex min-h-full max-w-3xl flex-col justify-center px-5 py-8 sm:px-8">
                        <div>
                          <div className="inline-flex items-center gap-1.5 text-xs font-medium text-[#8E364F] dark:text-[#E79EB2]">
                            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>
                              {activeChat.files.length === 1
                                ? 'Document Indexed & Grounded'
                                : `${activeChat.files.length} Documents Indexed & Grounded`}
                            </span>
                          </div>

                          <h1 className="mt-2 font-display text-2xl font-bold tracking-tight text-[#1D1015] sm:text-3xl dark:text-[#FAF5F0]">
                            Ready to explore{' '}
                            <span className="hero-word-gradient italic">
                              {cleanDocumentHeadline(activeChat.files[0].name)}
                            </span>
                          </h1>

                          <p className="mt-2 max-w-xl text-sm leading-relaxed text-[#524249] dark:text-[#D5C1C8]">
                            Select a tailored question below or type your own prompt. Every answer
                            includes exact page citations and expandable passage references.
                          </p>
                        </div>

                        {/* Smart Document Suggestions */}
                        <div className="mt-6 grid gap-3 sm:grid-cols-3">
                          {smartSuggestions.map((item) => (
                            <button
                              key={item.label}
                              type="button"
                              onClick={() => onSendMessage(item.prompt)}
                              disabled={isSending}
                              className="group flex cursor-pointer flex-col justify-between rounded-2xl border border-[#E7D4DC] bg-[#FCF8F6]/90 p-4 text-left shadow-2xs transition-all hover:-translate-y-0.5 hover:border-[#9E425B] hover:bg-white hover:shadow-[0_14px_30px_-18px_rgba(158,66,91,0.45)] disabled:opacity-60 dark:border-[#3A222C] dark:bg-[#161013]/90 dark:hover:border-[#D98299] dark:hover:bg-[#1D1318]"
                            >
                              <div>
                                <div className="text-[11px] font-semibold text-[#8E364F] dark:text-[#E79EB2]">
                                  {item.category}
                                </div>
                                <div className="mt-1 font-display text-sm font-semibold text-[#1D1015] dark:text-[#FAF5F0]">
                                  {item.label}
                                </div>
                                <p className="mt-1.5 break-words text-xs leading-relaxed text-[#6B505A] dark:text-[#B9A4AC]">
                                  {item.prompt}
                                </p>
                              </div>

                              <div className="mt-3 inline-flex items-center gap-1 text-[11px] font-semibold text-[#6B1D2F] transition-transform group-hover:translate-x-0.5 dark:text-[#F4CBD5]">
                                <span>Ask this</span>
                                <ArrowRight className="h-3 w-3" aria-hidden="true" />
                              </div>
                            </button>
                          ))}
                        </div>
                      </div>
                    ) : (
                      <div className="mx-auto w-full max-w-3xl space-y-6 px-4 py-6 sm:px-6">
                        {renderMessageStream()}
                        <div ref={scrollEndRef} />
                      </div>
                    )}
                  </div>

                  {renderComposerBar('Ask about your attached PDFs...')}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );

  function renderMessageStream() {
    return (
      <>
        {activeChat.messages.map((msg) => {
          if (msg.role === 'user') {
            return (
              <div key={msg.id} className="flex justify-end">
                <div className="max-w-[84%] rounded-2xl bg-[#6B1D2F] px-4 py-3 text-[15px] leading-relaxed text-[#FAF5F0] shadow-[0_10px_24px_-14px_rgba(107,29,47,0.55)] dark:bg-[#5B1829] dark:text-[#FAF5F0]">
                  {msg.content}
                </div>
              </div>
            );
          }

          const citations = msg.sources ? parseCitations(msg.sources) : [];
          const msgEvidence =
            msg.evidence && msg.evidence.length > 0
              ? msg.evidence
              : msg.id === lastAssistantMessageId
                ? activeChat.lastEvidence
                : [];
          const isSourcesExpanded = Boolean(expandedSourcesIds[msg.id]);

          return (
            <div key={msg.id} className="flex items-start gap-3">
              <div className="mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#E7D4DC] bg-[#FCF8F6] text-[#6B1D2F] shadow-2xs dark:border-[#3A222C] dark:bg-[#1C1318] dark:text-[#E79EB2]">
                <LogoMark size={16} />
              </div>

              <div className="min-w-0 flex-1 rounded-2xl border border-[#E7D4DC] bg-[#FCF8F6]/95 p-4 shadow-[0_10px_30px_-22px_rgba(107,29,47,0.22)] backdrop-blur-sm sm:p-5 dark:border-[#3A222C] dark:bg-[#161013]/95">
                <MarkdownContent content={msg.content} />

                {/* Citations & Actions Footer */}
                <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2.5 border-t border-[#EFE0E6] pt-3 dark:border-[#2C1A22]">
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs">
                    {citations.length > 0 && (
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="font-semibold text-[#6B1D2F] dark:text-[#F4CBD5]">
                          Citations:
                        </span>
                        {citations.map((c) => (
                          <span
                            key={`${msg.id}-${c.sourceFile}`}
                            className="inline-flex items-center rounded-md border border-[#DFBAC6] bg-[#F9E6EC] px-2 py-0.5 text-[11px] font-medium tabular-nums text-[#6B1D2F] dark:border-[#4F2A38] dark:bg-[#2B151D] dark:text-[#F4CBD5]"
                          >
                            {truncateTitle(c.sourceFile, 24)}
                            {c.pages.length > 0 ? ` · p. ${c.pages.join(', ')}` : ''}
                          </span>
                        ))}
                      </div>
                    )}

                    {msg.guardrailStatus && (
                      <span className="text-[11px] text-[#78656C] dark:text-[#9E8790]">
                        {msg.guardrailStatus}
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-1.5">
                    {msgEvidence.length > 0 && (
                      <button
                        type="button"
                        onClick={() => toggleMessageSources(msg.id)}
                        aria-expanded={isSourcesExpanded}
                        className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-[#E7D4DC] bg-[#FAF5F0] px-2.5 py-1 text-xs font-medium text-[#6B1D2F] transition-colors hover:border-[#9E425B] hover:bg-[#F7E5EC] dark:border-[#3A222C] dark:bg-[#1E1418] dark:text-[#E79EB2] dark:hover:bg-[#2A1920]"
                      >
                        <BookOpen className="h-3 w-3" aria-hidden="true" />
                        <span>
                          {isSourcesExpanded
                            ? 'Hide sources'
                            : `Sources (${msgEvidence.length})`}
                        </span>
                        {isSourcesExpanded ? (
                          <ChevronUp className="h-3 w-3" aria-hidden="true" />
                        ) : (
                          <ChevronDown className="h-3 w-3" aria-hidden="true" />
                        )}
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => handleCopy(msg.id, msg.content)}
                      className="inline-flex cursor-pointer items-center gap-1 rounded-lg px-2 py-1 text-xs text-[#6B505A] transition-colors hover:bg-[#F2E2E8] hover:text-[#1D1015] dark:text-[#B9A4AC] dark:hover:bg-[#24181D] dark:hover:text-[#FAF5F0]"
                    >
                      {copiedId === msg.id ? (
                        <>
                          <Check className="h-3.5 w-3.5 text-[#8E364F] dark:text-[#E79EB2]" aria-hidden="true" />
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

                {/* Expandable Retrieved Source References */}
                {msgEvidence.length > 0 && isSourcesExpanded && (
                  <div className="mt-3 space-y-2 border-t border-[#EFE0E6] pt-3 dark:border-[#2C1A22]">
                    {msgEvidence.map((ev) => (
                      <div
                        key={ev.id}
                        className="rounded-xl border border-[#EAD8DF] bg-[#FAF5F0] p-3 text-xs dark:border-[#342029] dark:bg-[#191014]"
                      >
                        <div className="flex items-center justify-between gap-2 font-semibold text-[#8E364F] tabular-nums dark:text-[#E79EB2]">
                          <span className="truncate">{ev.sourceFile}</span>
                          <span className="shrink-0">Page {ev.page + 1}</span>
                        </div>
                        <p className="mt-1.5 whitespace-pre-line leading-relaxed text-[#4E3B42] dark:text-[#D5C1C8]">
                          {ev.content}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          );
        })}

        {isSending && (
          <div className="flex items-start gap-3">
            <div className="mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#E7D4DC] bg-[#FCF8F6] text-[#6B1D2F] dark:border-[#3A222C] dark:bg-[#1C1318] dark:text-[#E79EB2]">
              <LogoMark size={16} />
            </div>
            <div className="flex items-center gap-2.5 rounded-2xl border border-[#E7D4DC] bg-[#FCF8F6]/90 px-4 py-3 text-sm font-medium text-[#8E364F] dark:border-[#3A222C] dark:bg-[#161013]/90 dark:text-[#E79EB2]">
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              <span>Retrieving matching passages & synthesizing verified answer…</span>
            </div>
          </div>
        )}
      </>
    );
  }

  function renderComposerBar(placeholder: string) {
    return (
      <div className="shrink-0 border-t border-[#EAD8DF]/80 bg-[#FAF5F0]/80 px-4 pt-3 pb-3.5 backdrop-blur-md sm:px-6 dark:border-[#342029]/80 dark:bg-[#110B0D]/85">
        <div className="mx-auto max-w-3xl">
          <form
            onSubmit={handleSubmit}
            className="flex items-end gap-2 rounded-2xl border border-[#DFC2CC] bg-[#FCF8F6] p-2 shadow-[0_8px_24px_-16px_rgba(107,29,47,0.28)] transition-colors focus-within:border-[#9E425B] dark:border-[#3E2630] dark:bg-[#191014] dark:focus-within:border-[#D98299]"
          >
            <button
              type="button"
              onClick={triggerFilePicker}
              disabled={isUploading}
              aria-label="Upload PDF documents"
              title="Upload PDF documents"
              className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-xl text-[#6B505A] transition-colors hover:bg-[#F5E6EA] hover:text-[#6B1D2F] disabled:opacity-50 dark:text-[#C5B0B8] dark:hover:bg-[#2A1920] dark:hover:text-[#F4CBD5]"
            >
              {isUploading ? (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              ) : (
                <Paperclip className="h-4 w-4" aria-hidden="true" />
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
              placeholder={placeholder}
              aria-label="Ask DocuMind AI"
              className="max-h-36 min-h-9 flex-1 resize-none bg-transparent py-1.5 text-[15px] leading-snug text-[#1D1015] placeholder:text-[#846972] focus:outline-none dark:text-[#FAF5F0] dark:placeholder:text-[#9E8790]"
            />

            <button
              type="submit"
              disabled={!input.trim() || isSending}
              aria-label="Send message"
              className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-xl bg-[#6B1D2F] text-[#FAF5F0] shadow-xs transition-all hover:bg-[#4A1220] disabled:cursor-not-allowed disabled:opacity-30 dark:bg-[#D98299] dark:text-[#140D10] dark:hover:bg-[#E79EB2]"
            >
              <ArrowUp className="h-4 w-4" aria-hidden="true" />
            </button>
          </form>

          <p className="mt-2 text-center text-[11px] text-[#78656C] dark:text-[#9E8790]">
            Prompt guardrails active · Answers are verified against attached PDF pages.
          </p>
        </div>
      </div>
    );
  }
}
