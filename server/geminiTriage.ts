import { GoogleGenAI, Type, type Part, type Schema } from '@google/genai';
import {
  VERIFIED_RESOURCES,
  VERIFIED_RESOURCE_IDS,
} from '../src/data/verifiedResources.ts';
import {
  MAX_FILE_SIZE_BYTES,
  normalizeMimeType,
  sanitizeEmergencyText,
  validateMimeType,
} from '../src/security/inputValidator.ts';
import type {
  EmergencyAnalysisPayload,
  OutputLanguage,
  TriageRequestInput,
} from '../src/types/emergency.ts';
import {
  VALID_CATEGORIES,
  VALID_TIMEFRAMES,
  VALID_URGENCIES,
  normalizeEmergencyAnalysis,
} from '../src/utils/schemaNormalizer.ts';

const TRIAGE_RESPONSE_SCHEMA: Schema = {
  type: Type.OBJECT,
  required: [
    'incidentTitle',
    'category',
    'urgencyLevel',
    'confidenceNote',
    'situationSummary',
    'detectedRisks',
    'actionPlan',
    'recommendedResourceIds',
    'shareableReportEnglish',
    'shareableReportHindi',
    'missingCriticalInfo',
  ],
  properties: {
    incidentTitle: {
      type: Type.STRING,
      description: 'Concise 4-9 word operational title of the emergency.',
    },
    category: {
      type: Type.STRING,
      enum: [...VALID_CATEGORIES],
    },
    urgencyLevel: {
      type: Type.STRING,
      enum: [...VALID_URGENCIES],
    },
    confidenceNote: {
      type: Type.STRING,
      description:
        'Explicit verification and uncertainty note clarifying what is directly observed vs. unconfirmed.',
    },
    situationSummary: {
      type: Type.STRING,
      description: 'Clear 2-4 sentence summary of the crisis grounded strictly in provided inputs.',
    },
    detectedRisks: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        required: ['risk', 'severity'],
        properties: {
          risk: { type: Type.STRING },
          severity: { type: Type.STRING, enum: ['HIGH', 'MEDIUM'] },
        },
      },
    },
    actionPlan: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        required: ['stepNumber', 'title', 'instruction', 'timeframe'],
        properties: {
          stepNumber: { type: Type.INTEGER },
          title: { type: Type.STRING },
          instruction: { type: Type.STRING },
          timeframe: {
            type: Type.STRING,
            enum: [...VALID_TIMEFRAMES],
          },
        },
      },
    },
    recommendedResourceIds: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        required: ['id', 'reason'],
        properties: {
          id: {
            type: Type.STRING,
            enum: [...VERIFIED_RESOURCE_IDS],
          },
          reason: { type: Type.STRING },
        },
      },
    },
    shareableReportEnglish: {
      type: Type.STRING,
      description: 'Clean structured plain-text incident report in English ready for SMS/WhatsApp.',
    },
    shareableReportHindi: {
      type: Type.STRING,
      description: 'Clean structured plain-text incident report in Hindi (Devanagari) ready for SMS/WhatsApp.',
    },
    missingCriticalInfo: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: '2 to 3 specific unconfirmed details emergency responders still need.',
    },
  },
};

function buildSystemInstruction(outputLanguage: OutputLanguage): string {
  const resourceListText = VERIFIED_RESOURCES.map(
    (r) => `- ID "${r.id}" (${r.displayNumber}): ${r.nameEn} — ${r.categoryEn}`
  ).join('\n');

  const languageDirective =
    outputLanguage === 'hi'
      ? 'Write incidentTitle, confidenceNote, situationSummary, detectedRisks[].risk, actionPlan[].title, actionPlan[].instruction, recommendedResourceIds[].reason, and missingCriticalInfo in clear, natural Hindi (Devanagari script). Keep category, urgencyLevel, timeframe, and severity enum values exact as required by the schema.'
      : 'Write incidentTitle, confidenceNote, situationSummary, detectedRisks[].risk, actionPlan[].title, actionPlan[].instruction, recommendedResourceIds[].reason, and missingCriticalInfo in clear, concise English.';

  return [
    'You are LIFEBridge AI, an emergency situational triage assistant for India.',
    'Transform unstructured text, photos/screenshots, and audio clips (in English, Hindi, or Hinglish) into calm, actionable emergency intelligence.',
    '',
    'STRICT NON-FABRICATION & SAFETY RULES:',
    '1. NEVER invent phone numbers, URLs, hospital names, street addresses, headcounts, or unconfirmed facts.',
    '2. If an image or audio clip lacks specific details (e.g., exact landmark, exact injured count, water depth), state that uncertainty explicitly in confidenceNote and ask for those details in missingCriticalInfo.',
    '3. Only recommend resources from the VERIFIED DIRECTORY below using their exact ID strings:',
    resourceListText,
    '4. Always provide 4 to 7 practical, life-safety-first actionPlan steps distributed across "Immediate (0-5 min)", "Short-Term (5-30 min)", and "Follow-Up".',
    '5. Always generate BOTH shareableReportEnglish AND shareableReportHindi as clean plain-text messages (no markdown asterisks or HTML) summarizing incident type, urgency, observed situation, verified helpline numbers to dial, and missing details needed.',
    `6. OUTPUT LANGUAGE: ${languageDirective}`,
  ].join('\n');
}

