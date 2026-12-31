'use client';

import React, { Fragment, useEffect, useId, useRef, useSyncExternalStore } from 'react';
import Link from 'next/link';
import { track } from '@vercel/analytics';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faArrowRight, faChevronDown } from '@fortawesome/free-solid-svg-icons';
import { MAX_USER_CHARS } from '@/shared/chatLimits';
import { MAX_CHAT_MESSAGES } from '@/client/hooks/useChatBar';
import type { DisplayMessage, UseChatBarReturn } from '@/client/hooks/useChatBar';
import SuggestedQuestions from './SuggestedQuestions';

const JOB_PROMPT = 'How does Laura fit this role?\n\n';

// Style constants - update these in one place to change styles across the chat bar.
// Neutral tones use black/white at low opacity so they read correctly in both
// light mode (white/gradient background) and dark mode (near-black background),
// matching the site's existing prefers-color-scheme-driven theme. The accent
// stays #41b390 in both modes, matching ContactForm's send button.
const styles = {
  // Fills the home chat slot; when the panel is open it grows into remaining
  // viewport height so only the transcript scrolls — never the page.
  root: 'w-full min-w-0 h-full min-h-0 flex flex-col',
  row:
    'pointer-events-auto flex shrink-0 items-center gap-2 min-w-0 w-full rounded-[1.75rem] pl-5 pr-2 py-2 ' +
    'bg-black/5 dark:bg-white/10 border border-black/10 dark:border-white/25 ' +
    // The dark: variants are needed because dark:border-* outranks a plain focus-within:border-*.
    'focus-within:border-[#41b390] dark:focus-within:border-[#41b390] ' +
    'focus-within:ring-1 focus-within:ring-[#41b390] transition-colors',
  // min-w-0 lets the flex child shrink below its content width — without it,
  // long typed text (or even the placeholder on narrow phones) forces the
  // composer row wider than the viewport and the page scrolls sideways.
  input:
    'flex-1 min-w-0 resize-none bg-transparent border-none outline-none text-base sm:text-sm ' +
    'text-gray-900 dark:text-gray-100 placeholder-gray-500 dark:placeholder-gray-400',
  sendButton:
    'w-8 h-8 flex-shrink-0 rounded-full bg-[#41b390] text-white flex items-center justify-center ' +
    'hover:bg-[#369d7a] disabled:bg-[#41b390]/40 disabled:cursor-not-allowed transition-colors',
  bubbleAssistant:
    'max-w-[85%] min-w-0 break-words bg-black/5 dark:bg-white/10 text-gray-900 dark:text-gray-100 ' +
    'text-sm rounded-lg rounded-bl-sm px-3 py-2',
  bubbleUser:
    'max-w-[85%] max-h-48 min-w-0 overflow-y-auto whitespace-pre-wrap break-words bg-[#41b390] text-white text-sm rounded-lg rounded-br-sm px-3 py-2 ml-auto',
  footer: 'pointer-events-auto mt-2 shrink-0 text-xs text-gray-500 dark:text-gray-400 text-center',
  panel:
    'pointer-events-auto mt-3 flex flex-1 min-h-0 flex-col overflow-hidden rounded-2xl ' +
    'border border-black/10 dark:border-white/10 ' +
    'bg-white/80 dark:bg-[#121212]/90 backdrop-blur-sm',
  panelHeader:
    'flex shrink-0 items-center justify-between gap-3 px-4 py-2.5 border-b border-black/10 dark:border-white/10',
  panelTitle: 'text-sm font-medium text-gray-900 dark:text-gray-100',
  collapseButton:
    'w-8 h-8 flex items-center justify-center rounded-full text-gray-500 dark:text-gray-400 ' +
    'hover:bg-black/5 dark:hover:bg-white/10 hover:text-gray-800 dark:hover:text-gray-100 transition-colors',
  thread: 'flex-1 min-h-0 min-w-0 overflow-y-auto overflow-x-hidden space-y-2 px-4 py-3',
  panelFooter:
    'flex shrink-0 flex-col items-center gap-2 min-w-0 px-4 py-2.5 border-t border-black/10 dark:border-white/10 ' +
    'text-xs text-gray-500 dark:text-gray-400 text-center ' +
    'sm:flex-row sm:items-center sm:justify-between sm:text-left',
  clearButton:
    'underline hover:text-gray-700 dark:hover:text-gray-200 disabled:no-underline disabled:opacity-40 ' +
    'disabled:cursor-not-allowed',
  capNote: 'shrink-0 px-4 pb-2 text-xs text-gray-500 dark:text-gray-400',
  reopenHint:
    'pointer-events-auto mt-2 shrink-0 text-xs text-gray-500 dark:text-gray-400 text-center underline ' +
    'hover:text-gray-700 dark:hover:text-gray-200',
};

