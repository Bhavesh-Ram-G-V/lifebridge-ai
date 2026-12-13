import { useCallback, useEffect, useMemo, useState } from 'react';
import { Check, Copy, FileText, Share2 } from 'lucide-react';
import { buildWhatsAppShareUrl } from '../security/inputValidator';
import { getLocalizedReportText } from '../services/geminiService';
import type {
  EmergencyAnalysisPayload,
  OutputLanguage,
} from '../types/emergency';
import { formatIncidentDateTime } from '../utils/triageFormatters';

interface ShareableReportProps {
  analysis: EmergencyAnalysisPayload;
  language: OutputLanguage;
  createdAt: string;
}

/**
 * Displays a plain-text bilingual dispatch summary with clipboard copy and
 * sanitized WhatsApp sharing support.
 */
export function ShareableReport({
  analysis,
  language,
  createdAt,
}: ShareableReportProps) {
  const isHindi = language === 'hi';
  const [copied, setCopied] = useState(false);

  const reportText = useMemo(
    () => getLocalizedReportText(analysis, language),
    [analysis, language]
  );

  const whatsappUrl = useMemo(
    () => buildWhatsAppShareUrl(reportText),
    [reportText]
  );

  const timestamp = useMemo(
    () => formatIncidentDateTime(createdAt),
    [createdAt]
  );

  useEffect(() => {
    if (!copied) return;
    const timer = window.setTimeout(() => setCopied(false), 2500);
    return () => window.clearTimeout(timer);
  }, [copied]);

  const handleCopy = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(reportText);
      setCopied(true);
    } catch {
      const el = document.createElement('textarea');
      el.value = reportText;
      el.setAttribute('readonly', '');
      el.style.position = 'absolute';
      el.style.left = '-9999px';
      document.body.appendChild(el);
      el.select();
      document.execCommand('copy');
      document.body.removeChild(el);
      setCopied(true);
    }
  }, [reportText]);

  return (
    <section
      aria-labelledby="shareable-report-heading"
      className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <FileText className="h-5 w-5 text-slate-800" aria-hidden="true" />
          <h2
            id="shareable-report-heading"
            className="font-display text-lg font-semibold text-slate-900"
          >
            {isHindi ? 'साझा करने योग्य घटना रिपोर्ट' : 'Shareable Incident Report'}
          </h2>
        </div>

        <span className="font-mono text-xs text-slate-500 tabular-nums">
          {timestamp}
        </span>
      </div>

      <p className="mt-1 text-xs text-slate-500">
        {isHindi
          ? 'आपातकालीन प्रतिक्रिया दलों, स्वयंसेवकों या परिवार के साथ तुरंत साझा करने के लिए तैयार।'
          : 'Formatted plain-text dispatch summary ready for responders, volunteers, or family.'}
      </p>

      <pre className="mt-3 whitespace-pre-wrap break-words rounded-xl border border-slate-200 bg-slate-50 p-3.5 font-mono text-xs leading-relaxed text-slate-800">
        {reportText}
      </pre>

      <div className="mt-4 flex flex-wrap items-center gap-2.5">
        <button
          type="button"
          onClick={() => void handleCopy()}
          className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-xs font-semibold text-slate-900 transition-colors hover:bg-slate-50 whitespace-nowrap sm:flex-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900"
        >
          {copied ? (
            <>
              <Check className="h-4 w-4 text-emerald-600" aria-hidden="true" />
              <span>{isHindi ? 'रिपोर्ट कॉपी हो गई' : 'Report Copied'}</span>
            </>
          ) : (
            <>
              <Copy className="h-4 w-4 text-slate-600" aria-hidden="true" />
              <span>{isHindi ? 'रिपोर्ट कॉपी करें' : 'Copy Report'}</span>
            </>
          )}
        </button>

        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-xl bg-emerald-700 px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-emerald-800 whitespace-nowrap sm:flex-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-800"
        >
          <Share2 className="h-4 w-4" aria-hidden="true" />
          <span>{isHindi ? 'WhatsApp पर साझा करें' : 'Share via WhatsApp'}</span>
        </a>

        <span
          role="status"
          aria-live="polite"
          className={`text-xs font-medium text-emerald-700 ${copied ? 'inline' : 'sr-only'}`}
        >
          {copied
            ? isHindi
              ? 'क्लिपबोर्ड पर कॉपी हो गया'
              : 'Copied to clipboard'
            : ''}
        </span>
      </div>
    </section>
  );
}
