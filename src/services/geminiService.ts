import { enforceVerifiedResources } from '../data/verifiedResources';
import { sanitizeEmergencyText } from '../security/inputValidator';
import type {
  EmergencyAnalysisPayload,
  OutputLanguage,
  TriageMode,
  TriageRequestInput,
} from '../types/emergency';
import {
  buildTriageCacheKey,
  createTriageCache,
} from '../utils/triageCache';
import {
  runLocalContextualTriage,
  runSimulatedTriage,
} from './simulatedTriage';

export interface TriageExecutionResult {
  analysis: EmergencyAnalysisPayload;
  mode: TriageMode;
  modelUsed?: string;
  cached?: boolean;
}

export interface AnalyzeEmergencyOptions {
  sessionApiKey?: string;
  serverKeyConfigured: boolean;
  signal?: AbortSignal;
  bypassCache?: boolean;
}

const triageResponseCache = createTriageCache<TriageExecutionResult>(24, 15 * 60 * 1000);

/**
 * Clears the in-memory triage LRU/TTL response cache.
 */
export function clearTriageCache(): void {
  triageResponseCache.clear();
}

/**
 * Returns the number of currently stored triage responses in cache.
 */
export function getTriageCacheSize(): number {
  return triageResponseCache.size;
}

/**
 * Queries the backend proxy to check if a server-side GEMINI_API_KEY is configured.
 */
export async function fetchServerKeyStatus(signal?: AbortSignal): Promise<boolean> {
  try {
    const response = await fetch('/api/config-status', { signal });
    if (!response.ok) return false;
    const data = (await response.json()) as { serverKeyConfigured?: boolean };
    return Boolean(data.serverKeyConfigured);
  } catch {
    return false;
  }
}

function readOptionalViteKey(): string {
  const env = import.meta.env as Record<string, string | undefined>;
  return (env.VITE_GEMINI_API_KEY ?? '').trim();
}

async function briefFallbackDelay(signal?: AbortSignal): Promise<void> {
  await new Promise<void>((resolve, reject) => {
    const timer = setTimeout(resolve, 180);
    signal?.addEventListener(
      'abort',
      () => {
        clearTimeout(timer);
        reject(new DOMException('Analysis aborted', 'AbortError'));
      },
      { once: true }
    );
  });
}

function buildOfflineFallbackResult(
  input: TriageRequestInput,
  sanitizedText: string,
  mode: 'simulated' | 'offline-fallback'
): TriageExecutionResult {
  const analysis =
    mode === 'simulated' && input.presetId
      ? runSimulatedTriage(
          input.presetId,
          input.outputLanguage,
          Boolean(input.image)
        )
      : runLocalContextualTriage({
          text: sanitizedText,
          lang: input.outputLanguage,
          presetId: input.presetId,
          hasAttachedImage: Boolean(input.image),
          hasAttachedAudio: Boolean(input.audio),
        });

  return {
    analysis: {
      ...analysis,
      recommendedResourceIds: enforceVerifiedResources(
        analysis.recommendedResourceIds,
        input.outputLanguage === 'hi'
          ? 'सत्यापित राष्ट्रीय आपातकालीन सहायता।'
          : 'Verified national emergency dispatch.'
      ),
    },
    mode,
  };
}

/**
 * Analyzes an unstructured multimodal emergency report using the bounded LRU/TTL cache,
 * server-side Gemini 3.5 Flash Lite proxy (with 404 fallback), and deterministic local
 * triage fallback when live AI is unavailable.
 */
export async function analyzeEmergency(
  input: TriageRequestInput,
  options: AnalyzeEmergencyOptions
): Promise<TriageExecutionResult> {
  const sanitizedText = sanitizeEmergencyText(input.text).text;
  const effectiveSessionKey =
    (options.sessionApiKey ?? '').trim() || readOptionalViteKey();
  const hasAnyKey = options.serverKeyConfigured || effectiveSessionKey.length > 0;

  const cacheKey = buildTriageCacheKey({
    normalizedText: sanitizedText,
    outputLanguage: input.outputLanguage,
    presetId: input.presetId,
    hasLiveCredential: hasAnyKey,
    image: input.image,
    audio: input.audio,
  });

  if (!options.bypassCache) {
    const cachedHit = triageResponseCache.get(cacheKey);
    if (cachedHit) {
      return { ...cachedHit, cached: true };
    }
  }

  // Zero-Key Fail-Safe: Demo Presets -> Simulated Preview; Custom Inputs -> Offline Triage Mode
  if (!hasAnyKey) {
    await briefFallbackDelay(options.signal);
    const offlineResult = buildOfflineFallbackResult(
      input,
      sanitizedText,
      input.presetId ? 'simulated' : 'offline-fallback'
    );
    triageResponseCache.set(cacheKey, offlineResult);
    return { ...offlineResult, cached: false };
  }

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };
  if (effectiveSessionKey) {
    headers['X-Gemini-Session-Key'] = effectiveSessionKey;
  }

  try {
    const response = await fetch('/api/triage', {
      method: 'POST',
      headers,
      signal: options.signal,
      body: JSON.stringify({
        text: sanitizedText,
        outputLanguage: input.outputLanguage,
        presetId: input.presetId,
        image: input.image,
        audio: input.audio,
      }),
    });

    if (!response.ok) {
      const fallback = buildOfflineFallbackResult(
        input,
        sanitizedText,
        input.presetId ? 'simulated' : 'offline-fallback'
      );
      triageResponseCache.set(cacheKey, fallback);
      return { ...fallback, cached: false };
    }

    const data = (await response.json()) as {
      analysis?: EmergencyAnalysisPayload;
      mode?: 'live';
      modelUsed?: string;
    };

    if (!data.analysis) {
      const fallback = buildOfflineFallbackResult(
        input,
        sanitizedText,
        input.presetId ? 'simulated' : 'offline-fallback'
      );
      triageResponseCache.set(cacheKey, fallback);
      return { ...fallback, cached: false };
    }

    const liveResult: TriageExecutionResult = {
      analysis: {
        ...data.analysis,
        recommendedResourceIds: enforceVerifiedResources(
          data.analysis.recommendedResourceIds,
          input.outputLanguage === 'hi'
            ? 'सत्यापित राष्ट्रीय आपातकालीन सहायता।'
            : 'Verified national emergency dispatch.'
        ),
      },
      mode: 'live',
      modelUsed: data.modelUsed ?? 'gemini-3.5-flash-lite',
      cached: false,
    };
    triageResponseCache.set(cacheKey, liveResult);
    return liveResult;
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') {
      throw err;
    }
    const fallback = buildOfflineFallbackResult(
      input,
      sanitizedText,
      input.presetId ? 'simulated' : 'offline-fallback'
    );
    triageResponseCache.set(cacheKey, fallback);
    return { ...fallback, cached: false };
  }
}

/**
 * Returns the localized plain-text shareable incident report for English or Hindi.
 */
export function getLocalizedReportText(
  analysis: EmergencyAnalysisPayload,
  language: OutputLanguage
): string {
  return language === 'hi'
    ? analysis.shareableReportHindi
    : analysis.shareableReportEnglish;
}
