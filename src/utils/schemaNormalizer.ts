import { enforceVerifiedResources } from '../data/verifiedResources.ts';
import { sanitizeEmergencyText } from '../security/inputValidator.ts';
import type {
  ActionStep,
  ActionTimeframe,
  DetectedRisk,
  EmergencyAnalysisPayload,
  EmergencyCategory,
  OutputLanguage,
  UrgencyLevel,
} from '../types/emergency.ts';

export const VALID_CATEGORIES: readonly EmergencyCategory[] = [
  'Flood / Waterlogging',
  'Road Accident',
  'Medical Emergency',
  'Missing Person',
  'Food / Essential Shortage',
  'Public Safety Threat',
];

export const VALID_URGENCIES: readonly UrgencyLevel[] = [
  'CRITICAL',
  'HIGH',
  'MODERATE',
  'LOW',
];

export const VALID_TIMEFRAMES: readonly ActionTimeframe[] = [
  'Immediate (0-5 min)',
  'Short-Term (5-30 min)',
  'Follow-Up',
];

export function normalizeEmergencyAnalysis(
  raw: unknown,
  outputLanguage: OutputLanguage
): EmergencyAnalysisPayload {
  const record = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;

  const category = VALID_CATEGORIES.includes(record.category as EmergencyCategory)
    ? (record.category as EmergencyCategory)
    : 'Public Safety Threat';

  const urgencyLevel = VALID_URGENCIES.includes(record.urgencyLevel as UrgencyLevel)
    ? (record.urgencyLevel as UrgencyLevel)
    : 'HIGH';

  const rawRisks = Array.isArray(record.detectedRisks) ? record.detectedRisks : [];
  const detectedRisks: DetectedRisk[] = rawRisks
    .map((item) => {
      const r = (item && typeof item === 'object' ? item : {}) as Record<string, unknown>;
      const text = sanitizeEmergencyText(typeof r.risk === 'string' ? r.risk : '').text;
      if (!text) return null;
      return {
        risk: text,
        severity: r.severity === 'HIGH' ? 'HIGH' : 'MEDIUM',
      } satisfies DetectedRisk;
    })
    .filter((item): item is DetectedRisk => item !== null)
    .slice(0, 8);

  const rawActions = Array.isArray(record.actionPlan) ? record.actionPlan : [];
  const actionPlan: ActionStep[] = rawActions
    .map((item, idx) => {
      const a = (item && typeof item === 'object' ? item : {}) as Record<string, unknown>;
      const title = sanitizeEmergencyText(typeof a.title === 'string' ? a.title : '').text;
      const instruction = sanitizeEmergencyText(
        typeof a.instruction === 'string' ? a.instruction : ''
      ).text;
      if (!title && !instruction) return null;
      const timeframe = VALID_TIMEFRAMES.includes(a.timeframe as ActionTimeframe)
        ? (a.timeframe as ActionTimeframe)
        : 'Immediate (0-5 min)';
      return {
        stepNumber:
          typeof a.stepNumber === 'number' && a.stepNumber > 0
            ? Math.round(a.stepNumber)
            : idx + 1,
        title: title || `Step ${idx + 1}`,
        instruction: instruction || title,
        timeframe,
      } satisfies ActionStep;
    })
    .filter((item): item is ActionStep => item !== null)
    .slice(0, 10)
    .map((step, idx) => ({ ...step, stepNumber: idx + 1 }));

  const rawResources = Array.isArray(record.recommendedResourceIds)
    ? record.recommendedResourceIds
    : [];
  const recommendedResourceIds = enforceVerifiedResources(
    rawResources.map((item) => {
      const r = (item && typeof item === 'object' ? item : {}) as Record<string, unknown>;
      return {
        id: typeof r.id === 'string' ? r.id : '',
        reason: sanitizeEmergencyText(typeof r.reason === 'string' ? r.reason : '').text,
      };
    }),
    outputLanguage === 'hi'
      ? 'तत्काल आपातकालीन समन्वय के लिए सत्यापित राष्ट्रीय हेल्पलाइन।'
      : 'Verified national emergency helpline for immediate coordination.'
  );

  const rawMissing = Array.isArray(record.missingCriticalInfo)
    ? record.missingCriticalInfo
    : [];
  const missingCriticalInfo = rawMissing
    .map((entry) => sanitizeEmergencyText(typeof entry === 'string' ? entry : '').text)
    .filter((entry) => entry.length > 0)
    .slice(0, 5);

  const fallbackMissing =
    outputLanguage === 'hi'
      ? [
          'सटीक स्थान, नजदीकी लैंडमार्क या पिन कोड',
          'प्रभावित या घायल व्यक्तियों की अनुमानित संख्या',
        ]
      : [
          'Exact street landmark, GPS pin, or building floor',
          'Approximate headcount and immediate medical injuries',
        ];

  const incidentTitle =
    sanitizeEmergencyText(typeof record.incidentTitle === 'string' ? record.incidentTitle : '')
      .text ||
    (outputLanguage === 'hi' ? 'आपातकालीन स्थिति विश्लेषण' : 'Emergency Situation Assessment');

  const confidenceNote =
    sanitizeEmergencyText(typeof record.confidenceNote === 'string' ? record.confidenceNote : '')
      .text ||
    (outputLanguage === 'hi'
      ? 'यह आकलन केवल उपयोगकर्ता द्वारा दिए गए विवरण पर आधारित है। सटीक स्थान और गंभीरता की पुष्टि प्रथम उत्तरदाताओं से करें।'
      : 'Assessment is grounded strictly in submitted text/media. Confirm exact location, headcount, and hazards directly with responders.');

  const situationSummary =
    sanitizeEmergencyText(
      typeof record.situationSummary === 'string' ? record.situationSummary : ''
    ).text || incidentTitle;

  const shareableReportEnglish =
    sanitizeEmergencyText(
      typeof record.shareableReportEnglish === 'string' ? record.shareableReportEnglish : ''
    ).text ||
    `INCIDENT: ${incidentTitle}\nURGENCY: ${urgencyLevel}\nSUMMARY: ${situationSummary}\nHELPLINES: ${recommendedResourceIds.map((r) => r.id).join(', ')}`;

  const shareableReportHindi =
    sanitizeEmergencyText(
      typeof record.shareableReportHindi === 'string' ? record.shareableReportHindi : ''
    ).text ||
    `आपात सूचना: ${incidentTitle}\nगंभीरता: ${urgencyLevel}\nसारांश: ${situationSummary}\nसत्यापित हेल्पलाइन: ${recommendedResourceIds.map((r) => r.id).join(', ')}`;

  return {
    incidentTitle,
    category,
    urgencyLevel,
    confidenceNote,
    situationSummary,
    detectedRisks:
      detectedRisks.length > 0
        ? detectedRisks
        : [
            {
              risk:
                outputLanguage === 'hi'
                  ? 'स्थिति की गंभीरता के कारण तत्काल सावधानी आवश्यक है'
                  : 'Active safety risk requiring immediate situational verification',
              severity: urgencyLevel === 'CRITICAL' || urgencyLevel === 'HIGH' ? 'HIGH' : 'MEDIUM',
            },
          ],
    actionPlan:
      actionPlan.length > 0
        ? actionPlan
        : [
            {
              stepNumber: 1,
              title:
                outputLanguage === 'hi'
                  ? 'आपातकालीन हेल्पलाइन 112 पर कॉल करें'
                  : 'Dial 112 Emergency Dispatch',
              instruction:
                outputLanguage === 'hi'
                  ? 'तुरंत 112 पर कॉल करें और सटीक लैंडमार्क तथा स्थिति बताएं।'
                  : 'Call 112 immediately with your exact landmark and current hazard details.',
              timeframe: 'Immediate (0-5 min)',
            },
          ],
    recommendedResourceIds,
    shareableReportEnglish,
    shareableReportHindi,
    missingCriticalInfo: missingCriticalInfo.length > 0 ? missingCriticalInfo : fallbackMissing,
  };
}
