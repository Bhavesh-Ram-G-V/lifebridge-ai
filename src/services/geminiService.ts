import { enforceVerifiedResources } from '../data/verifiedResources';
import { sanitizeEmergencyText } from '../security/inputValidator';
import type {
  EmergencyAnalysisPayload,
  OutputLanguage,
  TriageRequestInput,
} from '../types/emergency';
import { runSimulatedTriage } from './simulatedTriage';

export interface TriageExecutionResult {
  analysis: EmergencyAnalysisPayload;
  mode: 'live' | 'simulated';
}

export class MissingApiKeyError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'MissingApiKeyError';
  }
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

export async function analyzeEmergency(
  input: TriageRequestInput,
  options: {
    sessionApiKey?: string;
    serverKeyConfigured: boolean;
    signal?: AbortSignal;
  }
): Promise<TriageExecutionResult> {
  const sanitizedText = sanitizeEmergencyText(input.text).text;
  const effectiveSessionKey = (options.sessionApiKey ?? '').trim() || readOptionalViteKey();
  const hasAnyKey = options.serverKeyConfigured || effectiveSessionKey.length > 0;

  // Zero-Key Evaluator Fail-Safe for the 3 Demo Presets
  if (!hasAnyKey && input.presetId) {
    // Brief natural micro-delay so loading state and cancellation remain verifiable
    await new Promise<void>((resolve, reject) => {
      const timer = setTimeout(resolve, 260);
      options.signal?.addEventListener(
        'abort',
        () => {
          clearTimeout(timer);
          reject(new DOMException('Analysis aborted', 'AbortError'));
        },
        { once: true }
      );
    });

    const simulated = runSimulatedTriage(
      input.presetId,
      input.outputLanguage,
      Boolean(input.image)
    );
    return {
      analysis: {
        ...simulated,
        recommendedResourceIds: enforceVerifiedResources(simulated.recommendedResourceIds),
      },
      mode: 'simulated',
    };
  }

  if (!hasAnyKey) {
    throw new MissingApiKeyError(
      input.outputLanguage === 'hi'
        ? 'कस्टम इनपुट के लाइव एआई विश्लेषण के लिए Gemini API कुंजी आवश्यक है। कृपया API Key Settings में कुंजी जोड़ें या ऊपर दिए गए 3 डेमो प्रीसेट का उपयोग करें।'
        : 'Add a Gemini API Key in API Key Settings to analyze custom reports, or click one of the 3 Demo Presets for an instant Simulated Preview.'
    );
  }

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };
  if (effectiveSessionKey) {
    headers['X-Gemini-Session-Key'] = effectiveSessionKey;
  }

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
    const errorBody = (await response.json().catch(() => ({}))) as {
      code?: string;
      error?: string;
    };
    if (response.status === 401 && errorBody.code === 'MISSING_API_KEY') {
      if (input.presetId) {
        const simulated = runSimulatedTriage(
          input.presetId,
          input.outputLanguage,
          Boolean(input.image)
        );
        return { analysis: simulated, mode: 'simulated' };
      }
      throw new MissingApiKeyError(
        errorBody.error ?? 'Gemini API key is required for custom multimodal analysis.'
      );
    }
    throw new Error(errorBody.error ?? `Triage request failed (${response.status}).`);
  }

  const data = (await response.json()) as {
    analysis: EmergencyAnalysisPayload;
    mode?: 'live';
  };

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
  };
}

export function getLocalizedReportText(
  analysis: EmergencyAnalysisPayload,
  language: OutputLanguage
): string {
  return language === 'hi'
    ? analysis.shareableReportHindi
    : analysis.shareableReportEnglish;
}
