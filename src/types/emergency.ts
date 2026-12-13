export type OutputLanguage = 'en' | 'hi';

export type EmergencyCategory =
  | 'Flood / Waterlogging'
  | 'Road Accident'
  | 'Medical Emergency'
  | 'Missing Person'
  | 'Food / Essential Shortage'
  | 'Public Safety Threat';

export type UrgencyLevel = 'CRITICAL' | 'HIGH' | 'MODERATE' | 'LOW';

export type ActionTimeframe =
  | 'Immediate (0-5 min)'
  | 'Short-Term (5-30 min)'
  | 'Follow-Up';

export type PresetId = 'flood-school' | 'hindi-accident' | 'medical-food';

export interface DetectedRisk {
  risk: string;
  severity: 'HIGH' | 'MEDIUM';
}

export interface ActionStep {
  stepNumber: number;
  title: string;
  instruction: string;
  timeframe: ActionTimeframe;
}

export interface RecommendedResourceRef {
  id: string;
  reason: string;
}

export interface EmergencyAnalysisPayload {
  incidentTitle: string;
  category: EmergencyCategory;
  urgencyLevel: UrgencyLevel;
  confidenceNote: string;
  situationSummary: string;
  detectedRisks: DetectedRisk[];
  actionPlan: ActionStep[];
  recommendedResourceIds: RecommendedResourceRef[];
  shareableReportEnglish: string;
  shareableReportHindi: string;
  missingCriticalInfo: string[];
}

export type TriageMode = 'live' | 'simulated' | 'offline-fallback';

export interface TriageSessionEntry {
  sessionId: string;
  createdAt: string;
  mode: TriageMode;
  modelUsed?: string;
  cached?: boolean;
  language: OutputLanguage;
  presetId?: PresetId;
  rawInputText: string;
  inputExcerpt: string;
  hasImage: boolean;
  hasAudio: boolean;
  analysis: EmergencyAnalysisPayload;
  completedStepNumbers: number[];
}

export interface MediaAttachment {
  fileName: string;
  mimeType: string;
  sizeBytes: number;
  base64Data: string;
  previewUrl: string;
  width?: number;
  height?: number;
}

export interface AudioAttachment {
  fileName: string;
  mimeType: string;
  sizeBytes: number;
  base64Data: string;
  previewUrl: string;
  durationSec?: number;
}

export interface TriageRequestInput {
  text: string;
  outputLanguage: OutputLanguage;
  presetId?: PresetId;
  image?: {
    mimeType: string;
    base64Data: string;
  };
  audio?: {
    mimeType: string;
    base64Data: string;
  };
}

export interface SelfTestCheckResult {
  id: string;
  name: string;
  passed: boolean;
  durationMs: number;
  detail: string;
}
