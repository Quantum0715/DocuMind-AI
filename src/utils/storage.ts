import type { ChatSession } from '../lib/types';

const SESSIONS_KEY = 'documind_sessions_v1';
const ACTIVE_ID_KEY = 'documind_active_chat_v1';
const THEME_KEY = 'documind_theme_v1';

export function createEmptySession(): ChatSession {
  const id = typeof crypto !== 'undefined' && crypto.randomUUID
    ? crypto.randomUUID().slice(0, 8)
    : Math.random().toString(36).slice(2, 10);
  return {
    id,
    title: 'New chat',
    pinned: false,
    messages: [],
    files: [],
    chunks: [],
    lastEvidence: [],
    updatedAt: Date.now(),
  };
}

export function loadPersistedTheme(): 'light' | 'dark' {
  try {
    const val = localStorage.getItem(THEME_KEY);
    return val === 'dark' ? 'dark' : 'light';
  } catch {
    return 'light';
  }
}

export function savePersistedTheme(theme: 'light' | 'dark'): void {
  try {
    localStorage.setItem(THEME_KEY, theme);
  } catch {
    // Ignore storage quota errors
  }
}

export function loadPersistedSessions(): { sessions: ChatSession[]; activeId: string } {
  try {
    const raw = localStorage.getItem(SESSIONS_KEY);
    const activeRaw = localStorage.getItem(ACTIVE_ID_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as ChatSession[];
      if (Array.isArray(parsed) && parsed.length > 0) {
        const activeExists = parsed.some((s) => s.id === activeRaw);
        return {
          sessions: parsed,
          activeId: activeExists && activeRaw ? activeRaw : parsed[0].id,
        };
      }
    }
  } catch {
    // Fall back to fresh session
  }
  const fresh = createEmptySession();
  return { sessions: [fresh], activeId: fresh.id };
}

export function savePersistedSessions(sessions: ChatSession[], activeId: string): void {
  try {
    localStorage.setItem(SESSIONS_KEY, JSON.stringify(sessions));
    localStorage.setItem(ACTIVE_ID_KEY, activeId);
  } catch {
    // Ignore storage quota errors
  }
}

export function truncateTitle(raw: string, limit = 26): string {
  const cleaned = (raw || '').replace(/\s+/g, ' ').trim();
  if (!cleaned) return 'New chat';
  return cleaned.length <= limit ? cleaned : `${cleaned.slice(0, limit - 1).trimEnd()}…`;
}

export function buildStudyNotesMarkdown(session: ChatSession): string {
  const lines: string[] = [
    `# ${session.title || 'DocuMind AI Study Notes'}`,
    '',
    `Exported: ${new Date().toISOString().slice(0, 10)}`,
    '',
  ];

  if (session.files.length > 0) {
    lines.push('## Attached Documents');
    for (const f of session.files) {
      lines.push(`- ${f.name} (${f.pageCount} pages, ${f.chunkCount} chunks)`);
    }
    lines.push('');
  }

  lines.push('## Conversation & Verified Findings');
  lines.push('');
  for (const msg of session.messages) {
    const label = msg.role === 'user' ? 'Question' : 'DocuMind AI';
    lines.push(`### ${label}`);
    lines.push(msg.content);
    if (msg.sources) {
      lines.push('');
      lines.push(`**Sources:** ${msg.sources}`);
    }
    lines.push('');
  }

  return lines.join('\n');
}