const GEMINI_MODEL_CANDIDATES = [
  'gemini-3.5-flash-lite',
  'gemini-2.5-flash-lite',
  'gemini-2.5-pro',
] as const;

function isModelNotFoundError(err: unknown): boolean {
  const message =
    err instanceof Error
      ? err.message.toLowerCase()
      : String(err ?? '').toLowerCase();
  return (
    message.includes('404') ||
    message.includes('not_found') ||
    message.includes('not found') ||
    message.includes('is not supported for generatecontent')
  );
}

export interface GeminiTriageServerResult {
  analysis: EmergencyAnalysisPayload;
  modelUsed: string;
}

export async function analyzeCrisisWithGemini(
  input: TriageRequestInput,
  apiKey: string
): Promise<GeminiTriageServerResult> {
  const sanitizedText = sanitizeEmergencyText(input.text ?? '').text;

  if (!sanitizedText && !input.image && !input.audio) {
    throw new Error('Please provide text, an image, or an audio recording to analyze.');
  }

  const parts: Part[] = [];

  if (input.image) {
    const mime = normalizeMimeType(input.image.mimeType);
    if (!validateMimeType(mime, 'image')) {
      throw new Error('Unsupported image MIME type.');
    }
    const approxBytes = Math.floor((input.image.base64Data.length * 3) / 4);
    if (approxBytes === 0 || approxBytes > MAX_FILE_SIZE_BYTES) {
      throw new Error('Image payload exceeds the 10 MB security limit.');
    }
    parts.push({
      inlineData: {
        mimeType: mime,
        data: input.image.base64Data,
      },
    });
  }

  if (input.audio) {
    const mime = normalizeMimeType(input.audio.mimeType);
    if (!validateMimeType(mime, 'audio')) {
      throw new Error('Unsupported audio MIME type.');
    }
    const approxBytes = Math.floor((input.audio.base64Data.length * 3) / 4);
    if (approxBytes === 0 || approxBytes > MAX_FILE_SIZE_BYTES) {
      throw new Error('Audio payload exceeds the 10 MB security limit.');
    }
    parts.push({
      inlineData: {
        mimeType: mime,
        data: input.audio.base64Data,
      },
    });
  }

  const userPrompt = [
    'Analyze the following crisis report (multimodal inputs attached if provided).',
    `Preferred Output Language: ${input.outputLanguage === 'hi' ? 'Hindi (Devanagari)' : 'English'}.`,
    sanitizedText
      ? `Reporter Message:\n"""\n${sanitizedText}\n"""`
      : 'No text message provided; rely strictly on the attached image/audio evidence.',
  ].join('\n\n');

  parts.push({ text: userPrompt });

  const ai = new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });

  let lastError: unknown;

  for (let i = 0; i < GEMINI_MODEL_CANDIDATES.length; i += 1) {
    const modelName = GEMINI_MODEL_CANDIDATES[i];
    try {
      const response = await ai.models.generateContent({
        model: modelName,
        contents: { parts },
        config: {
          systemInstruction: buildSystemInstruction(input.outputLanguage),
          responseMimeType: 'application/json',
          responseSchema: TRIAGE_RESPONSE_SCHEMA,
        },
      });

      const rawText = (response.text ?? '').trim();
      if (!rawText) {
        throw new Error('Gemini returned an empty response. Please try again.');
      }

      let parsed: unknown;
      try {
        parsed = JSON.parse(rawText);
      } catch {
        throw new Error('Unable to parse structured triage output from Gemini.');
      }

      return {
        analysis: normalizeEmergencyAnalysis(parsed, input.outputLanguage),
        modelUsed: modelName,
      };
    } catch (err) {
      lastError = err;
      const hasMoreModels = i < GEMINI_MODEL_CANDIDATES.length - 1;
      if (hasMoreModels && isModelNotFoundError(err)) {
        continue;
      }
      throw err;
    }
  }

  throw lastError instanceof Error
    ? lastError
    : new Error('Unable to reach Gemini models.');
}
