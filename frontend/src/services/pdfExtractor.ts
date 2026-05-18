/**
 * PDF Extractor Service
 * Extracts text content from uploaded PDF files using pdfjs-dist.
 * Iterates pages (up to 50), concatenates text, and returns the first 50,000 characters.
 * Throws typed errors for corrupt, password-protected, or unreadable PDFs.
 */

import { getDocument, GlobalWorkerOptions } from 'pdfjs-dist';
import type { TextItem } from 'pdfjs-dist/types/src/display/api';
import { MAX_PDF_PAGES, MAX_TEXT_LENGTH } from '../constants/fileUpload';

// Configure the pdfjs-dist worker for Vite bundling.
// Use the bundled worker from pdfjs-dist via a direct import URL that Vite can resolve.
GlobalWorkerOptions.workerSrc = new URL(
  'pdfjs-dist/build/pdf.worker.min.mjs',
  import.meta.url
).toString();

/**
 * Extract text content from a PDF file.
 *
 * - Loads the PDF from an ArrayBuffer
 * - Iterates all pages up to MAX_PDF_PAGES (50)
 * - Concatenates text content from each page
 * - Returns the first MAX_TEXT_LENGTH (50,000) characters
 *
 * @throws Error if the PDF is corrupted, password-protected, unreadable, or contains no text
 */
export async function extractTextFromPdf(file: File): Promise<string> {
  const arrayBuffer = await file.arrayBuffer();

  let pdf;
  try {
    const loadingTask = getDocument({ data: arrayBuffer });
    pdf = await loadingTask.promise;
  } catch (error: unknown) {
    // pdfjs-dist throws various exceptions for invalid/password-protected PDFs.
    // InvalidPDFException, PasswordException, and other errors all indicate
    // the PDF cannot be processed.
    const message =
      error instanceof Error ? error.message.toLowerCase() : '';
    if (message.includes('password')) {
      throw new Error(
        'This PDF could not be processed. It may be corrupted or password-protected.'
      );
    }
    throw new Error(
      'This PDF could not be processed. It may be corrupted or password-protected.'
    );
  }

  const numPages = Math.min(pdf.numPages, MAX_PDF_PAGES);
  let fullText = '';

  for (let i = 1; i <= numPages; i++) {
    try {
      const page = await pdf.getPage(i);
      const textContent = await page.getTextContent();
      const pageText = textContent.items
        .filter((item): item is TextItem => 'str' in item)
        .map((item) => item.str)
        .join(' ');
      fullText += pageText + '\n';
    } catch {
      // Skip pages that fail to extract but continue with others
      continue;
    }
  }

  // Trim whitespace and check if any text was extracted
  const trimmedText = fullText.trim();

  if (trimmedText.length === 0) {
    throw new Error(
      'No readable text was found in this document. Try uploading an image instead.'
    );
  }

  // Return first MAX_TEXT_LENGTH characters
  return trimmedText.slice(0, MAX_TEXT_LENGTH);
}
