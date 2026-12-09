import path from 'path';
import crypto from 'crypto';

/**
 * Validates binary buffer for PDF magic bytes signature.
 * Standard PDF files strictly begin with the ASCII characters '%PDF-'
 * Hexadecimal signature: 25 50 44 46 2D
 *
 * @param {Buffer} buffer
 * @returns {{ isValid: boolean, error?: string }}
 */
export function validatePdfMagicBytes(buffer) {
  if (!buffer || !Buffer.isBuffer(buffer)) {
    return { isValid: false, error: 'No binary buffer provided for file verification.' };
  }

  if (buffer.length < 5) {
    return { isValid: false, error: 'File is too small to contain a valid PDF binary header.' };
  }

  // Check first 5 bytes against %PDF- (0x25, 0x50, 0x44, 0x46, 0x2D)
  const header = buffer.subarray(0, 5).toString('utf8');
  if (header !== '%PDF-') {
    const hexHeader = buffer.subarray(0, 5).toString('hex').toUpperCase();
    return {
      isValid: false,
      error: `Security violation: Invalid magic byte signature (${hexHeader}). File does not begin with standard PDF header '%PDF-'. Upload rejected.`
    };
  }

  return { isValid: true };
}

/**
 * Sanitizes an uploaded file name to eliminate path traversal vulnerabilities.
 * Uses a random hash prefix and strips dangerous characters.
 *
 * @param {string} originalName
 * @returns {string} Safe sanitized filename
 */
export function sanitizeFilename(originalName) {
  const ext = path.extname(originalName || '').toLowerCase() || '.pdf';
  const baseName = path.basename(originalName || 'document', ext)
    .replace(/[^a-zA-Z0-9_-]/g, '_')
    .slice(0, 40);
  const randomSuffix = crypto.randomBytes(6).toString('hex');
  return `${baseName}_${randomSuffix}${ext}`;
}
