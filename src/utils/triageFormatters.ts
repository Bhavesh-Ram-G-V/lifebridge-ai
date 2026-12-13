import {
  AlertOctagon,
  AlertTriangle,
  CheckCircle2,
  Info,
  type LucideIcon,
} from 'lucide-react';
import type {
  ActionTimeframe,
  OutputLanguage,
  TriageMode,
  UrgencyLevel,
} from '../types/emergency';

export interface UrgencyPresentation {
  label: string;
  classes: string;
  Icon: LucideIcon;
}

/**
 * Canonical display order for safety action checklist timeframes.
 */
export const TIMEFRAME_ORDER: readonly ActionTimeframe[] = [
  'Immediate (0-5 min)',
  'Short-Term (5-30 min)',
  'Follow-Up',
] as const;

/**
 * Maps an urgency level to accessible color, icon, and bilingual text presentation.
 */
export function getUrgencyPresentation(
  urgency: UrgencyLevel,
  language: OutputLanguage
): UrgencyPresentation {
  const isHindi = language === 'hi';
  switch (urgency) {
    case 'CRITICAL':
      return {
        label: isHindi ? 'अत्यंत गंभीर (CRITICAL)' : 'CRITICAL',
        classes: 'border-red-200 bg-red-50 text-red-800',
        Icon: AlertOctagon,
      };
    case 'HIGH':
      return {
        label: isHindi ? 'उच्च प्राथमिकता (HIGH)' : 'HIGH',
        classes: 'border-amber-200 bg-amber-50 text-amber-900',
        Icon: AlertTriangle,
      };
    case 'MODERATE':
      return {
        label: isHindi ? 'मध्यम (MODERATE)' : 'MODERATE',
        classes: 'border-blue-200 bg-blue-50 text-blue-800',
        Icon: Info,
      };
    case 'LOW':
      return {
        label: isHindi ? 'सामान्य (LOW)' : 'LOW',
        classes: 'border-emerald-200 bg-emerald-50 text-emerald-800',
        Icon: CheckCircle2,
      };
  }
}

/**
 * Returns the localized heading label for an action step timeframe.
 */
export function getTimeframeLabel(
  timeframe: ActionTimeframe,
  language: OutputLanguage
): string {
  if (language !== 'hi') return timeframe;
  switch (timeframe) {
    case 'Immediate (0-5 min)':
      return 'तत्काल (0-5 मिनट)';
    case 'Short-Term (5-30 min)':
      return 'अल्पकालिक (5-30 मिनट)';
    case 'Follow-Up':
      return 'अनुवर्ती कार्रवाई (Follow-Up)';
  }
}

/**
 * Returns a concise human-readable engine/mode label for triage metadata.
 */
export function getEngineDisplayLabel(mode: TriageMode, modelUsed?: string): string {
  if (mode === 'live') {
    return modelUsed ?? 'gemini-3.5-flash-lite';
  }
  if (mode === 'offline-fallback') {
    return 'Offline Triage Engine';
  }
  return 'Deterministic Preview';
}

/**
 * Formats an ISO timestamp into a short local time string.
 */
export function formatIncidentTime(isoTimestamp: string): string {
  return new Date(isoTimestamp).toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
  });
}

/**
 * Formats an ISO timestamp into a medium date and short time string.
 */
export function formatIncidentDateTime(isoTimestamp: string): string {
  return new Date(isoTimestamp).toLocaleString([], {
    dateStyle: 'medium',
    timeStyle: 'short',
  });
}
