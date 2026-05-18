/**
 * Image Encoder Service
 * Converts uploaded image files to Base64-encoded strings using the FileReader API.
 * Applies a 5-second timeout and determines MIME type from file extension.
 */

import { ENCODING_TIMEOUT_MS } from '../constants/fileUpload';
import type { EncodedImage } from '../types/fileUpload';

/**
 * Determine the MIME type from a file's extension.
 * .png → image/png, .jpg/.jpeg → image/jpeg
 */
function getMimeType(fileName: string): 'image/png' | 'image/jpeg' {
  const ext = fileName.toLowerCase().split('.').pop();
  if (ext === 'png') return 'image/png';
  return 'image/jpeg';
}

/**
 * Read a file as a data URL using the FileReader API.
 * Returns the full data URL string (e.g., "data:image/png;base64,iVBOR...").
 */
function readFileAsDataURL(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject(new Error('The file could not be read. Please try again.'));
      }
    };

    reader.onerror = () => {
      reject(new Error('The file could not be read. Please try again.'));
    };

    reader.readAsDataURL(file);
  });
}

/**
 * Encode an image file to a Base64 string with its MIME type.
 *
 * - Uses FileReader.readAsDataURL to get the Base64 representation
 * - Strips the `data:...;base64,` prefix to get the raw Base64 string
 * - Applies a 5-second timeout via Promise.race
 * - Determines MIME type from the file extension
 *
 * @throws Error if the file cannot be read or encoding exceeds 5 seconds
 */
export async function encodeImageToBase64(file: File): Promise<EncodedImage> {
  const timeoutPromise = new Promise<never>((_, reject) => {
    setTimeout(() => {
      reject(new Error('The file could not be processed. Please try again.'));
    }, ENCODING_TIMEOUT_MS);
  });

  const dataUrl = await Promise.race([readFileAsDataURL(file), timeoutPromise]);

  // Strip the "data:<mime>;base64," prefix to get raw Base64
  const base64 = dataUrl.split(',')[1];

  if (!base64) {
    throw new Error('The file could not be read. Please try again.');
  }

  const mimeType = getMimeType(file.name);

  return { base64, mimeType };
}
