/**
 * src/services/api.ts
 *
 * WHY THIS FILE EXISTS:
 * Centralizes all HTTP communication with the backend in one place.
 * Components never call axios directly — they call functions from this file.
 *
 * BENEFITS:
 * - If the backend URL changes, you only update it here
 * - Error handling is consistent across all API calls
 * - Easy to add auth headers, logging, or retry logic globally
 * - Components stay clean — they just call "fetchSummary()" not HTTP details
 *
 * HOW FRONTEND COMMUNICATES WITH BACKEND:
 * 1. Component calls e.g. api.generateSummary({ document_id, length })
 * 2. api.ts uses axios to send POST request to /api/v1/summary
 * 3. Backend validates request, runs LLM, returns AIResponse JSON
 * 4. axios returns the parsed JSON to api.ts
 * 5. api.ts returns the typed response to the component
 */

import axios, { AxiosError } from 'axios';
import type {
  UploadResponse,
  AIResponse,
  ChatRequest,
  SummaryRequest,
  KeyPointsRequest,
  RewriteRequest,
  TranslateRequest,
  ExplainRequest,
  ActionItemsRequest,
  InterviewRequest,
  HealthResponse,
  APIError,
} from '@/types';

// ============================================================================
// Axios Instance Configuration
// Using an instance (not global axios) allows us to set base config once
// and override per-request if needed.
// ============================================================================

const apiClient = axios.create({
  baseURL: '/api/v1',           // Vite proxy routes /api to localhost:8000
  timeout: 90000,               // 90 seconds — LLM calls can be slow
  headers: {
    'Content-Type': 'application/json',
  },
});

// ============================================================================
// Response Interceptor — Global Error Handling
// Intercepts all responses. If there's an error, extract a clean message.
// ============================================================================

apiClient.interceptors.response.use(
  (response) => response,         // Pass successful responses through unchanged
  (error: AxiosError<APIError>) => {
    // Extract the backend's error message if available
    const message =
      error.response?.data?.detail ||
      error.message ||
      'An unexpected error occurred';
    return Promise.reject(new Error(message));
  }
);

// ============================================================================
// API Functions — One function per endpoint
// ============================================================================

/** Check if the backend API is healthy */
export const checkHealth = async (): Promise<HealthResponse> => {
  const response = await apiClient.get<HealthResponse>('/health');
  return response.data;
};

/**
 * Upload a document file.
 * Uses FormData because files can't be sent as JSON.
 * 'multipart/form-data' content type is set automatically by axios when using FormData.
 */
export const uploadDocument = async (file: File): Promise<UploadResponse> => {
  const formData = new FormData();
  formData.append('file', file);

  const response = await apiClient.post<UploadResponse>('/upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return response.data;
};

/** Send a question about the document */
export const chatWithDocument = async (data: ChatRequest): Promise<AIResponse> => {
  const response = await apiClient.post<AIResponse>('/chat', data);
  return response.data;
};

/** Generate a document summary */
export const generateSummary = async (data: SummaryRequest): Promise<AIResponse> => {
  const response = await apiClient.post<AIResponse>('/summary', data);
  return response.data;
};

/** Extract key points from the document */
export const extractKeyPoints = async (data: KeyPointsRequest): Promise<AIResponse> => {
  const response = await apiClient.post<AIResponse>('/key-points', data);
  return response.data;
};

/** Extract action items from the document */
export const extractActionItems = async (data: ActionItemsRequest): Promise<AIResponse> => {
  const response = await apiClient.post<AIResponse>('/action-items', data);
  return response.data;
};

/** Rewrite selected text in a specified style */
export const rewriteText = async (data: RewriteRequest): Promise<AIResponse> => {
  const response = await apiClient.post<AIResponse>('/rewrite', data);
  return response.data;
};

/** Translate selected text */
export const translateText = async (data: TranslateRequest): Promise<AIResponse> => {
  const response = await apiClient.post<AIResponse>('/translate', data);
  return response.data;
};

/** Explain a complex paragraph */
export const explainText = async (data: ExplainRequest): Promise<AIResponse> => {
  const response = await apiClient.post<AIResponse>('/explain', data);
  return response.data;
};

/** Generate interview questions */
export const generateInterviewQuestions = async (data: InterviewRequest): Promise<AIResponse> => {
  const response = await apiClient.post<AIResponse>('/interview-questions', data);
  return response.data;
};

export default apiClient;
