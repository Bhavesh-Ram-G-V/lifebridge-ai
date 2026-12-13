import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  CheckCircle2,
  Copy,
  Play,
  ShieldCheck,
  X,
  XCircle,
} from 'lucide-react';
import type { OutputLanguage, SelfTestCheckResult } from '../types/emergency';
import { runVerificationSuite } from '../utils/selfTest';

interface VerificationModalProps {
  isOpen: boolean;
  language: OutputLanguage;
  onClose: () => void;
}

/**
 * In-app deterministic security, accessibility, caching, and non-fabrication
 * verification suite runner modal.
 */
export function VerificationModal({
  isOpen,
  language,
  onClose,
}: VerificationModalProps) {
  const [results, setResults] = useState<SelfTestCheckResult[]>([]);
  const [copiedSummary, setCopiedSummary] = useState(false);
  const rerunButtonRef = useRef<HTMLButtonElement | null>(null);
  const isHindi = language === 'hi';

  const runChecks = useCallback(() => {
    setResults(runVerificationSuite());
    setCopiedSummary(false);
  }, []);

  useEffect(() => {
    if (isOpen) {
      runChecks();
      const frameId = window.requestAnimationFrame(() => {
        rerunButtonRef.current?.focus();
      });
      return () => window.cancelAnimationFrame(frameId);
    }
    return undefined;
  }, [isOpen, runChecks]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  useEffect(() => {
    if (!copiedSummary) return;
    const timer = window.setTimeout(() => setCopiedSummary(false), 2500);
    return () => window.clearTimeout(timer);
  }, [copiedSummary]);

  const { passedCount, totalMs, summaryText } = useMemo(() => {
    const passed = results.filter((r) => r.passed).length;
    const total = results.reduce((acc, r) => acc + r.durationMs, 0).toFixed(2);
    const lines = [
      `LIFEBridge AI Verification Suite: ${passed}/${results.length} passed (${total} ms)`,
      ...results.map(
        (r, i) =>
          `${String(i + 1).padStart(2, '0')}. [${r.passed ? 'PASS' : 'FAIL'}] ${r.name} (${r.durationMs.toFixed(2)}ms) - ${r.detail}`
      ),
    ];
    return {
      passedCount: passed,
      totalMs: total,
      summaryText: lines.join('\n'),
    };
  }, [results]);

  const handleCopySummary = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(summaryText);
      setCopiedSummary(true);
    } catch {
      const el = document.createElement('textarea');
      el.value = summaryText;
      el.setAttribute('readonly', '');
      el.style.position = 'absolute';
      el.style.left = '-9999px';
      document.body.appendChild(el);
      el.select();
      document.execCommand('copy');
      document.body.removeChild(el);
      setCopiedSummary(true);
    }
  }, [summaryText]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="verification-modal-title"
    >
      <div className="flex max-h-[88vh] w-full max-w-2xl flex-col rounded-2xl border border-slate-200 bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="h-5 w-5 text-slate-800" aria-hidden="true" />
            <div>
              <h2
                id="verification-modal-title"
                className="font-display text-base font-semibold text-slate-900"
              >
                {isHindi
                  ? 'सुरक्षा एवं गैर-मनगढ़ंत सत्यापन सूट'
                  : 'Security & Non-Fabrication Verification Suite'}
              </h2>
              <p className="text-xs text-slate-500 tabular-nums" aria-live="polite">
                {passedCount}/{results.length}{' '}
                {isHindi ? 'जांच उत्तीर्ण' : 'checks passed'} · {totalMs} ms
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={isHindi ? 'बंद करें' : 'Close dialog'}
            className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-slate-900"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="overflow-y-auto px-5 py-4">
          <ul className="divide-y divide-slate-100">
            {results.map((check, idx) => (
              <li key={check.id} className="py-3 first:pt-0 last:pb-0">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-2.5">
                    {check.passed ? (
                      <CheckCircle2
                        className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600"
                        aria-hidden="true"
                      />
                    ) : (
                      <XCircle
                        className="mt-0.5 h-4 w-4 shrink-0 text-red-600"
                        aria-hidden="true"
                      />
                    )}
                    <div>
                      <p className="text-sm font-medium text-slate-900">
                        <span className="mr-1.5 font-mono text-xs text-slate-400 tabular-nums">
                          {String(idx + 1).padStart(2, '0')}.
                        </span>
                        {check.name}
                      </p>
                      <p className="mt-0.5 text-xs leading-relaxed text-slate-600">
                        {check.detail}
                      </p>
                    </div>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    <span className="font-mono text-xs text-slate-500 tabular-nums">
                      {check.durationMs.toFixed(2)}ms
                    </span>
                    <span
                      className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-xs font-semibold ${
                        check.passed
                          ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                          : 'border-red-200 bg-red-50 text-red-800'
                      }`}
                    >
                      {check.passed ? 'PASS' : 'FAIL'}
                    </span>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 px-5 py-3.5">
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <span>
              {isHindi
                ? `सभी ${results.length} परीक्षण स्थानीय ब्राउज़र में बिना नेटवर्क कॉल के चलते हैं।`
                : `All ${results.length} deterministic checks run locally in-browser.`}
            </span>
            <span role="status" aria-live="polite" className="font-medium text-emerald-700">
              {copiedSummary ? (isHindi ? 'सारांश कॉपी हुआ' : 'Summary copied') : ''}
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => void handleCopySummary()}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-800 hover:bg-slate-50 whitespace-nowrap"
            >
              {copiedSummary ? (
                <Check className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
              ) : (
                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              <span>{isHindi ? 'सारांश कॉपी करें' : 'Copy Summary'}</span>
            </button>
            <button
              ref={rerunButtonRef}
              type="button"
              onClick={runChecks}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-800 hover:bg-slate-50 whitespace-nowrap"
            >
              <Play className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{isHindi ? 'पुनः चलाएं' : 'Re-run Checks'}</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="min-h-[40px] rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800 whitespace-nowrap"
            >
              {isHindi ? 'बंद करें' : 'Done'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default VerificationModal;
