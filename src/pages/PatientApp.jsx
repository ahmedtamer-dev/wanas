import React, { useState, useEffect, useRef } from 'react';
import { Routes, Route, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Settings,
  Mic,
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
  X,
  PhoneOff,
} from 'lucide-react';
import AppSwitcherBar from '../components/AppSwitcherBar';
import { AnimatedWaveform } from '../components/Brand';
import { DAILY_PROMPTS } from '../data/mockData';
import { useVoiceRecorder } from '../hooks/useVoiceRecorder';
import { useZekra } from '../context/ZekraContext';

function MobileShell({ children, bg = '#FFFFFF' }) {
  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg-mobile-outer)', display: 'flex', flexDirection: 'column' }}>
      <AppSwitcherBar />
      <div
        style={{
          flex: 1,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '20px 12px',
        }}
      >
        <div
          dir="rtl"
          style={{
            width: 390,
            maxWidth: '100%',
            height: 820,
            maxHeight: 'calc(100vh - 90px)',
            background: bg,
            borderRadius: 42,
            boxShadow: '0 32px 70px -24px rgba(14,23,38,0.35), 0 0 0 8px #121A2A',
            display: 'flex',
            flexDirection: 'column',
            overflow: 'hidden',
            position: 'relative',
          }}
        >
          {children}
        </div>
      </div>
    </div>
  );
}

