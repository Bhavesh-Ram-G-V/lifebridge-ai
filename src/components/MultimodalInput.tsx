import { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  FileAudio,
  ImagePlus,
  Loader2,
  Mic,
  Sparkles,
  Square,
  Trash2,
  Upload,
  XCircle,
} from 'lucide-react';
import {
  MAX_TEXT_LENGTH,
  normalizeMimeType,
  sanitizeEmergencyText,
  validateUploadedFile,
} from '../security/inputValidator';
import { DEMO_PRESETS, type DemoPresetDefinition } from '../services/simulatedTriage';
import type {
  AudioAttachment,
  MediaAttachment,
  OutputLanguage,
  PresetId,
} from '../types/emergency';
import { compressImageToJpeg, fileToBase64 } from '../utils/canvasPreset';

interface MultimodalInputProps {
  language: OutputLanguage;
  text: string;
  onTextChange: (nextText: string) => void;
  activePresetId?: PresetId;
  onSelectPreset: (preset: DemoPresetDefinition) => void;
  image: MediaAttachment | null;
  onImageChange: (next: MediaAttachment | null) => void;
  audio: AudioAttachment | null;
  onAudioChange: (next: AudioAttachment | null) => void;
  isAnalyzing: boolean;
  onSubmit: () => void;
  onCancel: () => void;
  errorMessage: string | null;
}

function pickSupportedAudioRecorderMime(): string {
  const candidates = [
    'audio/webm;codecs=opus',
    'audio/webm',
    'audio/ogg;codecs=opus',
    'audio/mp4',
  ];
  if (typeof MediaRecorder === 'undefined' || !MediaRecorder.isTypeSupported) {
    return 'audio/webm';
  }
  for (const mime of candidates) {
    if (MediaRecorder.isTypeSupported(mime)) {
      return mime;
    }
  }
  return 'audio/webm';
}

