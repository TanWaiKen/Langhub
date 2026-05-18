/**
 * Shared TypeScript interfaces for the Heritage file upload feature.
 *
 * These types define the data shapes used across the FileUploadZone component,
 * pdfExtractor, imageEncoder, and scenarioTextService modules.
 */

/** Result returned after a file has been processed (PDF extracted or image encoded). */
export interface FileProcessResult {
  type: 'pdf' | 'text' | 'image';
  fileName: string;
  fileSize: number;
  /** Extracted text content (for PDFs and .txt files). */
  extractedText?: string;
  /** Base64-encoded image data (for images). */
  base64Data?: string;
  /** MIME type of the encoded image (for images). */
  mimeType?: 'image/png' | 'image/jpeg';
}

/** Possible states of the file upload zone. */
export type UploadState = 'idle' | 'dragover' | 'processing' | 'complete' | 'error';

/** Component-level state for the heritage file upload feature. */
export interface HeritageFileState {
  uploadState: UploadState;
  fileName: string | null;
  fileSize: number | null;
  extractedText: string | null;
  imageData: { base64: string; mimeType: 'image/png' | 'image/jpeg' } | null;
  error: string | null;
}

/** A Base64-encoded image with its MIME type. */
export interface EncodedImage {
  base64: string;
  mimeType: 'image/png' | 'image/jpeg';
}
