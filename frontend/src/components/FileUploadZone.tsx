/**
 * FileUploadZone Component
 *
 * A self-contained file upload zone with drag-and-drop and file picker support.
 * Accepts .pdf, .png, .jpg files up to 10 MB. Processes PDFs via text extraction
 * and images via Base64 encoding. Manages its own upload state lifecycle.
 *
 * Requirements: 1.1, 1.2, 1.3, 1.4, 1.5, 1.6, 1.7, 3.6, 4.4
 */

import { useState, useRef, useCallback } from 'react';
import { Upload, X, FileText, Image, Loader2, AlertCircle } from 'lucide-react';
import { validateFile } from '../utils/fileValidation';
import { extractTextFromPdf } from '../services/pdfExtractor';
import { encodeImageToBase64 } from '../services/imageEncoder';
import { MAX_TEXT_LENGTH } from '../constants/fileUpload';
import type { FileProcessResult, UploadState } from '../types/fileUpload';

interface FileUploadZoneProps {
  onFileProcessed: (result: FileProcessResult) => void;
  onFileRemoved: () => void;
  disabled?: boolean;
}

/**
 * Format file size in human-readable form.
 */
function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

/**
 * Determine if a file is a PDF based on its extension.
 */
function isPdf(fileName: string): boolean {
  return fileName.toLowerCase().endsWith('.pdf');
}

/**
 * Determine if a file is a plain text file based on its extension.
 */
function isTxt(fileName: string): boolean {
  return fileName.toLowerCase().endsWith('.txt');
}

/**
 * Determine if a file is a text-based document (PDF or TXT).
 */
function isTextFile(fileName: string): boolean {
  return isPdf(fileName) || isTxt(fileName);
}

