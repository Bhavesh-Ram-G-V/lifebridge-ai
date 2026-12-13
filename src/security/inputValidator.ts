import type { TriageErrorCode } from '../utils/triageErrors';

export const MAX_TEXT_LENGTH = 4000;
export const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024; // 10 MB

export const ALLOWED_IMAGE_MIMES = [
  'image/jpeg',
  'image/png',
  'image/webp',
] as const;

export const ALLOWED_AUDIO_MIMES = [
  'audio/mp3',
  'audio/mpeg',
  'audio/wav',
  'audio/webm',
  'audio/ogg',
  'audio/mp4',
  'audio/m4a',
] as const;

export type AllowedImageMime = (typeof ALLOWED_IMAGE_MIMES)[number];
export type AllowedAudioMime = (typeof ALLOWED_AUDIO_MIMES)[number];

export interface SanitizedTextResult {
  text: string;
  truncated: boolean;
  removedUnsafe: boolean;
}

export interface FileValidationResult {
  valid: boolean;
  normalizedMime: string;
  errorCode?: TriageErrorCode;
  error?: string;
}

/**
 * Strips codec parameters and normalizes equivalent audio MIME aliases.
 */
export function normalizeMimeType(rawMime: string): string {
  const base = rawMime.split(';')[0]?.trim().toLowerCase() ?? '';
  if (base === 'audio/x-m4a') {
    return 'audio/m4a';
  }
  if (base === 'audio/wave' || base === 'audio/x-wav') {
    return 'audio/wav';
  }
  return base;
}

/**
 * Checks whether a MIME type belongs to the strict image or audio allowlist.
 */
export function validateMimeType(
  rawMime: string,
  kind: 'image' | 'audio'
): boolean {
  const normalized = normalizeMimeType(rawMime);
  if (kind === 'image') {
    return (ALLOWED_IMAGE_MIMES as readonly string[]).includes(normalized);
  }
  return (ALLOWED_AUDIO_MIMES as readonly string[]).includes(normalized);
}

/**
 * Verifies a payload size is strictly positive and within the 10 MB security cap.
 */
export function validateFileSize(sizeBytes: number): boolean {
  return Number.isFinite(sizeBytes) && sizeBytes > 0 && sizeBytes <= MAX_FILE_SIZE_BYTES;
}

export function validateMagicBytes(
  bytes: Uint8Array,
  rawMime: string
): boolean {
  if (bytes.length < 4) {
    return false;
  }
  const mime = normalizeMimeType(rawMime);

  if (mime === 'image/jpeg') {
    return bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
  }
  if (mime === 'image/png') {
    return (
      bytes[0] === 0x89 &&
      bytes[1] === 0x50 &&
      bytes[2] === 0x4e &&
      bytes[3] === 0x47
    );
  }
  if (mime === 'image/webp') {
    return (
      bytes.length >= 12 &&
      bytes[0] === 0x52 &&
      bytes[1] === 0x49 &&
      bytes[2] === 0x46 &&
      bytes[3] === 0x46 &&
      bytes[8] === 0x57 &&
      bytes[9] === 0x45 &&
      bytes[10] === 0x42 &&
      bytes[11] === 0x50
    );
  }
  if (mime === 'audio/mp3' || mime === 'audio/mpeg') {
    const isId3 = bytes[0] === 0x49 && bytes[1] === 0x44 && bytes[2] === 0x33;
    const isSyncFrame =
      bytes[0] === 0xff && (bytes[1] === 0xfb || bytes[1] === 0xf3 || bytes[1] === 0xf2);
    return isId3 || isSyncFrame;
  }
  if (mime === 'audio/wav') {
    return (
      bytes.length >= 12 &&
      bytes[0] === 0x52 &&
      bytes[1] === 0x49 &&
      bytes[2] === 0x46 &&
      bytes[3] === 0x46 &&
      bytes[8] === 0x57 &&
      bytes[9] === 0x41 &&
      bytes[10] === 0x56 &&
      bytes[11] === 0x45
    );
  }
  if (mime === 'audio/ogg') {
    return (
      bytes[0] === 0x4f &&
      bytes[1] === 0x67 &&
      bytes[2] === 0x67 &&
      bytes[3] === 0x53
    );
  }
  if (mime === 'audio/webm') {
    return (
      bytes[0] === 0x1a &&
      bytes[1] === 0x45 &&
      bytes[2] === 0xdf &&
      bytes[3] === 0xa3
    );
  }
  if (mime === 'audio/mp4' || mime === 'audio/m4a') {
    return (
      bytes.length >= 8 &&
      bytes[4] === 0x66 &&
      bytes[5] === 0x74 &&
      bytes[6] === 0x79 &&
      bytes[7] === 0x70
    );
  }
  return false;
}

