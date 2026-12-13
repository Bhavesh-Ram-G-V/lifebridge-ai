import { useCallback, useEffect, useRef, useState } from 'react';
import { CheckCircle2, Eye, EyeOff, KeyRound, Lock, X } from 'lucide-react';
import type { OutputLanguage } from '../types/emergency';

interface ApiKeyModalProps {
  isOpen: boolean;
  language: OutputLanguage;
  serverKeyConfigured: boolean;
  sessionApiKey: string;
  onSaveSessionKey: (key: string) => void;
  onClose: () => void;
}

/**
 * Session-only Gemini API key dialog; credentials stay exclusively in React memory.
 */
export function ApiKeyModal({
  isOpen,
  language,
  serverKeyConfigured,
  sessionApiKey,
  onSaveSessionKey,
  onClose,
}: ApiKeyModalProps) {
  const [draftKey, setDraftKey] = useState(sessionApiKey);
  const [showKey, setShowKey] = useState(false);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const isHindi = language === 'hi';

  useEffect(() => {
    setDraftKey(sessionApiKey);
    if (isOpen) {
      const frameId = window.requestAnimationFrame(() => {
        inputRef.current?.focus();
      });
      return () => window.cancelAnimationFrame(frameId);
    }
    return undefined;
  }, [sessionApiKey, isOpen]);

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

  const handleSubmit = useCallback(
    (event: React.FormEvent) => {
      event.preventDefault();
      onSaveSessionKey(draftKey.trim());
      onClose();
    },
    [draftKey, onClose, onSaveSessionKey]
  );

  const handleClear = useCallback(() => {
    setDraftKey('');
    onSaveSessionKey('');
  }, [onSaveSessionKey]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="api-key-modal-title"
    >
      <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
          <div className="flex items-center gap-2.5">
            <KeyRound className="h-5 w-5 text-slate-700" aria-hidden="true" />
            <h2
              id="api-key-modal-title"
              className="font-display text-base font-semibold text-slate-900"
            >
              {isHindi ? 'Gemini API कुंजी सेटिंग्स' : 'Gemini API Key Settings'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={isHindi ? 'मॉडल बंद करें' : 'Close dialog'}
            className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-slate-900"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 px-5 py-5">
          {serverKeyConfigured ? (
            <div className="flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 p-3.5 text-xs text-emerald-900">
              <CheckCircle2
                className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700"
                aria-hidden="true"
              />
              <div>
                <p className="font-semibold">
                  {isHindi
                    ? 'सर्वर वातावरण कुंजी (GEMINI_API_KEY) सक्रिय है'
                    : 'Server Environment Key (GEMINI_API_KEY) Active'}
                </p>
                <p className="mt-1 leading-relaxed text-emerald-800">
                  {isHindi
                    ? 'लाइव मल्टीमॉडल विश्लेषण सीधे सर्वर प्रॉक्सी से चल रहा है। आपको नीचे अलग से कुंजी डालने की आवश्यकता नहीं है।'
                    : 'Live Gemini 3.5 Flash Lite multimodal triage is running directly via the server environment. You do not need to enter a key below.'}
                </p>
              </div>
            </div>
          ) : (
            <div className="rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-xs text-amber-950">
              <p className="font-semibold">
                {isHindi
                  ? 'जीरो-की मूल्यांकन मोड उपलब्ध है'
                  : 'Zero-Key Demo Preview Available'}
              </p>
              <p className="mt-1 leading-relaxed text-amber-900">
                {isHindi
                  ? 'बिना API कुंजी के भी तीनों डेमो प्रीसेट स्थानीय सिम्युलेटेड इंजन से चलते हैं। कस्टम टेक्स्ट, फोटो और ऑडियो के लिए अपनी Gemini API कुंजी जोड़ें।'
                  : 'All 3 Demo Presets run end-to-end without a key via Simulated Preview. Add a Gemini API key below for live multimodal AI on custom text, images, and audio.'}
              </p>
            </div>
          )}

          <div>
            <label
              htmlFor="gemini-session-key-input"
              className="block text-xs font-semibold text-slate-700"
            >
              {isHindi
                ? 'सत्र-सीमित Gemini API कुंजी (वैकल्पिक)'
                : 'Session-Only Gemini API Key (Optional)'}
            </label>
            <div className="relative mt-1.5">
              <input
                ref={inputRef}
                id="gemini-session-key-input"
                type={showKey ? 'text' : 'password'}
                value={draftKey}
                onChange={(e) => setDraftKey(e.target.value)}
                autoComplete="off"
                spellCheck={false}
                placeholder="AIza..."
                className="w-full rounded-lg border border-slate-300 bg-white py-2.5 pl-3 pr-11 font-mono text-sm text-slate-900 placeholder:text-slate-400 focus:border-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900/15"
              />
              <button
                type="button"
                onClick={() => setShowKey((prev) => !prev)}
                aria-label={showKey ? 'Hide API key' : 'Show API key'}
                className="absolute inset-y-0 right-1 flex min-w-[40px] items-center justify-center rounded-md text-slate-500 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-slate-900"
              >
                {showKey ? (
                  <EyeOff className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <Eye className="h-4 w-4" aria-hidden="true" />
                )}
              </button>
            </div>
            <p className="mt-2 flex items-center gap-1.5 text-xs text-slate-500">
              <Lock className="h-3.5 w-3.5 shrink-0 text-slate-400" aria-hidden="true" />
              <span>
                {isHindi
                  ? 'केवल React मेमोरी (session state) में सुरक्षित रहती है — localStorage या कंसोल में कभी सहेजी नहीं जाती।'
                  : 'Held strictly in React session memory only — never saved to localStorage and never logged to console.'}
              </span>
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
            <button
              type="button"
              onClick={handleClear}
              disabled={!draftKey && !sessionApiKey}
              className="min-h-[42px] rounded-lg border border-slate-200 px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40 whitespace-nowrap"
            >
              {isHindi ? 'कुंजी हटाएं' : 'Clear Session Key'}
            </button>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="min-h-[42px] rounded-lg border border-slate-200 px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap"
              >
                {isHindi ? 'रद्द करें' : 'Cancel'}
              </button>
              <button
                type="submit"
                className="min-h-[42px] rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800 whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900"
              >
                {isHindi ? 'सत्र के लिए सहेजें' : 'Save for Session'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}

export default ApiKeyModal;
