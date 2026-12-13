import { KeyRound, ShieldAlert, ShieldCheck } from 'lucide-react';
import type { OutputLanguage } from '../types/emergency';

interface HeaderProps {
  language: OutputLanguage;
  onLanguageChange: (lang: OutputLanguage) => void;
  hasActiveApiKey: boolean;
  serverKeyConfigured: boolean;
  onOpenApiKeyModal: () => void;
  onOpenVerificationModal: () => void;
}

export function Header({
  language,
  onLanguageChange,
  hasActiveApiKey,
  serverKeyConfigured,
  onOpenApiKeyModal,
  onOpenVerificationModal,
}: HeaderProps) {
  const isHindi = language === 'hi';

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-2.5 sm:px-6 lg:px-8">
        {/* Brand Title & Subtitle */}
        <div className="min-w-0">
          <div className="flex items-baseline gap-2.5">
            <h1 className="font-display text-lg font-bold tracking-tight text-slate-900 sm:text-xl whitespace-nowrap">
              LIFEBridge AI
            </h1>
            <span className="hidden text-xs font-medium text-slate-500 sm:inline whitespace-nowrap">
              {isHindi
                ? 'वास्तविक संकटों को त्वरित कार्रवाई में बदलें'
                : 'Turning Real-World Crises into Action'}
            </span>
          </div>
          <p className="text-xs text-slate-500 sm:hidden truncate">
            {isHindi
              ? 'वास्तविक संकटों को त्वरित कार्रवाई में बदलें'
              : 'Turning Real-World Crises into Action'}
          </p>
        </div>

        {/* Action Controls */}
        <nav
          aria-label={isHindi ? 'प्राथमिक नियंत्रण' : 'Primary controls'}
          className="flex items-center gap-2 sm:gap-3"
        >
          {/* Global Output Language Switch */}
          <div
            role="group"
            aria-label={isHindi ? 'आउटपुट भाषा चुनें' : 'Select output language'}
            className="inline-flex items-center rounded-lg border border-slate-200 bg-slate-100 p-0.5"
          >
            <button
              type="button"
              onClick={() => onLanguageChange('en')}
              aria-pressed={language === 'en'}
              className={`min-h-[38px] rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900 ${
                language === 'en'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              English
            </button>
            <button
              type="button"
              onClick={() => onLanguageChange('hi')}
              aria-pressed={language === 'hi'}
              className={`min-h-[38px] rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900 ${
                language === 'hi'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              हिन्दी (Hindi)
            </button>
          </div>

          {/* API Key Status Button */}
          <button
            type="button"
            onClick={onOpenApiKeyModal}
            className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900 ${
              hasActiveApiKey
                ? 'border-emerald-200 bg-emerald-50 text-emerald-800 hover:bg-emerald-100'
                : 'border-amber-300 bg-amber-50 text-amber-900 hover:bg-amber-100'
            }`}
          >
            <KeyRound className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>
              {hasActiveApiKey
                ? serverKeyConfigured
                  ? isHindi
                    ? 'API कुंजी सक्रिय'
                    : 'API Key: Server'
                  : isHindi
                    ? 'API कुंजी: सत्र'
                    : 'API Key: Session'
                : isHindi
                  ? 'API कुंजी जोड़ें'
                  : 'API Key'}
            </span>
          </button>

          {/* Verification Suite Button */}
          <button
            type="button"
            onClick={onOpenVerificationModal}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 hover:text-slate-900 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900"
          >
            <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-slate-600" aria-hidden="true" />
            <span className="hidden sm:inline">
              {isHindi ? 'सत्यापन जांच' : 'Verification Suite'}
            </span>
            <span className="sm:hidden">{isHindi ? 'जांच' : 'Verify'}</span>
          </button>
        </nav>
      </div>

      {/* Permanent High-Contrast Safety Disclaimer */}
      <div className="border-t border-slate-800 bg-slate-900 text-white">
        <div className="mx-auto flex max-w-7xl items-center gap-2.5 px-4 py-2 text-xs sm:px-6 lg:px-8">
          <ShieldAlert
            className="h-4 w-4 shrink-0 text-amber-400"
            aria-hidden="true"
          />
          <p className="leading-snug text-slate-100">
            {isHindi ? (
              <>
                एआई मार्गदर्शन केवल स्थितिजन्य जागरूकता के लिए है और पेशेवर बचाव सेवाओं का विकल्प नहीं है। जानलेवा आपात स्थिति में तुरंत{' '}
                <a
                  href="tel:112"
                  className="font-mono font-semibold text-amber-300 underline underline-offset-2 hover:text-amber-200 focus-visible:outline-2 focus-visible:outline-amber-300"
                >
                  112
                </a>{' '}
                पर कॉल करें।
              </>
            ) : (
              <>
                AI guidance supports situational awareness only and is not a substitute for professional responders. Always dial{' '}
                <a
                  href="tel:112"
                  className="font-mono font-semibold text-amber-300 underline underline-offset-2 hover:text-amber-200 focus-visible:outline-2 focus-visible:outline-amber-300"
                >
                  112
                </a>{' '}
                immediately in life-threatening emergencies.
              </>
            )}
          </p>
        </div>
      </div>
    </header>
  );
}
