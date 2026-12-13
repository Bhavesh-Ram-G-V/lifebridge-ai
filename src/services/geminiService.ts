import { enforceVerifiedResources } from '../data/verifiedResources';
import { sanitizeEmergencyText } from '../security/inputValidator';
import type {
  EmergencyAnalysisPayload,
  OutputLanguage,
  TriageMode,
  TriageRequestInput,
} from '../types/emergency';
import {
  runLocalContextualTriage,
  runSimulatedTriage,
} from './simulatedTriage';

export interface TriageExecutionResult {
  analysis: EmergencyAnalysisPayload;
  mode: TriageMode;
  modelUsed?: string;
}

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
    const timer = setTimeout(resolve, 240);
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

export async function analyzeEmergency(
  input: TriageRequestInput,
  options: {
    sessionApiKey?: string;
    serverKeyConfigured: boolean;
    signal?: AbortSignal;
  }
): Promise<TriageExecutionResult> {
  const sanitizedText = sanitizeEmergencyText(input.text).text;
  const effectiveSessionKey =
    (options.sessionApiKey ?? '').trim() || readOptionalViteKey();
  const hasAnyKey = options.serverKeyConfigured || effectiveSessionKey.length > 0;

  // Zero-Key Fail-Safe: Demo Presets -> Simulated Preview; Custom Inputs -> Offline Triage Mode
  if (!hasAnyKey) {
    await briefFallbackDelay(options.signal);
    return buildOfflineFallbackResult(
      input,
      sanitizedText,
      input.presetId ? 'simulated' : 'offline-fallback'
    );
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
      // Graceful automatic fallback on 404, quota, invalid key, or any upstream failure
      return buildOfflineFallbackResult(
        input,
        sanitizedText,
        input.presetId ? 'simulated' : 'offline-fallback'
      );
    }

    const data = (await response.json()) as {
      analysis?: EmergencyAnalysisPayload;
      mode?: 'live';
      modelUsed?: string;
    };

    if (!data.analysis) {
      return buildOfflineFallbackResult(
        input,
        sanitizedText,
        input.presetId ? 'simulated' : 'offline-fallback'
      );
    }

    return {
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
    };
  } catch (err) {
    // Re-throw user-initiated cancellation so Cancel button behaves cleanly
    if (err instanceof DOMException && err.name === 'AbortError') {
      throw err;
    }
    // Any network or unexpected failure automatically degrades to Offline Triage Mode
    return buildOfflineFallbackResult(
      input,
      sanitizedText,
      input.presetId ? 'simulated' : 'offline-fallback'
    );
  }
}

export function getLocalizedReportText(
  analysis: EmergencyAnalysisPayload,
  language: OutputLanguage
): string {
  return language === 'hi'
    ? analysis.shareableReportHindi
    : analysis.shareableReportEnglish;
}
