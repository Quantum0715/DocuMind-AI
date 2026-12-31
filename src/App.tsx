import { useEffect, useState } from 'react';
import { LandingPage } from './components/LandingPage';
import { Workspace } from './components/Workspace';
import { buildSampleDocumentPages, chunkDocumentPages } from './lib/rag';
import type { ChatMessage, ChatResponsePayload, ChatSession, DocumentChunk, IndexedFileMeta } from './lib/types';
import {
  createEmptySession,
  loadPersistedSessions,
  loadPersistedTheme,
  savePersistedSessions,
  savePersistedTheme,
  truncateTitle,
} from './utils/storage';

export default function App() {
  const [view, setView] = useState<'landing' | 'workspace'>(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      if (params.get('autostart') === '1' || params.get('view') === 'workspace') {
        return 'workspace';
      }
    }
    return 'landing';
  });

  const [theme, setTheme] = useState<'light' | 'dark'>(() => loadPersistedTheme());
  const [sessions, setSessions] = useState<ChatSession[]>(() => loadPersistedSessions().sessions);
  const [activeChatId, setActiveChatId] = useState<string>(() => loadPersistedSessions().activeId);
  const [activeNav, setActiveNav] = useState<'chat' | 'pipeline'>('chat');
  const [isSending, setIsSending] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [errorBanner, setErrorBanner] = useState<string | null>(null);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    savePersistedTheme(theme);
  }, [theme]);

  useEffect(() => {
    savePersistedSessions(sessions, activeChatId);
  }, [sessions, activeChatId]);

  const activeChat = sessions.find((s) => s.id === activeChatId) ?? sessions[0];

  const updateSession = (targetId: string, updater: (prev: ChatSession) => ChatSession) => {
    setSessions((prev) => prev.map((s) => (s.id === targetId ? updater(s) : s)));
  };

  const handleNewChat = () => {
    const isCurrentEmpty = activeChat.messages.length === 0 && activeChat.files.length === 0;
    if (isCurrentEmpty) {
      setActiveNav('chat');
      return;
    }
    const fresh = createEmptySession();
    setSessions((prev) => [fresh, ...prev]);
    setActiveChatId(fresh.id);
    setActiveNav('chat');
    setErrorBanner(null);
  };

  const handleSelectChat = (id: string) => {
    setActiveChatId(id);
    setActiveNav('chat');
    setErrorBanner(null);
  };

  const handleTogglePin = (id: string) => {
    updateSession(id, (s) => ({ ...s, pinned: !s.pinned }));
  };

  const handleRenameChat = (id: string, title: string) => {
    updateSession(id, (s) => ({ ...s, title, updatedAt: Date.now() }));
  };

  const handleDeleteChat = (id: string) => {
    setSessions((prev) => {
      const remaining = prev.filter((s) => s.id !== id);
      if (remaining.length === 0) {
        const fresh = createEmptySession();
        setActiveChatId(fresh.id);
        return [fresh];
      }
      if (activeChatId === id) {
        setActiveChatId(remaining[0].id);
      }
      return remaining;
    });
  };

  const handleClearHistory = () => {
    const fresh = createEmptySession();
    setSessions([fresh]);
    setActiveChatId(fresh.id);
    setActiveNav('chat');
    setErrorBanner(null);
  };

  const handleUploadFiles = async (fileList: FileList) => {
    const targetId = activeChat.id;
    setIsUploading(true);
    setErrorBanner(null);

    try {
      const formData = new FormData();
      Array.from(fileList).forEach((f) => formData.append('files', f));

      const res = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      });
      const data = (await res.json()) as {
        files?: IndexedFileMeta[];
        chunks?: DocumentChunk[];
        error?: string;
      };

      if (!res.ok || data.error) {
        throw new Error(data.error || 'Failed to upload PDF.');
      }

      const uploadedFiles = data.files ?? [];
      const uploadedChunks = data.chunks ?? [];

      updateSession(targetId, (s) => {
        const existingNames = new Set(uploadedFiles.map((uf) => uf.name));
        const mergedFiles = [...s.files.filter((f) => !existingNames.has(f.name)), ...uploadedFiles];
        const mergedChunks = [
          ...s.chunks.filter((c) => !existingNames.has(c.sourceFile)),
          ...uploadedChunks,
        ];
        const nextTitle =
          s.title.toLowerCase() === 'new chat' && uploadedFiles[0]
            ? truncateTitle(uploadedFiles[0].name, 26)
            : s.title;

        return {
          ...s,
          title: nextTitle,
          files: mergedFiles,
          chunks: mergedChunks,
          updatedAt: Date.now(),
        };
      });
    } catch (err) {
      setErrorBanner(err instanceof Error ? err.message : 'PDF upload failed.');
    } finally {
      setIsUploading(false);
    }
  };

  const handleLoadSamplePdf = () => {
    const pages = buildSampleDocumentPages();
    const sampleChunks = chunkDocumentPages(pages);
    const sampleMeta: IndexedFileMeta = {
      name: 'Enterprise_AI_Operations_2026.pdf',
      sizeBytes: 48200,
      sizeLabel: '47.1 KB',
      pageCount: pages.length,
      chunkCount: sampleChunks.length,
      status: 'Indexed',
    };

    updateSession(activeChat.id, (s) => {
      const mergedFiles = [
        ...s.files.filter((f) => f.name !== sampleMeta.name),
        sampleMeta,
      ];
      const mergedChunks = [
        ...s.chunks.filter((c) => c.sourceFile !== sampleMeta.name),
        ...sampleChunks,
      ];
      return {
        ...s,
        title: s.title.toLowerCase() === 'new chat' ? 'Enterprise AI Operations' : s.title,
        files: mergedFiles,
        chunks: mergedChunks,
        updatedAt: Date.now(),
      };
    });
    setErrorBanner(null);
  };

  const handleRemoveFile = (fileName: string) => {
    updateSession(activeChat.id, (s) => ({
      ...s,
      files: s.files.filter((f) => f.name !== fileName),
      chunks: s.chunks.filter((c) => c.sourceFile !== fileName),
      lastEvidence: s.lastEvidence.filter((e) => e.sourceFile !== fileName),
      updatedAt: Date.now(),
    }));
  };

  const handleSendMessage = async (prompt: string) => {
    const targetId = activeChat.id;
    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      content: prompt,
      createdAt: Date.now(),
    };

    const historySnapshot = activeChat.messages.map((m) => ({
      role: m.role,
      content: m.content,
    }));
    const chunksSnapshot = activeChat.chunks;

    updateSession(targetId, (s) => ({
      ...s,
      title: s.title.toLowerCase() === 'new chat' ? truncateTitle(prompt, 26) : s.title,
      messages: [...s.messages, userMsg],
      updatedAt: Date.now(),
    }));

    setIsSending(true);
    setErrorBanner(null);

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question: prompt,
          history: historySnapshot,
          chunks: chunksSnapshot,
        }),
      });
      const data = (await res.json()) as ChatResponsePayload & { error?: string };

      if (!res.ok || data.error) {
        throw new Error(data.error || 'Failed to generate response.');
      }

      const assistantMsg: ChatMessage = {
        id: `a-${Date.now()}`,
        role: 'assistant',
        content: data.answer,
        sources: data.sources,
        evidence: data.retrievedDocs ?? [],
        guardrailStatus: data.guardrailStatus,
        createdAt: Date.now(),
      };

      updateSession(targetId, (s) => ({
        ...s,
        messages: [...s.messages, assistantMsg],
        lastEvidence: data.retrievedDocs?.length ? data.retrievedDocs : s.lastEvidence,
        updatedAt: Date.now(),
      }));
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unable to reach DocuMind AI backend.';
      setErrorBanner(message);
    } finally {
      setIsSending(false);
    }
  };

  if (view === 'landing') {
    return (
      <LandingPage
        theme={theme}
        onToggleTheme={() => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))}
        onOpenWorkspace={() => setView('workspace')}
        onTrySample={() => {
          handleLoadSamplePdf();
          setView('workspace');
          setActiveNav('chat');
        }}
      />
    );
  }

  return (
    <Workspace
      sessions={sessions}
      activeChat={activeChat}
      activeNav={activeNav}
      theme={theme}
      isSending={isSending}
      isUploading={isUploading}
      errorBanner={errorBanner}
      onDismissError={() => setErrorBanner(null)}
      onNewChat={handleNewChat}
      onSelectChat={handleSelectChat}
      onSelectNav={setActiveNav}
      onTogglePin={handleTogglePin}
      onRenameChat={handleRenameChat}
      onDeleteChat={handleDeleteChat}
      onClearHistory={handleClearHistory}
      onToggleTheme={() => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))}
      onGoHome={() => setView('landing')}
      onUploadFiles={handleUploadFiles}
      onRemoveFile={handleRemoveFile}
      onSendMessage={handleSendMessage}
    />
  );
}