export default function FileUploadZone({
  onFileProcessed,
  onFileRemoved,
  disabled = false,
}: FileUploadZoneProps) {
  const [uploadState, setUploadState] = useState<UploadState>('idle');
  const [fileName, setFileName] = useState<string | null>(null);
  const [fileSize, setFileSize] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  /**
   * Process a validated file — either extract PDF text or encode image to Base64.
   */
  const processFile = useCallback(
    async (file: File) => {
      setUploadState('processing');
      setError(null);
      setFileName(file.name);
      setFileSize(file.size);

      try {
        let result: FileProcessResult;

        if (isPdf(file.name)) {
          const extractedText = await extractTextFromPdf(file);
          result = {
            type: 'pdf',
            fileName: file.name,
            fileSize: file.size,
            extractedText,
          };
        } else if (isTxt(file.name)) {
          const rawText = await file.text();
          const extractedText = rawText.slice(0, MAX_TEXT_LENGTH);
          result = {
            type: 'text',
            fileName: file.name,
            fileSize: file.size,
            extractedText,
          };
        } else {
          const encoded = await encodeImageToBase64(file);
          result = {
            type: 'image',
            fileName: file.name,
            fileSize: file.size,
            base64Data: encoded.base64,
            mimeType: encoded.mimeType,
          };
        }

        setUploadState('complete');
        onFileProcessed(result);
      } catch (err: unknown) {
        const message =
          err instanceof Error
            ? err.message
            : 'The file could not be processed. Please try again.';

        // Requirement 3.4: Preserve previous extracted text when a new PDF fails
        setUploadState('error');
        setError(message);
        setFileName(null);
        setFileSize(null);
      }
    },
    [onFileProcessed]
  );

  /**
   * Handle a file from either drop or file picker.
   * Validates and then processes the file.
   */
  const handleFile = useCallback(
    (file: File) => {
      if (disabled) return;

      const validation = validateFile(file);
      if (!validation.valid) {
        setUploadState('error');
        setError(validation.error ?? 'Invalid file.');
        return;
      }

      // Clear any previous error on valid file
      setError(null);
      processFile(file);
    },
    [disabled, processFile]
  );

  // --- Drag-and-drop handlers ---

  const handleDragOver = useCallback(
    (e: React.DragEvent<HTMLDivElement>) => {
      e.preventDefault();
      e.stopPropagation();
      if (!disabled && uploadState !== 'processing') {
        setUploadState('dragover');
      }
    },
    [disabled, uploadState]
  );

  const handleDragLeave = useCallback(
    (e: React.DragEvent<HTMLDivElement>) => {
      e.preventDefault();
      e.stopPropagation();
      if (uploadState === 'dragover') {
        setUploadState('idle');
      }
    },
    [uploadState]
  );

  const handleDrop = useCallback(
    (e: React.DragEvent<HTMLDivElement>) => {
      e.preventDefault();
      e.stopPropagation();

      if (disabled || uploadState === 'processing') return;

      setUploadState('idle');

      const files = e.dataTransfer.files;
      if (files.length > 0) {
        handleFile(files[0]);
      }
    },
    [disabled, uploadState, handleFile]
  );

  // --- File picker handler ---

  const handleFileInputChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const files = e.target.files;
      if (files && files.length > 0) {
        handleFile(files[0]);
      }
      // Reset input so the same file can be re-selected
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    },
    [handleFile]
  );

  const openFilePicker = useCallback(() => {
    if (disabled || uploadState === 'processing') return;
    fileInputRef.current?.click();
  }, [disabled, uploadState]);

  // --- Remove file handler ---

  const handleRemove = useCallback(() => {
    setUploadState('idle');
    setFileName(null);
    setFileSize(null);
    setError(null);
    onFileRemoved();
  }, [onFileRemoved]);

  // --- Keyboard handler for the drop zone ---

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLDivElement>) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openFilePicker();
      }
    },
    [openFilePicker]
  );

  // --- Render helpers ---

  const isIdle = uploadState === 'idle' || uploadState === 'dragover';
  const isProcessing = uploadState === 'processing';
  const isComplete = uploadState === 'complete';
  const isError = uploadState === 'error';

  const dropZoneClasses = [
    'relative rounded-xl border border-dashed p-6 transition-all duration-200 backdrop-blur-[8px]',
    'focus:outline-none focus:ring-2 focus:ring-primary/50 focus:ring-offset-0',
    disabled
      ? 'border-outline-variant/20 bg-surface-dim/30 cursor-not-allowed opacity-50'
      : uploadState === 'dragover'
        ? 'border-primary bg-primary/10 shadow-[0_0_15px_rgba(226,114,91,0.15)]'
        : isError
          ? 'border-red-400/40 bg-red-500/5'
          : isComplete
            ? 'border-green-400/40 bg-green-500/5'
            : 'border-outline-variant/30 bg-surface-dim/40 hover:border-primary-container/50 hover:bg-surface-dim/60 cursor-pointer',
  ].join(' ');

  return (
    <div className="w-full">
      {/* Hidden file input */}
      <input
        ref={fileInputRef}
        type="file"
        accept=".pdf,.txt,.png,.jpg,.jpeg"
        className="hidden"
        onChange={handleFileInputChange}
        disabled={disabled}
        tabIndex={-1}
      />

      {/* Drop zone */}
      <div
        role="button"
        tabIndex={disabled ? -1 : 0}
        aria-label="File upload area. Accepted file types: .pdf, .txt, .png, .jpg"
        aria-disabled={disabled}
        className={dropZoneClasses}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={isIdle && !disabled ? openFilePicker : undefined}
        onKeyDown={handleKeyDown}
      >
        {/* Idle state */}
        {isIdle && !isComplete && !isProcessing && (
          <div className="flex flex-col items-center gap-2 text-center">
            <Upload className="h-7 w-7 text-on-surface-variant/60" />
            <p className="text-sm text-on-surface-variant">
              Drag & drop a file here, or{' '}
              <button
                type="button"
                className="font-medium text-primary hover:text-primary/80 underline underline-offset-2"
                onClick={(e) => {
                  e.stopPropagation();
                  openFilePicker();
                }}
                disabled={disabled}
              >
                browse
              </button>
            </p>
            <p className="text-xs text-on-surface-variant/50">
              PDF, TXT, PNG, or JPG up to 10 MB
            </p>
          </div>
        )}

        {/* Processing state */}
        {isProcessing && (
          <div className="flex flex-col items-center gap-2 text-center">
            <Loader2 className="h-7 w-7 text-primary animate-spin" />
            <p className="text-sm text-on-surface-variant">Processing file...</p>
          </div>
        )}

        {/* Complete state */}
        {isComplete && fileName && fileSize !== null && (
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              {isTextFile(fileName) ? (
                <FileText className="h-5 w-5 text-primary shrink-0" />
              ) : (
                <Image className="h-5 w-5 text-secondary shrink-0" />
              )}
              <div className="min-w-0">
                <p className="text-sm font-medium text-on-surface truncate">
                  {fileName}
                </p>
                <p className="text-xs text-on-surface-variant/60">
                  {formatFileSize(fileSize)}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                handleRemove();
              }}
              className="p-1.5 rounded-full hover:bg-white/10 transition-colors focus:outline-none focus:ring-2 focus:ring-primary/50"
              aria-label={`Remove file ${fileName}`}
            >
              <X className="h-4 w-4 text-on-surface-variant" />
            </button>
          </div>
        )}

        {/* Error state with no completed file */}
        {isError && !fileName && (
          <div className="flex flex-col items-center gap-2 text-center">
            <Upload className="h-7 w-7 text-on-surface-variant/60" />
            <p className="text-sm text-on-surface-variant">
              Drag & drop a file here, or{' '}
              <button
                type="button"
                className="font-medium text-primary hover:text-primary/80 underline underline-offset-2"
                onClick={(e) => {
                  e.stopPropagation();
                  openFilePicker();
                }}
                disabled={disabled}
              >
                browse
              </button>
            </p>
            <p className="text-xs text-on-surface-variant/50">
              PDF, TXT, PNG, or JPG up to 10 MB
            </p>
          </div>
        )}
      </div>

      {/* Inline error message */}
      {error && (
        <div
          className="flex items-center gap-2 mt-2 text-sm text-red-400"
          role="alert"
          aria-live="assertive"
        >
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Accessible live regions */}
      <div aria-live="polite" className="sr-only">
        {isProcessing && 'Processing file, please wait.'}
        {isComplete && fileName && fileSize !== null &&
          `File uploaded: ${fileName}, ${formatFileSize(fileSize)}`}
      </div>
    </div>
  );
}
