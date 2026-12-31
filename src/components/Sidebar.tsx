import {
  GitBranch,
  Home,
  MessageSquare,
  Moon,
  MoreHorizontal,
  PanelLeftClose,
  Pencil,
  Pin,
  PinOff,
  Search,
  SquarePen,
  Sun,
  Trash2,
  X,
} from 'lucide-react';
import React, { useState } from 'react';
import type { ChatSession } from '../lib/types';
import { truncateTitle } from '../utils/storage';
import { LogoMark } from './LogoMark';

interface SidebarProps {
  sessions: ChatSession[];
  activeChatId: string;
  activeNav: 'chat' | 'pipeline';
  theme: 'light' | 'dark';
  isOpenDesktop: boolean;
  isOpenMobile: boolean;
  activeFileCount: number;
  onCloseMobile: () => void;
  onCollapseDesktop: () => void;
  onNewChat: () => void;
  onSelectChat: (id: string) => void;
  onSelectNav: (nav: 'chat' | 'pipeline') => void;
  onTogglePin: (id: string) => void;
  onRenameChat: (id: string, title: string) => void;
  onDeleteChat: (id: string) => void;
  onClearHistory: () => void;
  onToggleTheme: () => void;
  onGoHome: () => void;
}

export function Sidebar({
  sessions,
  activeChatId,
  activeNav,
  theme,
  isOpenDesktop,
  isOpenMobile,
  activeFileCount,
  onCloseMobile,
  onCollapseDesktop,
  onNewChat,
  onSelectChat,
  onSelectNav,
  onTogglePin,
  onRenameChat,
  onDeleteChat,
  onClearHistory,
  onToggleTheme,
  onGoHome,
}: SidebarProps) {
  const [menuOpenId, setMenuOpenId] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draftTitle, setDraftTitle] = useState('');
  const [searchQuery, setSearchQuery] = useState('');

  const nonEmptySessions = sessions.filter(
    (s) => s.messages.length > 0 || s.files.length > 0,
  );
  const normalizedSearch = searchQuery.trim().toLowerCase();
  const visibleSessions = normalizedSearch
    ? nonEmptySessions.filter(
        (s) =>
          s.title.toLowerCase().includes(normalizedSearch) ||
          s.files.some((f) => f.name.toLowerCase().includes(normalizedSearch)),
      )
    : nonEmptySessions;

  const pinnedSessions = visibleSessions.filter((s) => s.pinned);
  const unpinnedSessions = visibleSessions.filter((s) => !s.pinned);

  const startRename = (sess: ChatSession) => {
    setEditingId(sess.id);
    setDraftTitle(sess.title);
    setMenuOpenId(null);
  };

  const commitRename = (id: string) => {
    const trimmed = draftTitle.trim();
    if (trimmed) {
      onRenameChat(id, trimmed);
    }
    setEditingId(null);
  };

  const renderSessionRow = (sess: ChatSession) => {
    const isActive = sess.id === activeChatId && activeNav === 'chat';
    const isMenuOpen = menuOpenId === sess.id;
    const isEditing = editingId === sess.id;
    const label =
      sess.title.trim().toLowerCase() === 'new chat' && (sess.messages.length > 0 || sess.files.length > 0)
        ? 'Untitled chat'
        : sess.title;

    return (
      <div key={sess.id} className="group relative">
        {isEditing ? (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              commitRename(sess.id);
            }}
            className="flex items-center gap-1 px-1 py-0.5"
          >
            <input
              type="text"
              value={draftTitle}
              onChange={(e) => setDraftTitle(e.target.value)}
              onBlur={() => commitRename(sess.id)}
              autoFocus
              aria-label="Rename chat title"
              className="w-full rounded-md border border-[#9E425B] bg-[#FAF5F0] px-2.5 py-1.5 text-sm text-[#140D10] focus:outline-none dark:border-[#D98299] dark:bg-[#1E1418] dark:text-white"
            />
          </form>
        ) : (
          <div
            className={`flex items-center rounded-lg transition-colors ${
              isActive
                ? 'bg-[#E6D7CC] text-[#140D10] dark:bg-[#2A1B21] dark:text-white'
                : 'text-[#524249] hover:bg-[#EAE0D7] dark:text-[#D5C1C8] dark:hover:bg-[#1E1418]'
            }`}
          >
            <button
              type="button"
              onClick={() => {
                onSelectChat(sess.id);
                setMenuOpenId(null);
              }}
              className="min-w-0 flex-1 cursor-pointer truncate px-3 py-2 text-left text-sm"
              title={label}
            >
              {truncateTitle(label, 22)}
            </button>

            <button
              type="button"
              aria-label={`Options for ${label}`}
              aria-expanded={isMenuOpen}
              onClick={(e) => {
                e.stopPropagation();
                setMenuOpenId(isMenuOpen ? null : sess.id);
              }}
              className={`mr-1.5 flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-md text-[#75626A] transition-opacity hover:bg-[#DAC9BC] hover:text-[#140D10] dark:text-[#A9949D] dark:hover:bg-[#38252D] dark:hover:text-white ${
                isMenuOpen || isActive ? 'opacity-100' : 'opacity-0 group-hover:opacity-100 focus-visible:opacity-100'
              }`}
            >
              <MoreHorizontal className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        )}

        {isMenuOpen && (
          <div
            role="menu"
            className="absolute right-1 top-10 z-30 w-40 rounded-xl border border-[#DFCFC2] bg-[#FAF5F0] p-1.5 shadow-lg dark:border-[#34232B] dark:bg-[#1E1418]"
          >
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                onTogglePin(sess.id);
                setMenuOpenId(null);
              }}
              className="flex w-full cursor-pointer items-center gap-2 rounded-lg px-2.5 py-2 text-left text-xs font-medium text-[#4A1220] hover:bg-[#F1E8DF] dark:text-[#FAF5F0] dark:hover:bg-[#2C1E24]"
            >
              {sess.pinned ? (
                <PinOff className="h-3.5 w-3.5 text-[#8E364F] dark:text-[#D98299]" aria-hidden="true" />
              ) : (
                <Pin className="h-3.5 w-3.5 text-[#8E364F] dark:text-[#D98299]" aria-hidden="true" />
              )}
              <span>{sess.pinned ? 'Unpin chat' : 'Pin chat'}</span>
            </button>
            <button
              type="button"
              role="menuitem"
              onClick={() => startRename(sess)}
              className="flex w-full cursor-pointer items-center gap-2 rounded-lg px-2.5 py-2 text-left text-xs font-medium text-[#4A1220] hover:bg-[#F1E8DF] dark:text-[#FAF5F0] dark:hover:bg-[#2C1E24]"
            >
              <Pencil className="h-3.5 w-3.5 text-[#8E364F] dark:text-[#D98299]" aria-hidden="true" />
              <span>Rename</span>
            </button>
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                onDeleteChat(sess.id);
                setMenuOpenId(null);
              }}
              className="flex w-full cursor-pointer items-center gap-2 rounded-lg px-2.5 py-2 text-left text-xs font-medium text-red-700 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950/40"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Delete</span>
            </button>
          </div>
        )}
      </div>
    );
  };

  const sidebarBody = (
    <div className="flex h-full w-[268px] flex-col border-r border-[#E2D4C8] bg-[#F1E8DF] dark:border-[#34232B] dark:bg-[#110B0D]">
      {/* Sidebar Header */}
      <div className="flex h-14 items-center justify-between px-3">
        <button
          type="button"
          onClick={onGoHome}
          className="flex cursor-pointer items-center gap-2 rounded-lg px-2 py-1.5 font-display text-sm font-semibold text-[#4A1220] transition-colors hover:bg-[#E7DBD0] dark:text-[#FAF5F0] dark:hover:bg-[#22171B]"
          title="Return to landing page"
        >
          <LogoMark size={19} className="text-[#6B1D2F] dark:text-[#D98299]" />
          <span>DocuMind AI</span>
        </button>

        <button
          type="button"
          onClick={onCollapseDesktop}
          aria-label="Collapse sidebar"
          className="hidden h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-[#75626A] transition-colors hover:bg-[#E4D7CB] hover:text-[#140D10] md:flex dark:text-[#A9949D] dark:hover:bg-[#22171B] dark:hover:text-white"
        >
          <PanelLeftClose className="h-4 w-4" aria-hidden="true" />
        </button>

        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="Close navigation drawer"
          className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg text-[#75626A] hover:bg-[#E4D7CB] md:hidden dark:text-[#A9949D] dark:hover:bg-[#22171B]"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      {/* Primary Action & Views */}
      <div className="space-y-1.5 px-3 pb-3">
        <button
          type="button"
          onClick={onNewChat}
          className="flex w-full cursor-pointer items-center gap-2.5 rounded-lg bg-[#6B1D2F] px-3 py-2.5 text-sm font-medium text-[#FAF5F0] transition-colors hover:bg-[#4A1220] dark:bg-[#C46B82] dark:text-[#0C090A] dark:hover:bg-[#D98299]"
        >
          <SquarePen className="h-4 w-4" aria-hidden="true" />
          <span>New chat</span>
        </button>

        <div className="pt-1">
          <button
            type="button"
            onClick={() => onSelectNav('chat')}
            className={`flex w-full cursor-pointer items-center gap-2.5 rounded-lg px-3 py-2 text-sm transition-colors ${
              activeNav === 'chat'
                ? 'bg-[#E6D7CC] font-medium text-[#140D10] dark:bg-[#271B20] dark:text-white'
                : 'text-[#524249] hover:bg-[#EAE0D7] dark:text-[#D5C1C8] dark:hover:bg-[#1E1418]'
            }`}
          >
            <MessageSquare className="h-4 w-4 text-[#8E364F] dark:text-[#D98299]" aria-hidden="true" />
            <span>RAG Chat</span>
          </button>

          <button
            type="button"
            onClick={() => onSelectNav('pipeline')}
            className={`mt-0.5 flex w-full cursor-pointer items-center justify-between rounded-lg px-3 py-2 text-sm transition-colors ${
              activeNav === 'pipeline'
                ? 'bg-[#E6D7CC] font-medium text-[#140D10] dark:bg-[#271B20] dark:text-white'
                : 'text-[#524249] hover:bg-[#EAE0D7] dark:text-[#D5C1C8] dark:hover:bg-[#1E1418]'
            }`}
          >
            <span className="flex items-center gap-2.5">
              <GitBranch className="h-4 w-4 text-[#8E364F] dark:text-[#D98299]" aria-hidden="true" />
              <span>Document Pipeline</span>
            </span>
            {activeFileCount > 0 && (
              <span className="font-mono text-xs text-[#6B1D2F] tabular-nums dark:text-[#D98299]">
                {activeFileCount}
              </span>
            )}
          </button>
        </div>

        {/* History Search Input */}
        {nonEmptySessions.length > 0 && (
          <div className="relative pt-2">
            <Search
              className="pointer-events-none absolute top-4.5 left-2.5 h-3.5 w-3.5 text-[#75626A] dark:text-[#A9949D]"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search history..."
              aria-label="Search chat history"
              className="w-full rounded-lg border border-[#DFCFC2] bg-[#FAF5F0] py-1.5 pr-2.5 pl-8 text-xs text-[#140D10] placeholder:text-[#75626A] focus:border-[#9E425B] focus:outline-none dark:border-[#34232B] dark:bg-[#181013] dark:text-[#FAF5F0] dark:placeholder:text-[#A9949D]"
            />
          </div>
        )}
      </div>

      {/* Chat History List */}
      <div className="flex-1 overflow-y-auto px-3 py-2">
        {pinnedSessions.length > 0 && (
          <div className="mb-4">
            <div className="px-3 pb-1.5 text-[11px] font-semibold text-[#8E364F] dark:text-[#D98299]">
              Pinned
            </div>
            <div className="space-y-0.5">{pinnedSessions.map(renderSessionRow)}</div>
          </div>
        )}

        <div>
          <div className="flex items-center justify-between px-3 pb-1.5">
            <span className="text-[11px] font-semibold text-[#75626A] dark:text-[#A9949D]">
              History
            </span>
            {nonEmptySessions.length > 1 && (
              <button
                type="button"
                onClick={onClearHistory}
                className="cursor-pointer text-[11px] text-[#75626A] hover:text-red-700 dark:text-[#A9949D] dark:hover:text-red-400"
              >
                Clear all
              </button>
            )}
          </div>
          {visibleSessions.length === 0 ? (
            <div className="px-3 py-2 text-xs text-[#75626A] dark:text-[#A9949D]">
              {normalizedSearch ? 'No matching chats' : 'No recent chats yet'}
            </div>
          ) : (
            <div className="space-y-0.5">{unpinnedSessions.map(renderSessionRow)}</div>
          )}
        </div>
      </div>

      {/* Sidebar Footer */}
      <div className="space-y-1 border-t border-[#E2D4C8] p-3 dark:border-[#34232B]">
        <button
          type="button"
          onClick={onToggleTheme}
          className="flex w-full cursor-pointer items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-[#524249] transition-colors hover:bg-[#E7DBD0] dark:text-[#D5C1C8] dark:hover:bg-[#22171B]"
        >
          {theme === 'dark' ? (
            <Sun className="h-4 w-4 text-[#D98299]" aria-hidden="true" />
          ) : (
            <Moon className="h-4 w-4 text-[#8E364F]" aria-hidden="true" />
          )}
          <span>{theme === 'dark' ? 'Light mode' : 'Dark mode'}</span>
        </button>

        <button
          type="button"
          onClick={onGoHome}
          className="flex w-full cursor-pointer items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-[#524249] transition-colors hover:bg-[#E7DBD0] dark:text-[#D5C1C8] dark:hover:bg-[#22171B]"
        >
          <Home className="h-4 w-4 text-[#8E364F] dark:text-[#D98299]" aria-hidden="true" />
          <span>Landing page</span>
        </button>
      </div>
    </div>
  );

  return (
    <>
      {isOpenDesktop && (
        <aside aria-label="Workspace sidebar" className="hidden h-full shrink-0 md:block">
          {sidebarBody}
        </aside>
      )}

      {isOpenMobile && (
        <div className="fixed inset-0 z-50 flex md:hidden">
          <div
            className="fixed inset-0 bg-black/55 backdrop-blur-[1px]"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside aria-label="Mobile workspace sidebar" className="relative z-10 h-full">
            {sidebarBody}
          </aside>
        </div>
      )}
    </>
  );
}
