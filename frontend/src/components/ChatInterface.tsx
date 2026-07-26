/**
 * src/components/ChatInterface.tsx
 *
 * Chat-like message thread that displays:
 * - User questions/requests (right-aligned, purple)
 * - AI responses with markdown rendering (left-aligned, dark)
 * - Auto-scrolls to newest message
 * - Streaming effect animation for AI responses
 */

import React, { useEffect, useRef } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Bot, User, Copy, Check, Download } from 'lucide-react';
import { cn, formatTime, downloadAsFile, taskLabels } from '@/lib/utils';
import { AILoadingIndicator } from './LoadingSpinner';
import type { ChatMessage } from '@/types';
import { useState } from 'react';

interface ChatInterfaceProps {
  messages: ChatMessage[];
  isGenerating: boolean;
}

const CopyButton: React.FC<{ text: string }> = ({ text }) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <button
      onClick={handleCopy}
      className="p-1 rounded text-slate-600 hover:text-slate-400 transition-colors"
      title="Copy message"
    >
      {copied ? <Check className="w-3.5 h-3.5 text-green-400" /> : <Copy className="w-3.5 h-3.5" />}
    </button>
  );
};

const MessageBubble: React.FC<{ message: ChatMessage }> = ({ message }) => {
  const isUser = message.role === 'user';

  return (
    <div
      className={cn(
        'flex gap-3 animate-slide-up',
        isUser ? 'flex-row-reverse' : 'flex-row'
      )}
    >
      {/* Avatar */}
      <div
        className={cn(
          'w-8 h-8 rounded-xl flex items-center justify-center shrink-0 mt-1',
          isUser
            ? 'bg-gradient-to-br from-primary-600 to-purple-600 shadow-glow'
            : 'bg-slate-800 border border-slate-700'
        )}
      >
        {isUser ? (
          <User className="w-4 h-4 text-white" />
        ) : (
          <Bot className="w-4 h-4 text-primary-400" />
        )}
      </div>

      {/* Message content */}
      <div className={cn('flex flex-col gap-1 max-w-[85%]', isUser && 'items-end')}>
        {/* Task badge */}
        {message.task && !isUser && (
          <span className="text-xs text-slate-600 px-2">
            {taskLabels[message.task] || message.task}
          </span>
        )}

        <div
          className={cn(
            'rounded-2xl px-4 py-3',
            isUser
              ? 'bg-gradient-to-br from-primary-700/70 to-purple-800/70 border border-primary-600/30 text-white'
              : 'bg-slate-800/60 border border-slate-700/40 text-slate-200'
          )}
        >
          {isUser ? (
            <p className="text-sm leading-relaxed">{message.content}</p>
          ) : (
            <div className="prose prose-invert prose-sm max-w-none
              prose-p:text-slate-300 prose-p:leading-relaxed prose-p:my-1
              prose-headings:text-white prose-headings:font-semibold prose-headings:mt-3 prose-headings:mb-1
              prose-strong:text-white prose-strong:font-semibold
              prose-code:text-primary-300 prose-code:bg-slate-700/60 prose-code:px-1.5 prose-code:py-0.5 prose-code:rounded prose-code:text-xs
              prose-ul:text-slate-300 prose-ul:my-2 prose-ol:text-slate-300 prose-ol:my-2
              prose-li:text-slate-300 prose-li:marker:text-primary-500 prose-li:my-0.5
              prose-blockquote:border-primary-600 prose-blockquote:text-slate-400
              prose-pre:bg-slate-900/60 prose-pre:border prose-pre:border-slate-700 prose-pre:rounded-xl
              prose-hr:border-slate-700
            ">
              <ReactMarkdown remarkPlugins={[remarkGfm]}>
                {message.content}
              </ReactMarkdown>
            </div>
          )}
        </div>

        {/* Footer: time + actions */}
        <div className={cn('flex items-center gap-1.5 px-1', isUser && 'flex-row-reverse')}>
          <span className="text-xs text-slate-600">{formatTime(message.timestamp)}</span>
          {!isUser && (
            <>
              <CopyButton text={message.content} />
              <button
                onClick={() => downloadAsFile(message.content, `ai_response_${message.task}.txt`)}
                className="p-1 rounded text-slate-600 hover:text-slate-400 transition-colors"
                title="Download response"
              >
                <Download className="w-3.5 h-3.5" />
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

// Empty state shown when no messages yet
const EmptyState: React.FC = () => (
  <div className="flex flex-col items-center justify-center h-full text-center py-16 animate-fade-in">
    <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary-900/50 to-purple-900/50 border border-primary-700/30 flex items-center justify-center mb-4 animate-bounce-gentle">
      <Bot className="w-8 h-8 text-primary-400" />
    </div>
    <h3 className="text-lg font-semibold text-white mb-2">Ready to analyze</h3>
    <p className="text-slate-400 text-sm max-w-sm leading-relaxed">
      Choose an AI feature from the sidebar or ask a question below.
      Responses will appear here.
    </p>
  </div>
);

export const ChatInterface: React.FC<ChatInterfaceProps> = ({
  messages,
  isGenerating,
}) => {
  const bottomRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom whenever messages change
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isGenerating]);

  return (
    <div className="flex-1 overflow-y-auto scrollbar-thin px-4 py-4 space-y-6">
      {messages.length === 0 ? (
        <EmptyState />
      ) : (
        messages.map((message) => (
          <MessageBubble key={message.id} message={message} />
        ))
      )}

      {/* AI loading indicator */}
      {isGenerating && (
        <div className="flex gap-3">
          <div className="w-8 h-8 rounded-xl bg-slate-800 border border-slate-700 flex items-center justify-center shrink-0">
            <Bot className="w-4 h-4 text-primary-400" />
          </div>
          <div className="flex-1">
            <AILoadingIndicator message="AI is analyzing your document..." />
          </div>
        </div>
      )}

      {/* Scroll anchor */}
      <div ref={bottomRef} />
    </div>
  );
};
