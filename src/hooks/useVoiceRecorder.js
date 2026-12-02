import { useState, useRef, useEffect, useCallback } from 'react';
import {
  formatTimeClock,
  normalizeTranscriptText,
  analyzeSpeechDetails,
} from '../utils/speechAnalysis';

const BAR_COUNT = 28;
const MAX_PERSISTABLE_BYTES = 2 * 1024 * 1024; // ~2MB data URL limit for safe localStorage persistence

function pickSupportedMimeType() {
  if (typeof MediaRecorder === 'undefined' || typeof MediaRecorder.isTypeSupported !== 'function') {
    return '';
  }
  const candidates = [
    'audio/webm;codecs=opus',
    'audio/webm',
    'audio/mp4',
    'audio/ogg;codecs=opus',
  ];
  return candidates.find((type) => MediaRecorder.isTypeSupported(type)) || '';
}

function blobToDataUrl(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve(typeof reader.result === 'string' ? reader.result : null);
    reader.onerror = () => reject(new Error('Failed to read audio blob'));
    reader.readAsDataURL(blob);
  });
}

export const formatAudioTime = formatTimeClock;

/**
 * Computes word count, speech rate (WPM), and bilingual clinical tags from transcript + duration.
 */
export function analyzeSpeechMetrics({ transcript = '', durationSec = 0, isAr = true }) {
  const details = analyzeSpeechDetails({ transcript, durationSec, isAr });
  return {
    wordCount: details.wordCount,
    wpm: details.wpm,
    notable: details.notable,
    tags: details.tags,
  };
}

/**
 * Shared real-time voice recording hook built on MediaRecorder, Web Audio API, and Web Speech API.
 */