/**
 * Strips stray markdown emphasis markers (**bold**, __bold__, *italic*,
 * _italic_) down to their plain text. The system prompt instructs the
 * model never to use markdown formatting other than the contact link, but
 * models don't always follow "don't format" instructions reliably —
 * especially on longer answers. Since the chat bubbles render plain text
 * (no markdown renderer), an unstripped "**Reconstruct**" would otherwise
 * show up as literal asterisks. This is a safety net, not the primary
 * fix — see chat/system-prompt.md's "Formatting" section for the actual
 * instruction this backs up.
 */
function stripStrayMarkdown(content: string): string {
  return content
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/__([^_]+)__/g, '$1')
    .replace(/(?<![\w*])\*([^*\n]+)\*(?![\w*])/g, '$1')
    .replace(/(?<![\w_])_([^_\n]+)_(?![\w_])/g, '$1');
}

/**
 * Renders the contact-page link the assistant is allowed to use. Any other
 * destination, including protocol-relative "//…" URLs, stays plain text.
 */
export function renderMessageContent(rawContent: string, isUser: boolean, onContact?: () => void) {
  const content = stripStrayMarkdown(rawContent);
  const linkPattern = /\[([^\]]+)\]\(\/contact\)/g;
  const parts: React.ReactNode[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let key = 0;

  while ((match = linkPattern.exec(content)) !== null) {
    if (match.index > lastIndex) {
      parts.push(<Fragment key={key++}>{content.slice(lastIndex, match.index)}</Fragment>);
    }
    parts.push(
      <Link
        key={key++}
        href="/contact"
        onClick={isUser ? undefined : onContact}
        className={isUser ? 'underline text-white' : 'underline text-[#2f8f71] dark:text-[#5ecda3]'}
      >
        {match[1]}
      </Link>
    );
    lastIndex = match.index + match[0].length;
  }
  if (lastIndex < content.length) {
    parts.push(<Fragment key={key++}>{content.slice(lastIndex)}</Fragment>);
  }
  return parts;
}

function MessageBubble({ message, onContact }: { message: DisplayMessage; onContact: () => void }) {
  const isUser = message.role === 'user';
  return (
    <div className={isUser ? styles.bubbleUser : styles.bubbleAssistant}>
      {renderMessageContent(message.content, isUser, onContact)}
    </div>
  );
}

// Matches Tailwind's sm breakpoint.
const WIDE_SCREEN_QUERY = '(min-width: 640px)';

function subscribeToWideScreen(onChange: () => void) {
  if (typeof window.matchMedia !== 'function') return () => {};
  const query = window.matchMedia(WIDE_SCREEN_QUERY);
  query.addEventListener('change', onChange);
  return () => query.removeEventListener('change', onChange);
}

function isWideScreen() {
  return typeof window.matchMedia === 'function' && window.matchMedia(WIDE_SCREEN_QUERY).matches;
}

function TypingIndicator() {
  return (
    <div className={styles.bubbleAssistant}>
      <span className="inline-flex gap-1 py-1">
        <span className="w-1.5 h-1.5 rounded-full bg-gray-500 dark:bg-gray-400 animate-bounce [animation-delay:-0.3s]" />
        <span className="w-1.5 h-1.5 rounded-full bg-gray-500 dark:bg-gray-400 animate-bounce [animation-delay:-0.15s]" />
        <span className="w-1.5 h-1.5 rounded-full bg-gray-500 dark:bg-gray-400 animate-bounce" />
      </span>
    </div>
  );
}

interface ChatBarProps {
  // Owned by the page so other sections, such as the work highlights, can ask questions too.
  chat: UseChatBarReturn;
}

