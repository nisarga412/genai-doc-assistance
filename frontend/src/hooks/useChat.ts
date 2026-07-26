/**
 * src/hooks/useChat.ts
 *
 * Custom hook managing the chat/conversation state.
 * Handles messages, history, and result generation for all AI tasks.
 */

import { useState, useCallback } from 'react';
import { generateId } from '@/lib/utils';
import type { ChatMessage, HistoryItem } from '@/types';
import { taskLabels } from '@/lib/utils';

export function useChat() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);

  /**
   * Adds a user message to the chat
   */
  const addUserMessage = useCallback((content: string, task?: string) => {
    const message: ChatMessage = {
      id: generateId(),
      role: 'user',
      content,
      timestamp: new Date(),
      task,
    };
    setMessages((prev) => [...prev, message]);
    return message.id;
  }, []);

  /**
   * Adds an AI assistant message to the chat
   */
  const addAssistantMessage = useCallback(
    (content: string, task: string): ChatMessage => {
      const message: ChatMessage = {
        id: generateId(),
        role: 'assistant',
        content,
        timestamp: new Date(),
        task,
      };
      setMessages((prev) => [...prev, message]);

      // Also add to session history
      const historyItem: HistoryItem = {
        id: generateId(),
        task,
        taskLabel: taskLabels[task] || task,
        preview: content.slice(0, 100) + (content.length > 100 ? '...' : ''),
        timestamp: new Date(),
        result: content,
      };
      setHistory((prev) => [historyItem, ...prev]); // Newest first

      return message;
    },
    []
  );

  /**
   * Clears all chat messages (not history)
   */
  const clearMessages = useCallback(() => {
    setMessages([]);
  }, []);

  /**
   * Clears session history
   */
  const clearHistory = useCallback(() => {
    setHistory([]);
  }, []);

  return {
    messages,
    history,
    isGenerating,
    setIsGenerating,
    addUserMessage,
    addAssistantMessage,
    clearMessages,
    clearHistory,
  };
}
