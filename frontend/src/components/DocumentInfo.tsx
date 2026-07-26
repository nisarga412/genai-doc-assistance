/**
 * src/components/DocumentInfo.tsx
 *
 * Shows metadata about the uploaded document in a compact card.
 * Displayed in the sidebar after successful upload.
 */

import React from 'react';
import { FileText, Hash, AlignLeft, Clock, Trash2 } from 'lucide-react';
import { cn, getFileIcon, formatTime } from '@/lib/utils';
import type { DocumentState } from '@/types';

interface DocumentInfoProps {
  document: DocumentState;
  onClear: () => void;
}

const StatBadge: React.FC<{ icon: React.ReactNode; label: string; value: string }> = ({
  icon,
  label,
  value,
}) => (
  <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-slate-800/60 border border-slate-700/40">
    <span className="text-primary-400/80">{icon}</span>
    <div>
      <p className="text-xs text-slate-500 leading-none mb-0.5">{label}</p>
      <p className="text-sm font-semibold text-slate-200 leading-none">{value}</p>
    </div>
  </div>
);

export const DocumentInfo: React.FC<DocumentInfoProps> = ({ document, onClear }) => {
  const fileIcon = getFileIcon(document.fileType);

  return (
    <div className="p-4 rounded-xl border border-slate-700/50 bg-slate-900/60 backdrop-blur-sm animate-slide-up">
      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-primary-900/60 border border-primary-700/40 flex items-center justify-center text-lg">
            {fileIcon}
          </div>
          <div className="min-w-0">
            <p
              className="text-sm font-semibold text-white truncate max-w-[160px]"
              title={document.filename}
            >
              {document.filename}
            </p>
            <div className="flex items-center gap-1 mt-0.5">
              <span
                className={cn(
                  'text-xs px-1.5 py-0.5 rounded font-mono font-medium uppercase tracking-wider',
                  document.fileType === 'pdf' && 'bg-red-900/40 text-red-400',
                  document.fileType === 'docx' && 'bg-blue-900/40 text-blue-400',
                  document.fileType === 'txt' && 'bg-green-900/40 text-green-400',
                )}
              >
                {document.fileType}
              </span>
            </div>
          </div>
        </div>

        <button
          onClick={onClear}
          title="Remove document"
          className="p-1.5 rounded-lg text-slate-500 hover:text-red-400 hover:bg-red-950/30 transition-all duration-200"
          id="clear-document-btn"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-2">
        <StatBadge
          icon={<Hash className="w-3.5 h-3.5" />}
          label="Characters"
          value={document.characterCount.toLocaleString()}
        />
        <StatBadge
          icon={<AlignLeft className="w-3.5 h-3.5" />}
          label="Words"
          value={document.wordCount.toLocaleString()}
        />
      </div>

      {/* Upload time */}
      <div className="mt-3 flex items-center gap-1.5 text-slate-500">
        <Clock className="w-3 h-3" />
        <span className="text-xs">Uploaded at {formatTime(document.uploadedAt)}</span>
      </div>

      {/* Preview */}
      <div className="mt-3 p-3 rounded-lg bg-slate-950/40 border border-slate-800/40">
        <p className="text-xs text-slate-500 mb-1 font-medium flex items-center gap-1">
          <FileText className="w-3 h-3" /> Preview
        </p>
        <p className="text-xs text-slate-400 leading-relaxed line-clamp-4 font-mono">
          {document.preview}
        </p>
      </div>
    </div>
  );
};