/**
 * Validates an uploaded browser File against MIME allowlist, 10 MB cap, and magic-byte header.
 */
export async function validateUploadedFile(
  file: File,
  kind: 'image' | 'audio'
): Promise<FileValidationResult> {
  const normalizedMime = normalizeMimeType(file.type);
  if (!validateMimeType(normalizedMime, kind)) {
    return {
      valid: false,
      normalizedMime,
      errorCode: 'UNSUPPORTED_MIME',
      error:
        kind === 'image'
          ? 'Unsupported image format. Please upload a JPEG, PNG, or WebP file.'
          : 'Unsupported audio format. Please upload MP3, WAV, WebM, OGG, MP4, or M4A audio.',
    };
  }

  if (!validateFileSize(file.size)) {
    return {
      valid: false,
      normalizedMime,
      errorCode: 'FILE_TOO_LARGE',
      error:
        file.size === 0
          ? 'Selected file is empty.'
          : 'File exceeds the 10 MB security size limit.',
    };
  }

  const headerBuffer = await file.slice(0, 16).arrayBuffer();
  const headerBytes = new Uint8Array(headerBuffer);
  if (!validateMagicBytes(headerBytes, normalizedMime)) {
    return {
      valid: false,
      normalizedMime,
      errorCode: 'MAGIC_BYTE_MISMATCH',
      error: 'File content does not match its declared media format.',
    };
  }

  return { valid: true, normalizedMime };
}

/**
 * Strips script/style tags, inline event handlers, unsafe URI schemes, and control
 * characters while preserving Unicode Devanagari/English text up to MAX_TEXT_LENGTH.
 */
export function sanitizeEmergencyText(raw: string): SanitizedTextResult {
  if (typeof raw !== 'string') {
    return { text: '', truncated: false, removedUnsafe: false };
  }

  let cleaned = raw;
  const original = raw;

  // Strip null bytes and dangerous control characters while preserving tabs/newlines
  cleaned = cleaned.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '');

  // Strip <script> and <style> blocks completely
  cleaned = cleaned.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, ' ');
  cleaned = cleaned.replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, ' ');

  // Strip residual HTML tags and angle-bracket payloads
  cleaned = cleaned.replace(/<\/?[a-z][^>]*>/gi, ' ');
  cleaned = cleaned.replace(/[<>]/g, '');

  // Neutralize dangerous URI schemes and inline event handler patterns
  cleaned = cleaned.replace(/(?:javascript|vbscript|data\s*:\s*text\/html)\s*:/gi, '');
  cleaned = cleaned.replace(/\bon\w+\s*=/gi, '');

  const removedUnsafe = cleaned !== original;

  cleaned = cleaned.replace(/[ \t]{2,}/g, ' ').trim();
  const truncated = cleaned.length > MAX_TEXT_LENGTH;
  if (truncated) {
    cleaned = cleaned.slice(0, MAX_TEXT_LENGTH);
  }

  return {
    text: cleaned,
    truncated,
    removedUnsafe,
  };
}

/**
 * Ensures dial strings contain only 2 to 6 numeric digits before building a tel: URI.
 */
export function isSafeTelHref(dialNumber: string): boolean {
  return /^[0-9]{2,6}$/.test(dialNumber.trim());
}

/**
 * Builds a sanitized WhatsApp share URL from an incident report text.
 */
export function buildWhatsAppShareUrl(reportText: string): string {
  const sanitized = sanitizeEmergencyText(reportText).text;
  return `https://wa.me/?text=${encodeURIComponent(sanitized)}`;
}
