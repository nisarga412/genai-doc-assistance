/**
 * src/components/LoadingSpinner.tsx
 *
 * Reusable loading indicators for async operations.
 */

import React from 'react';
import { cn } from '@/lib/utils';

interface LoadingSpinnerProps {
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const sizeClasses = {
  sm: 'w-4 h-4 border-2',
  md: 'w-6 h-6 border-2',
  lg: 'w-10 h-10 border-3',
};

export const LoadingSpinner: React.FC<LoadingSpinnerProps> = ({
  size = 'md',
  className,
}) => (
  <div
    className={cn(
      'rounded-full border-transparent border-t-primary-500 border-r-primary-400 animate-spin',
      sizeClasses[size],
      className
    )}
    role="status"
    aria-label="Loading"
  />
);

/**
 * Full-width loading state with pulsing dots and a message
 */
interface AILoadingProps {
  message?: string;
}

export const AILoadingIndicator: React.FC<AILoadingProps> = ({
  message = 'AI is thinking...',
}) => (
  <div className="flex items-center gap-3 p-4 rounded-xl bg-primary-950/40 border border-primary-800/30 animate-fade-in">
    {/* Animated dots */}
    <div className="flex gap-1">
      {[0, 1, 2].map((i) => (
        <span
          key={i}
          className="w-2 h-2 rounded-full bg-primary-400"
          style={{
            animation: `bounce 1.2s ease-in-out ${i * 0.2}s infinite`,
          }}
        />
      ))}
    </div>
    <span className="text-sm text-primary-300 font-medium">{message}</span>
  </div>
);

/**
 * Skeleton loading block for content placeholders
 */
export const SkeletonBlock: React.FC<{ lines?: number }> = ({ lines = 3 }) => (
  <div className="space-y-2 animate-pulse">
    {Array.from({ length: lines }).map((_, i) => (
      <div
        key={i}
        className="h-4 rounded bg-slate-800"
        style={{ width: `${Math.random() * 30 + 60}%` }}
      />
    ))}
  </div>
);