function formatDuration(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

/**
 * Multimodal emergency intake panel supporting bilingual text, drag/drop
 * image compression, audio upload, live MediaRecorder voice capture, and
 * 1-click scenario presets.
 */
export function MultimodalInput({
  language,
  text,
  onTextChange,
  activePresetId,
  onSelectPreset,
  image,
  onImageChange,
  audio,
  onAudioChange,
  isAnalyzing,
  onSubmit,
  onCancel,
  errorMessage,
}: MultimodalInputProps) {
  const isHindi = language === 'hi';
  const textareaId = useId();
  const imageInputId = useId();
  const audioInputId = useId();
  const imageInputRef = useRef<HTMLInputElement | null>(null);
  const audioInputRef = useRef<HTMLInputElement | null>(null);

  const [isDraggingImage, setIsDraggingImage] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);
  const [isProcessingMedia, setIsProcessingMedia] = useState(false);

  // Voice Recorder state & refs
  const [isRecording, setIsRecording] = useState(false);
  const [recordingSeconds, setRecordingSeconds] = useState(0);
  const recordingSecondsRef = useRef(0);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<number | null>(null);
  const audioPreviewUrlRef = useRef<string | null>(null);

  useEffect(() => {
    audioPreviewUrlRef.current = audio?.previewUrl ?? null;
  }, [audio]);

  const stopMediaTracks = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    recorderRef.current = null;
  }, []);

  useEffect(() => {
    return () => {
      stopMediaTracks();
      if (audioPreviewUrlRef.current?.startsWith('blob:')) {
        URL.revokeObjectURL(audioPreviewUrlRef.current);
      }
    };
  }, [stopMediaTracks]);

  const handleTextInput = useCallback(
    (rawValue: string) => {
      setLocalError(null);
      if (rawValue.length > MAX_TEXT_LENGTH) {
        onTextChange(rawValue.slice(0, MAX_TEXT_LENGTH));
        return;
      }
      onTextChange(rawValue);
    },
    [onTextChange]
  );

  const handleImageFile = useCallback(
    async (file: File) => {
      setLocalError(null);
      setIsProcessingMedia(true);
      try {
        const validation = await validateUploadedFile(file, 'image');
        if (!validation.valid) {
          setLocalError(validation.error ?? 'Invalid image file.');
          return;
        }
        const compressed = await compressImageToJpeg(file);
        onImageChange(compressed);
      } catch (err) {
        setLocalError(
          err instanceof Error ? err.message : 'Unable to process image attachment.'
        );
      } finally {
        setIsProcessingMedia(false);
      }
    },
    [onImageChange]
  );

  const handleAudioFile = useCallback(
    async (file: File) => {
      setLocalError(null);
      setIsProcessingMedia(true);
      try {
        const validation = await validateUploadedFile(file, 'audio');
        if (!validation.valid) {
          setLocalError(validation.error ?? 'Invalid audio file.');
          return;
        }
        const base64Data = await fileToBase64(file);
        const previewUrl = URL.createObjectURL(file);
        if (audioPreviewUrlRef.current?.startsWith('blob:')) {
          URL.revokeObjectURL(audioPreviewUrlRef.current);
        }
        onAudioChange({
          fileName: file.name,
          mimeType: validation.normalizedMime,
          sizeBytes: file.size,
          base64Data,
          previewUrl,
        });
      } catch (err) {
        setLocalError(
          err instanceof Error ? err.message : 'Unable to process audio attachment.'
        );
      } finally {
        setIsProcessingMedia(false);
      }
    },
    [onAudioChange]
  );

  const startRecording = useCallback(async () => {
    setLocalError(null);
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setLocalError(
        isHindi
          ? 'इस ब्राउज़र में माइक्रोफ़ोन रिकॉर्डिंग उपलब्ध नहीं है। कृपया ऑडियो फ़ाइल अपलोड करें।'
          : 'Microphone recording is unavailable in this browser. Please upload an audio file instead.'
      );
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      chunksRef.current = [];
      recordingSecondsRef.current = 0;

      const preferredMime = pickSupportedAudioRecorderMime();
      const recorder = new MediaRecorder(stream, { mimeType: preferredMime });
      recorderRef.current = recorder;

      recorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          chunksRef.current.push(event.data);
        }
      };

      recorder.onstop = async () => {
        const elapsed = recordingSecondsRef.current;
        const rawBlob = new Blob(chunksRef.current, {
          type: recorder.mimeType || preferredMime,
        });
        stopMediaTracks();
        setIsRecording(false);

        if (rawBlob.size === 0) {
          return;
        }

        const normalizedMime = normalizeMimeType(rawBlob.type || 'audio/webm');
        const ext = normalizedMime.includes('mp4')
          ? 'm4a'
          : normalizedMime.includes('ogg')
            ? 'ogg'
            : 'webm';
        const recordedFile = new File([rawBlob], `voice-note.${ext}`, {
          type: normalizedMime,
        });

        const base64Data = await fileToBase64(recordedFile);
        const previewUrl = URL.createObjectURL(rawBlob);
        if (audioPreviewUrlRef.current?.startsWith('blob:')) {
          URL.revokeObjectURL(audioPreviewUrlRef.current);
        }
        onAudioChange({
          fileName: recordedFile.name,
          mimeType: normalizedMime,
          sizeBytes: rawBlob.size,
          base64Data,
          previewUrl,
          durationSec: elapsed,
        });
      };

      recorder.start(250);
      setRecordingSeconds(0);
      setIsRecording(true);
      timerRef.current = window.setInterval(() => {
        recordingSecondsRef.current += 1;
        setRecordingSeconds(recordingSecondsRef.current);
      }, 1000);
    } catch {
      stopMediaTracks();
      setIsRecording(false);
      setLocalError(
        isHindi
          ? 'माइक्रोफ़ोन अनुमति अस्वीकृत हुई। ब्राउज़र सेटिंग में अनुमति दें या ऑडियो अपलोड करें।'
          : 'Microphone access denied. Allow microphone permissions or upload an audio clip.'
      );
    }
  }, [isHindi, onAudioChange, stopMediaTracks]);

  const stopRecording = useCallback(() => {
    if (recorderRef.current && recorderRef.current.state !== 'inactive') {
      recorderRef.current.stop();
    } else {
      stopMediaTracks();
      setIsRecording(false);
    }
  }, [stopMediaTracks]);

  const handleClearAudio = useCallback(() => {
    if (audioPreviewUrlRef.current?.startsWith('blob:')) {
      URL.revokeObjectURL(audioPreviewUrlRef.current);
    }
    onAudioChange(null);
    if (audioInputRef.current) {
      audioInputRef.current.value = '';
    }
  }, [onAudioChange]);

  const handleClearImage = useCallback(() => {
    onImageChange(null);
    if (imageInputRef.current) {
      imageInputRef.current.value = '';
    }
  }, [onImageChange]);

  const sanitizedPreviewCount = useMemo(
    () => sanitizeEmergencyText(text).text.length,
    [text]
  );
  const hasAnyInput = sanitizedPreviewCount > 0 || Boolean(image) || Boolean(audio);
  const displayedError = localError || errorMessage;

  return (
    <section
      aria-labelledby="intake-heading"
      className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-6"
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2
            id="intake-heading"
            className="font-display text-lg font-semibold text-slate-900"
          >
            {isHindi ? 'संकट रिपोर्ट दर्ज करें' : 'Report Crisis Situation'}
          </h2>
          <p className="mt-0.5 text-xs leading-relaxed text-slate-500">
            {isHindi
              ? 'अंग्रेजी, हिन्दी या हिंग्लिश में संदेश, फोटो या आवाज़ जोड़ें।'
              : 'Share unstructured text, a scene photo/screenshot, or a voice clip in English, Hindi, or Hinglish.'}
          </p>
        </div>
      </div>

      {/* 3 One-Click Multimodal Scenario Presets */}
      <div className="mt-4">
        <p className="text-xs font-semibold text-slate-700">
          {isHindi ? 'त्वरित डेमो परिदृश्य (1-क्लिक)' : 'Quick Demo Scenarios (1-Click)'}
        </p>
        <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-3">
          {DEMO_PRESETS.map((preset) => {
            const isActive = activePresetId === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                disabled={isAnalyzing}
                onClick={() => {
                  setLocalError(null);
                  onSelectPreset(preset);
                }}
                className={`flex min-h-[48px] flex-col items-start justify-center rounded-xl border px-3 py-2 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900 disabled:opacity-60 ${
                  isActive
                    ? 'border-slate-900 bg-slate-900 text-white'
                    : 'border-slate-200 bg-slate-50 text-slate-800 hover:border-slate-300 hover:bg-slate-100'
                }`}
              >
                <span className="text-xs font-semibold leading-tight">
                  {isHindi ? preset.labelHi : preset.labelEn}
                </span>
                <span
                  className={`mt-0.5 text-[11px] leading-tight ${
                    isActive ? 'text-slate-300' : 'text-slate-500'
                  }`}
                >
                  {isHindi ? preset.tagHi : preset.tagEn}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Accessible Textarea */}
      <div className="mt-5">
        <div className="flex items-center justify-between gap-2">
          <label
            htmlFor={textareaId}
            className="text-xs font-semibold text-slate-700"
          >
            {isHindi
              ? 'घटना का विवरण (अंग्रेजी / हिन्दी / हिंग्लिश)'
              : 'Incident Description (English / Hindi / Hinglish)'}
          </label>
          <span
            className={`font-mono text-xs tabular-nums ${
              text.length >= MAX_TEXT_LENGTH ? 'font-semibold text-red-700' : 'text-slate-500'
            }`}
          >
            {text.length} / {MAX_TEXT_LENGTH}
          </span>
        </div>
        <textarea
          id={textareaId}
          rows={4}
          value={text}
          maxLength={MAX_TEXT_LENGTH}
          onChange={(e) => handleTextInput(e.target.value)}
          placeholder={
            isHindi
              ? 'उदाहरण: स्कूल के पास पानी भर गया है, रास्ते बंद हैं और बच्चे फंसे हैं...'
              : 'Describe what happened, who is affected, hazards visible, and nearest landmark...'
          }
          className="mt-1.5 w-full resize-y rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm leading-relaxed text-slate-900 placeholder:text-slate-400 focus:border-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900/15"
        />
      </div>

      {/* Image Upload / Dropzone */}
      <div className="mt-4 border-t border-slate-100 pt-4">
        <div className="flex items-center justify-between">
          <label htmlFor={imageInputId} className="text-xs font-semibold text-slate-700">
            {isHindi ? 'फोटो या स्क्रीनशॉट (वैकल्पिक)' : 'Scene Photo or Screenshot (Optional)'}
          </label>
          <span className="text-[11px] text-slate-500">
            JPEG, PNG, WebP · Max 10 MB
          </span>
        </div>

        <input
          id={imageInputId}
          ref={imageInputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          className="sr-only"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) void handleImageFile(file);
          }}
        />

        {image ? (
          <div className="mt-2 flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 p-2.5">
            <img
              src={image.previewUrl}
              alt={isHindi ? 'संलग्न संकट दृश्य' : 'Attached emergency scene preview'}
              referrerPolicy="no-referrer"
              className="h-16 w-24 shrink-0 rounded-lg border border-slate-200 object-cover bg-white"
            />
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-semibold text-slate-900">
                {image.fileName}
              </p>
              <p className="mt-0.5 font-mono text-[11px] text-slate-500 tabular-nums">
                {image.width && image.height ? `${image.width}×${image.height} · ` : ''}
                {Math.max(1, Math.round(image.sizeBytes / 1024))} KB · JPEG
              </p>
            </div>
            <button
              type="button"
              onClick={handleClearImage}
              aria-label={isHindi ? 'फोटो हटाएं' : 'Remove image'}
              className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg text-slate-500 hover:bg-slate-200/70 hover:text-red-700 focus-visible:outline-2 focus-visible:outline-slate-900"
            >
              <Trash2 className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => imageInputRef.current?.click()}
            onDragOver={(e) => {
              e.preventDefault();
              setIsDraggingImage(true);
            }}
            onDragLeave={() => setIsDraggingImage(false)}
            onDrop={(e) => {
              e.preventDefault();
              setIsDraggingImage(false);
              const file = e.dataTransfer.files?.[0];
              if (file) void handleImageFile(file);
            }}
            className={`mt-2 flex min-h-[68px] w-full items-center justify-center gap-2.5 rounded-xl border border-dashed px-4 py-3 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900 ${
              isDraggingImage
                ? 'border-slate-900 bg-slate-100 text-slate-900'
                : 'border-slate-300 bg-slate-50 text-slate-600 hover:border-slate-400 hover:bg-slate-100/70 hover:text-slate-900'
            }`}
          >
            <ImagePlus className="h-4 w-4 shrink-0 text-slate-500" aria-hidden="true" />
            <span>
              {isProcessingMedia
                ? isHindi
                  ? 'छवि संपीड़ित हो रही है...'
                  : 'Optimizing image...'
                : isHindi
                  ? 'फोटो अपलोड करने के लिए टैप करें या यहाँ खींचें'
                  : 'Tap to upload or drag & drop photo / screenshot'}
            </span>
          </button>
        )}
      </div>

      {/* Audio Upload + Live Voice Recorder */}
      <div className="mt-4 border-t border-slate-100 pt-4">
        <div className="flex items-center justify-between">
          <label htmlFor={audioInputId} className="text-xs font-semibold text-slate-700">
            {isHindi ? 'वॉइस रिकॉर्डिंग या ऑडियो (वैकल्पिक)' : 'Voice Note or Audio Clip (Optional)'}
          </label>
          <span className="text-[11px] text-slate-500">
            MP3, WAV, WebM, OGG, M4A
          </span>
        </div>

        <input
          id={audioInputId}
          ref={audioInputRef}
          type="file"
          accept="audio/mp3,audio/mpeg,audio/wav,audio/webm,audio/ogg,audio/mp4,audio/m4a"
          className="sr-only"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) void handleAudioFile(file);
          }}
        />

        <div className="mt-2 flex flex-wrap items-center gap-2">
          {isRecording ? (
            <button
              type="button"
              onClick={stopRecording}
              className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-xl border border-red-300 bg-red-50 px-4 py-2 text-xs font-semibold text-red-800 hover:bg-red-100 whitespace-nowrap focus-visible:outline-2 focus-visible:outline-red-700"
            >
              <span
                className="h-2.5 w-2.5 rounded-full bg-red-600 animate-pulse"
                aria-hidden="true"
              />
              <Square className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
              <span>
                {isHindi ? 'रिकॉर्डिंग रोकें' : 'Stop Recording'} ·{' '}
                <span className="font-mono tabular-nums">
                  {formatDuration(recordingSeconds)}
                </span>
              </span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => void startRecording()}
              disabled={isAnalyzing || isProcessingMedia}
              className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-800 hover:bg-slate-50 whitespace-nowrap disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-slate-900"
            >
              <Mic className="h-4 w-4 text-slate-600" aria-hidden="true" />
              <span>{isHindi ? 'आवाज़ रिकॉर्ड करें' : 'Record Voice'}</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => audioInputRef.current?.click()}
            disabled={isRecording || isAnalyzing || isProcessingMedia}
            className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-800 hover:bg-slate-50 whitespace-nowrap disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-slate-900"
          >
            <Upload className="h-4 w-4 text-slate-600" aria-hidden="true" />
            <span>{isHindi ? 'ऑडियो फ़ाइल चुनें' : 'Upload Audio'}</span>
          </button>
        </div>

        {audio && (
          <div className="mt-2.5 rounded-xl border border-slate-200 bg-slate-50 p-2.5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex min-w-0 items-center gap-2">
                <FileAudio className="h-4 w-4 shrink-0 text-slate-600" aria-hidden="true" />
                <span className="truncate text-xs font-semibold text-slate-900">
                  {audio.fileName}
                </span>
                <span className="font-mono text-[11px] text-slate-500 tabular-nums shrink-0">
                  {Math.max(1, Math.round(audio.sizeBytes / 1024))} KB
                  {typeof audio.durationSec === 'number' && audio.durationSec > 0
                    ? ` · ${formatDuration(audio.durationSec)}`
                    : ''}
                </span>
              </div>
              <button
                type="button"
                onClick={handleClearAudio}
                aria-label={isHindi ? 'ऑडियो हटाएं' : 'Remove audio'}
                className="inline-flex min-h-[36px] min-w-[36px] items-center justify-center rounded-lg text-slate-500 hover:bg-slate-200/70 hover:text-red-700"
              >
                <Trash2 className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
            <audio
              controls
              src={audio.previewUrl}
              className="mt-2 h-9 w-full"
            />
          </div>
        )}
      </div>

      {/* Inline Validation / API Error Alert */}
      {displayedError && (
        <div
          role="alert"
          aria-live="polite"
          className="mt-4 flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-900"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" aria-hidden="true" />
          <p className="leading-relaxed">{displayedError}</p>
        </div>
      )}

      {/* Primary Action Submit / Cancel */}
      <div className="mt-5 flex items-center gap-2.5">
        <button
          type="button"
          disabled={isAnalyzing || isRecording || isProcessingMedia || !hasAnyInput}
          onClick={onSubmit}
          className="inline-flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-xl bg-slate-900 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-slate-800 disabled:cursor-not-allowed disabled:bg-slate-300 disabled:text-slate-600 whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900"
        >
          {isAnalyzing ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              <span>{isHindi ? 'संकट का विश्लेषण जारी...' : 'Analyzing Situation...'}</span>
            </>
          ) : (
            <>
              <Sparkles className="h-4 w-4" aria-hidden="true" />
              <span>{isHindi ? 'संकट विश्लेषण चलाएं' : 'Analyze Crisis'}</span>
            </>
          )}
        </button>

        {isAnalyzing && (
          <button
            type="button"
            onClick={onCancel}
            className="inline-flex min-h-[48px] items-center justify-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-3 text-xs font-semibold text-slate-700 hover:bg-slate-50 whitespace-nowrap focus-visible:outline-2 focus-visible:outline-slate-900"
          >
            <XCircle className="h-4 w-4" aria-hidden="true" />
            <span>{isHindi ? 'रोकें' : 'Cancel'}</span>
          </button>
        )}
      </div>
    </section>
  );
}
