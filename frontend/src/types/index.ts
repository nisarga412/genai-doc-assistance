/**
 * src/types/index.ts
 *
 * WHY TYPES ARE CENTRALIZED:
 * TypeScript interfaces act as contracts between your components and services.
 * Centralizing them in one place means:
 * - No duplicate type definitions across files
 * - Easy to find and update when the API changes
 * - Auto-completion works perfectly across all files that import these types
 *
 * These types mirror the Pydantic schemas in the backend — keeping them
 * in sync ensures frontend and backend speak the same "language".
 */

// ============================================================================
// DOCUMENT TYPES
// ============================================================================

/** Returned by POST /api/v1/upload after successful file upload */
export interface UploadResponse {
  document_id: string;
  filename: string;
  file_type: 'pdf' | 'docx' | 'txt';
  character_count: number;
  word_count: number;
  preview: string;
  message: string;
}

/** Represents the current state of the uploaded document in the UI */
export interface DocumentState {
  documentId: string;
  filename: string;
  fileType: string;
  characterCount: number;
  wordCount: number;
  preview: string;
  uploadedAt: Date;
}

// ============================================================================
// AI RESPONSE TYPES
// ============================================================================

/** Unified response from all AI endpoints */
export interface AIResponse {
  success: boolean;
  result: string;
  task: string;
  document_id: string;
  model_used: string | null;
}

/** Health check response */
export interface HealthResponse {
  status: string;
  app_name: string;
  version: string;
  ai_provider: string;
  model: string;
}

// ============================================================================
// REQUEST TYPES — Mirror backend Pydantic schemas
// ============================================================================

export interface ChatRequest {
  document_id: string;
  question: string;
}

export interface SummaryRequest {
  document_id: string;
  length: 'short' | 'medium' | 'detailed';
}

export interface KeyPointsRequest {
  document_id: string;
  max_points: number;
}

export interface RewriteRequest {
  document_id: string;
  selected_text: string;
  style: 'professional' | 'simple' | 'academic' | 'casual';
}

export interface TranslateRequest {
  document_id: string;
  selected_text: string;
  target_language: string;
}

export interface ExplainRequest {
  document_id: string;
  selected_text: string;
}

export interface ActionItemsRequest {
  document_id: string;
}

export interface InterviewRequest {
  document_id: string;
  num_questions: number;
  difficulty: 'easy' | 'medium' | 'hard' | 'mixed';
}

// ============================================================================
// UI STATE TYPES
// ============================================================================

/** Represents a single message in the chat interface */
export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
  task?: string; // Which AI task generated this (chat, summary, etc.)
}

/** Session history item for the sidebar */
export interface HistoryItem {
  id: string;
  task: string;
  taskLabel: string;
  preview: string;
  timestamp: Date;
  result: string;
}

/** Available AI tasks for the sidebar navigation */
export type ActiveTask =
  | 'chat'
  | 'summary'
  | 'key-points'
  | 'action-items'
  | 'rewrite'
  | 'translate'
  | 'explain'
  | 'interview';

/** Toast notification types */
export type ToastType = 'success' | 'error' | 'info' | 'warning';

export interface Toast {
  id: string;
  type: ToastType;
  title: string;
  message?: string;
  duration?: number;
}

/** Loading state for async operations */
export interface LoadingState {
  isLoading: boolean;
  task?: string;
}

// ============================================================================
// ERROR TYPES
// ============================================================================

/** API error response shape */
export interface APIError {
  detail: string;
  error_type?: string;
}
