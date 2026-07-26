/**
 * src/components/ActionBar.tsx
 *
 * Dynamic control panel that changes based on the active task.
 * Each task shows its specific input fields and options.
 * Houses all the task-specific form logic.
 */

import React, { useState } from 'react';
import {
  Send,
  Wand2,
  FileText,
  ListChecks,
  CheckSquare,
  PenLine,
  Languages,
  Lightbulb,
  BookOpen,
  ChevronDown,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { LoadingSpinner } from './LoadingSpinner';
import type { ActiveTask } from '@/types';

interface ActionBarProps {
  activeTask: ActiveTask;
  documentId: string;
  isLoading: boolean;
  onSubmit: (data: Record<string, string | number>) => void;
}

const taskIcons: Record<ActiveTask, React.ReactNode> = {
  chat: <Send className="w-4 h-4" />,
  summary: <FileText className="w-4 h-4" />,
  'key-points': <ListChecks className="w-4 h-4" />,
  'action-items': <CheckSquare className="w-4 h-4" />,
  rewrite: <PenLine className="w-4 h-4" />,
  translate: <Languages className="w-4 h-4" />,
  explain: <Lightbulb className="w-4 h-4" />,
  interview: <BookOpen className="w-4 h-4" />,
};

const LANGUAGES = [
  'Spanish', 'French', 'German', 'Italian', 'Portuguese',
  'Hindi', 'Arabic', 'Chinese (Simplified)', 'Japanese',
  'Korean', 'Russian', 'Dutch', 'Turkish',
];

const SelectField: React.FC<{
  id: string;
  label: string;
  value: string;
  onChange: (v: string) => void;
  options: { value: string; label: string }[];
}> = ({ id, label, value, onChange, options }) => (
  <div className="flex flex-col gap-1.5">
    <label htmlFor={id} className="text-xs font-medium text-slate-400">
      {label}
    </label>
    <div className="relative">
      <select
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full appearance-none bg-slate-800/60 border border-slate-700/60 text-slate-200 text-sm rounded-xl px-3 py-2.5 pr-8 focus:outline-none focus:ring-2 focus:ring-primary-600/50 focus:border-primary-600/50 transition-all cursor-pointer"
      >
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
      <ChevronDown className="absolute right-2.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500 pointer-events-none" />
    </div>
  </div>
);

const TextareaField: React.FC<{
  id: string;
  label: string;
  placeholder: string;
  value: string;
  onChange: (v: string) => void;
  rows?: number;
}> = ({ id, label, placeholder, value, onChange, rows = 3 }) => (
  <div className="flex flex-col gap-1.5">
    <label htmlFor={id} className="text-xs font-medium text-slate-400">
      {label}
    </label>
    <textarea
      id={id}
      rows={rows}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      className="w-full bg-slate-800/60 border border-slate-700/60 text-slate-200 text-sm rounded-xl px-4 py-3 resize-none focus:outline-none focus:ring-2 focus:ring-primary-600/50 focus:border-primary-600/50 placeholder-slate-600 transition-all"
    />
  </div>
);

// Prompt suggestions for the chat interface
const PROMPT_SUGGESTIONS = [
  'What is the main topic of this document?',
  'What are the key conclusions?',
  'Who is the author or target audience?',
  'What evidence supports the main argument?',
  'What are the limitations mentioned?',
];

export const ActionBar: React.FC<ActionBarProps> = ({
  activeTask,
  isLoading,
  onSubmit,
}) => {
  // Form state — task-specific fields
  const [chatQuestion, setChatQuestion] = useState('');
  const [summaryLength, setSummaryLength] = useState<'short' | 'medium' | 'detailed'>('medium');
  const [maxPoints, setMaxPoints] = useState(10);
  const [selectedText, setSelectedText] = useState('');
  const [rewriteStyle, setRewriteStyle] = useState<'professional' | 'simple' | 'academic' | 'casual'>('professional');
  const [targetLanguage, setTargetLanguage] = useState('Spanish');
  const [numQuestions, setNumQuestions] = useState(10);
  const [difficulty, setDifficulty] = useState<'easy' | 'medium' | 'hard' | 'mixed'>('mixed');

  const handleSubmit = (e?: React.FormEvent) => {
    e?.preventDefault();

    const payloads: Record<ActiveTask, Record<string, string | number>> = {
      chat: { question: chatQuestion },
      summary: { length: summaryLength },
      'key-points': { max_points: maxPoints },
      'action-items': {},
      rewrite: { selected_text: selectedText, style: rewriteStyle },
      translate: { selected_text: selectedText, target_language: targetLanguage },
      explain: { selected_text: selectedText },
      interview: { num_questions: numQuestions, difficulty },
    };

    onSubmit(payloads[activeTask]);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
      handleSubmit();
    }
  };

  const renderTaskFields = () => {
    switch (activeTask) {
      case 'chat':
        return (
          <div className="flex flex-col gap-3">
            {/* Prompt suggestions */}
            <div className="flex flex-wrap gap-2">
              {PROMPT_SUGGESTIONS.map((suggestion) => (
                <button
                  key={suggestion}
                  type="button"
                  onClick={() => setChatQuestion(suggestion)}
                  className="text-xs px-3 py-1.5 rounded-full bg-slate-800/60 border border-slate-700/40 text-slate-400 hover:text-slate-200 hover:border-primary-700/40 hover:bg-primary-950/30 transition-all duration-200"
                >
                  {suggestion}
                </button>
              ))}
            </div>

            {/* Chat input */}
            <div className="flex gap-3">
              <textarea
                id="chat-question-input"
                rows={2}
                value={chatQuestion}
                onChange={(e) => setChatQuestion(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Ask anything about the document... (Ctrl+Enter to send)"
                className="flex-1 bg-slate-800/60 border border-slate-700/60 text-slate-200 text-sm rounded-xl px-4 py-3 resize-none focus:outline-none focus:ring-2 focus:ring-primary-600/50 focus:border-primary-600/50 placeholder-slate-600 transition-all"
              />
              <button
                type="submit"
                id="send-question-btn"
                disabled={isLoading || !chatQuestion.trim()}
                className={cn(
                  'px-4 rounded-xl flex flex-col items-center justify-center gap-1',
                  'bg-gradient-to-br from-primary-600 to-purple-600 text-white font-medium text-sm',
                  'hover:from-primary-500 hover:to-purple-500 transition-all duration-200 shadow-glow',
                  'disabled:opacity-50 disabled:cursor-not-allowed disabled:shadow-none shrink-0'
                )}
              >
                {isLoading ? <LoadingSpinner size="sm" /> : <Send className="w-4 h-4" />}
              </button>
            </div>
          </div>
        );

      case 'summary':
        return (
          <div className="flex items-end gap-3">
            <div className="flex-1">
              <SelectField
                id="summary-length-select"
                label="Summary Length"
                value={summaryLength}
                onChange={(v) => setSummaryLength(v as typeof summaryLength)}
                options={[
                  { value: 'short', label: 'Short (2-3 paragraphs)' },
                  { value: 'medium', label: 'Medium (4-5 paragraphs)' },
                  { value: 'detailed', label: 'Detailed (comprehensive)' },
                ]}
              />
            </div>
            <SubmitButton isLoading={isLoading} label="Generate Summary" icon={taskIcons[activeTask]} />
          </div>
        );

      case 'key-points':
        return (
          <div className="flex items-end gap-3">
            <div className="flex-1">
              <SelectField
                id="max-points-select"
                label="Maximum Key Points"
                value={String(maxPoints)}
                onChange={(v) => setMaxPoints(Number(v))}
                options={[5, 7, 10, 15, 20].map((n) => ({ value: String(n), label: `${n} points` }))}
              />
            </div>
            <SubmitButton isLoading={isLoading} label="Extract Key Points" icon={taskIcons[activeTask]} />
          </div>
        );

      case 'action-items':
        return (
          <div className="flex justify-end">
            <SubmitButton isLoading={isLoading} label="Extract Action Items" icon={taskIcons[activeTask]} />
          </div>
        );

      case 'rewrite':
        return (
          <div className="flex flex-col gap-3">
            <TextareaField
              id="rewrite-text-input"
              label="Text to Rewrite"
              placeholder="Paste the paragraph or text you want to rewrite..."
              value={selectedText}
              onChange={setSelectedText}
            />
            <div className="flex items-end gap-3">
              <div className="flex-1">
                <SelectField
                  id="rewrite-style-select"
                  label="Writing Style"
                  value={rewriteStyle}
                  onChange={(v) => setRewriteStyle(v as typeof rewriteStyle)}
                  options={[
                    { value: 'professional', label: 'Professional' },
                    { value: 'simple', label: 'Simple & Clear' },
                    { value: 'academic', label: 'Academic' },
                    { value: 'casual', label: 'Casual & Friendly' },
                  ]}
                />
              </div>
              <SubmitButton isLoading={isLoading} label="Rewrite" icon={taskIcons[activeTask]} disabled={!selectedText.trim()} />
            </div>
          </div>
        );

      case 'translate':
        return (
          <div className="flex flex-col gap-3">
            <TextareaField
              id="translate-text-input"
              label="Text to Translate"
              placeholder="Paste the text you want to translate..."
              value={selectedText}
              onChange={setSelectedText}
            />
            <div className="flex items-end gap-3">
              <div className="flex-1">
                <SelectField
                  id="target-language-select"
                  label="Target Language"
                  value={targetLanguage}
                  onChange={setTargetLanguage}
                  options={LANGUAGES.map((l) => ({ value: l, label: l }))}
                />
              </div>
              <SubmitButton isLoading={isLoading} label="Translate" icon={taskIcons[activeTask]} disabled={!selectedText.trim()} />
            </div>
          </div>
        );

      case 'explain':
        return (
          <div className="flex flex-col gap-3">
            <TextareaField
              id="explain-text-input"
              label="Difficult Text to Explain"
              placeholder="Paste the complex paragraph you want explained in simple terms..."
              value={selectedText}
              onChange={setSelectedText}
              rows={4}
            />
            <div className="flex justify-end">
              <SubmitButton isLoading={isLoading} label="Explain It" icon={taskIcons[activeTask]} disabled={!selectedText.trim()} />
            </div>
          </div>
        );

      case 'interview':
        return (
          <div className="flex items-end gap-3">
            <div className="flex-1 grid grid-cols-2 gap-3">
              <SelectField
                id="num-questions-select"
                label="Number of Questions"
                value={String(numQuestions)}
                onChange={(v) => setNumQuestions(Number(v))}
                options={[5, 7, 10, 15, 20].map((n) => ({ value: String(n), label: `${n} questions` }))}
              />
              <SelectField
                id="difficulty-select"
                label="Difficulty Level"
                value={difficulty}
                onChange={(v) => setDifficulty(v as typeof difficulty)}
                options={[
                  { value: 'easy', label: 'Easy' },
                  { value: 'medium', label: 'Medium' },
                  { value: 'hard', label: 'Hard' },
                  { value: 'mixed', label: 'Mixed' },
                ]}
              />
            </div>
            <SubmitButton isLoading={isLoading} label="Generate Questions" icon={taskIcons[activeTask]} />
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="p-5 rounded-2xl border border-slate-700/50 bg-slate-900/60 backdrop-blur-sm"
    >
      <div className="flex items-center gap-2 mb-4">
        <span className="text-primary-400">{taskIcons[activeTask]}</span>
        <Wand2 className="w-4 h-4 text-purple-400" />
        <p className="text-sm text-slate-400 font-medium">
          {activeTask === 'chat' ? 'Ask a question or choose a suggestion' : 'Configure and run AI analysis'}
        </p>
      </div>
      {renderTaskFields()}
    </form>
  );
};

// Reusable submit button used by multiple task forms
const SubmitButton: React.FC<{
  isLoading: boolean;
  label: string;
  icon: React.ReactNode;
  disabled?: boolean;
}> = ({ isLoading, label, icon, disabled }) => (
  <button
    type="submit"
    id="action-submit-btn"
    disabled={isLoading || disabled}
    className={cn(
      'flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold whitespace-nowrap',
      'bg-gradient-to-r from-primary-600 to-purple-600 text-white',
      'hover:from-primary-500 hover:to-purple-500 transition-all duration-200 shadow-glow',
      'disabled:opacity-50 disabled:cursor-not-allowed disabled:shadow-none'
    )}
  >
    {isLoading ? <LoadingSpinner size="sm" /> : icon}
    {isLoading ? 'Processing...' : label}
  </button>
);
