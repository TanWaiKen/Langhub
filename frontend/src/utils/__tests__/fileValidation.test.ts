import { describe, it, expect } from 'vitest';
import { validateFile } from '../fileValidation';
import { MAX_FILE_SIZE_BYTES } from '@/constants/fileUpload';

function createMockFile(name: string, size: number): File {
  const content = new Uint8Array(Math.min(size, 1024));
  const blob = new Blob([content]);
  Object.defineProperty(blob, 'size', { value: size });
  Object.defineProperty(blob, 'name', { value: name });
  return blob as File;
}

describe('validateFile', () => {
  describe('valid files', () => {
    it('accepts a .pdf file within size limit', () => {
      const file = createMockFile('document.pdf', 1024);
      const result = validateFile(file);
      expect(result.valid).toBe(true);
      expect(result.error).toBeUndefined();
    });

    it('accepts a .png file within size limit', () => {
      const file = createMockFile('image.png', 5_000_000);
      const result = validateFile(file);
      expect(result.valid).toBe(true);
      expect(result.error).toBeUndefined();
    });

    it('accepts a .jpg file within size limit', () => {
      const file = createMockFile('photo.jpg', 8_000_000);
      const result = validateFile(file);
      expect(result.valid).toBe(true);
      expect(result.error).toBeUndefined();
    });

    it('accepts a .txt file within size limit', () => {
      const file = createMockFile('notes.txt', 1024);
      const result = validateFile(file);
      expect(result.valid).toBe(true);
      expect(result.error).toBeUndefined();
    });

    it('accepts a .jpeg file within size limit', () => {
      const file = createMockFile('photo.jpeg', 2_000_000);
      const result = validateFile(file);
      expect(result.valid).toBe(true);
      expect(result.error).toBeUndefined();
    });

    it('accepts files with uppercase extensions (case-insensitive)', () => {
      const file = createMockFile('DOCUMENT.PDF', 1024);
      const result = validateFile(file);
      expect(result.valid).toBe(true);
      expect(result.error).toBeUndefined();
    });

    it('accepts files with mixed-case extensions', () => {
      const file = createMockFile('image.Png', 1024);
      const result = validateFile(file);
      expect(result.valid).toBe(true);
      expect(result.error).toBeUndefined();
    });

    it('accepts a file exactly at the 10 MB limit', () => {
      const file = createMockFile('exact.pdf', MAX_FILE_SIZE_BYTES);
      const result = validateFile(file);
      expect(result.valid).toBe(true);
      expect(result.error).toBeUndefined();
    });
  });

  describe('invalid extension', () => {
    it('rejects a .doc file', () => {
      const file = createMockFile('document.doc', 1024);
      const result = validateFile(file);
      expect(result.valid).toBe(false);
      expect(result.error).toBe('Unsupported file type. Please upload a .pdf, .txt, .png, or .jpg file.');
    });

    it('rejects a .xml file', () => {
      const file = createMockFile('data.xml', 1024);
      const result = validateFile(file);
      expect(result.valid).toBe(false);
      expect(result.error).toBe('Unsupported file type. Please upload a .pdf, .txt, .png, or .jpg file.');
    });

    it('rejects a file with no extension', () => {
      const file = createMockFile('noextension', 1024);
      const result = validateFile(file);
      expect(result.valid).toBe(false);
      expect(result.error).toBe('Unsupported file type. Please upload a .pdf, .txt, .png, or .jpg file.');
    });
  });

  describe('invalid size', () => {
    it('rejects a valid-extension file exceeding 10 MB', () => {
      const file = createMockFile('large.pdf', MAX_FILE_SIZE_BYTES + 1);
      const result = validateFile(file);
      expect(result.valid).toBe(false);
      expect(result.error).toBe('File is too large. Maximum file size is 10 MB.');
    });
  });

  describe('extension error takes priority over size error (requirement 2.4)', () => {
    it('returns extension error when both extension and size are invalid', () => {
      const file = createMockFile('huge.doc', MAX_FILE_SIZE_BYTES + 1_000_000);
      const result = validateFile(file);
      expect(result.valid).toBe(false);
      expect(result.error).toBe('Unsupported file type. Please upload a .pdf, .txt, .png, or .jpg file.');
    });
  });
});
