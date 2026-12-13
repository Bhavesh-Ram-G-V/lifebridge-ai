import { Suspense, lazy, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Activity,
  History,
  Languages,
  Loader2,
  PhoneCall,
  ShieldCheck,
} from 'lucide-react';
import { ActionChecklist } from './components/ActionChecklist';
import { AnalysisDashboard } from './components/AnalysisDashboard';
import { Header } from './components/Header';
import { MultimodalInput } from './components/MultimodalInput';
import { ResourcePanel } from './components/ResourcePanel';
import { ShareableReport } from './components/ShareableReport';
import { sanitizeEmergencyText } from './security/inputValidator';
import {
  analyzeEmergency,
  fetchServerKeyStatus,
} from './services/geminiService';
import {
  type DemoPresetDefinition,
  runLocalContextualTriage,
} from './services/simulatedTriage';
import type {
  AudioAttachment,
  MediaAttachment,
  OutputLanguage,
  PresetId,
  TriageSessionEntry,
} from './types/emergency';
import { generateFloodSchoolPresetImage } from './utils/canvasPreset';

const ApiKeyModal = lazy(() => import('./components/ApiKeyModal'));
const VerificationModal = lazy(() => import('./components/VerificationModal'));

/**
 * Primary LIFEBridge AI application workspace connecting multimodal crisis intake,
 * structured situational intelligence, interactive action checklists, and verified
 * Indian helpline routing.
 */
