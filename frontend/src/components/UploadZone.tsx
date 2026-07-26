/**
 * src/components/UploadZone.tsx
 *
 * Drag-and-drop file upload area using react-dropzone.
 * Handles file validation on the frontend before sending to backend.
 */

import React, { useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { Upload, FileText, AlertCircle, Sparkles } from 'lucide-react';
import { cn, formatFileSize } from '@/lib/utils';
import { LoadingSpinner } from './LoadingSpinner';

interface UploadZoneProps {
  onFileSelect: (file: File) => void;
  isUploading: boolean;
  error?: string | null;
}

const ACCEPTED_TYPES = {
  'application/pdf': ['.pdf'],
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx'],
  'text/plain': ['.txt'],
};

const MAX_SIZE = 10 * 1024 * 1024; // 10 MB

export const UploadZone: React.FC<UploadZoneProps> = ({
  onFileSelect,
  isUploading,
  error,
}) => {
  const onDrop = useCallback(
    (acceptedFiles: File[]) => {
      if (acceptedFiles.length > 0) {
        onFileSelect(acceptedFiles[0]);
      }
    },
    [onFileSelect]
  );

  const { getRootProps, getInputProps, isDragActive, isDragReject, fileRejections } =
    useDropzone({
      onDrop,
      accept: ACCEPTED_TYPES,
      maxSize: MAX_SIZE,
      multiple: false,
      disabled: isUploading,
    });

  const rejectionMessage = fileRejections[0]?.errors[0]?.message;

  return (
    <div className="w-full max-w-2xl mx-auto animate-fade-in">
      {/* Header */}
      <div className="text-center mb-8">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-primary-900/50 border border-primary-700/50 mb-4 animate-bounce-gentle">
          <Sparkles className="w-8 h-8 text-primary-400" />
        </div>
        <h1 className="text-3xl font-bold text-white mb-2 tracking-tight">
          GenAI Document Assistant
        </h1>
        <p className="text-slate-400 text-base">
          Upload a document and unlock AI-powered insights in seconds
        </p>
      </div>

      {/* Drop Zone */}
      <div
        {...getRootProps()}
        id="upload-dropzone"
        className={cn(
          'relative cursor-pointer rounded-2xl border-2 border-dashed p-12 text-center',
          'transition-all duration-300 ease-in-out group',
          // Base state
          'border-slate-700 bg-slate-900/40 hover:border-primary-600/60 hover:bg-primary-950/30',
          // Drag active state
          isDragActive && !isDragReject && 'border-primary-500 bg-primary-950/50 scale-[1.01] shadow-glow',
          // Drag reject state
          isDragReject && 'border-red-500/60 bg-red-950/20',
          // Uploading state
          isUploading && 'cursor-not-allowed opacity-70 pointer-events-none',
        )}
      >
        <input {...getInputProps()} id="file-input" />

        {/* Animated background gradient on hover/drag */}
        <div className={cn(
          'absolute inset-0 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-500',
          'bg-gradient-to-br from-primary-900/20 via-transparent to-purple-900/20',
          isDragActive && 'opacity-100'
        )} />

        <div className="relative z-10">
          {isUploading ? (
            <div className="flex flex-col items-center gap-4">
              <LoadingSpinner size="lg" />
              <div>
                <p className="text-white font-semibold text-lg">Processing document...</p>
                <p className="text-slate-400 text-sm mt-1">Extracting text and preparing for AI analysis</p>
              </div>
            </div>
          ) : isDragActive && !isDragReject ? (
            <div className="flex flex-col items-center gap-4">
              <div className="w-16 h-16 rounded-2xl bg-primary-500/20 border border-primary-500/40 flex items-center justify-center animate-bounce-gentle">
                <Upload className="w-8 h-8 text-primary-400" />
              </div>
              <p className="text-primary-300 font-semibold text-xl">Drop it here!</p>
            </div>
          ) : isDragReject ? (
            <div className="flex flex-col items-center gap-4">
              <AlertCircle className="w-14 h-14 text-red-400" />
              <p className="text-red-400 font-semibold text-lg">Unsupported file type</p>
            </div>
          ) : (
            <div className="flex flex-col items-center gap-5">
              <div className="w-16 h-16 rounded-2xl bg-slate-800/80 border border-slate-700 flex items-center justify-center group-hover:border-primary-600/50 group-hover:bg-primary-900/30 transition-all duration-300">
                <Upload className="w-8 h-8 text-slate-400 group-hover:text-primary-400 transition-colors duration-300" />
              </div>

              <div>
                <p className="text-white font-semibold text-xl mb-1">
                  Drop your document here
                </p>
                <p className="text-slate-400 text-sm">
                  or{' '}
                  <span className="text-primary-400 font-medium hover:text-primary-300 cursor-pointer underline decoration-dashed underline-offset-4">
                    click to browse files
                  </span>
                </p>
              </div>

              {/* Supported formats */}
              <div className="flex items-center gap-4 pt-2">
                {['PDF', 'DOCX', 'TXT'].map((fmt) => (
                  <div
                    key={fmt}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800/60 border border-slate-700/60"
                  >
                    <FileText className="w-3.5 h-3.5 text-slate-400" />
                    <span className="text-xs font-mono font-medium text-slate-300">.{fmt.toLowerCase()}</span>
                  </div>
                ))}
              </div>

              <p className="text-slate-500 text-xs">Maximum file size: 10 MB</p>
            </div>
          )}
        </div>
      </div>

      {/* Error Messages */}
      {(error || rejectionMessage) && (
        <div className="mt-4 flex items-start gap-3 p-4 rounded-xl bg-red-950/40 border border-red-800/40 animate-fade-in">
          <AlertCircle className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />
          <div>
            <p className="text-red-300 font-medium text-sm">Upload failed</p>
            <p className="text-red-400/80 text-xs mt-0.5">
              {error || rejectionMessage}
            </p>
          </div>
        </div>
      )}

      {/* Size limit info */}
      <p className="text-center text-slate-600 text-xs mt-4">
        {formatFileSize(MAX_SIZE)} maximum · PDF, DOCX, TXT supported
      </p>
    </div>
  );
};
