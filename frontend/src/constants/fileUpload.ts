/**
 * File upload validation constants for the Heritage page.
 */

/** Maximum file size in bytes (10 MB) */
export const MAX_FILE_SIZE_BYTES = 10_485_760;

/** Maximum character count for extracted PDF text */
export const MAX_TEXT_LENGTH = 50_000;

/** Maximum number of pages to extract from a PDF */
export const MAX_PDF_PAGES = 50;

/** Accepted file extensions (case-insensitive matching) */
export const ACCEPTED_EXTENSIONS = ['.pdf', '.txt', '.png', '.jpg', '.jpeg'] as const;

/** Timeout in milliseconds for image encoding operations */
export const ENCODING_TIMEOUT_MS = 5_000;
