/**
 * src/components/ToastContainer.tsx
 *
 * Displays toast notifications in the top-right corner.
 * Each toast auto-dismisses and supports manual close.
 */

import React from 'react';
import { CheckCircle, XCircle, AlertCircle, Info, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { Toast } from '@/types';

interface ToastContainerProps {
  toasts: Toast[];
  onRemove: (id: string) => void;
}

const toastConfig = {
  success: {
    icon: CheckCircle,
    containerClass: 'border-green-500/30 bg-green-950/80',
    iconClass: 'text-green-400',
    titleClass: 'text-green-300',
  },
  error: {
    icon: XCircle,
    containerClass: 'border-red-500/30 bg-red-950/80',
    iconClass: 'text-red-400',
    titleClass: 'text-red-300',
  },
  warning: {
    icon: AlertCircle,
    containerClass: 'border-yellow-500/30 bg-yellow-950/80',
    iconClass: 'text-yellow-400',
    titleClass: 'text-yellow-300',
  },
  info: {
    icon: Info,
    containerClass: 'border-blue-500/30 bg-blue-950/80',
    iconClass: 'text-blue-400',
    titleClass: 'text-blue-300',
  },
};

const ToastItem: React.FC<{ toast: Toast; onRemove: (id: string) => void }> = ({
  toast,
  onRemove,
}) => {
  const config = toastConfig[toast.type];
  const Icon = config.icon;

  return (
    <div
      className={cn(
        'flex items-start gap-3 p-4 rounded-xl border backdrop-blur-md',
        'shadow-glass min-w-[300px] max-w-[400px]',
        'animate-slide-in-right',
        config.containerClass
      )}
    >
      <Icon className={cn('w-5 h-5 mt-0.5 shrink-0', config.iconClass)} />
      <div className="flex-1 min-w-0">
        <p className={cn('font-semibold text-sm', config.titleClass)}>{toast.title}</p>
        {toast.message && (
          <p className="text-xs text-slate-400 mt-0.5 leading-relaxed">{toast.message}</p>
        )}
      </div>
      <button
        onClick={() => onRemove(toast.id)}
        className="text-slate-500 hover:text-slate-300 transition-colors shrink-0 mt-0.5"
        aria-label="Dismiss notification"
      >
        <X className="w-4 h-4" />
      </button>
    </div>
  );
};

export const ToastContainer: React.FC<ToastContainerProps> = ({ toasts, onRemove }) => {
  if (toasts.length === 0) return null;

  return (
    <div
      className="fixed top-4 right-4 z-50 flex flex-col gap-2"
      role="region"
      aria-label="Notifications"
    >
      {toasts.map((toast) => (
        <ToastItem key={toast.id} toast={toast} onRemove={onRemove} />
      ))}
    </div>
  );
};
