/**
 * src/components/Sidebar.tsx
 *
 * Left sidebar with:
 * - App branding
 * - Document info (after upload)
 * - Task navigation (AI features)
 * - Session history
 */

import React from 'react';
import {
  Sparkles,
  MessageSquare,
  FileText,
  ListChecks,
  CheckSquare,
  PenLine,
  Languages,
  BookOpen,
  Lightbulb,
  History,
  Clock,
  ChevronRight,
} from 'lucide-react';
import { cn, formatTime } from '@/lib/utils';
import type { DocumentState, ActiveTask, HistoryItem } from '@/types';
import { DocumentInfo } from './DocumentInfo';

interface SidebarProps {
  document: DocumentState | null;
  activeTask: ActiveTask;
  onTaskSelect: (task: ActiveTask) => void;
  history: HistoryItem[];
  onHistorySelect: (item: HistoryItem) => void;
  onClearDocument: () => void;
}

const navItems: { task: ActiveTask; label: string; icon: React.ReactNode; description: string }[] = [
  {
    task: 'chat',
    label: 'Ask Questions',
    icon: <MessageSquare className="w-4 h-4" />,
    description: 'Chat with your document',
  },
  {
    task: 'summary',
    label: 'Summarize',
    icon: <FileText className="w-4 h-4" />,
    description: 'Generate a summary',
  },
  {
    task: 'key-points',
    label: 'Key Points',
    icon: <ListChecks className="w-4 h-4" />,
    description: 'Extract key points',
  },
  {
    task: 'action-items',
    label: 'Action Items',
    icon: <CheckSquare className="w-4 h-4" />,
    description: 'Find tasks & actions',
  },
  {
    task: 'explain',
    label: 'Explain Text',
    icon: <Lightbulb className="w-4 h-4" />,
    description: 'Simplify complex text',
  },
  {
    task: 'rewrite',
    label: 'Rewrite',
    icon: <PenLine className="w-4 h-4" />,
    description: 'Change writing style',
  },
  {
    task: 'translate',
    label: 'Translate',
    icon: <Languages className="w-4 h-4" />,
    description: 'Translate to any language',
  },
  {
    task: 'interview',
    label: 'Interview Questions',
    icon: <BookOpen className="w-4 h-4" />,
    description: 'Generate Q&A from doc',
  },
];

export const Sidebar: React.FC<SidebarProps> = ({
  document,
  activeTask,
  onTaskSelect,
  history,
  onHistorySelect,
  onClearDocument,
}) => {
  return (
    <aside className="w-72 shrink-0 h-screen flex flex-col bg-slate-950/80 border-r border-slate-800/60 backdrop-blur-sm overflow-hidden">
      {/* Branding */}
      <div className="p-5 border-b border-slate-800/60">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-primary-500 to-purple-600 flex items-center justify-center shadow-glow">
            <Sparkles className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="font-bold text-white text-sm leading-tight">GenAI Assistant</h1>
            <p className="text-xs text-slate-500 leading-tight">Document Intelligence</p>
          </div>
        </div>
      </div>

      {/* Scrollable content */}
      <div className="flex-1 overflow-y-auto scrollbar-thin p-3 space-y-4">
        {/* Document Info */}
        {document && (
          <section>
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider px-2 mb-2">
              Document
            </p>
            <DocumentInfo document={document} onClear={onClearDocument} />
          </section>
        )}

        {/* Navigation */}
        {document && (
          <section>
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider px-2 mb-2">
              AI Features
            </p>
            <nav className="space-y-0.5" role="navigation" aria-label="AI Features">
              {navItems.map(({ task, label, icon, description }) => (
                <button
                  key={task}
                  id={`nav-${task}`}
                  onClick={() => onTaskSelect(task)}
                  className={cn(
                    'w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-left',
                    'transition-all duration-200 group',
                    activeTask === task
                      ? 'bg-primary-900/60 border border-primary-700/40 text-primary-300'
                      : 'text-slate-400 hover:bg-slate-800/60 hover:text-slate-200 border border-transparent'
                  )}
                  title={description}
                >
                  <span
                    className={cn(
                      'shrink-0 transition-colors duration-200',
                      activeTask === task ? 'text-primary-400' : 'text-slate-500 group-hover:text-slate-300'
                    )}
                  >
                    {icon}
                  </span>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{label}</p>
                    <p className="text-xs text-slate-600 truncate hidden group-hover:block">{description}</p>
                  </div>
                  {activeTask === task && (
                    <ChevronRight className="w-3.5 h-3.5 text-primary-500 shrink-0" />
                  )}
                </button>
              ))}
            </nav>
          </section>
        )}

        {/* Session History */}
        {history.length > 0 && (
          <section>
            <div className="flex items-center gap-2 px-2 mb-2">
              <History className="w-3.5 h-3.5 text-slate-500" />
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                Session History
              </p>
            </div>
            <div className="space-y-1">
              {history.slice(0, 10).map((item) => (
                <button
                  key={item.id}
                  onClick={() => onHistorySelect(item)}
                  className="w-full text-left px-3 py-2 rounded-lg hover:bg-slate-800/50 transition-colors duration-150 group"
                  title={`${item.taskLabel} — ${formatTime(item.timestamp)}`}
                >
                  <div className="flex items-center justify-between gap-2 mb-0.5">
                    <span className="text-xs font-medium text-primary-400/80">
                      {item.taskLabel}
                    </span>
                    <span className="text-xs text-slate-600 flex items-center gap-0.5">
                      <Clock className="w-2.5 h-2.5" />
                      {formatTime(item.timestamp)}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 truncate leading-relaxed">
                    {item.preview}
                  </p>
                </button>
              ))}
            </div>
          </section>
        )}

        {/* Empty state when no document */}
        {!document && (
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <div className="w-12 h-12 rounded-xl bg-slate-800/60 flex items-center justify-center mb-3">
              <FileText className="w-6 h-6 text-slate-600" />
            </div>
            <p className="text-sm text-slate-500 font-medium">No document uploaded</p>
            <p className="text-xs text-slate-600 mt-1">
              Upload a document to access AI features
            </p>
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="p-3 border-t border-slate-800/60">
        <p className="text-xs text-slate-600 text-center">
          Powered by Google Gemini
        </p>
      </div>
    </aside>
  );
};
