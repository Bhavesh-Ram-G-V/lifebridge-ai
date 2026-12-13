import type { OutputLanguage, PresetId, TriageRequestInput } from '../types/emergency';

interface CacheRecord<T> {
  value: T;
  expiresAt: number;
}

/**
 * Bounded in-memory LRU + TTL cache to prevent redundant triage computations
 * and API proxy calls for identical multimodal requests.
 */
export class LruTtlCache<T> {
  private readonly store = new Map<string, CacheRecord<T>>();
  private readonly maxEntries: number;
  private readonly ttlMs: number;

  constructor(maxEntries = 24, ttlMs = 15 * 60 * 1000) {
    this.maxEntries = Math.max(1, maxEntries);
    this.ttlMs = Math.max(1, ttlMs);
  }

  /**
   * Retrieves a non-expired entry and promotes it to most-recently-used.
   */
  get(key: string, now = Date.now()): T | undefined {
    const entry = this.store.get(key);
    if (!entry) {
      return undefined;
    }
    if (now >= entry.expiresAt) {
      this.store.delete(key);
      return undefined;
    }
    // Refresh recency in Map insertion order
    this.store.delete(key);
    this.store.set(key, entry);
    return entry.value;
  }

  /**
   * Inserts or updates an entry, evicting the least-recently-used item when full.
   */
  set(key: string, value: T, now = Date.now()): void {
    if (this.store.has(key)) {
      this.store.delete(key);
    } else if (this.store.size >= this.maxEntries) {
      const oldestKey = this.store.keys().next().value;
      if (typeof oldestKey === 'string') {
        this.store.delete(oldestKey);
      }
    }
    this.store.set(key, {
      value,
      expiresAt: now + this.ttlMs,
    });
  }

  /**
   * Clears all cached entries.
   */
  clear(): void {
    this.store.clear();
  }

  /**
   * Returns current number of tracked entries.
   */
  get size(): number {
    return this.store.size;
  }
}

function buildMediaSignature(media?: { mimeType: string; base64Data: string }): string {
  if (!media) return 'none';
  const b64 = media.base64Data;
  const head = b64.slice(0, 24);
  const tail = b64.slice(-24);
  return `${media.mimeType}:${b64.length}:${head}:${tail}`;
}

/**
 * Produces a deterministic cache key from normalized prompt text, output language,
 * preset identity, credential presence, and lightweight media signatures.
 */
export function buildTriageCacheKey(params: {
  normalizedText: string;
  outputLanguage: OutputLanguage;
  presetId?: PresetId;
  hasLiveCredential: boolean;
  image?: TriageRequestInput['image'];
  audio?: TriageRequestInput['audio'];
}): string {
  const collapsedText = params.normalizedText.replace(/\s+/g, ' ').trim().toLowerCase();
  return [
    `lang=${params.outputLanguage}`,
    `preset=${params.presetId ?? 'custom'}`,
    `live=${params.hasLiveCredential ? '1' : '0'}`,
    `img=${buildMediaSignature(params.image)}`,
    `aud=${buildMediaSignature(params.audio)}`,
    `txt=${collapsedText}`,
  ].join('|');
}

/**
 * Factory helper for creating isolated cache instances in tests.
 */
export function createTriageCache<T>(maxEntries = 24, ttlMs = 15 * 60 * 1000): LruTtlCache<T> {
  return new LruTtlCache<T>(maxEntries, ttlMs);
}
