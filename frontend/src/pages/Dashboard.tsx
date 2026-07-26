/**
 * src/pages/Dashboard.tsx
 *
 * The main page of the application. Orchestrates all components and
 * connects user interactions to API calls.
 *
 * This is the "smart" component — it manages state and passes data down.
 * Child components are "dumb" — they receive props and emit events.
 * This pattern is called "Lifting State Up" in React.
 */

import React, { useCallback } from 'react';
import { Sidebar } from '@/components/Sidebar';
import { UploadZone } from '@/components/UploadZone';
import { ChatInterface } from '@/components/ChatInterface';
import { ActionBar } from '@/components/ActionBar';
import { ToastContainer } from '@/components/ToastContainer';
import { useDocument } from '@/hooks/useDocument';
import { useChat } from '@/hooks/useChat';
import { useToast } from '@/hooks/useToast';
import {
  chatWithDocument,
  generateSummary,
  extractKeyPoints,
  extractActionItems,
  rewriteText,
  translateText,
  explainText,
  generateInterviewQuestions,
} from '@/services/api';
import type { ActiveTask, HistoryItem } from '@/types';
import { useState } from 'react';
import { taskLabels } from '@/lib/utils';

export const Dashboard: React.FC = () => {
  const { document, isUploading, uploadError, uploadDocument, clearDocument } = useDocument();
  const { messages, history, isGenerating, setIsGenerating, addUserMessage, addAssistantMessage } = useChat();
  const { toasts, removeToast, success, error: showError } = useToast();

  const [activeTask, setActiveTask] = useState<ActiveTask>('chat');

  // ===========================================================================
  // File Upload Handler
  // ===========================================================================

  const handleFileSelect = useCallback(
    async (file: File) => {
      const doc = await uploadDocument(file);
      if (doc) {
        success('Document uploaded!', `"${doc.filename}" is ready for AI analysis`);
        setActiveTask('chat'); // Default to chat after upload
      } else {
        showError('Upload failed', uploadError || 'Please try again');
      }
    },
    [uploadDocument, success, showError, uploadError]
  );

  // ===========================================================================
  // AI Task Handler — called by ActionBar for any task
  // ===========================================================================

  const handleTaskSubmit = useCallback(
    async (formData: Record<string, string | number>) => {
      if (!document) return;

      const documentId = document.documentId;
      setIsGenerating(true);

      // Build a user-facing label for the message thread
      const userLabel = buildUserLabel(activeTask, formData);
      addUserMessage(userLabel, activeTask);

      try {
        let response;
        const base = { document_id: documentId };

        switch (activeTask) {
          case 'chat':
            response = await chatWithDocument({ ...base, question: String(formData.question) });
            break;
          case 'summary':
            response = await generateSummary({ ...base, length: formData.length as 'short' | 'medium' | 'detailed' });
            break;
          case 'key-points':
            response = await extractKeyPoints({ ...base, max_points: Number(formData.max_points) });
            break;
          case 'action-items':
            response = await extractActionItems(base);
            break;
          case 'rewrite':
            response = await rewriteText({
              ...base,
              selected_text: String(formData.selected_text),
              style: formData.style as 'professional' | 'simple' | 'academic' | 'casual',
            });
            break;
          case 'translate':
            response = await translateText({
              ...base,
              selected_text: String(formData.selected_text),
              target_language: String(formData.target_language),
            });
            break;
          case 'explain':
            response = await explainText({ ...base, selected_text: String(formData.selected_text) });
            break;
          case 'interview':
            response = await generateInterviewQuestions({
              ...base,
              num_questions: Number(formData.num_questions),
              difficulty: formData.difficulty as 'easy' | 'medium' | 'hard' | 'mixed',
            });
            break;
          default:
            throw new Error(`Unknown task: ${activeTask}`);
        }

        if (response.success) {
          addAssistantMessage(response.result, activeTask);
          success(`${taskLabels[activeTask] || activeTask} complete!`);
        } else {
          throw new Error('AI returned an unsuccessful response');
        }
      } catch (err) {
        const message = err instanceof Error ? err.message : 'AI request failed';
        showError('AI Error', message);
        addAssistantMessage(
          `⚠️ **Error:** ${message}\n\nPlease check your API key configuration and try again.`,
          activeTask
        );
      } finally {
        setIsGenerating(false);
      }
    },
    [document, activeTask, addUserMessage, addAssistantMessage, setIsGenerating, success, showError]
  );

  // ===========================================================================
  // History Selection — jumps back to a previous result
  // ===========================================================================

  const handleHistorySelect = useCallback((item: HistoryItem) => {
    addAssistantMessage(item.result, item.task);
  }, [addAssistantMessage]);

  // ===========================================================================
  // Clear document — reset all state
  // ===========================================================================

  const handleClearDocument = useCallback(() => {
    clearDocument();
    setActiveTask('chat');
  }, [clearDocument]);

  // ===========================================================================
  // Render
  // ===========================================================================

  return (
    <div className="flex h-screen bg-[#070b14] overflow-hidden">
      {/* Animated background gradient */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute -top-40 -left-40 w-96 h-96 bg-primary-900/20 rounded-full blur-3xl animate-pulse-slow" />
        <div className="absolute -bottom-40 -right-40 w-96 h-96 bg-purple-900/20 rounded-full blur-3xl animate-pulse-slow" style={{ animationDelay: '1.5s' }} />
      </div>

      {/* Sidebar */}
      <Sidebar
        document={document}
        activeTask={activeTask}
        onTaskSelect={setActiveTask}
        history={history}
        onHistorySelect={handleHistorySelect}
        onClearDocument={handleClearDocument}
      />

      {/* Main content */}
      <main className="flex-1 flex flex-col overflow-hidden">
        {/* Top bar */}
        <header className="flex items-center justify-between px-6 py-4 border-b border-slate-800/60 bg-slate-950/60 backdrop-blur-sm shrink-0">
          <div>
            <h2 className="text-base font-semibold text-white">
              {document ? taskLabels[activeTask.replace('-', '_')] || 'Document Assistant' : 'Get Started'}
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              {document
                ? `Analyzing: ${document.filename}`
                : 'Upload a document to begin AI analysis'}
            </p>
          </div>

          {/* Status badge */}
          {document && (
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-green-950/40 border border-green-800/40">
              <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
              <span className="text-xs text-green-400 font-medium">Document ready</span>
            </div>
          )}
        </header>

        {/* Content area */}
        <div className="flex-1 flex flex-col overflow-hidden p-4 gap-4">
          {!document ? (
            // Upload state
            <div className="flex-1 flex items-center justify-center px-8">
              <UploadZone
                onFileSelect={handleFileSelect}
                isUploading={isUploading}
                error={uploadError}
              />
            </div>
          ) : (
            // Chat + action bar
            <>
              {/* Message thread */}
              <div className="flex-1 rounded-2xl border border-slate-700/50 bg-slate-900/30 backdrop-blur-sm overflow-hidden flex flex-col">
                <ChatInterface
                  messages={messages}
                  isGenerating={isGenerating}
                />
              </div>

              {/* Action bar */}
              <div className="shrink-0">
                <ActionBar
                  activeTask={activeTask}
                  documentId={document.documentId}
                  isLoading={isGenerating}
                  onSubmit={handleTaskSubmit}
                />
              </div>
            </>
          )}
        </div>
      </main>

      {/* Toast notifications */}
      <ToastContainer toasts={toasts} onRemove={removeToast} />
    </div>
  );
};

// Helper: Build a human-readable description of what the user requested
function buildUserLabel(task: ActiveTask, data: Record<string, string | number>): string {
  switch (task) {
    case 'chat':
      return String(data.question || 'Question');
    case 'summary':
      return `Generate a ${data.length || 'medium'} summary`;
    case 'key-points':
      return `Extract top ${data.max_points || 10} key points`;
    case 'action-items':
      return 'Extract action items from document';
    case 'rewrite':
      return `Rewrite in ${data.style || 'professional'} style: "${String(data.selected_text || '').slice(0, 60)}..."`;
    case 'translate':
      return `Translate to ${data.target_language || 'Spanish'}: "${String(data.selected_text || '').slice(0, 60)}..."`;
    case 'explain':
      return `Explain: "${String(data.selected_text || '').slice(0, 80)}..."`;
    case 'interview':
      return `Generate ${data.num_questions || 10} ${data.difficulty || 'mixed'} difficulty interview questions`;
    default:
      return 'AI Request';
  }
}
