/**
 * src/hooks/useToast.ts
 *
 * Custom hook for managing toast notifications.
 * WHY A CUSTOM HOOK?
 * Custom hooks extract stateful logic from components. Components just call
 * showToast() — they don't need to manage toast state themselves.
 * This keeps components focused on rendering, not state management.
 */

import { useState, useCallback } from 'react';
import { generateId } from '@/lib/utils';
import type { Toast, ToastType } from '@/types';

export function useToast() {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const showToast = useCallback(
    (type: ToastType, title: string, message?: string, duration = 4000) => {
      const id = generateId();
      const toast: Toast = { id, type, title, message, duration };

      setToasts((prev) => [...prev, toast]);

      // Auto-remove toast after duration
      if (duration > 0) {
        setTimeout(() => {
          setToasts((prev) => prev.filter((t) => t.id !== id));
        }, duration);
      }
    },
    []
  );

  const removeToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  return {
    toasts,
    showToast,
    removeToast,
    // Convenience methods
    success: (title: string, message?: string) => showToast('success', title, message),
    error: (title: string, message?: string) => showToast('error', title, message),
    info: (title: string, message?: string) => showToast('info', title, message),
    warning: (title: string, message?: string) => showToast('warning', title, message),
  };
}
