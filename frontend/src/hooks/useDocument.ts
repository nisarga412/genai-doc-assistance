/**
 * src/hooks/useDocument.ts
 *
 * Custom hook managing the uploaded document's state.
 * WHY CUSTOM HOOKS?
 * Hooks encapsulate related state + logic together. The Dashboard page
 * just uses `const { document, uploadDocument, isUploading } = useDocument()`
 * instead of managing 5 separate useState calls itself.
 */

import { useState, useCallback } from 'react';
import { uploadDocument as uploadDocumentAPI } from '@/services/api';
import type { DocumentState } from '@/types';

export function useDocument() {
  const [document, setDocument] = useState<DocumentState | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  /**
   * Uploads a file and stores the returned document state.
   * Returns the document state on success, null on failure.
   */
  const uploadDocument = useCallback(async (file: File): Promise<DocumentState | null> => {
    setIsUploading(true);
    setUploadError(null);

    try {
      const response = await uploadDocumentAPI(file);

      const docState: DocumentState = {
        documentId: response.document_id,
        filename: response.filename,
        fileType: response.file_type,
        characterCount: response.character_count,
        wordCount: response.word_count,
        preview: response.preview,
        uploadedAt: new Date(),
      };

      setDocument(docState);
      return docState;
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Upload failed';
      setUploadError(message);
      return null;
    } finally {
      setIsUploading(false);
    }
  }, []);

  const clearDocument = useCallback(() => {
    setDocument(null);
    setUploadError(null);
  }, []);

  return {
    document,
    isUploading,
    uploadError,
    uploadDocument,
    clearDocument,
  };
}
