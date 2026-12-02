import React, { useState, useRef, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Mic,
  MicOff,
  Play,
  Pause,
  Square,
  RotateCcw,
  Check,
  CheckCircle2,
  Sparkles,
  RefreshCw,
  Download,
  Volume2,
  AlertCircle,
  Globe,
} from 'lucide-react';
import { AnimatedWaveform } from './Brand';
import TranscriptBreakdownCard from './TranscriptBreakdownCard';
import { DAILY_PROMPTS } from '../data/mockData';
import {
  useVoiceRecorder,
  analyzeSpeechMetrics,
  formatAudioTime,
} from '../hooks/useVoiceRecorder';
import { useZekra } from '../context/ZekraContext';

const EN_PROMPTS = [
  'Tell us about a favorite dish… and how is it made?',
  'Share your day… what did you enjoy doing today?',
  'Who do you miss talking to most, and what would you tell them?',
  'Tell us about a favorite place you visited years ago',
  'What made you smile most this week?',
];

export default function VoiceRecorderStudio({ onViewRecordings }) {
  const { patients, addPatientRecording, isAr } = useZekra();
  const mahmoud = patients.find((p) => p.id === 'mahmoud') || patients[0];

  const [promptIdx, setPromptIdx] = useState(0);
  const [customPromptMode, setCustomPromptMode] = useState(false);
  const [customPromptText, setCustomPromptText] = useState('');
  const [editableTranscript, setEditableTranscript] = useState('');
  const [sentResult, setSentResult] = useState(null);

  // Review audio playback state
  const [isPlayingPreview, setIsPlayingPreview] = useState(false);
  const [previewSec, setPreviewSec] = useState(0);
  const [playbackRate, setPlaybackRate] = useState(1);
  const previewAudioRef = useRef(null);

  const {
    status,
    micMode,
    speechLang,
    setSpeechLang,
    speechSupported,
    seconds,
    formattedTimer,
    bars,
    liveVolume,
    confidencePct,
    pauseCount,
    pauseEvents,
    combinedTranscript,
    recordedClip,
    errorMessage,
    startRecording,
    startDemoSimulation,
    pauseRecording,
    resumeRecording,
    stopRecording,
    cancelRecording,
  } = useVoiceRecorder({ isAr });

  const prompts = isAr ? DAILY_PROMPTS : EN_PROMPTS;
  const activePrompt = customPromptMode
    ? customPromptText.trim() || (isAr ? 'حديث حر ومفتوح' : 'Open free check-in')
    : prompts[promptIdx % prompts.length];

  const stopPreviewAudio = () => {
    setIsPlayingPreview(false);
    setPreviewSec(0);
    if (previewAudioRef.current) {
      previewAudioRef.current.pause();
      previewAudioRef.current.currentTime = 0;
    }
  };

  useEffect(() => {
    if (status === 'review' && recordedClip) {
      setEditableTranscript(recordedClip.transcript || '');
      stopPreviewAudio();
    }
  }, [status, recordedClip]);

  // Timer fallback when playing a simulation recording that has no Audio blob
  useEffect(() => {
    if (!isPlayingPreview || !recordedClip || recordedClip.audioUrl) return;
    const stepMs = Math.round(1000 / playbackRate);
    const id = setInterval(() => {
      setPreviewSec((s) => {
        if (s + 1 >= recordedClip.durationSec) {
          setIsPlayingPreview(false);
          return 0;
        }
        return s + 1;
      });
    }, stepMs);
    return () => clearInterval(id);
  }, [isPlayingPreview, recordedClip, playbackRate]);

  useEffect(() => {
    if (previewAudioRef.current) {
      previewAudioRef.current.playbackRate = playbackRate;
    }
  }, [playbackRate]);

  const handleStopAndReview = async () => {
    setSentResult(null);
    await stopRecording();
  };

  const handleTogglePreviewPlay = () => {
    if (!recordedClip) return;
    if (isPlayingPreview) {
      setIsPlayingPreview(false);
      if (previewAudioRef.current) previewAudioRef.current.pause();
      return;
    }
    if (recordedClip.audioUrl && previewAudioRef.current) {
      previewAudioRef.current.playbackRate = playbackRate;
      previewAudioRef.current.play().catch(() => {});
    }
    setIsPlayingPreview(true);
  };

  const handleSeekPreview = (ratio) => {
    if (!recordedClip) return;
    const nextTime = Math.max(0, Math.min(recordedClip.durationSec, ratio * recordedClip.durationSec));
    setPreviewSec(Math.round(nextTime));
    if (recordedClip.audioUrl && previewAudioRef.current) {
      previewAudioRef.current.currentTime = nextTime;
    }
  };

  const liveReviewMetrics = useMemo(() => {
    if (!recordedClip) return null;
    return analyzeSpeechMetrics({
      transcript: editableTranscript,
      durationSec: recordedClip.durationSec,
      isAr,
    });
  }, [editableTranscript, recordedClip, isAr]);

  const handleSaveAndSend = () => {
    if (!recordedClip) return;
    stopPreviewAudio();
    const saved = addPatientRecording({
      patientId: mahmoud.id,
      prompt: activePrompt,
      durationSec: recordedClip.durationSec,
      transcriptText: editableTranscript.trim(),
      audioUrl: recordedClip.audioUrl,
      waveformBars: recordedClip.waveformBars,
      micMode: recordedClip.micMode,
      speechLang: recordedClip.speechLang || speechLang,
      confidencePct: recordedClip.confidencePct ?? confidencePct,
      pauseEvents: recordedClip.pauseEvents || pauseEvents,
    });
    setSentResult(saved);
  };

  const handleStartFresh = () => {
    stopPreviewAudio();
    setSentResult(null);
    setEditableTranscript('');
    cancelRecording();
  };

  const isActiveRecording = status === 'recording' || status === 'paused';

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      <audio
        ref={previewAudioRef}
        src={recordedClip?.audioUrl || undefined}
        onTimeUpdate={(e) => {
          setPreviewSec(Math.floor(e.currentTarget.currentTime || 0));
        }}
        onEnded={() => {
          setIsPlayingPreview(false);
          setPreviewSec(0);
        }}
      />

      {/* SENT STATE */}
      {sentResult ? (
        <motion.div
          initial={{ opacity: 0, scale: 0.97 }}
          animate={{ opacity: 1, scale: 1 }}
          style={{
            position: 'relative',
            overflow: 'hidden',
            background: 'var(--surface)',
            border: '1.5px solid rgba(19,134,90,0.4)',
            borderRadius: 26,
            padding: 'clamp(24px, 4vw, 38px)',
            textAlign: 'center',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 14,
          }}
        >
          <div
            style={{
              width: 72,
              height: 72,
              borderRadius: '50%',
              background: 'var(--ok-bg)',
              color: 'var(--ok-ink)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <CheckCircle2 size={36} />
          </div>
          <h2 style={{ margin: 0, fontSize: 24, fontWeight: 900 }}>
            {isAr ? 'تم حفظ التسجيل وإرساله للطبيب بنجاح!' : 'Recording Saved & Shared with Your Doctor!'}
          </h2>
          <p style={{ margin: 0, fontSize: 15, color: 'var(--ink-secondary)', maxWidth: 500, lineHeight: 1.75 }}>
            {isAr
              ? `المدة: ${sentResult.duration} · أصبح التسجيل متاحاً الآن في «تسجيلاتي» وداخل ملف المريض لدى د. سارة الشريف.`
              : `Duration: ${sentResult.duration} · Available right now in My Recordings and Dr. Sara El-Sherif's patient portal.`}
          </p>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', justifyContent: 'center', marginTop: 6 }}>
            {onViewRecordings && (
              <button
                onClick={() => {
                  handleStartFresh();
                  onViewRecordings();
                }}
                style={{
                  padding: '11px 22px',
                  borderRadius: 999,
                  border: 'none',
                  background: 'linear-gradient(180deg, #3A93F7 0%, #1A7CF0 100%)',
                  color: '#FFFFFF',
                  fontSize: 14.5,
                  fontWeight: 700,
                  cursor: 'pointer',
                  boxShadow: '0 10px 22px -10px rgba(26,124,240,0.65)',
                }}
              >
                {isAr ? 'استمع إليه في «تسجيلاتي»' : 'Listen in My Recordings'}
              </button>
            )}
            <button
              onClick={handleStartFresh}
              style={{
                padding: '11px 20px',
                borderRadius: 999,
                border: '1px solid var(--border)',
                background: 'var(--surface-soft)',
                color: 'var(--ink)',
                fontSize: 14.5,
                fontWeight: 700,
                cursor: 'pointer',
              }}
            >
              {isAr ? 'تسجيل مقطع آخر' : 'Record Another Clip'}
            </button>
          </div>
        </motion.div>
      ) : (
        <>
          {/* PROMPT PICKER CARD */}
          <div
            style={{
              background: 'var(--surface)',
              border: '1px solid var(--border-soft)',
              borderRadius: 24,
              padding: 'clamp(16px, 3vw, 22px)',
              display: 'flex',
              flexDirection: 'column',
              gap: 12,
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
              <span
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 6,
                  padding: '4px 12px',
                  borderRadius: 999,
                  background: 'var(--primary-soft)',
                  color: '#1A7CF0',
                  fontSize: 12.5,
                  fontWeight: 800,
                }}
              >
                <Sparkles size={13} />
                {isAr ? 'موضوع التسجيل اليومي' : 'Daily Voice Topic'}
              </span>

              <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                <button
                  type="button"
                  disabled={isActiveRecording}
                  onClick={() => {
                    setCustomPromptMode(false);
                    setPromptIdx((i) => (i + 1) % prompts.length);
                  }}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 6,
                    padding: '6px 12px',
                    borderRadius: 999,
                    border: '1px solid var(--border)',
                    background: 'var(--surface-soft)',
                    color: 'var(--ink-secondary)',
                    fontSize: 12.5,
                    fontWeight: 700,
                    cursor: isActiveRecording ? 'not-allowed' : 'pointer',
                    opacity: isActiveRecording ? 0.55 : 1,
                  }}
                >
                  <RefreshCw size={13} />
                  {isAr ? 'تبديل السؤال' : 'Next Prompt'}
                </button>
                <button
                  type="button"
                  disabled={isActiveRecording}
                  onClick={() => setCustomPromptMode((m) => !m)}
                  style={{
                    padding: '6px 12px',
                    borderRadius: 999,
                    border: customPromptMode ? '1px solid #1A7CF0' : '1px solid var(--border)',
                    background: customPromptMode ? 'var(--primary-soft)' : 'var(--surface-soft)',
                    color: customPromptMode ? '#1A7CF0' : 'var(--ink-secondary)',
                    fontSize: 12.5,
                    fontWeight: 700,
                    cursor: isActiveRecording ? 'not-allowed' : 'pointer',
                    opacity: isActiveRecording ? 0.55 : 1,
                  }}
                >
                  {isAr ? (customPromptMode ? 'العودة للأسئلة المقترحة' : 'حديث حر بموضوع مخصّص') : (customPromptMode ? 'Use Daily Prompts' : 'Custom Topic')}
                </button>
              </div>
            </div>

            {customPromptMode ? (
              <input
                type="text"
                disabled={isActiveRecording}
                value={customPromptText}
                onChange={(e) => setCustomPromptText(e.target.value)}
                placeholder={isAr ? 'اكتب عنوان الموضوع الذي تود التحدث عنه...' : 'Type any topic you want to talk about...'}
                style={{
                  width: '100%',
                  border: '1px solid var(--border)',
                  borderRadius: 14,
                  padding: '12px 14px',
                  fontSize: 15,
                  fontWeight: 600,
                  background: 'var(--surface-soft)',
                  color: 'var(--ink)',
                  boxSizing: 'border-box',
                }}
              />
            ) : (
              <h2 style={{ margin: 0, fontSize: 'clamp(18px, 2.5vw, 22px)', fontWeight: 800, lineHeight: 1.5, color: 'var(--ink)' }}>
                «{activePrompt}»
              </h2>
            )}
          </div>

          {/* MAIN STUDIO SURFACE */}
          <div
            style={{
              position: 'relative',
              overflow: 'hidden',
              background: isActiveRecording
                ? 'linear-gradient(155deg, #1E6FE0 0%, #0D4EB2 100%)'
                : 'var(--surface)',
              color: isActiveRecording ? '#FFFFFF' : 'var(--ink)',
              border: isActiveRecording ? 'none' : '1px solid var(--border-soft)',
              borderRadius: 28,
              padding: 'clamp(22px, 4vw, 34px)',
              boxShadow: isActiveRecording
                ? '0 22px 44px -20px rgba(26,124,240,0.65)'
                : '0 10px 28px -22px rgba(14,23,38,0.18)',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 20,
              transition: 'background 0.25s ease',
            }}
          >
            {/* IDLE / REQUESTING */}
            {(status === 'idle' || status === 'requesting') && (
              <>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', justifyContent: 'center' }}>
                  <span
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 6,
                      padding: '5px 12px',
                      borderRadius: 999,
                      background: 'var(--ok-bg)',
                      color: 'var(--ok-ink)',
                      fontSize: 12,
                      fontWeight: 700,
                    }}
                  >
                    <Mic size={13} />
                    {isAr ? 'تسجيل مباشر بالميكروفون' : 'Real Microphone Capture'}
                  </span>
                  <span
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 6,
                      padding: '5px 12px',
                      borderRadius: 999,
                      background: 'var(--surface-soft)',
                      border: '1px solid var(--border-soft)',
                      color: 'var(--ink-secondary)',
                      fontSize: 12,
                      fontWeight: 700,
                    }}
                  >
                    {speechSupported
                      ? isAr
                        ? 'تفريغ صوتي فوري مفعّل'
                        : 'Live Speech-to-Text Ready'
                      : isAr
                      ? 'متاح تعديل النص بعد التسجيل'
                      : 'Transcript editable after recording'}
                  </span>
                </div>

                {/* Speech Recognition Dialect Selector */}
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap', justifyContent: 'center' }}>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: 12, color: 'var(--ink-muted)', fontWeight: 700 }}>
                    <Globe size={13} />
                    {isAr ? 'لهجة تحويل الصوت لنص:' : 'Speech Recognition:'}
                  </span>
                  {[
                    { code: 'ar-EG', label: 'العربية المصرية' },
                    { code: 'ar-SA', label: 'العربية الفصحى' },
                    { code: 'en-US', label: 'English' },
                  ].map((opt) => {
                    const active = speechLang === opt.code;
                    return (
                      <button
                        key={opt.code}
                        type="button"
                        onClick={() => setSpeechLang(opt.code)}
                        style={{
                          padding: '4px 11px',
                          borderRadius: 999,
                          border: active ? '1px solid #1A7CF0' : '1px solid var(--border)',
                          background: active ? 'var(--primary-soft)' : 'var(--surface-soft)',
                          color: active ? '#1A7CF0' : 'var(--ink-secondary)',
                          fontSize: 12,
                          fontWeight: 700,
                          cursor: 'pointer',
                        }}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>

                <div style={{ position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '10px 0' }}>
                  <span
                    aria-hidden="true"
                    style={{
                      position: 'absolute',
                      width: 132,
                      height: 132,
                      borderRadius: '50%',
                      background: 'rgba(26,124,240,0.10)',
                      pointerEvents: 'none',
                    }}
                  />
                  <motion.button
                    whileHover={{ scale: 1.04 }}
                    whileTap={{ scale: 0.95 }}
                    disabled={status === 'requesting'}
                    onClick={() => startRecording({ fallbackOnError: false })}
                    aria-label={isAr ? 'ابدأ التسجيل' : 'Start Recording'}
                    style={{
                      position: 'relative',
                      width: 98,
                      height: 98,
                      borderRadius: '50%',
                      border: 'none',
                      background: 'linear-gradient(180deg, #3A93F7 0%, #1A7CF0 100%)',
                      color: '#FFFFFF',
                      boxShadow: '0 16px 34px -10px rgba(26,124,240,0.75)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      cursor: status === 'requesting' ? 'wait' : 'pointer',
                    }}
                  >
                    <Mic size={38} />
                  </motion.button>
                </div>

                <div style={{ textAlign: 'center', display: 'flex', flexDirection: 'column', gap: 6 }}>
                  <span style={{ fontSize: 18, fontWeight: 800 }}>
                    {status === 'requesting'
                      ? isAr
                        ? 'جاري طلب إذن الميكروفون...'
                        : 'Requesting microphone access...'
                      : isAr
                      ? 'اضغط على الميكروفون وابدأ الحديث براحتك'
                      : 'Tap the microphone and speak naturally'}
                  </span>
                  <span style={{ fontSize: 13.5, color: 'var(--ink-muted)', maxWidth: 440, lineHeight: 1.6 }}>
                    {isAr
                      ? 'يمكنك الإيقاف المؤقت أو الاستماع للتسجيل ومراجعته قبل إرساله إلى الطبيب.'
                      : 'You can pause, resume, listen back, and review your transcript before sending to your doctor.'}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={startDemoSimulation}
                  style={{
                    border: 'none',
                    background: 'transparent',
                    color: 'var(--ink-muted)',
                    fontSize: 12.5,
                    fontWeight: 600,
                    textDecoration: 'underline',
                    cursor: 'pointer',
                  }}
                >
                  {isAr ? 'أو جرّب وضع المحاكاة بدون ميكروفون' : 'Or try demo simulation without microphone'}
                </button>
              </>
            )}

            {/* PERMISSION / HARDWARE ERROR STATE */}
            {status === 'error' && (
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', gap: 14, maxWidth: 460 }}>
                <div
                  style={{
                    width: 60,
                    height: 60,
                    borderRadius: '50%',
                    background: 'var(--warn-bg)',
                    color: 'var(--warn-ink)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <MicOff size={28} />
                </div>
                <div style={{ fontSize: 17, fontWeight: 800, display: 'flex', alignItems: 'center', gap: 6 }}>
                  <AlertCircle size={18} color="#D9820F" />
                  <span>{isAr ? 'تعذّر الوصول للميكروفون' : 'Microphone Unavailable'}</span>
                </div>
                <p style={{ margin: 0, fontSize: 14.5, lineHeight: 1.75, color: 'var(--ink-secondary)' }}>
                  {errorMessage}
                </p>
                <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', justifyContent: 'center', marginTop: 4 }}>
                  <button
                    onClick={() => startRecording({ fallbackOnError: false })}
                    style={{
                      padding: '10px 20px',
                      borderRadius: 999,
                      border: 'none',
                      background: '#1A7CF0',
                      color: '#FFFFFF',
                      fontSize: 14,
                      fontWeight: 700,
                      cursor: 'pointer',
                    }}
                  >
                    {isAr ? 'إعادة المحاولة بالميكروفون' : 'Retry Microphone'}
                  </button>
                  <button
                    onClick={startDemoSimulation}
                    style={{
                      padding: '10px 20px',
                      borderRadius: 999,
                      border: '1px solid var(--border)',
                      background: 'var(--surface-soft)',
                      color: 'var(--ink)',
                      fontSize: 14,
                      fontWeight: 700,
                      cursor: 'pointer',
                    }}
                  >
                    {isAr ? 'تشغيل وضع المحاكاة' : 'Use Simulation Mode'}
                  </button>
                </div>
              </div>
            )}

            {/* ACTIVE RECORDING / PAUSED */}
            {isActiveRecording && (
              <>
                <div style={{ width: '100%', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
                  <span
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 8,
                      padding: '6px 14px',
                      borderRadius: 999,
                      background: 'rgba(255,255,255,0.18)',
                      fontSize: 13.5,
                      fontWeight: 700,
                    }}
                  >
                    <motion.span
                      animate={status === 'recording' ? { opacity: [1, 0.25, 1] } : { opacity: 1 }}
                      transition={{ duration: 1, repeat: Infinity }}
                      style={{
                        width: 9,
                        height: 9,
                        borderRadius: '50%',
                        background: status === 'paused' ? '#FBBF24' : '#FFB4A8',
                      }}
                    />
                    {status === 'paused'
                      ? isAr
                        ? 'متوقف مؤقتاً'
                        : 'Paused'
                      : micMode === 'live'
                      ? isAr
                        ? 'تسجيل مباشر بالميكروفون'
                        : 'Live Microphone Recording'
                      : isAr
                      ? 'وضع المحاكاة نشط'
                      : 'Simulation Recording'}
                  </span>

                  <span
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 6,
                      fontSize: 13,
                      fontWeight: 700,
                      color: '#DCEAFD',
                    }}
                  >
                    <Volume2 size={15} />
                    {isAr ? `مستوى الصوت ${liveVolume}%` : `Mic Level ${liveVolume}%`}
                  </span>
                </div>

                <div style={{ fontSize: 'clamp(48px, 7vw, 64px)', fontWeight: 900, lineHeight: 1, fontVariantNumeric: 'tabular-nums' }}>
                  {formattedTimer}
                </div>

                {/* Reactive Frequency Bars */}
                <div
                  style={{
                    height: 112,
                    width: '100%',
                    maxWidth: 460,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: 4,
                  }}
                >
                  {bars.map((h, i) => (
                    <span
                      key={i}
                      style={{
                        width: 6,
                        height: h,
                        borderRadius: 6,
                        background: status === 'paused' ? 'rgba(255,255,255,0.45)' : 'rgba(255,255,255,0.92)',
                        transition: 'height 0.08s ease',
                      }}
                    />
                  ))}
                </div>

                {/* Live Speech-to-Text Box */}
                <div
                  style={{
                    width: '100%',
                    maxWidth: 560,
                    background: 'rgba(255,255,255,0.14)',
                    border: '1px solid rgba(255,255,255,0.22)',
                    borderRadius: 18,
                    padding: '12px 16px',
                    minHeight: 62,
                    textAlign: isAr ? 'right' : 'left',
                    fontSize: 14.5,
                    lineHeight: 1.7,
                    color: '#FFFFFF',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 6, marginBottom: 6 }}>
                    <span style={{ fontSize: 11.5, fontWeight: 700, color: '#CFE3FD' }}>
                      {isAr ? 'التفريغ النصي المباشر:' : 'Live Speech-to-Text:'}
                    </span>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                      {confidencePct && (
                        <span style={{ fontSize: 11, fontWeight: 700, padding: '2px 8px', borderRadius: 999, background: 'rgba(255,255,255,0.2)', color: '#FFFFFF' }}>
                          {isAr ? `دقة ${confidencePct}%` : `${confidencePct}% conf`}
                        </span>
                      )}
                      {pauseCount > 0 && (
                        <span style={{ fontSize: 11, fontWeight: 700, padding: '2px 8px', borderRadius: 999, background: 'rgba(251,191,36,0.28)', color: '#FEF3C7' }}>
                          {isAr ? `توقفات صامتة: ${pauseCount}` : `Pauses: ${pauseCount}`}
                        </span>
                      )}
                    </div>
                  </div>
                  {combinedTranscript ? (
                    <span>{combinedTranscript}</span>
                  ) : (
                    <span style={{ color: '#DCEAFD', opacity: 0.85 }}>
                      {speechSupported
                        ? isAr
                          ? 'تحدّث الآن وستظهر كلماتك هنا مباشرة...'
                          : 'Speak now and your words will appear here live...'
                        : isAr
                        ? 'جاري تسجيل الصوت — يمكنك مراجعة النص وتعديله في الخطوة التالية.'
                        : 'Recording audio — you can add or edit the transcript in the next step.'}
                    </span>
                  )}
                </div>

                {/* Active Controls */}
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12, flexWrap: 'wrap', width: '100%' }}>
                  <button
                    type="button"
                    onClick={status === 'paused' ? resumeRecording : pauseRecording}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 8,
                      padding: '12px 20px',
                      borderRadius: 999,
                      border: '1px solid rgba(255,255,255,0.35)',
                      background: 'rgba(255,255,255,0.16)',
                      color: '#FFFFFF',
                      fontSize: 14.5,
                      fontWeight: 700,
                      cursor: 'pointer',
                    }}
                  >
                    {status === 'paused' ? <Play size={16} /> : <Pause size={16} />}
                    {status === 'paused' ? (isAr ? 'استئناف' : 'Resume') : isAr ? 'إيقاف مؤقت' : 'Pause'}
                  </button>

                  <motion.button
                    whileTap={{ scale: 0.96 }}
                    type="button"
                    onClick={handleStopAndReview}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 8,
                      padding: '13px 26px',
                      borderRadius: 999,
                      border: 'none',
                      background: '#FFFFFF',
                      color: '#0B5BC4',
                      fontSize: 15.5,
                      fontWeight: 900,
                      cursor: 'pointer',
                      boxShadow: '0 12px 26px -10px rgba(14,23,38,0.45)',
                    }}
                  >
                    <Square size={15} fill="#0B5BC4" />
                    {isAr ? 'إنهاء ومراجعة التسجيل' : 'Finish & Review'}
                  </motion.button>

                  <button
                    type="button"
                    onClick={handleStartFresh}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 6,
                      padding: '12px 16px',
                      borderRadius: 999,
                      border: 'none',
                      background: 'transparent',
                      color: '#DCEAFD',
                      fontSize: 14,
                      fontWeight: 700,
                      cursor: 'pointer',
                    }}
                  >
                    <RotateCcw size={15} />
                    {isAr ? 'إلغاء' : 'Cancel'}
                  </button>
                </div>
              </>
            )}

            {/* POST-RECORDING REVIEW & PLAYER */}
            {status === 'review' && recordedClip && (
              <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: 18 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
                  <div>
                    <span
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 6,
                        padding: '4px 12px',
                        borderRadius: 999,
                        background: recordedClip.audioUrl ? 'var(--ok-bg)' : 'var(--primary-soft)',
                        color: recordedClip.audioUrl ? 'var(--ok-ink)' : '#1A7CF0',
                        fontSize: 12,
                        fontWeight: 800,
                      }}
                    >
                      <Check size={13} />
                      {recordedClip.audioUrl
                        ? isAr
                          ? 'مقطع صوتي حقيقي جاهز للمراجعة'
                          : 'Real Audio Clip Ready for Review'
                        : isAr
                        ? 'معاينة المحاكاة التجريبية جاهزة'
                        : 'Demo Simulation Ready for Review'}
                    </span>
                    <h3 style={{ margin: '8px 0 0', fontSize: 20, fontWeight: 900 }}>
                      {isAr ? 'اسمع تسجيلك وراجع النص قبل الإرسال' : 'Review Your Audio & Transcript Before Sending'}
                    </h3>
                  </div>

                  {recordedClip.audioUrl && (
                    <a
                      href={recordedClip.audioUrl}
                      download={`voxmind-recording-${Date.now()}.webm`}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 6,
                        padding: '8px 14px',
                        borderRadius: 999,
                        border: '1px solid var(--border)',
                        background: 'var(--surface-soft)',
                        color: 'var(--ink)',
                        fontSize: 13,
                        fontWeight: 700,
                        textDecoration: 'none',
                      }}
                    >
                      <Download size={14} />
                      {isAr ? 'تنزيل الصوت' : 'Download Audio'}
                    </a>
                  )}
                </div>

                {/* Audio Player Bar */}
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 12,
                    background: 'var(--surface-soft)',
                    border: '1px solid var(--border-soft)',
                    borderRadius: 999,
                    padding: '8px 16px 8px 8px',
                  }}
                >
                  <button
                    type="button"
                    onClick={handleTogglePreviewPlay}
                    aria-label={isPlayingPreview ? 'Pause' : 'Play'}
                    style={{
                      width: 44,
                      height: 44,
                      borderRadius: '50%',
                      border: 'none',
                      background: '#1A7CF0',
                      color: '#FFFFFF',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      cursor: 'pointer',
                      flexShrink: 0,
                    }}
                  >
                    {isPlayingPreview ? <Pause size={18} /> : <Play size={18} />}
                  </button>

                  <AnimatedWaveform
                    bars={recordedClip.waveformBars}
                    playing={isPlayingPreview}
                    progress={previewSec / Math.max(1, recordedClip.durationSec)}
                    onSeek={handleSeekPreview}
                    height={30}
                  />

                  <span style={{ fontSize: 13, fontWeight: 700, color: 'var(--ink-muted)', fontVariantNumeric: 'tabular-nums', flexShrink: 0 }}>
                    {formatAudioTime(previewSec)} / {formatAudioTime(recordedClip.durationSec)}
                  </span>

                  <button
                    type="button"
                    onClick={() => setPlaybackRate((r) => (r === 1 ? 1.25 : 1))}
                    style={{
                      padding: '4px 10px',
                      borderRadius: 999,
                      border: '1px solid var(--border)',
                      background: 'var(--surface)',
                      color: 'var(--ink)',
                      fontSize: 12,
                      fontWeight: 800,
                      cursor: 'pointer',
                      flexShrink: 0,
                    }}
                  >
                    {playbackRate}x
                  </button>
                </div>

                {/* Computed Acoustic Metrics Preview */}
                {liveReviewMetrics && (
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
                    <span style={{ padding: '5px 12px', borderRadius: 999, background: 'var(--surface-soft)', border: '1px solid var(--border-soft)', fontSize: 12.5, fontWeight: 700 }}>
                      {isAr ? `المدة: ${formatAudioTime(recordedClip.durationSec)}` : `Duration: ${formatAudioTime(recordedClip.durationSec)}`}
                    </span>
                    <span style={{ padding: '5px 12px', borderRadius: 999, background: 'var(--surface-soft)', border: '1px solid var(--border-soft)', fontSize: 12.5, fontWeight: 700 }}>
                      {isAr ? `الكلمات: ${liveReviewMetrics.wordCount}` : `Words: ${liveReviewMetrics.wordCount}`}
                    </span>
                    {liveReviewMetrics.wpm > 0 && (
                      <span style={{ padding: '5px 12px', borderRadius: 999, background: 'var(--ok-bg)', color: 'var(--ok-ink)', fontSize: 12.5, fontWeight: 700 }}>
                        {isAr ? `معدل الكلام: ${liveReviewMetrics.wpm} كلمة/د` : `Pace: ${liveReviewMetrics.wpm} wpm`}
                      </span>
                    )}
                  </div>
                )}

                {/* Editable Transcript */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                  <label style={{ fontSize: 13.5, fontWeight: 700, color: 'var(--ink)' }}>
                    {isAr ? 'النص المُفرّغ (يمكنك تعديله أو إضافته قبل الحفظ):' : 'Transcript (editable before saving):'}
                  </label>
                  <textarea
                    rows={3}
                    value={editableTranscript}
                    onChange={(e) => setEditableTranscript(e.target.value)}
                    placeholder={
                      isAr
                        ? 'اكتب ما قيل في التسجيل أو عدّل النص التلقائي إن لزم...'
                        : 'Edit the automatic transcript or type a summary of what was said...'
                    }
                    style={{
                      width: '100%',
                      border: '1px solid var(--border)',
                      borderRadius: 16,
                      padding: '12px 14px',
                      fontFamily: 'inherit',
                      fontSize: 15,
                      lineHeight: 1.7,
                      background: 'var(--surface-soft)',
                      color: 'var(--ink)',
                      resize: 'vertical',
                      boxSizing: 'border-box',
                    }}
                  />
                </div>

                {/* Live Detailed Speech Explanation & Breakdown */}
                <TranscriptBreakdownCard
                  transcript={editableTranscript}
                  durationSec={recordedClip.durationSec}
                  pauseEvents={recordedClip.pauseEvents || pauseEvents}
                  confidencePct={recordedClip.confidencePct ?? confidencePct}
                  speechLang={recordedClip.speechLang || speechLang}
                  prompt={activePrompt}
                />

                {/* Confirm & Retry Buttons */}
                <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                  <motion.button
                    whileTap={{ scale: 0.97 }}
                    type="button"
                    onClick={handleSaveAndSend}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 8,
                      padding: '12px 24px',
                      borderRadius: 999,
                      border: 'none',
                      background: 'linear-gradient(180deg, #3A93F7 0%, #1A7CF0 100%)',
                      boxShadow: '0 10px 24px -10px rgba(26,124,240,0.65)',
                      color: '#FFFFFF',
                      fontSize: 15,
                      fontWeight: 800,
                      cursor: 'pointer',
                    }}
                  >
                    <Check size={18} strokeWidth={2.5} />
                    {isAr ? 'اعتماد وحفظ وإرسال للطبيب' : 'Save & Send to Doctor'}
                  </motion.button>
                  <button
                    type="button"
                    onClick={handleStartFresh}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 8,
                      padding: '12px 20px',
                      borderRadius: 999,
                      border: '1px solid var(--border)',
                      background: 'var(--surface-soft)',
                      color: 'var(--ink)',
                      fontSize: 14.5,
                      fontWeight: 700,
                      cursor: 'pointer',
                    }}
                  >
                    <RotateCcw size={16} />
                    {isAr ? 'إعادة التسجيل' : 'Record Again'}
                  </button>
                </div>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