export function useVoiceRecorder({ isAr = true, speechLang: initialSpeechLang } = {}) {
  const defaultLang = initialSpeechLang || (isAr ? 'ar-EG' : 'en-US');
  const [speechLang, setSpeechLangState] = useState(defaultLang);
  const [status, setStatus] = useState('idle'); // 'idle' | 'requesting' | 'recording' | 'paused' | 'review' | 'error'
  const [micMode, setMicMode] = useState('idle'); // 'idle' | 'live' | 'fallback'
  const [seconds, setSeconds] = useState(0);
  const [bars, setBars] = useState(() => Array(BAR_COUNT).fill(14));
  const [liveVolume, setLiveVolume] = useState(0);
  const [confidencePct, setConfidencePct] = useState(null);
  const [pauseEvents, setPauseEvents] = useState([]);
  const [finalTranscript, setFinalTranscript] = useState('');
  const [interimTranscript, setInterimTranscript] = useState('');
  const [recordedClip, setRecordedClip] = useState(null);
  const [errorMessage, setErrorMessage] = useState('');

  const speechLangManualRef = useRef(false);
  const setSpeechLang = useCallback((nextLang) => {
    speechLangManualRef.current = true;
    setSpeechLangState(nextLang);
  }, []);

  useEffect(() => {
    if (!speechLangManualRef.current && !initialSpeechLang) {
      setSpeechLangState(isAr ? 'ar-EG' : 'en-US');
    }
  }, [isAr, initialSpeechLang]);

  const streamRef = useRef(null);
  const audioCtxRef = useRef(null);
  const analyserRef = useRef(null);
  const mediaRecorderRef = useRef(null);
  const chunksRef = useRef([]);
  const mimeTypeRef = useRef('audio/webm');
  const rafRef = useRef(null);
  const speechRef = useRef(null);
  const restartTimerRef = useRef(null);
  const statusRef = useRef('idle');
  const micModeRef = useRef('idle');
  const samplesRef = useRef([]);
  const lastSampleAtRef = useRef(0);
  const elapsedMsRef = useRef(0);
  const startedAtRef = useRef(null);
  const finalTranscriptRef = useRef('');
  const interimTranscriptRef = useRef('');
  const confidenceListRef = useRef([]);
  const pauseEventsRef = useRef([]);
  const hasSpokenYetRef = useRef(false);
  const silenceStartAtRef = useRef(null);
  const sessionIdRef = useRef(0);

  const speechSupported =
    typeof window !== 'undefined' &&
    Boolean(window.SpeechRecognition || window.webkitSpeechRecognition);

  const micSupported =
    typeof navigator !== 'undefined' &&
    Boolean(navigator.mediaDevices && navigator.mediaDevices.getUserMedia);

  useEffect(() => {
    statusRef.current = status;
  }, [status]);

  useEffect(() => {
    micModeRef.current = micMode;
  }, [micMode]);

  const stopSpeechRecognition = useCallback(() => {
    if (restartTimerRef.current) {
      clearTimeout(restartTimerRef.current);
      restartTimerRef.current = null;
    }
    if (speechRef.current) {
      const rec = speechRef.current;
      speechRef.current = null;
      try {
        rec.onend = null;
        rec.onerror = null;
        rec.stop();
      } catch {}
    }
  }, []);

  const stopVisualizer = useCallback(() => {
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
  }, []);

  const cleanupHardware = useCallback(() => {
    stopVisualizer();
    stopSpeechRecognition();
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      try {
        mediaRecorderRef.current.stop();
      } catch {}
    }
    mediaRecorderRef.current = null;
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    if (audioCtxRef.current) {
      try {
        audioCtxRef.current.close();
      } catch {}
      audioCtxRef.current = null;
    }
    analyserRef.current = null;
  }, [stopSpeechRecognition, stopVisualizer]);

  useEffect(() => {
    return () => {
      sessionIdRef.current += 1;
      cleanupHardware();
    };
  }, [cleanupHardware]);

  // Accurate elapsed timer even across pause/resume
  useEffect(() => {
    if (status !== 'recording') return;
    startedAtRef.current = Date.now();
    const id = setInterval(() => {
      const totalMs = elapsedMsRef.current + (Date.now() - (startedAtRef.current || Date.now()));
      setSeconds(Math.floor(totalMs / 1000));
    }, 250);
    return () => {
      if (startedAtRef.current) {
        elapsedMsRef.current += Date.now() - startedAtRef.current;
        startedAtRef.current = null;
      }
      clearInterval(id);
    };
  }, [status]);

  const startSpeechRecognition = useCallback(() => {
    if (!speechSupported) return;
    stopSpeechRecognition();
    const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
    try {
      const recognition = new SpeechRec();
      recognition.lang = speechLang;
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.maxAlternatives = 3;

      recognition.onresult = (event) => {
        let nextFinal = finalTranscriptRef.current;
        let nextInterim = '';
        for (let i = event.resultIndex; i < event.results.length; i++) {
          const result = event.results[i];
          let bestAlt = result[0];
          for (let a = 1; a < result.length; a++) {
            if ((result[a]?.confidence || 0) > (bestAlt?.confidence || 0) && result[a]?.transcript?.trim()) {
              bestAlt = result[a];
            }
          }
          const piece = bestAlt?.transcript || '';
          if (result.isFinal) {
            if (typeof bestAlt?.confidence === 'number' && bestAlt.confidence > 0) {
              confidenceListRef.current.push(bestAlt.confidence);
              const avg =
                confidenceListRef.current.reduce((s, v) => s + v, 0) /
                confidenceListRef.current.length;
              setConfidencePct(Math.min(99, Math.max(60, Math.round(avg * 100))));
            }
            nextFinal = normalizeTranscriptText(`${nextFinal} ${piece}`);
          } else {
            nextInterim += piece;
          }
        }
        finalTranscriptRef.current = nextFinal;
        interimTranscriptRef.current = nextInterim.trim();
        setFinalTranscript(nextFinal);
        setInterimTranscript(nextInterim.trim());
      };

      recognition.onerror = (err) => {
        if (err?.error === 'no-speech' && statusRef.current === 'recording') {
          return;
        }
        // Non-fatal: audio recording continues smoothly even if STT pauses briefly
      };

      recognition.onend = () => {
        if (interimTranscriptRef.current) {
          const promoted = normalizeTranscriptText(`${finalTranscriptRef.current} ${interimTranscriptRef.current}`);
          finalTranscriptRef.current = promoted;
          interimTranscriptRef.current = '';
          setFinalTranscript(promoted);
          setInterimTranscript('');
        }
        if (statusRef.current === 'recording' && speechRef.current === recognition) {
          restartTimerRef.current = setTimeout(() => {
            if (statusRef.current === 'recording' && speechRef.current === recognition) {
              try {
                recognition.start();
              } catch {}
            }
          }, 180);
        }
      };

      speechRef.current = recognition;
      recognition.start();
    } catch {}
  }, [speechLang, speechSupported, stopSpeechRecognition]);

  const startVisualizerLoop = useCallback((mode) => {
    stopVisualizer();
    const tick = () => {
      if (statusRef.current !== 'recording') return;

      let nextBars;
      let vol;
      if (mode === 'live' && analyserRef.current) {
        const analyser = analyserRef.current;
        const data = new Uint8Array(analyser.frequencyBinCount);
        analyser.getByteFrequencyData(data);
        let sum = 0;
        nextBars = [];
        for (let i = 0; i < BAR_COUNT; i++) {
          const val = data[i % data.length] || 0;
          sum += val;
          nextBars.push(Math.max(10, Math.min(100, Math.round((val / 255) * 96) + 8)));
        }
        vol = Math.min(100, Math.round((sum / (BAR_COUNT * 135)) * 100));
      } else {
        nextBars = Array.from({ length: BAR_COUNT }, (_, i) =>
          Math.round(18 + Math.abs(Math.sin(Date.now() / 190 + i * 0.55)) * 68)
        );
        vol = Math.round(35 + Math.abs(Math.sin(Date.now() / 280)) * 42);
      }

      setBars(nextBars);
      setLiveVolume(vol);

      const now = Date.now();
      if (mode === 'live') {
        if (vol >= 9) {
          if (hasSpokenYetRef.current && silenceStartAtRef.current) {
            const silenceMs = now - silenceStartAtRef.current;
            if (silenceMs >= 1600) {
              const durationSec = Number((silenceMs / 1000).toFixed(1));
              pauseEventsRef.current = [...pauseEventsRef.current, { durationSec }];
              setPauseEvents(pauseEventsRef.current);
              if (finalTranscriptRef.current && !/[،,.!؟?]$/.test(finalTranscriptRef.current)) {
                const punctuated = `${finalTranscriptRef.current}${speechLang.startsWith('en') ? ',' : '،'}`;
                finalTranscriptRef.current = punctuated;
                setFinalTranscript(punctuated);
              }
            }
          }
          hasSpokenYetRef.current = true;
          silenceStartAtRef.current = null;
        } else if (hasSpokenYetRef.current && !silenceStartAtRef.current) {
          silenceStartAtRef.current = now;
        }
      }

      if (now - lastSampleAtRef.current > 240 && samplesRef.current.length < 40) {
        lastSampleAtRef.current = now;
        samplesRef.current.push(Math.max(8, Math.min(30, Math.round((vol / 100) * 24) + 7)));
      }

      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
  }, [speechLang, stopVisualizer]);

  const resetTranscriptAndTimers = useCallback(() => {
    elapsedMsRef.current = 0;
    startedAtRef.current = null;
    chunksRef.current = [];
    samplesRef.current = [];
    lastSampleAtRef.current = 0;
    finalTranscriptRef.current = '';
    interimTranscriptRef.current = '';
    confidenceListRef.current = [];
    pauseEventsRef.current = [];
    hasSpokenYetRef.current = false;
    silenceStartAtRef.current = null;
    setSeconds(0);
    setBars(Array(BAR_COUNT).fill(14));
    setLiveVolume(0);
    setConfidencePct(null);
    setPauseEvents([]);
    setFinalTranscript('');
    setInterimTranscript('');
    setRecordedClip(null);
    setErrorMessage('');
  }, []);

  const startDemoSimulation = useCallback(() => {
    sessionIdRef.current += 1;
    cleanupHardware();
    resetTranscriptAndTimers();
    statusRef.current = 'recording';
    micModeRef.current = 'fallback';
    setMicMode('fallback');
    setStatus('recording');
    startVisualizerLoop('fallback');
  }, [cleanupHardware, resetTranscriptAndTimers, startVisualizerLoop]);

  const startRecording = useCallback(
    async ({ fallbackOnError = false } = {}) => {
      const sessionId = ++sessionIdRef.current;
      cleanupHardware();
      resetTranscriptAndTimers();

      if (!micSupported) {
        if (fallbackOnError) {
          startDemoSimulation();
          return { ok: true, mode: 'fallback' };
        }
        const msg = isAr
          ? 'المتصفح الحالي لا يدعم الوصول المباشر للميكروفون.'
          : 'This browser does not support microphone capture.';
        setErrorMessage(msg);
        setStatus('error');
        return { ok: false, error: msg };
      }

      setStatus('requesting');
      try {
        let stream;
        try {
          stream = await navigator.mediaDevices.getUserMedia({
            audio: {
              echoCancellation: true,
              noiseSuppression: true,
              autoGainControl: true,
              channelCount: 1,
            },
          });
        } catch (constraintErr) {
          if (constraintErr?.name === 'OverconstrainedError') {
            stream = await navigator.mediaDevices.getUserMedia({ audio: true });
          } else {
            throw constraintErr;
          }
        }
        if (sessionId !== sessionIdRef.current) {
          stream.getTracks().forEach((t) => t.stop());
          return { ok: false, cancelled: true };
        }
        streamRef.current = stream;

        if (typeof MediaRecorder !== 'undefined') {
          const preferredType = pickSupportedMimeType();
          mimeTypeRef.current = preferredType || 'audio/webm';
          const mr = preferredType ? new MediaRecorder(stream, { mimeType: preferredType }) : new MediaRecorder(stream);
          mediaRecorderRef.current = mr;
          mr.ondataavailable = (e) => {
            if (e.data && e.data.size > 0) chunksRef.current.push(e.data);
          };
          mr.start(250);
        }

        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (AudioCtx) {
          const ctx = new AudioCtx();
          audioCtxRef.current = ctx;
          const source = ctx.createMediaStreamSource(stream);
          const analyser = ctx.createAnalyser();
          analyser.fftSize = 64;
          source.connect(analyser);
          analyserRef.current = analyser;
        }

        statusRef.current = 'recording';
        micModeRef.current = 'live';
        setMicMode('live');
        setStatus('recording');
        startVisualizerLoop('live');
        startSpeechRecognition();
        return { ok: true, mode: 'live' };
      } catch (err) {
        cleanupHardware();
        if (sessionId !== sessionIdRef.current) {
          return { ok: false, cancelled: true };
        }
        if (fallbackOnError) {
          startDemoSimulation();
          return { ok: true, mode: 'fallback' };
        }
        const denied = err?.name === 'NotAllowedError' || err?.name === 'PermissionDeniedError';
        const notFound = err?.name === 'NotFoundError' || err?.name === 'DevicesNotFoundError';
        const msg = denied
          ? isAr
            ? 'تم رفض إذن الميكروفون. اسمح بالوصول من إعدادات المتصفح أو جرّب وضع المحاكاة.'
            : 'Microphone permission was denied. Allow access in your browser or use simulation mode.'
          : notFound
          ? isAr
            ? 'لم يتم العثور على ميكروفون متصل بهذا الجهاز. يمكنك المتابعة بوضع المحاكاة التجريبي.'
            : 'No microphone device found on this computer. You can continue using simulation mode.'
          : isAr
          ? 'تعذّر بدء التسجيل الصوتي. يمكنك المحاولة مرة أخرى أو استخدام وضع المحاكاة.'
          : 'Unable to start audio capture. Please retry or switch to simulation mode.';
        setErrorMessage(msg);
        setStatus('error');
        return { ok: false, error: msg };
      }
    },
    [
      cleanupHardware,
      isAr,
      micSupported,
      resetTranscriptAndTimers,
      startDemoSimulation,
      startSpeechRecognition,
      startVisualizerLoop,
    ]
  );

  const pauseRecording = useCallback(() => {
    if (statusRef.current !== 'recording') return;
    stopVisualizer();
    stopSpeechRecognition();
    if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
      try {
        mediaRecorderRef.current.pause();
      } catch {}
    }
    statusRef.current = 'paused';
    setStatus('paused');
    setBars(Array(BAR_COUNT).fill(10));
    setLiveVolume(0);
  }, [stopSpeechRecognition, stopVisualizer]);

  const resumeRecording = useCallback(() => {
    if (statusRef.current !== 'paused') return;
    if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'paused') {
      try {
        mediaRecorderRef.current.resume();
      } catch {}
    }
    statusRef.current = 'recording';
    setStatus('recording');
    startVisualizerLoop(micModeRef.current);
    if (micModeRef.current === 'live') {
      startSpeechRecognition();
    }
  }, [startSpeechRecognition, startVisualizerLoop]);

  const stopRecording = useCallback(async () => {
    stopVisualizer();
    stopSpeechRecognition();

    const activeExtraMs = startedAtRef.current ? Date.now() - startedAtRef.current : 0;
    const totalMs = elapsedMsRef.current + activeExtraMs;
    elapsedMsRef.current = totalMs;
    startedAtRef.current = null;

    const finalSec = Math.max(1, Math.round(totalMs / 1000));
    const mergedTranscript = `${finalTranscriptRef.current} ${interimTranscriptRef.current}`.trim();
    const waveformBars =
      samplesRef.current.length >= 6
        ? [...samplesRef.current]
        : Array.from({ length: 24 }, (_, i) => 10 + ((i * 7) % 18));

    let blob = null;
    const mr = mediaRecorderRef.current;
    if (mr && mr.state !== 'inactive') {
      blob = await new Promise((resolve) => {
        mr.onstop = () => {
          const type = mr.mimeType || mimeTypeRef.current || 'audio/webm';
          resolve(chunksRef.current.length > 0 ? new Blob(chunksRef.current, { type }) : null);
        };
        try {
          mr.stop();
        } catch {
          resolve(null);
        }
      });
    }
    mediaRecorderRef.current = null;

    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    if (audioCtxRef.current) {
      try {
        audioCtxRef.current.close();
      } catch {}
      audioCtxRef.current = null;
    }
    analyserRef.current = null;

    let audioUrl = null;
    if (blob && blob.size > 0) {
      if (blob.size <= MAX_PERSISTABLE_BYTES) {
        try {
          audioUrl = await blobToDataUrl(blob);
        } catch {
          audioUrl = URL.createObjectURL(blob);
        }
      } else {
        audioUrl = URL.createObjectURL(blob);
      }
    }

    const computedConfidence =
      confidenceListRef.current.length > 0
        ? Math.min(
            99,
            Math.max(
              60,
              Math.round(
                (confidenceListRef.current.reduce((s, v) => s + v, 0) /
                  confidenceListRef.current.length) *
                  100
              )
            )
          )
        : null;

    const clip = {
      audioUrl,
      mimeType: blob?.type || mimeTypeRef.current,
      sizeBytes: blob?.size || 0,
      durationSec: finalSec,
      transcript: normalizeTranscriptText(mergedTranscript),
      micMode: micModeRef.current,
      waveformBars,
      speechLang,
      confidencePct: computedConfidence,
      pauseEvents: [...pauseEventsRef.current],
    };

    statusRef.current = 'review';
    setStatus('review');
    setSeconds(finalSec);
    setFinalTranscript(clip.transcript);
    setInterimTranscript('');
    setConfidencePct(computedConfidence);
    setRecordedClip(clip);
    setBars(Array(BAR_COUNT).fill(14));
    setLiveVolume(0);

    return clip;
  }, [speechLang, stopSpeechRecognition, stopVisualizer]);

  const cancelRecording = useCallback(() => {
    sessionIdRef.current += 1;
    cleanupHardware();
    resetTranscriptAndTimers();
    statusRef.current = 'idle';
    micModeRef.current = 'idle';
    setStatus('idle');
    setMicMode('idle');
  }, [cleanupHardware, resetTranscriptAndTimers]);

  const combinedTranscript = normalizeTranscriptText(
    `${finalTranscript}${interimTranscript ? ` ${interimTranscript}` : ''}`
  );

  return {
    status,
    micMode,
    speechLang,
    setSpeechLang,
    micSupported,
    speechSupported,
    seconds,
    formattedTimer: formatAudioTime(seconds),
    bars,
    liveVolume,
    confidencePct,
    pauseCount: pauseEvents.length,
    pauseEvents,
    finalTranscript,
    interimTranscript,
    combinedTranscript,
    recordedClip,
    errorMessage,
    startRecording,
    startDemoSimulation,
    pauseRecording,
    resumeRecording,
    stopRecording,
    cancelRecording,
  };
}
