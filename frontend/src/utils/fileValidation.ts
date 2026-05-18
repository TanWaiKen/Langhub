import { ACCEPTED_EXTENSIONS, MAX_FILE_SIZE_BYTES } from '@/constants/fileUpload';

export interface FileValidationResult {
  valid: boolean;
  error?: string;
}

/**
 * Validates a file for upload based on extension and size constraints.
 *
 * - Extension check is case-insensitive against ACCEPTED_EXTENSIONS.
 * - If extension is invalid, the extension error is returned regardless of size (requirement 2.4).
 * - If extension is valid but size exceeds MAX_FILE_SIZE_BYTES, the size error is returned.
 * - If both checks pass, returns valid with no error (requirement 2.5).
 */
export function validateFile(file: File): FileValidationResult {
  const fileName = file.name;
  const extensionMatch = fileName.match(/\.[^.]+$/);
  const extension = extensionMatch ? extensionMatch[0].toLowerCase() : '';

  const hasValidExtension = (ACCEPTED_EXTENSIONS as readonly string[]).includes(extension);

  if (!hasValidExtension) {
    return {
      valid: false,
      error: 'Unsupported file type. Please upload a .pdf, .txt, .png, or .jpg file.',
    };
  }

  if (file.size > MAX_FILE_SIZE_BYTES) {
    return {
      valid: false,
      error: 'File is too large. Maximum file size is 10 MB.',
    };
  }

  return { valid: true };
}
