/**
 * src/lib/utils.ts
 *
 * WHY THIS FILE EXISTS:
 * Utility functions used across multiple components.
 * Keeps components clean by extracting common logic.
 */

import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

/**
 * Merges Tailwind CSS classes intelligently.
 * clsx handles conditional classes, twMerge handles Tailwind conflicts.
 *
 * Example: cn('px-4 px-2') → 'px-2' (resolves conflict, last wins)
 * Example: cn('text-red-500', isError && 'text-red-700') → conditional class
 */
export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}

/**
 * Formats a Date to a human-readable string.
 * Example: "2:35 PM"
 */
export function formatTime(date: Date): string {
  return date.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
  });
}

/**
 * Formats a file size in bytes to a human-readable string.
 * Example: formatFileSize(1024 * 1024) → "1.0 MB"
 */
export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

/**
 * Truncates a string to a maximum length with an ellipsis.
 */
export function truncate(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text;
  return text.slice(0, maxLength) + '...';
}

/**
 * Generates a random unique ID for UI elements.
 */
export function generateId(): string {
  return Math.random().toString(36).substring(2, 11);
}

/**
 * Downloads text content as a file in the browser.
 * Creates a temporary anchor element and triggers a click.
 */
export function downloadAsFile(content: string, filename: string, mimeType = 'text/plain'): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

/**
 * Maps task names to human-readable labels.
 */
export const taskLabels: Record<string, string> = {
  chat: 'Q&A',
  summary: 'Summary',
  key_points: 'Key Points',
  action_items: 'Action Items',
  rewrite: 'Rewrite',
  translate: 'Translation',
  explain: 'Explanation',
  interview_questions: 'Interview Questions',
};

/**
 * Maps file extensions to display icons (emoji shortcuts).
 */
export function getFileIcon(fileType: string): string {
  const icons: Record<string, string> = {
    pdf: '📄',
    docx: '📝',
    txt: '📃',
  };
  return icons[fileType] || '📁';
}
