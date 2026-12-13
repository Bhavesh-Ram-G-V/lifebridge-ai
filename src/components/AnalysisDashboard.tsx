import { useMemo } from 'react';
import {
  HelpCircle,
  Info,
  KeyRound,
  ShieldAlert,
} from 'lucide-react';
import type {
  EmergencyAnalysisPayload,
  OutputLanguage,
  TriageMode,
} from '../types/emergency';
import {
  formatIncidentTime,
  getEngineDisplayLabel,
  getUrgencyPresentation,
} from '../utils/triageFormatters';

interface AnalysisDashboardProps {
  analysis: EmergencyAnalysisPayload;
  language: OutputLanguage;
  mode: TriageMode;
  modelUsed?: string;
  cached?: boolean;
  createdAt: string;
  onOpenApiKeyModal: () => void;
}

/**
 * Displays structured emergency situational intelligence, urgency presentation,
 * uncertainty note, detected risks, and missing critical responder prompts.
 */
export function AnalysisDashboard({
  analysis,
  language,
  mode,
  modelUsed,
  cached,
  createdAt,
  onOpenApiKeyModal,
}: AnalysisDashboardProps) {
  const isHindi = language === 'hi';

  const urgency = useMemo(
    () => getUrgencyPresentation(analysis.urgencyLevel, language),
    [analysis.urgencyLevel, language]
  );
  const UrgencyIcon = urgency.Icon;

  const formattedTime = useMemo(
    () => formatIncidentTime(createdAt),
    [createdAt]
  );

  const engineLabel = useMemo(
    () => getEngineDisplayLabel(mode, modelUsed),
    [mode, modelUsed]
  );

  return (
    <section
      aria-labelledby="triage-summary-title"
      className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-6"
    >
      {/* Zero-Key Simulated Preview or Offline Triage Fallback Banner */}
      {mode === 'simulated' && (
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2.5 rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs text-amber-950">
          <div className="flex items-center gap-2 font-medium">
            <Info className="h-4 w-4 shrink-0 text-amber-700" aria-hidden="true" />
            <span>
              Simulated Preview — Add Gemini API Key for Live Multimodal AI
            </span>
          </div>
          <button
            type="button"
            onClick={onOpenApiKeyModal}
            className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border border-amber-300 bg-white px-2.5 py-1 text-xs font-semibold text-amber-950 hover:bg-amber-100 whitespace-nowrap"
          >
            <KeyRound className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{isHindi ? 'कुंजी जोड़ें' : 'Add API Key'}</span>
          </button>
        </div>
      )}

      {mode === 'offline-fallback' && (
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2.5 rounded-xl border border-blue-200 bg-blue-50 px-3.5 py-2.5 text-xs text-blue-950">
          <div className="flex items-center gap-2 font-medium">
            <Info className="h-4 w-4 shrink-0 text-blue-700" aria-hidden="true" />
            <span>Offline Triage Mode — Live Gemini Unavailable</span>
          </div>
          <button
            type="button"
            onClick={onOpenApiKeyModal}
            className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border border-blue-300 bg-white px-2.5 py-1 text-xs font-semibold text-blue-950 hover:bg-blue-100 whitespace-nowrap"
          >
            <KeyRound className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{isHindi ? 'API कुंजी जांचें' : 'API Key Settings'}</span>
          </button>
        </div>
      )}

      {/* Header Row: Urgency Badge + Unboxed Metadata */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <span
          className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-bold tracking-wide ${urgency.classes}`}
        >
          <UrgencyIcon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>{urgency.label}</span>
        </span>

        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
          <span className="font-medium text-slate-700">{analysis.category}</span>
          <span aria-hidden="true">·</span>
          <span className="font-mono tabular-nums">{formattedTime}</span>
          <span aria-hidden="true">·</span>
          <span>{engineLabel}</span>
          {cached && (
            <>
              <span aria-hidden="true">·</span>
              <span className="text-emerald-700 font-medium">
                {isHindi ? 'कैश परिणाम' : 'Cached'}
              </span>
            </>
          )}
        </div>
      </div>

      {/* Incident Title & Summary */}
      <h2
        id="triage-summary-title"
        className="mt-3 font-display text-xl font-bold tracking-tight text-slate-900 sm:text-2xl text-balance"
      >
        {analysis.incidentTitle}
      </h2>
      <p className="mt-2.5 text-sm leading-relaxed text-slate-700">
        {analysis.situationSummary}
      </p>

      {/* Confidence & Verification Notice */}
      <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-3 text-xs text-slate-700">
        <p className="font-semibold text-slate-900">
          {isHindi
            ? 'विश्वसनीयता एवं सत्यापन टिप्पणी'
            : 'Verification & Uncertainty Note'}
        </p>
        <p className="mt-1 leading-relaxed">{analysis.confidenceNote}</p>
      </div>

      {/* Detected Risks & Missing Critical Information */}
      <div className="mt-5 grid grid-cols-1 gap-5 border-t border-slate-100 pt-5 md:grid-cols-2">
        <div>
          <h3 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-600">
            <ShieldAlert className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
            <span>{isHindi ? 'पहचाने गए जोखिम' : 'Detected Risks'}</span>
          </h3>
          <ul className="mt-2.5 space-y-2">
            {analysis.detectedRisks.map((item, index) => (
              <li
                key={`${item.risk}-${index}`}
                className="flex items-start justify-between gap-2.5 rounded-lg border border-slate-100 bg-slate-50/70 px-3 py-2 text-xs"
              >
                <span className="leading-relaxed text-slate-800">{item.risk}</span>
                <span
                  className={`inline-flex shrink-0 items-center gap-1 rounded px-1.5 py-0.5 font-mono text-[11px] font-semibold ${
                    item.severity === 'HIGH'
                      ? 'bg-red-100 text-red-800'
                      : 'bg-amber-100 text-amber-900'
                  }`}
                >
                  {item.severity}
                </span>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-600">
            <HelpCircle className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
            <span>
              {isHindi
                ? 'उत्तरदाताओं के लिए आवश्यक जानकारी'
                : 'Missing Critical Info for Responders'}
            </span>
          </h3>
          <ul className="mt-2.5 space-y-2">
            {analysis.missingCriticalInfo.map((infoItem, index) => (
              <li
                key={`${infoItem}-${index}`}
                className="flex items-start gap-2 rounded-lg border border-slate-100 bg-slate-50/70 px-3 py-2 text-xs leading-relaxed text-slate-800"
              >
                <span className="font-mono font-semibold text-slate-500 tabular-nums">
                  {index + 1}.
                </span>
                <span>{infoItem}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
