/**
 * src/components/ResultPanel.tsx
 *
 * Displays AI-generated results with:
 * - Markdown rendering
 * - Copy to clipboard
 * - Download as file
 * - Model attribution badge
 */

import React, { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Copy, Check, Download, Bot, Sparkles } from 'lucide-react';
import { cn, downloadAsFile, taskLabels } from '@/lib/utils';

interface ResultPanelProps {
  result: string;
  task: string;
  modelUsed?: string | null;
  documentFilename?: string;
}

export const ResultPanel: React.FC<ResultPanelProps> = ({
  result,
  task,
  modelUsed,
  documentFilename,
}) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(result);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback for older browsers
      const textArea = document.createElement('textarea');
      textArea.value = result;
      document.body.appendChild(textArea);
      textArea.select();
      document.execCommand('copy');
      document.body.removeChild(textArea);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleDownload = () => {
    const baseName = documentFilename?.split('.')[0] || 'document';
    const taskName = taskLabels[task] || task;
    const filename = `${baseName}_${taskName.replace(/\s+/g, '_')}.txt`;
    downloadAsFile(result, filename);
  };

  const taskLabel = taskLabels[task] || task;

  return (
    <div className="rounded-2xl border border-slate-700/50 bg-slate-900/60 backdrop-blur-sm overflow-hidden animate-slide-up">
      {/* Header */}
      <div className="flex items-center justify-between px-5 py-3.5 border-b border-slate-800/60 bg-slate-950/40">
        <div className="flex items-center gap-2.5">
          <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-primary-600 to-purple-600 flex items-center justify-center">
            <Sparkles className="w-3.5 h-3.5 text-white" />
          </div>
          <div>
            <span className="text-sm font-semibold text-white">{taskLabel}</span>
            {modelUsed && (
              <div className="flex items-center gap-1 mt-0.5">
                <Bot className="w-2.5 h-2.5 text-slate-500" />
                <span className="text-xs text-slate-500 font-mono">{modelUsed}</span>
              </div>
            )}
          </div>
        </div>

        {/* Action buttons */}
        <div className="flex items-center gap-2">
          <button
            onClick={handleCopy}
            id="copy-result-btn"
            className={cn(
              'flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium',
              'border transition-all duration-200',
              copied
                ? 'bg-green-900/40 border-green-700/40 text-green-400'
                : 'bg-slate-800/60 border-slate-700/40 text-slate-300 hover:bg-slate-700/60 hover:text-white'
            )}
            title="Copy to clipboard"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5" />
                Copied!
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                Copy
              </>
            )}
          </button>

          <button
            onClick={handleDownload}
            id="download-result-btn"
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border border-slate-700/40 bg-slate-800/60 text-slate-300 hover:bg-slate-700/60 hover:text-white transition-all duration-200"
            title="Download as text file"
          >
            <Download className="w-3.5 h-3.5" />
            Export
          </button>
        </div>
      </div>

      {/* Markdown Content */}
      <div className="p-6 max-h-[60vh] overflow-y-auto scrollbar-thin">
        <div className="prose prose-invert prose-sm max-w-none
          prose-headings:text-white prose-headings:font-semibold
          prose-h1:text-xl prose-h2:text-lg prose-h3:text-base
          prose-p:text-slate-300 prose-p:leading-relaxed
          prose-strong:text-white prose-strong:font-semibold
          prose-em:text-slate-400
          prose-code:text-primary-300 prose-code:bg-slate-800/60 prose-code:px-1.5 prose-code:py-0.5 prose-code:rounded prose-code:font-mono prose-code:text-xs
          prose-pre:bg-slate-800/60 prose-pre:border prose-pre:border-slate-700/40 prose-pre:rounded-xl
          prose-blockquote:border-primary-700 prose-blockquote:text-slate-400
          prose-ul:text-slate-300 prose-ol:text-slate-300
          prose-li:text-slate-300 prose-li:marker:text-primary-500
          prose-a:text-primary-400 prose-a:no-underline hover:prose-a:underline
          prose-hr:border-slate-700
          prose-table:border-collapse
          prose-th:text-slate-200 prose-th:bg-slate-800/60 prose-th:px-4 prose-th:py-2
          prose-td:text-slate-300 prose-td:px-4 prose-td:py-2 prose-td:border-b prose-td:border-slate-800
        ">
          <ReactMarkdown remarkPlugins={[remarkGfm]}>
            {result}
          </ReactMarkdown>
        </div>
      </div>
    </div>
  );
};