const ChatBar: React.FC<ChatBarProps> = ({ chat }) => {
  const {
    messages,
    hasStarted,
    isOpen,
    openChat,
    closeChat,
    clearChat,
    canSend,
    input,
    setInput,
    isLoading,
    sendMessage,
  } = chat;

  // Count each step once per conversation. Never send the job text to analytics.
  const jobThread = messages.some((m) => m.role === 'user' && m.content.startsWith(JOB_PROMPT));
  const tracked = useRef({ submitted: false, contacted: false });
  useEffect(() => {
    if (!jobThread) {
      tracked.current = { submitted: false, contacted: false };
    } else if (!tracked.current.submitted) {
      tracked.current.submitted = true;
      track('Job fit submitted');
    }
  }, [jobThread]);

  function trackContact() {
    if (!jobThread || tracked.current.contacted) return;
    tracked.current.contacted = true;
    track('Job fit contact clicked');
  }

  const titleId = useId();
  const threadRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    const thread = threadRef.current;
    if (!thread) return;
    thread.scrollTo({ top: thread.scrollHeight, behavior: 'smooth' });
  }, [messages, isLoading, isOpen]);

  useEffect(() => {
    if (!isOpen) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        closeChat();
        inputRef.current?.focus();
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [isOpen, closeChat]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void sendMessage();
  };

  // Enter sends and Shift+Enter adds a line. Skip while an IME is composing.
  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key !== 'Enter' || e.shiftKey || e.nativeEvent.isComposing) return;
    e.preventDefault();
    void sendMessage();
  };

  const startJobPrompt = () => {
    setInput(JOB_PROMPT);
    inputRef.current?.focus();
  };

  const isWide = useSyncExternalStore(subscribeToWideScreen, isWideScreen, () => false);
  const atCap = messages.length >= MAX_CHAT_MESSAGES;
  const placeholder = atCap
    ? 'Clear to continue'
    : hasStarted
      ? 'Ask a follow-up...'
      : isWide
        ? 'Ask about my work, or paste a job description'
        : // On phones the long version is cut off; the job description chip sits just below.
          'Ask about my work';

  const showPanel = isOpen && hasStarted;
  const showCollapsedHint = hasStarted && !isOpen;

  return (
    <div className={styles.root} data-chat-active={showPanel ? '' : undefined}>
      <form onSubmit={handleSubmit} className={styles.row}>
        <textarea
          ref={inputRef}
          rows={input.length > 50 || input.includes('\n') ? 4 : 1}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          onFocus={() => {
            // Escape restores focus while the panel is still open.
            if (hasStarted && !isOpen) openChat();
          }}
          placeholder={placeholder}
          maxLength={MAX_USER_CHARS}
          disabled={isLoading}
          readOnly={atCap}
          className={styles.input}
          aria-label="Ask Laura's AI a question"
          aria-expanded={showPanel}
          aria-controls={showPanel ? titleId : undefined}
        />
        <button
          type="submit"
          disabled={!canSend || !input.trim()}
          className={styles.sendButton}
          aria-label="Send"
        >
          <FontAwesomeIcon icon={faArrowRight} className="text-xs" />
        </button>
      </form>

      {!hasStarted && (
        <SuggestedQuestions
          disabled={!canSend || isLoading}
          onSelect={(question) => void sendMessage(question)}
          onPasteJob={startJobPrompt}
        />
      )}

      {showPanel && (
        <div
          id={titleId}
          role="region"
          aria-label="Ask Laura's AI"
          className={styles.panel}
        >
          <div className={styles.panelHeader}>
            <h2 className={styles.panelTitle}>Ask Laura&apos;s AI</h2>
            <button
              type="button"
              className={styles.collapseButton}
              aria-label="Collapse chat"
              onClick={closeChat}
            >
              <FontAwesomeIcon icon={faChevronDown} className="text-sm" />
            </button>
          </div>

          <div
            ref={threadRef}
            className={styles.thread}
            role="log"
            aria-live="polite"
            aria-label="Ask Laura's AI"
          >
            {messages.map((message) => (
              <MessageBubble key={message.id} message={message} onContact={trackContact} />
            ))}
            {isLoading && <TypingIndicator />}
          </div>

          {atCap && (
            <p className={styles.capNote}>Conversation full — clear to continue.</p>
          )}

          <div className={styles.panelFooter}>
            <button
              type="button"
              className={styles.clearButton}
              onClick={clearChat}
              disabled={!hasStarted && !input}
            >
              Clear
            </button>
            <p>
              Prefer email?{' '}
              <Link
                href="/contact"
                onClick={trackContact}
                className="underline hover:text-gray-700 dark:hover:text-gray-200"
              >
                Get in touch
              </Link>
            </p>
          </div>
        </div>
      )}

      {showCollapsedHint ? (
        <button type="button" className={styles.reopenHint} onClick={openChat}>
          Show conversation
        </button>
      ) : (
        !showPanel && (
          <p className={styles.footer}>
            Prefer email?{' '}
            <Link
              href="/contact"
              onClick={trackContact}
              className="underline hover:text-gray-700 dark:hover:text-gray-200"
            >
              Get in touch
            </Link>
          </p>
        )
      )}
    </div>
  );
};

export default ChatBar;