export default function App() {
  const [language, setLanguage] = useState<OutputLanguage>('en');
  const [serverKeyConfigured, setServerKeyConfigured] = useState(false);
  // Session-only API key stored strictly in React memory (never localStorage, never logged)
  const [sessionApiKey, setSessionApiKey] = useState('');

  const [text, setText] = useState('');
  const [activePresetId, setActivePresetId] = useState<PresetId | undefined>(undefined);
  const [image, setImage] = useState<MediaAttachment | null>(null);
  const [audio, setAudio] = useState<AudioAttachment | null>(null);

  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [liveStatusMessage, setLiveStatusMessage] = useState('');

  const [sessions, setSessions] = useState<TriageSessionEntry[]>([]);
  const [activeSessionId, setActiveSessionId] = useState<string | null>(null);

  const [isApiKeyModalOpen, setIsApiKeyModalOpen] = useState(false);
  const [isVerificationModalOpen, setIsVerificationModalOpen] = useState(false);

  const abortControllerRef = useRef<AbortController | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    void fetchServerKeyStatus(controller.signal).then((configured) => {
      setServerKeyConfigured(configured);
    });
    return () => {
      controller.abort();
      abortControllerRef.current?.abort();
    };
  }, []);

  const readViteKeyConfigured = useMemo(
    () =>
      Boolean(
        ((import.meta.env as Record<string, string | undefined>).VITE_GEMINI_API_KEY ?? '').trim()
      ),
    []
  );

  const hasActiveApiKey =
    serverKeyConfigured || sessionApiKey.trim().length > 0 || readViteKeyConfigured;

  const activeSession = useMemo(
    () => sessions.find((s) => s.sessionId === activeSessionId) ?? null,
    [sessions, activeSessionId]
  );

  const openApiKeyModal = useCallback(() => setIsApiKeyModalOpen(true), []);
  const closeApiKeyModal = useCallback(() => setIsApiKeyModalOpen(false), []);
  const openVerificationModal = useCallback(() => setIsVerificationModalOpen(true), []);
  const closeVerificationModal = useCallback(() => setIsVerificationModalOpen(false), []);

  const runTriage = useCallback(
    async (params: {
      inputText: string;
      targetLang: OutputLanguage;
      presetId?: PresetId;
      attachedImage: MediaAttachment | null;
      attachedAudio: AudioAttachment | null;
    }) => {
      abortControllerRef.current?.abort();
      const controller = new AbortController();
      abortControllerRef.current = controller;

      setIsAnalyzing(true);
      setErrorMessage(null);
      setLiveStatusMessage(
        params.targetLang === 'hi'
          ? 'संकट रिपोर्ट का विश्लेषण किया जा रहा है।'
          : 'Analyzing emergency report.'
      );

      try {
        const result = await analyzeEmergency(
          {
            text: params.inputText,
            outputLanguage: params.targetLang,
            presetId: params.presetId,
            image: params.attachedImage
              ? {
                  mimeType: params.attachedImage.mimeType,
                  base64Data: params.attachedImage.base64Data,
                }
              : undefined,
            audio: params.attachedAudio
              ? {
                  mimeType: params.attachedAudio.mimeType,
                  base64Data: params.attachedAudio.base64Data,
                }
              : undefined,
          },
          {
            sessionApiKey,
            serverKeyConfigured,
            signal: controller.signal,
          }
        );

        const sanitizedExcerpt = sanitizeEmergencyText(params.inputText).text;
        const newSession: TriageSessionEntry = {
          sessionId: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          createdAt: new Date().toISOString(),
          mode: result.mode,
          modelUsed: result.modelUsed,
          cached: result.cached,
          language: params.targetLang,
          presetId: params.presetId,
          rawInputText: sanitizedExcerpt,
          inputExcerpt:
            sanitizedExcerpt.slice(0, 60) ||
            result.analysis.incidentTitle.slice(0, 60),
          hasImage: Boolean(params.attachedImage),
          hasAudio: Boolean(params.attachedAudio),
          analysis: result.analysis,
          completedStepNumbers: [],
        };

        setSessions((prev) => [newSession, ...prev].slice(0, 8));
        setActiveSessionId(newSession.sessionId);
        setLiveStatusMessage(
          params.targetLang === 'hi'
            ? `विश्लेषण पूर्ण: ${result.analysis.incidentTitle}`
            : `Triage ready: ${result.analysis.incidentTitle}`
        );
      } catch (err) {
        if (err instanceof DOMException && err.name === 'AbortError') {
          setLiveStatusMessage('Analysis cancelled.');
          return;
        }
        const message =
          err instanceof Error
            ? err.message
            : 'Unable to complete emergency analysis. Please try again.';
        setErrorMessage(message);
        setLiveStatusMessage(`Error: ${message}`);
      } finally {
        if (abortControllerRef.current === controller) {
          setIsAnalyzing(false);
        }
      }
    },
    [serverKeyConfigured, sessionApiKey]
  );

  const handleSelectPreset = useCallback(
    (preset: DemoPresetDefinition) => {
      let presetImage: MediaAttachment | null = null;
      if (preset.includesCanvasFloodImage) {
        presetImage = generateFloodSchoolPresetImage();
      }
      setText(preset.text);
      setActivePresetId(preset.id);
      setImage(presetImage);
      setAudio(null);

      void runTriage({
        inputText: preset.text,
        targetLang: language,
        presetId: preset.id,
        attachedImage: presetImage,
        attachedAudio: null,
      });
    },
    [language, runTriage]
  );

  const handleSubmit = useCallback(() => {
    void runTriage({
      inputText: text,
      targetLang: language,
      presetId: activePresetId,
      attachedImage: image,
      attachedAudio: audio,
    });
  }, [activePresetId, audio, image, language, runTriage, text]);

  const handleCancel = useCallback(() => {
    abortControllerRef.current?.abort();
    setIsAnalyzing(false);
    setLiveStatusMessage(
      language === 'hi' ? 'विश्लेषण रद्द किया गया।' : 'Triage analysis cancelled.'
    );
  }, [language]);

  const handleLanguageChange = useCallback(
    (nextLang: OutputLanguage) => {
      setLanguage(nextLang);
      setSessions((prev) =>
        prev.map((entry) => {
          if (
            entry.sessionId === activeSessionId &&
            (entry.mode === 'simulated' || entry.mode === 'offline-fallback')
          ) {
            return {
              ...entry,
              language: nextLang,
              analysis: runLocalContextualTriage({
                text: entry.rawInputText,
                lang: nextLang,
                presetId: entry.presetId,
                hasAttachedImage: entry.hasImage,
                hasAttachedAudio: entry.hasAudio,
              }),
            };
          }
          return entry;
        })
      );
    },
    [activeSessionId]
  );

  const handleToggleStep = useCallback(
    (stepNumber: number) => {
      if (!activeSessionId) return;
      setSessions((prev) =>
        prev.map((session) => {
          if (session.sessionId !== activeSessionId) return session;
          const exists = session.completedStepNumbers.includes(stepNumber);
          return {
            ...session,
            completedStepNumbers: exists
              ? session.completedStepNumbers.filter((n) => n !== stepNumber)
              : [...session.completedStepNumbers, stepNumber],
          };
        })
      );
    },
    [activeSessionId]
  );

  const handleTextChange = useCallback((nextText: string) => {
    setText(nextText);
    setActivePresetId(undefined);
  }, []);

  const handleImageChange = useCallback((next: MediaAttachment | null) => {
    setImage(next);
    setActivePresetId(undefined);
  }, []);

  const handleAudioChange = useCallback((next: AudioAttachment | null) => {
    setAudio(next);
    setActivePresetId(undefined);
  }, []);

  const isHindi = language === 'hi';

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900">
      <Header
        language={language}
        onLanguageChange={handleLanguageChange}
        hasActiveApiKey={hasActiveApiKey}
        serverKeyConfigured={serverKeyConfigured}
        onOpenApiKeyModal={openApiKeyModal}
        onOpenVerificationModal={openVerificationModal}
      />

      {/* Screen-reader polite status region */}
      <div aria-live="polite" className="sr-only">
        {liveStatusMessage}
      </div>

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-5 sm:px-6 lg:px-8">
        {/* Session Triage History Bar */}
        {sessions.length > 0 && (
          <section
            aria-label={isHindi ? 'सत्र इतिहास' : 'Session triage history'}
            className="mb-5 flex items-center gap-2 overflow-x-auto pb-1"
          >
            <div className="flex shrink-0 items-center gap-1.5 text-xs font-semibold text-slate-500">
              <History className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{isHindi ? 'सत्र लॉग:' : 'Session Log:'}</span>
            </div>
            {sessions.map((entry) => {
              const isSelected = entry.sessionId === activeSessionId;
              return (
                <button
                  key={entry.sessionId}
                  type="button"
                  onClick={() => setActiveSessionId(entry.sessionId)}
                  className={`inline-flex min-h-[38px] max-w-[240px] shrink-0 items-center gap-2 rounded-lg border px-3 py-1.5 text-xs transition-colors focus-visible:outline-2 focus-visible:outline-slate-900 ${
                    isSelected
                      ? 'border-slate-900 bg-slate-900 text-white'
                      : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  <span
                    className={`font-mono text-[10px] font-bold ${
                      isSelected
                        ? 'text-amber-300'
                        : entry.analysis.urgencyLevel === 'CRITICAL'
                          ? 'text-red-700'
                          : 'text-amber-700'
                    }`}
                  >
                    {entry.analysis.urgencyLevel}
                  </span>
                  <span className="truncate font-medium">
                    {entry.analysis.incidentTitle}
                  </span>
                </button>
              );
            })}
          </section>
        )}

        {/* Primary 2-Column Triage Workspace */}
        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
          {/* Left Column: Multimodal Crisis Intake */}
          <div className="lg:col-span-5 lg:sticky lg:top-28">
            <MultimodalInput
              language={language}
              text={text}
              onTextChange={handleTextChange}
              activePresetId={activePresetId}
              onSelectPreset={handleSelectPreset}
              image={image}
              onImageChange={handleImageChange}
              audio={audio}
              onAudioChange={handleAudioChange}
              isAnalyzing={isAnalyzing}
              onSubmit={handleSubmit}
              onCancel={handleCancel}
              errorMessage={errorMessage}
            />
          </div>

          {/* Right Column: Structured Intelligence, Action Plan, Verified Resources, Shareable Report */}
          <div className="space-y-6 lg:col-span-7">
            {isAnalyzing ? (
              <section
                aria-label={isHindi ? 'लोड हो रहा है' : 'Analyzing emergency report'}
                className="rounded-2xl border border-slate-200 bg-white p-6"
              >
                <div className="flex items-center gap-3">
                  <Loader2
                    className="h-5 w-5 animate-spin text-slate-900"
                    aria-hidden="true"
                  />
                  <div>
                    <h2 className="font-display text-base font-semibold text-slate-900">
                      {isHindi
                        ? 'स्थितिजन्य विश्लेषण तैयार हो रहा है...'
                        : 'Generating Structured Situational Triage...'}
                    </h2>
                    <p className="text-xs text-slate-500">
                      {isHindi
                        ? 'सुरक्षा जोखिम, चरणबद्ध योजना और सत्यापित हेल्पलाइन मिलान जारी है।'
                        : 'Evaluating risks, prioritizing safety steps, and matching verified Indian helplines.'}
                    </p>
                  </div>
                </div>
                <div className="mt-5 space-y-3">
                  <div className="h-6 w-2/3 animate-pulse rounded-lg bg-slate-100" />
                  <div className="h-20 w-full animate-pulse rounded-xl bg-slate-100" />
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div className="h-28 animate-pulse rounded-xl bg-slate-100" />
                    <div className="h-28 animate-pulse rounded-xl bg-slate-100" />
                  </div>
                </div>
              </section>
            ) : activeSession ? (
              <>
                {activeSession.mode === 'live' &&
                  activeSession.language !== language && (
                    <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-blue-200 bg-blue-50 px-4 py-2.5 text-xs text-blue-950">
                      <div className="flex items-center gap-2">
                        <Languages className="h-4 w-4 text-blue-700" aria-hidden="true" />
                        <span>
                          {isHindi
                            ? 'यह लाइव विश्लेषण पहले अंग्रेजी में तैयार हुआ था। नीचे शेयर करने योग्य रिपोर्ट और हेल्पलाइन हिन्दी में हैं।'
                            : 'This live triage was generated in Hindi. Shareable report and helplines below are shown in English.'}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          void runTriage({
                            inputText: text || activeSession.inputExcerpt,
                            targetLang: language,
                            presetId: activeSession.presetId,
                            attachedImage: image,
                            attachedAudio: audio,
                          })
                        }
                        className="min-h-[34px] rounded-lg border border-blue-300 bg-white px-3 py-1 font-semibold text-blue-900 hover:bg-blue-100 whitespace-nowrap"
                      >
                        {isHindi ? 'पूरा विश्लेषण हिन्दी में अनुवाद करें' : 'Re-run Full Triage in English'}
                      </button>
                    </div>
                  )}

                <AnalysisDashboard
                  analysis={activeSession.analysis}
                  language={language}
                  mode={activeSession.mode}
                  modelUsed={activeSession.modelUsed}
                  cached={activeSession.cached}
                  createdAt={activeSession.createdAt}
                  onOpenApiKeyModal={openApiKeyModal}
                />

                <ActionChecklist
                  actionPlan={activeSession.analysis.actionPlan}
                  completedStepNumbers={activeSession.completedStepNumbers}
                  onToggleStep={handleToggleStep}
                  language={language}
                />

                <ResourcePanel
                  recommendedResources={activeSession.analysis.recommendedResourceIds}
                  language={language}
                />

                <ShareableReport
                  analysis={activeSession.analysis}
                  language={language}
                  createdAt={activeSession.createdAt}
                />
              </>
            ) : (
              /* Clean Initial Triage Empty State */
              <section
                aria-labelledby="empty-state-heading"
                className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8"
              >
                <div className="flex items-center gap-2.5 text-slate-700">
                  <Activity className="h-5 w-5 text-slate-900" aria-hidden="true" />
                  <h2
                    id="empty-state-heading"
                    className="font-display text-lg font-semibold text-slate-900"
                  >
                    {isHindi
                      ? 'त्वरित आपातकालीन ट्राइएज कार्यस्थान तैयार है'
                      : 'Emergency Situational Triage Workspace'}
                  </h2>
                </div>
                <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-600">
                  {isHindi
                    ? 'बाईं ओर एक संकट संदेश लिखें, फोटो/ऑडियो जोड़ें, या तुरंत एंड-टू-एंड परीक्षण के लिए तीन डेमो परिदृश्यों में से किसी एक पर क्लिक करें।'
                    : 'Enter an unstructured crisis message, attach a photo or voice recording, or click any of the 3 Quick Demo Scenarios to inspect structured situational intelligence, safety checklists, and verified Indian helpline routing.'}
                </p>

                <div className="mt-6 grid grid-cols-1 gap-4 border-t border-slate-100 pt-6 sm:grid-cols-3">
                  <div>
                    <p className="text-xs font-semibold text-slate-900">
                      {isHindi ? '01. बहु-माध्यम इनपुट' : '01. Multimodal Intake'}
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-slate-500">
                      {isHindi
                        ? 'अंग्रेजी, हिन्दी या हिंग्लिश टेक्स्ट के साथ संपीड़ित छवियां और लाइव वॉइस नोट।'
                        : 'Accepts English, Hindi, or Hinglish text with client-compressed photos and voice clips.'}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-slate-900">
                      {isHindi ? '02. शून्य मनगढ़ंत सुरक्षा' : '02. Zero Fabrication'}
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-slate-500">
                      {isHindi
                        ? 'हेल्पलाइन नंबर केवल सत्यापित भारतीय निर्देशिका से ही चुने जाते हैं।'
                        : 'Helpline routing is strictly constrained to verified Indian national emergency numbers.'}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-slate-900">
                      {isHindi ? '03. साझा करने योग्य रिपोर्ट' : '03. Action & Dispatch'}
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-slate-500">
                      {isHindi
                        ? 'तत्काल कॉल बटन, चेकलिस्ट और व्हाट्सएप/कॉपी रिपोर्ट एक क्लिक में।'
                        : 'Interactive timeframe checklists, direct tel: dialing, and bilingual WhatsApp dispatch.'}
                    </p>
                  </div>
                </div>

                <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-xs">
                  <div className="flex items-center gap-2 text-slate-700">
                    <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-700" aria-hidden="true" />
                    <span>
                      {isHindi
                        ? 'तत्काल जानलेवा आपात स्थिति में बिना प्रतीक्षा 112 पर कॉल करें।'
                        : 'In an active life-threatening emergency, call 112 directly without waiting.'}
                    </span>
                  </div>
                  <a
                    href="tel:112"
                    className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-red-700 px-3.5 py-2 font-mono text-xs font-semibold text-white hover:bg-red-800 whitespace-nowrap"
                  >
                    <PhoneCall className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{isHindi ? '112 पर कॉल करें' : 'Call 112 Now'}</span>
                  </a>
                </div>
              </section>
            )}
          </div>
        </div>
      </main>

      <footer className="border-t border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-4 py-3 text-xs text-slate-500 sm:px-6 lg:px-8">
          <p>
            {isHindi
              ? 'LIFEBridge AI · केवल स्थितिजन्य जागरूकता के लिए · आपातकाल में 112 / 108 / 101 डायल करें'
              : 'LIFEBridge AI · Situational awareness only · Dial 112 / 108 / 101 in emergencies'}
          </p>
          <p className="font-mono text-[11px] tabular-nums">
            {isHindi
              ? 'केवल सत्यापित भारतीय राष्ट्रीय हेल्पलाइन निर्देशिका'
              : 'Verified Indian National Helpline Directory · Zero Fabrication'}
          </p>
        </div>
      </footer>

      {isApiKeyModalOpen && (
        <Suspense fallback={null}>
          <ApiKeyModal
            isOpen={isApiKeyModalOpen}
            language={language}
            serverKeyConfigured={serverKeyConfigured}
            sessionApiKey={sessionApiKey}
            onSaveSessionKey={setSessionApiKey}
            onClose={closeApiKeyModal}
          />
        </Suspense>
      )}

      {isVerificationModalOpen && (
        <Suspense fallback={null}>
          <VerificationModal
            isOpen={isVerificationModalOpen}
            language={language}
            onClose={closeVerificationModal}
          />
        </Suspense>
      )}
    </div>
  );
}
