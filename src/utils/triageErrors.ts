/**
 * Standardized error codes across LIFEBridge AI validation, triage, and API boundaries.
 */
export type TriageErrorCode =
  | 'VALIDATION_ERROR'
  | 'FILE_TOO_LARGE'
  | 'UNSUPPORTED_MIME'
  | 'MAGIC_BYTE_MISMATCH'
  | 'MISSING_API_KEY'
  | 'MODEL_NOT_FOUND'
  | 'GEMINI_UPSTREAM_ERROR'
  | 'ABORTED';

/**
 * Typed domain error carrying an explicit machine-readable error code.
 */
export class TriageError extends Error {
  readonly code: TriageErrorCode;

  constructor(code: TriageErrorCode, message: string) {
    super(message);
    this.name = 'TriageError';
    this.code = code;
  }
}

/**
 * Type guard verifying whether an unknown caught value is a TriageError.
 */
export function isTriageError(err: unknown): err is TriageError {
  return err instanceof TriageError;
}
