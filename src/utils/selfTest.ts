import {
  VERIFIED_RESOURCES,
  enforceVerifiedResources,
  isVerifiedResourceId,
} from '../data/verifiedResources';
import {
  MAX_FILE_SIZE_BYTES,
  MAX_TEXT_LENGTH,
  sanitizeEmergencyText,
  validateFileSize,
  validateMagicBytes,
  validateMimeType,
} from '../security/inputValidator';
import {
  runLocalContextualTriage,
  runSimulatedTriage,
} from '../services/simulatedTriage';
import type { SelfTestCheckResult } from '../types/emergency';
import { generateFloodSchoolPresetImage } from './canvasPreset';
import { normalizeEmergencyAnalysis } from './schemaNormalizer';
import { buildTriageCacheKey, createTriageCache } from './triageCache';

function measureCheck(
  id: string,
  name: string,
  fn: () => { passed: boolean; detail: string }
): SelfTestCheckResult {
  const start = performance.now();
  try {
    const result = fn();
    const durationMs = Math.max(0.01, Number((performance.now() - start).toFixed(2)));
    return {
      id,
      name,
      passed: result.passed,
      durationMs,
      detail: result.detail,
    };
  } catch (err) {
    const durationMs = Math.max(0.01, Number((performance.now() - start).toFixed(2)));
    return {
      id,
      name,
      passed: false,
      durationMs,
      detail: err instanceof Error ? err.message : 'Unexpected test exception.',
    };
  }
}

/**
 * Executes 10 deterministic in-browser security, caching, normalization,
 * and offline fallback verification checks without making external API calls.
 */