function PatientHome() {
  const navigate = useNavigate();
  const {
    patients,
    patientReminderTime,
    setPatientReminderTime,
    patientFontLarge,
    setPatientFontLarge,
  } = useZekra();
  const mahmoud = patients.find((p) => p.id === 'mahmoud') || patients[0];

  const [tab, setTab] = useState('home');
  const [promptIndex, setPromptIndex] = useState(0);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [callingPerson, setCallingPerson] = useState(null);
  const [playingRecId, setPlayingRecId] = useState(null);
  const audioRef = useRef(null);

  const togglePlayRec = (rec) => {
    if (playingRecId === rec.id) {
      if (audioRef.current) audioRef.current.pause();
      setPlayingRecId(null);
      return;
    }
    setPlayingRecId(rec.id);
    if (audioRef.current) {
      if (rec.audioUrl) {
        audioRef.current.src = rec.audioUrl;
        audioRef.current.currentTime = 0;
        audioRef.current.play().catch(() => {});
      } else {
        audioRef.current.pause();
        audioRef.current.removeAttribute('src');
      }
    }
  };

  const currentPrompt = DAILY_PROMPTS[promptIndex];

  return (
    <MobileShell bg="#FFFFFF">
      <audio ref={audioRef} onEnded={() => setPlayingRecId(null)} />
      {/* Main scrollable content */}
      <div
        style={{
          flex: 1,
          overflowY: 'auto',
          padding: '36px 22px 16px',
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
            <span style={{ fontSize: patientFontLarge ? 19 : 17, color: 'var(--ink-muted)' }}>
              الإثنين، 30 نوفمبر
            </span>
            <h1
              style={{
                margin: 0,
                fontSize: patientFontLarge ? 32 : 28,
                fontWeight: 900,
                lineHeight: 1.2,
              }}
            >
              صباح الخير يا حاج محمود
            </h1>
          </div>
          <motion.button
            whileTap={{ scale: 0.92 }}
            onClick={() => setSettingsOpen(true)}
            aria-label="الإعدادات"
            style={{
              width: 50,
              height: 50,
              borderRadius: 16,
              border: '1px solid var(--border)',
              background: 'var(--surface)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              flexShrink: 0,
            }}
          >
            <Settings size={24} color="var(--ink)" />
          </motion.button>
        </div>

        <AnimatePresence mode="wait">
          {tab === 'home' && (
            <motion.div
              key="home"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
              style={{ display: 'flex', flexDirection: 'column', flex: 1 }}
            >
              {/* Question card */}
              <div
                style={{
                  marginTop: 22,
                  background: 'linear-gradient(180deg, #2B87F5 0%, #1A7CF0 100%)',
                  color: '#FFFFFF',
                  borderRadius: 28,
                  padding: '22px 20px 26px',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: 18,
                  textAlign: 'center',
                  boxShadow: '0 20px 40px -20px rgba(26,124,240,0.7)',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span
                    style={{
                      fontSize: 15,
                      color: '#CFE3FD',
                      background: 'rgba(255,255,255,0.14)',
                      padding: '5px 14px',
                      borderRadius: 999,
                    }}
                  >
                    سؤال اليوم
                  </span>
                  <button
                    onClick={() => setPromptIndex((i) => (i + 1) % DAILY_PROMPTS.length)}
                    title="تغيير السؤال"
                    style={{
                      border: 'none',
                      background: 'rgba(255,255,255,0.16)',
                      color: '#FFFFFF',
                      width: 30,
                      height: 30,
                      borderRadius: '50%',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      cursor: 'pointer',
                    }}
                  >
                    <RefreshCw size={14} />
                  </button>
                </div>

                <h2
                  style={{
                    margin: 0,
                    fontSize: patientFontLarge ? 28 : 25,
                    lineHeight: 1.45,
                    fontWeight: 700,
                  }}
                >
                  {currentPrompt}
                </h2>

                <motion.button
                  whileHover={{ scale: 1.04 }}
                  whileTap={{ scale: 0.94 }}
                  onClick={() =>
                    navigate('/patient/recording', { state: { prompt: currentPrompt } })
                  }
                  aria-label="ابدأ التسجيل"
                  className="pulse-ring-white"
                  style={{
                    width: 142,
                    height: 142,
                    borderRadius: '50%',
                    border: 'none',
                    background: 'rgba(255,255,255,0.16)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: 'pointer',
                  }}
                >
                  <span
                    style={{
                      width: 112,
                      height: 112,
                      borderRadius: '50%',
                      background: 'var(--bg-landing)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: '#1A7CF0',
                    }}
                  >
                    <Mic size={46} />
                  </span>
                </motion.button>

                <span style={{ fontSize: 20, fontWeight: 700 }}>اضغط واتكلم</span>
              </div>

              {/* Streak card */}
              <div
                style={{
                  marginTop: 16,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 14,
                  background: 'var(--surface)',
                  border: '1px solid var(--border)',
                  borderRadius: 22,
                  padding: '15px 18px',
                }}
              >
                <span
                  style={{
                    width: 48,
                    height: 48,
                    borderRadius: 14,
                    background: '#F6E7CF',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                    color: '#9A5A0C',
                  }}
                >
                  <Flame size={24} />
                </span>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                  <span style={{ fontSize: 19, fontWeight: 700 }}>
                    {mahmoud.streakDays} يوم ورا بعض
                  </span>
                  <span style={{ fontSize: 15, color: 'var(--ink-muted)' }}>برافو عليك، كمّل كده</span>
                </div>
              </div>

              {/* Call Mona */}
              <motion.button
                whileTap={{ scale: 0.98 }}
                onClick={() => setCallingPerson({ name: 'بنتك منى', role: 'المرافق' })}
                style={{
                  marginTop: 12,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 12,
                  minHeight: 62,
                  borderRadius: 22,
                  background: 'var(--surface)',
                  border: '1px solid var(--border)',
                  color: 'var(--ink)',
                  fontSize: 19,
                  fontWeight: 700,
                  cursor: 'pointer',
                }}
              >
                <Phone size={22} color="#1A7CF0" />
                اتصل ببنتك منى
              </motion.button>
            </motion.div>
          )}

          {tab === 'recordings' && (
            <motion.div
              key="recordings"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              style={{ marginTop: 22, display: 'flex', flexDirection: 'column', gap: 12 }}
            >
              <h2 style={{ margin: '0 0 4px', fontSize: 21, fontWeight: 900 }}>تسجيلاتك الأخيرة</h2>
              {mahmoud.recordings.map((rec) => {
                const isPlaying = playingRecId === rec.id;
                return (
                  <div
                    key={rec.id}
                    style={{
                      background: 'var(--bg-landing)',
                      border: '1px solid var(--border)',
                      borderRadius: 20,
                      padding: 16,
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 10,
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <div>
                        <div style={{ fontSize: 16, fontWeight: 700 }}>{rec.title}</div>
                        <div style={{ fontSize: 13, color: 'var(--ink-muted)' }}>{rec.prompt}</div>
                      </div>
                      <button
                        onClick={() => togglePlayRec(rec)}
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
                        }}
                      >
                        {isPlaying ? <Pause size={18} /> : <Play size={18} />}
                      </button>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <AnimatedWaveform bars={rec.waveformBars || undefined} playing={isPlaying} progress={isPlaying ? 0.6 : 0.25} height={24} />
                      <span style={{ fontSize: 13, color: 'var(--ink-muted)' }}>{rec.duration}</span>
                    </div>
                  </div>
                );
              })}
            </motion.div>
          )}

          {tab === 'family' && (
            <motion.div
              key="family"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              style={{ marginTop: 22, display: 'flex', flexDirection: 'column', gap: 12 }}
            >
              <h2 style={{ margin: '0 0 4px', fontSize: 21, fontWeight: 900 }}>عيلتك وطبيبك</h2>
              {[
                { name: 'منى محمود', role: 'ابنتك · المرافق الرئيسي', initial: 'م', color: '#E6F1FE' },
                { name: 'د. سارة الشريف', role: 'استشاري مخ وأعصاب', initial: 'د', color: '#E5F6EE' },
                { name: 'كريم (حفيدك)', role: 'متصل بحساب العائلة', initial: 'ك', color: '#FFF1DE' },
              ].map((person) => (
                <div
                  key={person.name}
                  style={{
                    background: 'var(--surface)',
                    border: '1px solid var(--border)',
                    borderRadius: 20,
                    padding: 16,
                    display: 'flex',
                    alignItems: 'center',
                    gap: 12,
                  }}
                >
                  <span
                    style={{
                      width: 48,
                      height: 48,
                      borderRadius: '50%',
                      background: person.color,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: 18,
                      fontWeight: 900,
                      color: 'var(--ink)',
                    }}
                  >
                    {person.initial}
                  </span>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 17, fontWeight: 700 }}>{person.name}</div>
                    <div style={{ fontSize: 13, color: 'var(--ink-muted)' }}>{person.role}</div>
                  </div>
                  <button
                    onClick={() => setCallingPerson(person)}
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
                    }}
                  >
                    <Phone size={18} />
                  </button>
                </div>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Bottom Navigation */}
      <nav
        aria-label="التنقل"
        style={{
          padding: '10px 20px 18px',
          background: 'var(--surface)',
          borderTop: '1px solid var(--border-soft)',
          display: 'grid',
          gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
          gap: 8,
        }}
      >
        {[
          { id: 'home', label: 'الرئيسية', icon: <Home size={24} /> },
          { id: 'recordings', label: 'تسجيلاتي', icon: <Music size={24} /> },
          { id: 'family', label: 'عيلتي', icon: <Users size={24} /> },
        ].map((item) => {
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setTab(item.id)}
              style={{
                border: 'none',
                background: 'transparent',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: 4,
                minHeight: 52,
                justifyContent: 'center',
                color: active ? '#1A7CF0' : '#5B6474',
                fontSize: 14,
                fontWeight: active ? 700 : 500,
                cursor: 'pointer',
              }}
            >
              {item.icon}
              {item.label}
            </button>
          );
        })}
      </nav>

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
              zIndex: 20,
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
                <h3 style={{ margin: 0, fontSize: 20, fontWeight: 900 }}>إعدادات التطبيق</h3>
                <button
                  onClick={() => setSettingsOpen(false)}
                  style={{
                    border: 'none',
                    background: 'var(--bg-dash)',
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
                <span style={{ fontSize: 15, fontWeight: 700 }}>موعد التذكير اليومي</span>
                <div style={{ display: 'flex', gap: 8 }}>
                  {['10:00 ص', '12:00 م', '5:00 م'].map((t) => (
                    <button
                      key={t}
                      onClick={() => setPatientReminderTime(t)}
                      style={{
                        flex: 1,
                        padding: '10px',
                        borderRadius: 12,
                        border: patientReminderTime === t ? '2px solid #1A7CF0' : '1px solid #E3EAF3',
                        background: patientReminderTime === t ? '#E6F1FE' : '#FFFFFF',
                        fontWeight: 700,
                        cursor: 'pointer',
                      }}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: 16, fontWeight: 700 }}>خط أكبر للقراءة</span>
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
                      background: 'var(--surface)',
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
              <span style={{ fontSize: 15, color: '#9CCBFB' }}>جاري الاتصال…</span>
              <h2 style={{ margin: '10px 0 4px', fontSize: 30, fontWeight: 900 }}>
                {callingPerson.name}
              </h2>
              <span style={{ fontSize: 15, color: '#B4BFD0' }}>{callingPerson.role}</span>
            </div>
            <motion.div
              animate={{ scale: [1, 1.08, 1] }}
              transition={{ duration: 1.8, repeat: Infinity }}
              style={{
                width: 110,
                height: 110,
                borderRadius: '50%',
                background: 'rgba(26,124,240,0.25)',
                border: '2px solid #5AA8FA',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Phone size={40} color="#FFFFFF" />
            </motion.div>
            <button
              onClick={() => setCallingPerson(null)}
              style={{
                width: 72,
                height: 72,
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
              <PhoneOff size={28} />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </MobileShell>
  );
}

function PatientRecording() {
  const navigate = useNavigate();
  const { addPatientRecording } = useZekra();
  const prompt = 'احكِ لنا عن أكلة بتحبها… وبتتعمل إزاي؟';

  const {
    status,
    micMode,
    formattedTimer,
    bars,
    combinedTranscript,
    startRecording,
    pauseRecording,
    resumeRecording,
    stopRecording,
    cancelRecording,
  } = useVoiceRecorder({ isAr: true });

  useEffect(() => {
    startRecording({ fallbackOnError: true });
    return () => cancelRecording();
  }, [startRecording, cancelRecording]);

  const handleFinish = async () => {
    const clip = await stopRecording();
    addPatientRecording({
      patientId: 'mahmoud',
      prompt,
      durationSec: Math.max(4, clip?.durationSec || 4),
      audioUrl: clip?.audioUrl || null,
      waveformBars: clip?.waveformBars || null,
      micMode: clip?.micMode || micMode,
      speechLang: clip?.speechLang || 'ar-EG',
      confidencePct: clip?.confidencePct ?? null,
      pauseEvents: clip?.pauseEvents || [],
      transcriptText: clip?.transcript || undefined,
    });
    navigate('/patient/sent');
  };

  return (
    <MobileShell bg="linear-gradient(180deg, #5AA8FA 0%, #2F8BF2 45%, #1A6FE0 100%)">
      <div
        style={{
          flex: 1,
          color: '#FFFFFF',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          padding: '40px 24px 32px',
          textAlign: 'center',
        }}
      >
        <div
          style={{
            width: '100%',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          <button
            onClick={() => {
              cancelRecording();
              navigate('/patient');
            }}
            aria-label="رجوع"
            style={{
              width: 50,
              height: 50,
              borderRadius: '50%',
              border: 'none',
              background: 'rgba(255,255,255,0.18)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#FFFFFF',
              cursor: 'pointer',
            }}
          >
            <ArrowRight size={22} />
          </button>
          <span
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              background: 'rgba(255,255,255,0.18)',
              padding: '8px 16px',
              borderRadius: 999,
              fontSize: 16,
              fontWeight: 600,
            }}
          >
            <motion.span
              animate={status === 'recording' ? { opacity: [1, 0.3, 1] } : { opacity: 1 }}
              transition={{ duration: 1, repeat: Infinity }}
              style={{
                width: 10,
                height: 10,
                borderRadius: '50%',
                background: status === 'paused' ? '#FBBF24' : '#FFB4A8',
              }}
            />
            {status === 'paused' ? 'متوقف مؤقتاً' : micMode === 'live' ? 'المايك شغّال' : 'بسجّل'}
          </span>
          <button
            onClick={status === 'paused' ? resumeRecording : pauseRecording}
            aria-label={status === 'paused' ? 'استئناف' : 'إيقاف مؤقت'}
            style={{
              width: 50,
              height: 50,
              borderRadius: '50%',
              border: 'none',
              background: 'rgba(255,255,255,0.18)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#FFFFFF',
              cursor: 'pointer',
            }}
          >
            {status === 'paused' ? <Play size={20} /> : <Pause size={20} />}
          </button>
        </div>

        <p style={{ margin: '28px 0 0', fontSize: 18, color: '#DCEAFD' }}>سؤال اليوم</p>
        <h1 style={{ margin: '8px 0 0', fontSize: 25, lineHeight: 1.45, fontWeight: 700 }}>
          {prompt}
        </h1>

        <div style={{ marginTop: 28, fontSize: 60, fontWeight: 900, letterSpacing: 2, lineHeight: 1, fontVariantNumeric: 'tabular-nums' }}>
          {formattedTimer}
        </div>
        <p style={{ margin: '10px 0 0', fontSize: 18, color: '#DCEAFD' }}>
          {status === 'paused' ? 'تقدر تكمل وقت ما تحب' : 'بسمعك… خد راحتك'}
        </p>

        <div
          style={{
            marginTop: 24,
            height: 110,
            width: '100%',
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
                width: 5,
                height: h,
                borderRadius: 5,
                background: status === 'paused' ? 'rgba(255,255,255,0.45)' : 'rgba(255,255,255,0.92)',
                transition: 'height 0.08s ease',
              }}
            />
          ))}
        </div>

        {combinedTranscript && (
          <div
            style={{
              marginTop: 12,
              width: '100%',
              background: 'rgba(255,255,255,0.14)',
              borderRadius: 16,
              padding: '10px 14px',
              fontSize: 14,
              lineHeight: 1.6,
              maxHeight: 68,
              overflow: 'hidden',
            }}
          >
            {combinedTranscript}
          </div>
        )}

        <div
          style={{
            marginTop: 'auto',
            width: '100%',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 14,
          }}
        >
          <motion.button
            whileTap={{ scale: 0.96 }}
            onClick={handleFinish}
            style={{
              width: '100%',
              minHeight: 70,
              borderRadius: 999,
              border: 'none',
              background: 'var(--surface)',
              color: '#0B5BC4',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 12,
              fontSize: 22,
              fontWeight: 900,
              cursor: 'pointer',
              boxShadow: '0 0 0 8px rgba(255,255,255,0.16), 0 20px 40px -12px rgba(14,23,38,0.4)',
            }}
          >
            <Check size={26} strokeWidth={2.6} />
            خلصت، ابعت
          </motion.button>
          <button
            onClick={() => startRecording({ fallbackOnError: true })}
            style={{
              border: 'none',
              background: 'transparent',
              minHeight: 44,
              color: '#FFFFFF',
              fontSize: 18,
              cursor: 'pointer',
            }}
          >
            ابدأ من الأول
          </button>
        </div>
      </div>
    </MobileShell>
  );
}

function PatientSent() {
  const navigate = useNavigate();
  const { patientReminderTime } = useZekra();

  return (
    <MobileShell bg="radial-gradient(ellipse 80% 45% at 50% 30%, rgba(26,124,240,0.20) 0%, rgba(26,124,240,0) 70%), var(--bg-landing)">
      <div
        style={{
          flex: 1,
          color: 'var(--ink)',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          padding: '100px 24px 36px',
          textAlign: 'center',
        }}
      >
        <motion.div
          initial={{ scale: 0.5, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: 'spring', stiffness: 260, damping: 18 }}
          style={{
            width: 148,
            height: 148,
            borderRadius: '50%',
            background: 'rgba(26,124,240,0.12)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <div
            style={{
              width: 110,
              height: 110,
              borderRadius: '50%',
              background: 'linear-gradient(180deg, #3A93F7 0%, #1A7CF0 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 18px 40px -10px rgba(26,124,240,0.6)',
              color: '#FFFFFF',
            }}
          >
            <Check size={50} strokeWidth={2.6} />
          </div>
        </motion.div>

        <h1 style={{ margin: '34px 0 0', fontSize: 31, lineHeight: 1.35, fontWeight: 900 }}>
          شكراً يا حاج محمود
          <br />
          وصل تسجيلك
        </h1>
        <p style={{ margin: '14px 0 0', fontSize: 19, lineHeight: 1.7, color: 'var(--ink-muted)', maxWidth: 300 }}>
          د. سارة هتطّلع عليه، ومنى هيوصلها إنك سجّلت النهارده.
        </p>

        <div
          style={{
            marginTop: 32,
            width: '100%',
            background: 'var(--surface)',
            border: '1px solid var(--border)',
            borderRadius: 24,
            padding: 20,
            display: 'flex',
            alignItems: 'center',
            gap: 14,
            textAlign: 'right',
          }}
        >
          <span
            style={{
              width: 52,
              height: 52,
              borderRadius: 16,
              background: 'var(--primary-soft)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
              color: '#1A7CF0',
            }}
          >
            <Clock size={26} />
          </span>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            <span style={{ fontSize: 16, color: 'var(--ink-muted)' }}>نتكلم بكرة</span>
            <span style={{ fontSize: 21, fontWeight: 700 }}>الساعة {patientReminderTime}</span>
          </div>
        </div>

        <motion.button
          whileTap={{ scale: 0.97 }}
          onClick={() => navigate('/patient')}
          style={{
            marginTop: 'auto',
            width: '100%',
            minHeight: 66,
            borderRadius: 999,
            border: 'none',
            background: 'linear-gradient(180deg, #3A93F7 0%, #1A7CF0 100%)',
            color: '#FFFFFF',
            fontSize: 21,
            fontWeight: 700,
            cursor: 'pointer',
            boxShadow: '0 0 0 5px rgba(26,124,240,0.14), 0 16px 32px -10px rgba(26,124,240,0.6)',
          }}
        >
          تمام
        </motion.button>
      </div>
    </MobileShell>
  );
}

export default function PatientApp() {
  return (
    <Routes>
      <Route index element={<PatientHome />} />
      <Route path="recording" element={<PatientRecording />} />
      <Route path="sent" element={<PatientSent />} />
    </Routes>
  );
}
