import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Mic,
  MicOff,
  Flame,
  Phone,
  Home,
  Music,
  Users,
  ArrowRight,
  Check,
  Clock,
  Play,
  Pause,
  RefreshCw,
  Sparkles,
  Volume2,
  Activity,
  PhoneOff,
  Settings,
  X,
} from 'lucide-react';
import { ZekraLogo, AnimatedWaveform, LangToggle, ThemeIcon } from '../components/Brand';
import { DAILY_PROMPTS } from '../data/mockData';
import { useZekra } from '../context/ZekraContext';

export default function MobileShowcasePage() {
  const {
    patients,
    addPatientRecording,
    darkMode,
    toggleDarkMode,
    isAr,
    patientReminderTime,
    setPatientReminderTime,
    patientFontLarge,
    setPatientFontLarge,
  } = useZekra();
  const mahmoud = patients.find((p) => p.id === 'mahmoud') || patients[0];

  // Phone screens: 'home' | 'recording' | 'sent'
  const [screen, setScreen] = useState('home');
  const [bottomTab, setBottomTab] = useState('home'); // 'home' | 'recordings' | 'family'
  const [promptIdx, setPromptIdx] = useState(0);
  const [seconds, setSeconds] = useState(0);
  const [micStatus, setMicStatus] = useState('idle'); // 'idle' | 'live' | 'fallback'
  const [bars, setBars] = useState(Array(28).fill(14));
  const [liveVolume, setLiveVolume] = useState(0);
  const [lastAudioUrl, setLastAudioUrl] = useState(null);
  const [playingRecId, setPlayingRecId] = useState(null);
  const [callingPerson, setCallingPerson] = useState(null);
  const [settingsOpen, setSettingsOpen] = useState(false);

  const streamRef = useRef(null);
  const audioCtxRef = useRef(null);
  const rafRef = useRef(null);
  const mediaRecorderRef = useRef(null);
  const chunksRef = useRef([]);
  const audioElRef = useRef(null);

  const currentPrompt = DAILY_PROMPTS[promptIdx];

  const stopMicResources = () => {
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    rafRef.current = null;
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      try {
        mediaRecorderRef.current.stop();
      } catch { }
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    if (audioCtxRef.current) {
      try {
        audioCtxRef.current.close();
      } catch { }
      audioCtxRef.current = null;
    }
  };

  useEffect(() => {
    return () => stopMicResources();
  }, []);

  useEffect(() => {
    if (screen !== 'recording') return;
    const timer = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(timer);
  }, [screen]);

  const startRecording = async () => {
    setSeconds(0);
    setScreen('recording');
    chunksRef.current = [];

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      setMicStatus('live');

      // Setup MediaRecorder to save actual audio
      try {
        const mr = new MediaRecorder(stream);
        mediaRecorderRef.current = mr;
        mr.ondataavailable = (e) => {
          if (e.data && e.data.size > 0) chunksRef.current.push(e.data);
        };
        mr.onstop = () => {
          if (chunksRef.current.length > 0) {
            const blob = new Blob(chunksRef.current, { type: 'audio/webm' });
            const url = URL.createObjectURL(blob);
            setLastAudioUrl(url);
          }
        };
        mr.start();
      } catch { }

      // Setup Web Audio API Analyser for real-time bars
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      const ctx = new AudioCtx();
      audioCtxRef.current = ctx;
      const source = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 64;
      source.connect(analyser);

      const data = new Uint8Array(analyser.frequencyBinCount);
      const tick = () => {
        analyser.getByteFrequencyData(data);
        let sum = 0;
        const nextBars = [];
        for (let i = 0; i < 28; i++) {
          const val = data[i % data.length] || 0;
          sum += val;
          nextBars.push(Math.max(10, Math.min(108, Math.round((val / 255) * 105) + 8)));
        }
        setBars(nextBars);
        setLiveVolume(Math.min(100, Math.round((sum / (28 * 140)) * 100)));
        rafRef.current = requestAnimationFrame(tick);
      };
      tick();
    } catch {
      // Graceful fallback if mic blocked or unavailable
      setMicStatus('fallback');
      const tickFallback = () => {
        const nextBars = Array.from({ length: 28 }, (_, i) =>
          Math.round(22 + Math.abs(Math.sin(Date.now() / 190 + i * 0.6)) * 68)
        );
        setBars(nextBars);
        setLiveVolume(Math.round(35 + Math.abs(Math.sin(Date.now() / 300)) * 45));
        rafRef.current = requestAnimationFrame(tickFallback);
      };
      tickFallback();
    }
  };

  const finishRecording = () => {
    const finalDuration = Math.max(4, seconds);
    stopMicResources();

    setTimeout(() => {
      addPatientRecording({
        prompt: currentPrompt,
        durationSec: finalDuration,
        audioUrl: lastAudioUrl,
        transcriptText:
          micStatus === 'live'
            ? (isAr ? '«تسجيل صوتي مباشر عبر المايكروفون — تم التحليل الصوتي واللغوي بنجاح.»' : '"Live voice recording via microphone — acoustic and linguistic analysis completed."')
            : (isAr ? '«النهارده صحيت بدري وفطرت مع العيلة، وبعدين قعدت أسمع الراديو شوية في البلكونة.»' : '"I woke up early, had breakfast with the family, and listened to the radio on the balcony."'),
      });
      setMicStatus('idle');
      setLiveVolume(0);
      setScreen('sent');
    }, 150);
  };

  const cancelRecording = () => {
    stopMicResources();
    setMicStatus('idle');
    setLiveVolume(0);
    setScreen('home');
  };

  const togglePlayRecording = (rec) => {
    if (playingRecId === rec.id) {
      if (audioElRef.current) audioElRef.current.pause();
      setPlayingRecId(null);
      return;
    }
    setPlayingRecId(rec.id);
    if (rec.audioUrl && audioElRef.current) {
      audioElRef.current.src = rec.audioUrl;
      audioElRef.current.play().catch(() => { });
    }
  };

  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  const formattedTimer = `${mins}:${String(secs).padStart(2, '0')}`;

  return (
    <div
      dir={isAr ? 'rtl' : 'ltr'}
      style={{
        minHeight: '100vh',
        background:
          'radial-gradient(ellipse 60% 50% at 20% 20%, rgba(26,124,240,0.14) 0%, rgba(26,124,240,0) 65%), radial-gradient(ellipse 50% 45% at 85% 80%, rgba(122,92,224,0.10) 0%, rgba(122,92,224,0) 65%), var(--bg-landing)',
        color: 'var(--ink)',
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      <audio ref={audioElRef} onEnded={() => setPlayingRecId(null)} />

      {/* Clean Public Header */}
      <header
        style={{
          padding: '12px clamp(14px, 3vw, 24px)',
          borderBottom: '1px solid var(--border)',
          background: 'var(--header-glass)',
          backdropFilter: 'blur(12px)',
          position: 'sticky',
          top: 0,
          zIndex: 30,
        }}
      >
        <div
          style={{
            maxWidth: 1240,
            margin: '0 auto',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: 16,
            flexWrap: 'wrap',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <Link to="/" style={{ textDecoration: 'none' }}>
              <ZekraLogo size={32} badge="تجربة الموبايل" />
            </Link>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <LangToggle />
            <motion.button
              whileHover={{ y: -1, scale: 1.04 }}
              whileTap={{ scale: 0.94 }}
              onClick={toggleDarkMode}
              aria-label="تبديل الوضع"
              style={{
                width: 40,
                height: 40,
                borderRadius: '50%',
                border: '1px solid var(--border)',
                background: 'var(--surface)',
                color: 'var(--ink)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
              }}
            >
              <ThemeIcon darkMode={darkMode} size={17} />
            </motion.button>
            <Link
              to="/family"
              style={{
                padding: '9px 16px',
                borderRadius: 999,
                background: 'var(--surface)',
                border: '1px solid var(--border)',
                color: 'var(--ink)',
                textDecoration: 'none',
                fontSize: 14,
                fontWeight: 600,
              }}
            >
              {isAr ? 'تطبيق العائلة' : 'Family App'}
            </Link>
            <Link
              to="/"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                padding: '9px 16px',
                borderRadius: 999,
                background: 'var(--primary)',
                color: '#FFFFFF',
                textDecoration: 'none',
                fontSize: 14,
                fontWeight: 700,
              }}
            >
              <ArrowRight size={15} />
              {isAr ? 'العودة للموقع' : 'Back to Home'}
            </Link>
          </div>
        </div>
      </header>

      {/* Main Showcase Grid */}
      <div
        style={{
          flex: 1,
          maxWidth: 1240,
          width: '100%',
          margin: '0 auto',
          padding: 'clamp(18px, 4vw, 32px) clamp(14px, 4vw, 24px) 48px',
          display: 'flex',
          flexWrap: 'wrap',
          gap: 'clamp(24px, 4vw, 44px)',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        {/* Interactive Phone Frame */}
        <motion.div
          className="showcase-phone"
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          style={{
            width: 390,
            maxWidth: '100%',
            height: 800,
            borderRadius: 48,
            background: '#121A2A',
            padding: 12,
            boxShadow:
              '0 40px 90px -25px rgba(14,23,38,0.5), 0 0 0 1px rgba(255,255,255,0.08)',
            display: 'flex',
            flexDirection: 'column',
            flexShrink: 0,
          }}
        >
          <div
            className="showcase-phone-inner"
            style={{
              flex: 1,
              borderRadius: 38,
              overflow: 'hidden',
              background:
                screen === 'recording'
                  ? 'linear-gradient(180deg, #5AA8FA 0%, #2F8BF2 45%, #1A6FE0 100%)'
                  : screen === 'sent'
                    ? 'radial-gradient(ellipse 80% 45% at 50% 30%, rgba(26,124,240,0.20) 0%, rgba(26,124,240,0) 70%), var(--bg-landing)'
                    : 'var(--surface)',
              display: 'flex',
              flexDirection: 'column',
              position: 'relative',
            }}
          >
            {/* Dynamic Island */}
            <div
              style={{
                position: 'absolute',
                top: 10,
                left: '50%',
                transform: 'translateX(-50%)',
                width: 98,
                height: 26,
                borderRadius: 999,
                background: '#090D16',
                zIndex: 10,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'flex-end',
                paddingInlineEnd: 10,
              }}
            >
              {screen === 'recording' && (
                <motion.span
                  animate={{ opacity: [1, 0.3, 1] }}
                  transition={{ duration: 0.9, repeat: Infinity }}
                  style={{ width: 8, height: 8, borderRadius: '50%', background: '#EF4444' }}
                />
              )}
            </div>

            {/* SCREEN: HOME */}
            {screen === 'home' && (
              <>
                <div style={{ flex: 1, overflowY: 'auto', padding: '48px 20px 14px', display: 'flex', flexDirection: 'column' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                      <span style={{ fontSize: patientFontLarge ? 17 : 15, color: 'var(--ink-muted)' }}>{isAr ? 'الإثنين، 30 نوفمبر' : 'Monday, Nov 30'}</span>
                      <h2 style={{ margin: '2px 0 0', fontSize: patientFontLarge ? 27 : 24, fontWeight: 900 }}>
                        {isAr ? 'صباح الخير يا حاج محمود' : 'Good morning, Mahmoud'}
                      </h2>
                    </div>
                    <button
                      onClick={() => setSettingsOpen(true)}
                      aria-label={isAr ? 'الإعدادات' : 'Settings'}
                      style={{
                        width: 44,
                        height: 44,
                        borderRadius: 14,
                        border: '1px solid var(--border)',
                        background: 'var(--surface-soft)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        cursor: 'pointer',
                        flexShrink: 0,
                      }}
                    >
                      <Settings size={21} color="var(--ink)" />
                    </button>
                  </div>

                  {bottomTab === 'home' && (
                    <>
                      <div
                        style={{
                          marginTop: 20,
                          background: 'linear-gradient(180deg, #2B87F5 0%, #1A7CF0 100%)',
                          color: '#FFFFFF',
                          borderRadius: 28,
                          padding: '22px 18px 26px',
                          display: 'flex',
                          flexDirection: 'column',
                          alignItems: 'center',
                          gap: 16,
                          textAlign: 'center',
                          boxShadow: '0 20px 40px -20px rgba(26,124,240,0.7)',
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                          <span
                            style={{
                              fontSize: 14,
                              color: '#CFE3FD',
                              background: 'rgba(255,255,255,0.14)',
                              padding: '5px 12px',
                              borderRadius: 999,
                            }}
                          >
                            {isAr ? 'سؤال اليوم' : 'Today\'s Question'}
                          </span>
                          <button
                            onClick={() => setPromptIdx((i) => (i + 1) % DAILY_PROMPTS.length)}
                            title="تغيير السؤال"
                            style={{
                              border: 'none',
                              background: 'rgba(255,255,255,0.18)',
                              color: '#FFFFFF',
                              width: 28,
                              height: 28,
                              borderRadius: '50%',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              cursor: 'pointer',
                            }}
                          >
                            <RefreshCw size={13} />
                          </button>
                        </div>

                        <h3 style={{ margin: 0, fontSize: 23, lineHeight: 1.45, fontWeight: 700 }}>
                          {isAr ? currentPrompt : 'Tell us about a dish you love… and how it\'s made?'}
                        </h3>

                        <motion.button
                          whileHover={{ scale: 1.04 }}
                          whileTap={{ scale: 0.94 }}
                          onClick={startRecording}
                          className="pulse-ring-white"
                          style={{
                            width: 136,
                            height: 136,
                            borderRadius: '50%',
                            border: 'none',
                            background: 'rgba(255,255,255,0.18)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            cursor: 'pointer',
                          }}
                        >
                          <span
                            style={{
                              width: 108,
                              height: 108,
                              borderRadius: '50%',
                              background: '#F7FAFE',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              color: '#1A7CF0',
                            }}
                          >
                            <Mic size={44} />
                          </span>
                        </motion.button>
                        <span style={{ fontSize: 19, fontWeight: 700 }}>{isAr ? 'اضغط واتكلم (مايك حقيقي)' : 'Tap & Speak (Live Mic)'}</span>
                      </div>

                      <div
                        style={{
                          marginTop: 14,
                          display: 'flex',
                          alignItems: 'center',
                          gap: 14,
                          background: 'var(--surface-soft)',
                          border: '1px solid var(--border)',
                          borderRadius: 20,
                          padding: '14px 16px',
                        }}
                      >
                        <span
                          style={{
                            width: 44,
                            height: 44,
                            borderRadius: 12,
                            background: 'var(--warn-bg)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            color: 'var(--warn-ink)',
                          }}
                        >
                          <Flame size={22} />
                        </span>
                        <div>
                          <div style={{ fontSize: 18, fontWeight: 700 }}>{mahmoud.streakDays} {isAr ? 'يوم ورا بعض' : 'days streak'}</div>
                          <div style={{ fontSize: 14, color: 'var(--ink-muted)' }}>{isAr ? 'برافو عليك، كمّل كده' : 'Great job, keep going!'}</div>
                        </div>
                      </div>

                      <button
                        onClick={() => setCallingPerson({ name: isAr ? 'بنتك منى' : 'Your daughter Mona', role: isAr ? 'المرافق' : 'Caregiver' })}
                        style={{
                          marginTop: 10,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          gap: 10,
                          minHeight: 56,
                          borderRadius: 20,
                          background: 'var(--surface-soft)',
                          border: '1px solid var(--border)',
                          color: 'var(--ink)',
                          fontSize: 17,
                          fontWeight: 700,
                          cursor: 'pointer',
                        }}
                      >
                        <Phone size={20} color="#1A7CF0" />
                        {isAr ? 'اتصل ببنتك منى' : 'Call your daughter Mona'}
                      </button>
                    </>
                  )}

                  {bottomTab === 'recordings' && (
                    <div style={{ marginTop: 18, display: 'flex', flexDirection: 'column', gap: 10 }}>
                      <h3 style={{ margin: 0, fontSize: 19, fontWeight: 900 }}>{isAr ? 'تسجيلاتك' : 'Your Recordings'}</h3>
                      {mahmoud.recordings.map((rec) => {
                        const isPlaying = playingRecId === rec.id;
                        return (
                          <div
                            key={rec.id}
                            style={{
                              background: 'var(--surface-soft)',
                              border: '1px solid var(--border)',
                              borderRadius: 18,
                              padding: 14,
                              display: 'flex',
                              flexDirection: 'column',
                              gap: 8,
                            }}
                          >
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                              <div>
                                <div style={{ fontSize: 15, fontWeight: 700 }}>{rec.title}</div>
                                <div style={{ fontSize: 12, color: 'var(--ink-muted)' }}>{rec.prompt}</div>
                              </div>
                              <button
                                onClick={() => togglePlayRecording(rec)}
                                style={{
                                  width: 40,
                                  height: 40,
                                  borderRadius: '50%',
                                  border: 'none',
                                  background: '#1A7CF0',
                                  color: '#FFFFFF',
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                  cursor: 'pointer',
                                }}
                              >
                                {isPlaying ? <Pause size={16} /> : <Play size={16} />}
                              </button>
                            </div>
                            <AnimatedWaveform playing={isPlaying} progress={isPlaying ? 0.65 : 0.25} height={22} />
                          </div>
                        );
                      })}
                    </div>
                  )}

                  {bottomTab === 'family' && (
                    <div style={{ marginTop: 18, display: 'flex', flexDirection: 'column', gap: 10 }}>
                      <h3 style={{ margin: 0, fontSize: 19, fontWeight: 900 }}>{isAr ? 'عيلتك وطبيبك' : 'Family & Doctor'}</h3>
                      {[
                        { name: isAr ? 'منى محمود' : 'Mona Mahmoud', role: isAr ? 'ابنتك · المرافق الرئيسي' : 'Your daughter · Primary Caregiver' },
                        { name: isAr ? 'د. سارة الشريف' : 'Dr. Sara El-Sherif', role: isAr ? 'استشاري مخ وأعصاب' : 'Neurology Consultant' },
                      ].map((p) => (
                        <div
                          key={p.name}
                          style={{
                            background: 'var(--surface-soft)',
                            border: '1px solid var(--border)',
                            borderRadius: 18,
                            padding: 14,
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                          }}
                        >
                          <div>
                            <div style={{ fontWeight: 700 }}>{p.name}</div>
                            <div style={{ fontSize: 12, color: 'var(--ink-muted)' }}>{p.role}</div>
                          </div>
                          <button
                            onClick={() => setCallingPerson(p)}
                            style={{
                              width: 40,
                              height: 40,
                              borderRadius: '50%',
                              border: 'none',
                              background: '#1A7CF0',
                              color: '#FFFFFF',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              cursor: 'pointer',
                            }}
                          >
                            <Phone size={16} />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Bottom Nav */}
                <nav
                  style={{
                    padding: '8px 16px 14px',
                    background: 'var(--surface)',
                    borderTop: '1px solid var(--border-soft)',
                    display: 'grid',
                    gridTemplateColumns: 'repeat(3, 1fr)',
                    gap: 6,
                  }}
                >
                  {[
                    { id: 'home', label: isAr ? 'الرئيسية' : 'Home', icon: <Home size={22} /> },
                    { id: 'recordings', label: isAr ? 'تسجيلاتي' : 'Recordings', icon: <Music size={22} /> },
                    { id: 'family', label: isAr ? 'عيلتي' : 'Family', icon: <Users size={22} /> },
                  ].map((item) => (
                    <button
                      key={item.id}
                      onClick={() => setBottomTab(item.id)}
                      style={{
                        border: 'none',
                        background: 'transparent',
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        gap: 3,
                        color: bottomTab === item.id ? 'var(--primary)' : 'var(--ink-muted)',
                        fontSize: 13,
                        fontWeight: bottomTab === item.id ? 700 : 500,
                        cursor: 'pointer',
                      }}
                    >
                      {item.icon}
                      {item.label}
                    </button>
                  ))}
                </nav>
              </>
            )}

            {/* SCREEN: LIVE RECORDING */}
            {screen === 'recording' && (
              <div
                style={{
                  flex: 1,
                  color: '#FFFFFF',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  padding: '48px 22px 28px',
                  textAlign: 'center',
                }}
              >
                <div style={{ width: '100%', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <button
                    onClick={cancelRecording}
                    style={{
                      width: 44,
                      height: 44,
                      borderRadius: '50%',
                      border: 'none',
                      background: 'rgba(255,255,255,0.18)',
                      color: '#FFFFFF',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      cursor: 'pointer',
                    }}
                  >
                    <ArrowRight size={20} />
                  </button>
                  <span
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 8,
                      background: 'rgba(255,255,255,0.2)',
                      padding: '7px 14px',
                      borderRadius: 999,
                      fontSize: 14,
                      fontWeight: 700,
                    }}
                  >
                    <span style={{ width: 9, height: 9, borderRadius: '50%', background: '#FFB4A8' }} />
                    {isAr ? (micStatus === 'live' ? 'المايك شغّال' : 'بسجّل') : (micStatus === 'live' ? 'Mic Live' : 'Recording')}
                  </span>
                  <span style={{ width: 44 }} />
                </div>

                <p style={{ margin: '30px 0 0', fontSize: 16, color: '#DCEAFD' }}>{isAr ? 'سؤال اليوم' : 'Today\'s Question'}</p>
                <h3 style={{ margin: '6px 0 0', fontSize: 24, lineHeight: 1.45, fontWeight: 700 }}>
                  {isAr ? currentPrompt : 'Tell us about a dish you love… and how it\'s made?'}
                </h3>

                <div style={{ marginTop: 34, fontSize: 60, fontWeight: 900, lineHeight: 1 }}>
                  {formattedTimer}
                </div>
                <p style={{ margin: '8px 0 0', fontSize: 18, color: '#DCEAFD' }}>{isAr ? 'بسمعك… خد راحتك' : 'Listening… take your time'}</p>

                {/* Real-time Mic Frequency Bars with expanding sonar rings */}
                <div
                  style={{
                    marginTop: 28,
                    height: 120,
                    position: 'relative',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: 4,
                    width: '100%',
                  }}
                >
                  {[0, 1].map((ring) => (
                    <motion.span
                      key={ring}
                      aria-hidden="true"
                      animate={{ scale: [0.8, 1.55], opacity: [0.35, 0] }}
                      transition={{
                        duration: 2,
                        repeat: Infinity,
                        delay: ring * 0.9,
                        ease: 'easeOut',
                      }}
                      style={{
                        position: 'absolute',
                        width: 120,
                        height: 120,
                        borderRadius: '50%',
                        border: '2px solid rgba(255,255,255,0.45)',
                        pointerEvents: 'none',
                      }}
                    />
                  ))}
                  {bars.map((h, i) => (
                    <span
                      key={i}
                      style={{
                        width: 5,
                        height: h,
                        borderRadius: 5,
                        background: 'rgba(255,255,255,0.92)',
                        transition: 'height 0.08s ease',
                        position: 'relative',
                        zIndex: 1,
                      }}
                    />
                  ))}
                </div>

                <div style={{ marginTop: 'auto', width: '100%', display: 'flex', flexDirection: 'column', gap: 12 }}>
                  <motion.button
                    whileTap={{ scale: 0.96 }}
                    onClick={finishRecording}
                    style={{
                      width: '100%',
                      minHeight: 66,
                      borderRadius: 999,
                      border: 'none',
                      background: '#FFFFFF',
                      color: '#0B5BC4',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: 10,
                      fontSize: 21,
                      fontWeight: 900,
                      cursor: 'pointer',
                      boxShadow: '0 0 0 8px rgba(255,255,255,0.16)',
                    }}
                  >
                    <Check size={24} strokeWidth={2.6} />
                    {isAr ? 'خلصت، ابعت' : 'Done, Send'}
                  </motion.button>
                  <button
                    onClick={() => setSeconds(0)}
                    style={{
                      border: 'none',
                      background: 'transparent',
                      color: '#FFFFFF',
                      fontSize: 16,
                      cursor: 'pointer',
                      padding: 6,
                    }}
                  >
                    {isAr ? 'ابدأ من الأول' : 'Start Over'}
                  </button>
                </div>
              </div>
            )}

            {/* SCREEN: SENT */}
            {screen === 'sent' && (
              <div
                style={{
                  flex: 1,
                  padding: '90px 24px 32px',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  textAlign: 'center',
                  color: 'var(--ink)',
                }}
              >
                <motion.div
                  initial={{ scale: 0.5, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ type: 'spring', stiffness: 260, damping: 18 }}
                  style={{
                    width: 136,
                    height: 136,
                    borderRadius: '50%',
                    background: 'rgba(26,124,240,0.12)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <div
                    style={{
                      width: 102,
                      height: 102,
                      borderRadius: '50%',
                      background: 'linear-gradient(180deg, #3A93F7 0%, #1A7CF0 100%)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: '#FFFFFF',
                    }}
                  >
                    <Check size={46} strokeWidth={2.6} />
                  </div>
                </motion.div>

                <h2 style={{ margin: '28px 0 0', fontSize: 28, fontWeight: 900 }}>
                  {isAr ? 'شكراً يا حاج محمود' : 'Thank you, Mahmoud'}
                  <br />
                  {isAr ? 'وصل تسجيلك' : 'Recording Received'}
                </h2>
                <p style={{ margin: '12px 0 0', fontSize: 17, color: 'var(--ink-muted)', lineHeight: 1.65 }}>
                  {isAr ? 'تقدر تسمع تسجيلك الآن من تبويب «تسجيلاتي».' : 'You can listen to your recording now in the Recordings tab.'}
                </p>

                <div
                  style={{
                    marginTop: 26,
                    width: '100%',
                    background: 'var(--surface)',
                    border: '1px solid var(--border)',
                    borderRadius: 22,
                    padding: 16,
                    display: 'flex',
                    alignItems: 'center',
                    gap: 12,
                    textAlign: 'right',
                  }}
                >
                  <span
                    style={{
                      width: 46,
                      height: 46,
                      borderRadius: 14,
                      background: 'var(--primary-soft)',
                      color: 'var(--primary)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <Clock size={22} />
                  </span>
                  <div>
                    <div style={{ fontSize: 14, color: 'var(--ink-muted)' }}>{isAr ? 'نتكلم بكرة' : 'Talk tomorrow'}</div>
                    <div style={{ fontSize: 19, fontWeight: 700 }}>{isAr ? 'الساعة 10:00 ص' : '10:00 AM'}</div>
                  </div>
                </div>

                <button
                  onClick={() => {
                    setScreen('home');
                    setBottomTab('recordings');
                  }}
                  style={{
                    marginTop: 'auto',
                    width: '100%',
                    minHeight: 60,
                    borderRadius: 999,
                    border: 'none',
                    background: 'linear-gradient(180deg, #3A93F7 0%, #1A7CF0 100%)',
                    color: '#FFFFFF',
                    fontSize: 19,
                    fontWeight: 700,
                    cursor: 'pointer',
                  }}
                >
                  {isAr ? 'اسمع تسجيلي الآن' : 'Listen to My Recording'}
                </button>
              </div>
            )}

            {/* Settings Drawer */}
            <AnimatePresence>
              {settingsOpen && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  onClick={() => setSettingsOpen(false)}
                  style={{
                    position: 'absolute',
                    inset: 0,
                    background: 'rgba(14,23,38,0.45)',
                    display: 'flex',
                    alignItems: 'flex-end',
                    zIndex: 25,
                  }}
                >
                  <motion.div
                    initial={{ y: 260 }}
                    animate={{ y: 0 }}
                    exit={{ y: 260 }}
                    onClick={(e) => e.stopPropagation()}
                    style={{
                      width: '100%',
                      background: 'var(--surface)',
                      borderRadius: '28px 28px 0 0',
                      padding: 24,
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 18,
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <h3 style={{ margin: 0, fontSize: 20, fontWeight: 900 }}>
                        {isAr ? 'إعدادات التطبيق' : 'App Settings'}
                      </h3>
                      <button
                        onClick={() => setSettingsOpen(false)}
                        style={{
                          border: 'none',
                          background: 'var(--bg-dash)',
                          color: 'var(--ink)',
                          width: 34,
                          height: 34,
                          borderRadius: '50%',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          cursor: 'pointer',
                        }}
                      >
                        <X size={18} />
                      </button>
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                      <span style={{ fontSize: 15, fontWeight: 700 }}>
                        {isAr ? 'موعد التذكير اليومي' : 'Daily Reminder Time'}
                      </span>
                      <div style={{ display: 'flex', gap: 8 }}>
                        {['10:00 AM', '12:00 PM', '5:00 PM'].map((t) => (
                          <button
                            key={t}
                            onClick={() => setPatientReminderTime(t)}
                            style={{
                              flex: 1,
                              padding: 10,
                              borderRadius: 12,
                              border: patientReminderTime === t ? '2px solid #1A7CF0' : '1px solid var(--border)',
                              background: patientReminderTime === t ? 'var(--primary-soft)' : 'var(--surface)',
                              color: 'var(--ink)',
                              fontWeight: 700,
                              fontSize: 12,
                              cursor: 'pointer',
                            }}
                          >
                            {t}
                          </button>
                        ))}
                      </div>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ fontSize: 15, fontWeight: 700 }}>
                        {isAr ? 'خط أكبر للقراءة' : 'Larger Text Size'}
                      </span>
                      <button
                        onClick={() => setPatientFontLarge(!patientFontLarge)}
                        style={{
                          width: 52,
                          height: 32,
                          borderRadius: 999,
                          border: 'none',
                          background: patientFontLarge ? '#1A7CF0' : '#CBD5E1',
                          position: 'relative',
                          cursor: 'pointer',
                        }}
                      >
                        <span
                          style={{
                            position: 'absolute',
                            top: 3,
                            left: patientFontLarge ? 3 : 23,
                            width: 26,
                            height: 26,
                            borderRadius: '50%',
                            background: '#FFFFFF',
                            transition: 'left 0.2s',
                          }}
                        />
                      </button>
                    </div>
                  </motion.div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Simulated Call Overlay */}
            <AnimatePresence>
              {callingPerson && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  style={{
                    position: 'absolute',
                    inset: 0,
                    background: 'linear-gradient(180deg, #0E1726 0%, #1C2E4A 100%)',
                    color: '#FFFFFF',
                    zIndex: 30,
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '80px 24px 60px',
                  }}
                >
                  <div style={{ textAlign: 'center' }}>
                    <span style={{ fontSize: 15, color: '#9CCBFB' }}>{isAr ? 'جاري الاتصال…' : 'Calling…'}</span>
                    <h2 style={{ margin: '10px 0 4px', fontSize: 28, fontWeight: 900 }}>
                      {callingPerson.name}
                    </h2>
                    <span style={{ fontSize: 15, color: '#B4BFD0' }}>{callingPerson.role}</span>
                  </div>
                  <button
                    onClick={() => setCallingPerson(null)}
                    style={{
                      width: 68,
                      height: 68,
                      borderRadius: '50%',
                      border: 'none',
                      background: '#EF4444',
                      color: '#FFFFFF',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      cursor: 'pointer',
                    }}
                  >
                    <PhoneOff size={26} />
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </motion.div>

        {/* Right Side: Live Mic & AI Design Showcase Panel */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          style={{
            flex: '1 1 320px',
            minWidth: 0,
            maxWidth: 540,
            display: 'flex',
            flexDirection: 'column',
            gap: 20,
          }}
        >
          <span
            style={{
              alignSelf: 'flex-start',
              display: 'inline-flex',
              alignItems: 'center',
              gap: 8,
              background: 'var(--primary-soft)',
              color: 'var(--primary)',
              padding: '6px 14px',
              borderRadius: 999,
              fontSize: 14,
              fontWeight: 700,
            }}
          >
            <Sparkles size={15} />
            {isAr ? 'تجربة حية بالمايكروفون' : 'Live Microphone Experience'}
          </span>

          <h1 style={{ margin: 0, fontSize: 'clamp(30px, 3.8vw, 44px)', fontWeight: 900, lineHeight: 1.2 }}>
            {isAr ? (
              <>
                جرّب تطبيق <span style={{ color: 'var(--primary)' }}>VoxMind</span> بصوتك الحقيقي
              </>
            ) : (
              <>
                Try <span style={{ color: 'var(--primary)' }}>VoxMind</span> with Your Real Voice
              </>
            )}
          </h1>

          <p style={{ margin: 0, fontSize: 17, lineHeight: 1.8, color: 'var(--ink-muted)' }}>
            {isAr
              ? 'اضغط على زر المايك داخل الهاتف لفتح المايكروفون وتجربة التسجيل الفعلي، وشاهد كيف يتفاعل الذكاء الاصطناعي مع نبرة الصوت وإيقاع الكلام لحظياً.'
              : 'Tap the mic button inside the phone to open your real microphone, record your voice, and watch AI analyze speech rhythm and fluency in real time.'}
          </p>

          {/* Live Mic Telemetry Card */}
          <div
            style={{
              background: 'var(--surface)',
              border: '1px solid var(--border)',
              borderRadius: 24,
              padding: 22,
              display: 'flex',
              flexDirection: 'column',
              gap: 16,
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <span
                  style={{
                    width: 38,
                    height: 38,
                    borderRadius: 12,
                    background: screen === 'recording' ? 'var(--ok-bg)' : 'var(--primary-soft)',
                    color: screen === 'recording' ? 'var(--ok-ink)' : 'var(--primary)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  {screen === 'recording' ? <Volume2 size={20} /> : <MicOff size={20} />}
                </span>
                <div>
                  <div style={{ fontSize: 16, fontWeight: 700 }}>{isAr ? 'حالة المايكروفون' : 'Microphone Status'}</div>
                  <div style={{ fontSize: 13, color: 'var(--ink-muted)' }}>
                    {screen === 'recording'
                      ? micStatus === 'live'
                        ? (isAr ? 'متصل — يلتقط صوتك الآن' : 'Connected — capturing your voice')
                        : (isAr ? 'وضع المحاكاة (لم يتم منح إذن المايك)' : 'Simulation mode (mic permission not granted)')
                      : (isAr ? 'جاهز للتجربة — اضغط زر المايك في الهاتف' : 'Ready — tap the mic button in the phone')}
                  </div>
                </div>
              </div>
              <span
                style={{
                  fontSize: 13,
                  fontWeight: 700,
                  padding: '5px 12px',
                  borderRadius: 999,
                  background: screen === 'recording' ? 'var(--ok-bg)' : 'var(--surface-muted)',
                  color: screen === 'recording' ? 'var(--ok-ink)' : 'var(--ink-muted)',
                }}
              >
                {isAr ? (screen === 'recording' ? 'نشط' : 'في الانتظار') : (screen === 'recording' ? 'Active' : 'Standby')}
              </span>
            </div>

            {/* Live Volume Bar */}
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, marginBottom: 6 }}>
                <span style={{ color: 'var(--ink-muted)' }}>{isAr ? 'مستوى الصوت المباشر' : 'Live Volume Level'}</span>
                <span style={{ fontWeight: 700 }}>{liveVolume}%</span>
              </div>
              <div style={{ height: 8, background: 'var(--surface-muted)', borderRadius: 999, overflow: 'hidden' }}>
                <div
                  style={{
                    width: `${liveVolume}%`,
                    height: 8,
                    background: 'linear-gradient(90deg, #3A93F7, #13865A)',
                    borderRadius: 999,
                    transition: 'width 0.08s ease',
                  }}
                />
              </div>
            </div>

            {/* Live Biomarker Preview */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 95px), 1fr))', gap: 10 }}>
              {[
                { label: isAr ? 'إيقاع الكلام' : 'Speech Pace', val: screen === 'recording' ? (isAr ? 'طبيعي' : 'Normal') : '—' },
                { label: isAr ? 'التوقفات' : 'Pauses', val: screen === 'recording' ? (isAr ? '0.8 ث' : '0.8s') : '—' },
                { label: isAr ? 'مؤشر الطلاقة' : 'Fluency Score', val: screen === 'recording' ? '88/100' : '—' },
              ].map((stat) => (
                <div
                  key={stat.label}
                  style={{
                    background: 'var(--surface-soft)',
                    border: '1px solid var(--border-soft)',
                    borderRadius: 16,
                    padding: 12,
                    textAlign: 'center',
                  }}
                >
                  <div style={{ fontSize: 12, color: 'var(--ink-muted)' }}>{stat.label}</div>
                  <div style={{ fontSize: 17, fontWeight: 900, marginTop: 4 }}>{stat.val}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Quick Actions */}
          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
            {screen !== 'recording' ? (
              <button
                onClick={startRecording}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 8,
                  padding: '14px 24px',
                  borderRadius: 999,
                  border: 'none',
                  background: 'linear-gradient(180deg, #3A93F7 0%, #1A7CF0 100%)',
                  color: '#FFFFFF',
                  fontSize: 16,
                  fontWeight: 700,
                  cursor: 'pointer',
                  boxShadow: '0 10px 24px -8px rgba(26,124,240,0.6)',
                }}
              >
                <Mic size={18} />
                {isAr ? 'افتح المايك وجرّب الآن' : 'Open Mic & Try Now'}
              </button>
            ) : (
              <button
                onClick={finishRecording}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 8,
                  padding: '14px 24px',
                  borderRadius: 999,
                  border: 'none',
                  background: '#13865A',
                  color: '#FFFFFF',
                  fontSize: 16,
                  fontWeight: 700,
                  cursor: 'pointer',
                }}
              >
                <Activity size={18} />
                {isAr ? 'إنهاء وحفظ التسجيل' : 'Finish & Save Recording'}
              </button>
            )}
          </div>
        </motion.div>
      </div>
    </div>
  );
}