export function runVerificationSuite(): SelfTestCheckResult[] {
  return [
    measureCheck('xss-sanitization', 'Text sanitization & XSS stripping', () => {
      const malicious =
        '<script>alert(1)</script>Children trapped <img src=x onerror=alert(2)> javascript:void(0) पानी बढ़ रहा है';
      const { text, removedUnsafe } = sanitizeEmergencyText(malicious);
      const longText = 'A'.repeat(MAX_TEXT_LENGTH + 250);
      const truncatedResult = sanitizeEmergencyText(longText);
      const passed =
        removedUnsafe &&
        !text.includes('<script>') &&
        !text.includes('onerror=') &&
        !text.includes('javascript:') &&
        text.includes('पानी बढ़ रहा है') &&
        truncatedResult.truncated &&
        truncatedResult.text.length === MAX_TEXT_LENGTH;
      return {
        passed,
        detail: passed
          ? `Stripped script/event payloads, preserved Devanagari, and clamped ${MAX_TEXT_LENGTH} chars.`
          : 'Sanitizer failed to strip unsafe payload or preserve valid text.',
      };
    }),

    measureCheck('mime-rejection', 'Invalid MIME-type upload rejection', () => {
      const rejectsSvg = !validateMimeType('image/svg+xml', 'image');
      const rejectsJs = !validateMimeType('application/javascript', 'audio');
      const rejectsHtml = !validateMimeType('text/html', 'image');
      const acceptsJpeg = validateMimeType('image/jpeg', 'image');
      const acceptsOpusWebm = validateMimeType('audio/webm;codecs=opus', 'audio');
      const magicJpegPass = validateMagicBytes(
        new Uint8Array([0xff, 0xd8, 0xff, 0xe0]),
        'image/jpeg'
      );
      const magicSpoofFail = !validateMagicBytes(
        new Uint8Array([0x3c, 0x73, 0x76, 0x67]),
        'image/jpeg'
      );
      const passed =
        rejectsSvg &&
        rejectsJs &&
        rejectsHtml &&
        acceptsJpeg &&
        acceptsOpusWebm &&
        magicJpegPass &&
        magicSpoofFail;
      return {
        passed,
        detail: passed
          ? 'Blocked SVG/JS/HTML uploads and spoofed magic bytes; accepted JPEG and WebM audio.'
          : 'MIME or magic-byte check failed.',
      };
    }),

    measureCheck('oversized-rejection', 'Oversized (>10MB) payload rejection', () => {
      const overLimit = !validateFileSize(MAX_FILE_SIZE_BYTES + 1);
      const zeroBytes = !validateFileSize(0);
      const validExact = validateFileSize(MAX_FILE_SIZE_BYTES);
      const passed = overLimit && zeroBytes && validExact;
      return {
        passed,
        detail: passed
          ? 'Rejected 0-byte and >10 MB files while allowing payloads up to 10 MB.'
          : 'File size boundary validation failed.',
      };
    }),

    measureCheck(
      'resource-whitelist',
      'Verified Indian helpline whitelist enforcement',
      () => {
        const expectedCoreIds = ['112', '108', '101', '1070', '1098', '181', '1073', '1967'];
        const hasAllCoreIds = expectedCoreIds.every((id) => isVerifiedResourceId(id));
        const filtered = enforceVerifiedResources([
          { id: '9999999999', reason: 'Hallucinated local number' },
          { id: '911', reason: 'Non-Indian emergency number' },
          { id: '1070', reason: 'Flood control room' },
          { id: '112', reason: 'National emergency' },
        ]);
        const allVerified = filtered.every((item) => isVerifiedResourceId(item.id));
        const blockedFake = !filtered.some(
          (item) => item.id === '9999999999' || item.id === '911'
        );
        const passed =
          hasAllCoreIds &&
          VERIFIED_RESOURCES.length === 8 &&
          allVerified &&
          blockedFake &&
          filtered.length === 2;
        return {
          passed,
          detail: passed
            ? 'Blocked hallucinated numbers (9999999999, 911) and verified all 8 Indian emergency IDs.'
            : 'Whitelist failed to strip unverified numbers or core IDs were missing.',
        };
      }
    ),

    measureCheck(
      'bilingual-normalization',
      'Hindi & English bilingual schema normalization',
      () => {
        const normalized = normalizeEmergencyAnalysis(
          {
            incidentTitle: '<b>Flood Alert</b>',
            category: 'Unknown Category',
            urgencyLevel: 'EXTREME',
            situationSummary: 'Road blocked near school',
            recommendedResourceIds: [
              { id: '555-0199', reason: 'Fake helpline' },
              { id: '1098', reason: 'Child protection' },
            ],
            shareableReportEnglish: 'ENG REPORT: 1098',
            shareableReportHindi: 'हिन्दी रिपोर्ट: 1098',
          },
          'hi'
        );
        const passed =
          normalized.incidentTitle === 'Flood Alert' &&
          normalized.category === 'Public Safety Threat' &&
          normalized.urgencyLevel === 'HIGH' &&
          normalized.recommendedResourceIds.length === 1 &&
          normalized.recommendedResourceIds[0]?.id === '1098' &&
          normalized.shareableReportHindi.includes('हिन्दी रिपोर्ट') &&
          normalized.shareableReportEnglish.includes('ENG REPORT');
        return {
          passed,
          detail: passed
            ? 'Normalized malformed enums, sanitized HTML tags, and preserved bilingual reports.'
            : 'Bilingual schema normalization failed.',
        };
      }
    ),

    measureCheck(
      'offline-presets',
      'Offline deterministic preset triage verification',
      () => {
        const floodEn = runSimulatedTriage('flood-school', 'en', true);
        const accidentHi = runSimulatedTriage('hindi-accident', 'hi', false);
        const medEn = runSimulatedTriage('medical-food', 'en', false);
        const passed =
          floodEn.urgencyLevel === 'CRITICAL' &&
          floodEn.actionPlan.length >= 4 &&
          accidentHi.category === 'Road Accident' &&
          accidentHi.shareableReportHindi.length > 30 &&
          medEn.recommendedResourceIds.some((r) => r.id === '108');
        return {
          passed,
          detail: passed
            ? 'Verified all 3 preset scenarios produce schema-identical bilingual output offline.'
            : 'Simulated triage output did not meet schema expectations.',
        };
      }
    ),

    measureCheck(
      'contextual-offline-fallback',
      'Contextual offline fallback on custom crisis text',
      () => {
        const landslideEn = runLocalContextualTriage({
          text: 'landslide in wayanad near bridge, people trapped under mud',
          lang: 'en',
          hasAttachedImage: false,
          hasAttachedAudio: false,
        });
        const fireHi = runLocalContextualTriage({
          text: 'रसोई में गैस लीक और आग की लपटें',
          lang: 'hi',
          hasAttachedImage: false,
          hasAttachedAudio: true,
        });
        const passed =
          landslideEn.urgencyLevel === 'CRITICAL' &&
          landslideEn.recommendedResourceIds.some((r) => r.id === '1070') &&
          landslideEn.recommendedResourceIds.every((r) => isVerifiedResourceId(r.id)) &&
          fireHi.recommendedResourceIds.some((r) => r.id === '101') &&
          fireHi.actionPlan.length >= 4 &&
          fireHi.shareableReportHindi.length > 30;
        return {
          passed,
          detail: passed
            ? 'Confirmed contextual offline fallback classifies landslide/fire inputs and enforces verified IDs.'
            : 'Contextual offline fallback failed to classify or route verified helplines.',
        };
      }
    ),

    measureCheck(
      'lru-ttl-cache',
      'LRU/TTL response cache hit, miss, eviction & expiry',
      () => {
        const cache = createTriageCache<string>(2, 1000);
        const baseNow = 10_000;
        const k1 = buildTriageCacheKey({
          normalizedText: '  Flood   near school ',
          outputLanguage: 'en',
          hasLiveCredential: false,
        });
        const k1Same = buildTriageCacheKey({
          normalizedText: 'flood near school',
          outputLanguage: 'en',
          hasLiveCredential: false,
        });
        const k2 = buildTriageCacheKey({
          normalizedText: 'highway accident',
          outputLanguage: 'en',
          hasLiveCredential: false,
        });
        const k3 = buildTriageCacheKey({
          normalizedText: 'fire near market',
          outputLanguage: 'en',
          hasLiveCredential: false,
        });

        const initialMiss = cache.get(k1, baseNow) === undefined;
        cache.set(k1, 'res-1', baseNow);
        const normalizedHit = cache.get(k1Same, baseNow + 100) === 'res-1';
        cache.set(k2, 'res-2', baseNow + 150);
        // Touch k1 so k2 becomes least-recently-used before adding k3
        cache.get(k1, baseNow + 200);
        cache.set(k3, 'res-3', baseNow + 250);

        const evictedLru =
          cache.get(k2, baseNow + 300) === undefined &&
          cache.get(k1, baseNow + 300) === 'res-1' &&
          cache.get(k3, baseNow + 300) === 'res-3';
        const expiredAfterTtl = cache.get(k1, baseNow + 1500) === undefined;

        const passed = k1 === k1Same && initialMiss && normalizedHit && evictedLru && expiredAfterTtl;
        return {
          passed,
          detail: passed
            ? 'Verified normalized cache key hit/miss, capacity-2 LRU eviction, and TTL expiration.'
            : 'LRU/TTL cache semantics failed validation.',
        };
      }
    ),

    measureCheck(
      'preset-canvas-image',
      'Preset multimodal canvas image generation check',
      () => {
        const presetImage = generateFloodSchoolPresetImage();
        const passed =
          presetImage.mimeType === 'image/jpeg' &&
          presetImage.width === 800 &&
          presetImage.height === 520 &&
          presetImage.base64Data.length > 5000 &&
          presetImage.previewUrl.startsWith('data:image/jpeg;base64,');
        return {
          passed,
          detail: passed
            ? `Generated ${presetImage.width}x${presetImage.height} JPEG scene (${Math.round(presetImage.sizeBytes / 1024)} KB).`
            : 'Canvas preset image output was invalid.',
        };
      }
    ),

    measureCheck(
      'missing-info-prompts',
      'Missing critical info prompt generation check',
      () => {
        const fallback = normalizeEmergencyAnalysis({}, 'en');
        const flood = runSimulatedTriage('flood-school', 'en', true);
        const passed =
          fallback.missingCriticalInfo.length >= 2 &&
          flood.missingCriticalInfo.length >= 2 &&
          flood.missingCriticalInfo.every((item) => item.trim().length > 10);
        return {
          passed,
          detail: passed
            ? `Confirmed ${flood.missingCriticalInfo.length} responder verification prompts generated per triage.`
            : 'Missing critical info prompts were empty or insufficient.',
        };
      }
    ),
  ];
}
