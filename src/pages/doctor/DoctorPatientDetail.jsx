import React, { useState, useEffect, useRef } from 'react';
import { Link, useParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowRight,
  Phone,
  FileText,
  Sparkles,
  Play,
  Pause,
  CheckCircle2,
  X,
  Printer,
  Send,
  Download,
  MessageSquare,
} from 'lucide-react';
import { StatusPill, AnimatedWaveform } from '../../components/Brand';
import DoctorFamilyThread from '../../components/DoctorFamilyThread';
import TranscriptBreakdownCard from '../../components/TranscriptBreakdownCard';
import { formatAudioTime } from '../../hooks/useVoiceRecorder';
import { useZekra } from '../../context/ZekraContext';

function buildPath(values, width = 760) {
  if (!values || values.length === 0) return '';
  const step = width / Math.max(1, values.length - 1);
  return values
    .map((v, i) => `${i === 0 ? 'M' : 'L'}${(i * step).toFixed(1)} ${v}`)
    .join(' ');
}

export default function DoctorPatientDetail() {
  const { id } = useParams();
  const { patients, allFamilyMessages, updateRecordingNote, sendReportToPatient, isAr } = useZekra();
  const patient = patients.find((p) => p.id === id) || patients[0];
  const familyUnreadCount = allFamilyMessages.filter(
    (m) => (m.patientId || 'mahmoud') === patient.id && m.sender === 'family' && !m.readByDoctor
  ).length;

  const [timeframe, setTimeframe] = useState('12w');
  const [selectedRecId, setSelectedRecId] = useState(patient.recordings[0]?.id || null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [playSeconds, setPlaySeconds] = useState(0);
  const [playbackRate, setPlaybackRate] = useState(1);
  const [noteDraft, setNoteDraft] = useState('');
  const [noteSaved, setNoteSaved] = useState(false);
  const [callModalOpen, setCallModalOpen] = useState(false);
  const [pdfModalOpen, setPdfModalOpen] = useState(false);
  const [reportNoteDraft, setReportNoteDraft] = useState('');
  const [reportSent, setReportSent] = useState(false);
  const [hoveredIdx, setHoveredIdx] = useState(null);
  const audioRef = useRef(null);

  const selectedRec =
    patient.recordings.find((r) => r.id === selectedRecId) || patient.recordings[0];

  useEffect(() => {
    setSelectedRecId(patient.recordings[0]?.id || null);
    setIsPlaying(false);
    setPlaySeconds(0);
    setReportNoteDraft('');
    setReportSent(false);
  }, [patient.id]);

  useEffect(() => {
    setNoteDraft(selectedRec?.note || '');
    setNoteSaved(false);
    setPlaySeconds(0);
    setIsPlaying(false);
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
  }, [selectedRec?.id]);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.playbackRate = playbackRate;
    }
  }, [playbackRate]);

  // Real audio vs historical sample timer sync
  useEffect(() => {
    if (!selectedRec) return;
    if (selectedRec.audioUrl && audioRef.current) {
      if (isPlaying) {
        audioRef.current.playbackRate = playbackRate;
        audioRef.current.play().catch(() => {});
      } else {
        audioRef.current.pause();
      }
      return;
    }

    if (!isPlaying) return;
    const stepMs = Math.round(1000 / playbackRate);
    const timer = setInterval(() => {
      setPlaySeconds((s) => {
        if (s + 1 >= (selectedRec.durationSec || 15)) {
          setIsPlaying(false);
          return 0;
        }
        return s + 1;
      });
    }, stepMs);
    return () => clearInterval(timer);
  }, [isPlaying, selectedRec, playbackRate]);

  const handleSeek = (ratio) => {
    if (!selectedRec) return;
    const nextSec = Math.max(0, Math.min(selectedRec.durationSec || 15, ratio * (selectedRec.durationSec || 15)));
    setPlaySeconds(Math.round(nextSec));
    if (selectedRec.audioUrl && audioRef.current) {
      audioRef.current.currentTime = nextSec;
    }
  };

  const trend = patient.trends[timeframe] || patient.trends['12w'];
  const fluencyPath = buildPath(trend.fluency);
  const pausePath = buildPath(trend.pause);
  const wordPath = buildPath(trend.wordFinding);

  const formatTime = formatAudioTime;

  const handleSaveNote = () => {
    if (!selectedRec) return;
    updateRecordingNote(patient.id, selectedRec.id, noteDraft);
    setNoteSaved(true);
    setTimeout(() => setNoteSaved(false), 2000);
  };

  return (
    <>
      <Link
        to="/doctor"
        style={{
          alignSelf: 'flex-start',
          display: 'inline-flex',
          alignItems: 'center',
          gap: 8,
          color: 'var(--ink-muted)',
          textDecoration: 'none',
          fontSize: 14,
          fontWeight: 600,
        }}
      >
        <ArrowRight size={16} />
        {isAr ? 'كل المرضى' : 'All Patients'}
      </Link>

      {/* Patient Header Card */}
      <div
        style={{
          background: 'var(--surface)',
          border: '1px solid var(--border-soft)',
          borderRadius: 24,
          padding: '22px 24px',
          display: 'flex',
          flexWrap: 'wrap',
          gap: 20,
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <span
            style={{
              width: 64,
              height: 64,
              borderRadius: '50%',
              background: 'linear-gradient(160deg, #CFE5FD, #9CCBFB)',
              color: '#0B5BC4',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: 24,
              fontWeight: 900,
              flexShrink: 0,
            }}
          >
            {patient.initial}
          </span>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
              <h1 style={{ margin: 0, fontSize: 26, fontWeight: 900 }}>{patient.name}</h1>
              <StatusPill status={patient.status} />
            </div>
            <span style={{ fontSize: 14, color: 'var(--ink-muted)' }}>
              {isAr ? `${patient.age} سنة · ${patient.diagnosis} · ملف #${patient.fileNumber} · يتابع منذ ${patient.since} · المرافق: ${patient.companion}` : `${patient.age}y · ${patient.diagnosis} · File #${patient.fileNumber} · Since ${patient.since} · Caregiver: ${patient.companion}`}
            </span>
          </div>
        </div>

        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <button
            onClick={() => document.getElementById('family-chat-section')?.scrollIntoView({ behavior: 'smooth' })}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 8,
              height: 46,
              padding: '0 18px',
              borderRadius: 999,
              background: familyUnreadCount > 0 ? 'var(--primary-soft)' : 'var(--surface)',
              border: familyUnreadCount > 0 ? '1px solid rgba(26,124,240,0.4)' : '1px solid var(--border)',
              color: familyUnreadCount > 0 ? '#1A7CF0' : 'var(--ink)',
              fontSize: 14,
              fontWeight: 700,
              cursor: 'pointer',
            }}
          >
            <MessageSquare size={16} color="#1A7CF0" />
            <span>{isAr ? 'مراسلة العائلة' : 'Message Family'}</span>
            {familyUnreadCount > 0 && (
              <span
                style={{
                  minWidth: 20,
                  height: 20,
                  padding: '0 6px',
                  borderRadius: 999,
                  background: '#1A7CF0',
                  color: '#FFFFFF',
                  fontSize: 11,
                  fontWeight: 800,
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                {familyUnreadCount}
              </span>
            )}
          </button>
          <button
            onClick={() => setCallModalOpen(true)}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 8,
              height: 46,
              padding: '0 20px',
              borderRadius: 999,
              background: 'var(--surface)',
              border: '1px solid var(--border)',
              color: 'var(--ink)',
              fontSize: 14,
              fontWeight: 700,
              cursor: 'pointer',
            }}
          >
            <Phone size={16} />
            {isAr ? 'اتصال بالمرافق' : 'Call Caregiver'}
          </button>
          <button
            onClick={() => setPdfModalOpen(true)}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 8,
              height: 46,
              padding: '0 20px',
              borderRadius: 999,
              border: 'none',
              background: 'linear-gradient(180deg, #3A93F7 0%, #1A7CF0 100%)',
              color: '#FFFFFF',
              fontSize: 14,
              fontWeight: 700,
              cursor: 'pointer',
              boxShadow:
                '0 0 0 4px rgba(26,124,240,0.12), 0 10px 24px -8px rgba(26,124,240,0.6)',
            }}
          >
            <FileText size={16} />
            {isAr ? 'تقرير للزيارة PDF' : 'Visit Report PDF'}
          </button>
        </div>
      </div>

      {/* AI Clinical Summary */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        style={{
          background: 'linear-gradient(160deg, #3A93F7 0%, #1A6FE0 100%)',
          color: '#FFFFFF',
          borderRadius: 24,
          padding: '22px 24px',
          display: 'flex',
          gap: 16,
          alignItems: 'flex-start',
          boxShadow: '0 20px 40px -22px rgba(26,124,240,0.9)',
        }}
      >
        <span
          style={{
            width: 44,
            height: 44,
            borderRadius: 14,
            background: 'rgba(255,255,255,0.18)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
          }}
        >
          <Sparkles size={22} />
        </span>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <span style={{ fontSize: 14, color: '#DCEAFD' }}>{isAr ? 'ملخص الذكاء الاصطناعي · آخر 21 يوماً' : 'AI Summary · Last 21 Days'}</span>
          <p style={{ margin: 0, fontSize: 17, lineHeight: 1.8 }}>{patient.aiSummary}</p>
          <span style={{ fontSize: 12, color: '#CFE3FD' }}>
            {isAr ? 'اقتراح مساعد — القرار للطبيب المعالج.' : 'AI-assisted insight — final decision belongs to the physician.'}
          </span>
        </div>
      </motion.div>

      {/* Trends Chart + 6 Biomarker Cards */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 20, alignItems: 'flex-start' }}>
        <section
          style={{
            flex: '2 1 340px',
            minWidth: 0,
            background: 'var(--surface)',
            border: '1px solid var(--border-soft)',
            borderRadius: 24,
            padding: 'clamp(16px, 3vw, 20px) clamp(16px, 3vw, 22px)',
            display: 'flex',
            flexDirection: 'column',
            gap: 16,
          }}
        >
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              gap: 12,
              justifyContent: 'space-between',
              alignItems: 'center',
            }}
          >
            <h2 style={{ margin: 0, fontSize: 19, fontWeight: 700 }}>{isAr ? 'اتجاه المؤشرات' : 'Biomarker Trends'}</h2>
            <div style={{ display: 'flex', gap: 6, background: 'var(--bg-dash)', padding: 4, borderRadius: 999 }}>
              {[
                { id: '4w', label: isAr ? '4 أسابيع' : '4 Weeks' },
                { id: '12w', label: isAr ? '12 أسبوع' : '12 Weeks' },
                { id: '6m', label: isAr ? '6 شهور' : '6 Months' },
              ].map((tf) => {
                const active = timeframe === tf.id;
                return (
                  <button
                    key={tf.id}
                    onClick={() => setTimeframe(tf.id)}
                    style={{
                      position: 'relative',
                      border: 'none',
                      background: 'transparent',
                      fontSize: 13,
                      fontWeight: active ? 700 : 500,
                      padding: '7px 14px',
                      borderRadius: 999,
                      color: active ? 'var(--ink)' : 'var(--ink-muted)',
                      cursor: 'pointer',
                      transition: 'color 0.2s ease',
                    }}
                  >
                    {active && (
                      <motion.span
                        layoutId="detail-timeframe-pill"
                        transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                        style={{
                          position: 'absolute',
                          inset: 0,
                          borderRadius: 999,
                          background: 'var(--surface)',
                          boxShadow: '0 2px 6px rgba(14,23,38,0.08)',
                          zIndex: 0,
                        }}
                      />
                    )}
                    <span style={{ position: 'relative', zIndex: 1 }}>{tf.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div style={{ display: 'flex', gap: 18, flexWrap: 'wrap', fontSize: 13, color: 'var(--ink-secondary)' }}>
            <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <span style={{ width: 18, height: 3, background: '#1A7CF0', borderRadius: 3 }} />
              {isAr ? 'مؤشر الطلاقة' : 'Fluency Index'}
            </span>
            <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <span style={{ width: 18, height: 0, borderTop: '3px dashed #D9820F' }} />
              {isAr ? 'مدة التوقف' : 'Pause Duration'}
            </span>
            <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <span style={{ width: 18, height: 0, borderTop: '3px dotted #7A5CE0' }} />
              {isAr ? 'البحث عن الكلمات' : 'Word Finding'}
            </span>
            <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <span style={{ width: 14, height: 10, background: 'var(--primary-soft)', borderRadius: 3 }} />
              {isAr ? 'نطاق خط الأساس' : 'Baseline Range'}
            </span>
          </div>

          <div style={{ position: 'relative' }}>
            <svg viewBox="0 0 760 240" width="100%" height="240" preserveAspectRatio="none">
              <rect x="0" y="52" width="760" height="44" fill="var(--primary-soft)" opacity="0.6" />
              <path d="M0 40H760M0 100H760M0 160H760M0 220H760" stroke="var(--border-soft)" strokeWidth="1" />
              {patient.status === 'notable' && (
                <rect x="484" y="0" width="276" height="240" fill="var(--warn-bg)" />
              )}
              <motion.path
                key={`f-${timeframe}`}
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 0.7 }}
                d={fluencyPath}
                fill="none"
                stroke="#1A7CF0"
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <motion.path
                key={`p-${timeframe}`}
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 0.7, delay: 0.1 }}
                d={pausePath}
                fill="none"
                stroke="#D9820F"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeDasharray="7 6"
              />
              <motion.path
                key={`w-${timeframe}`}
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 0.7, delay: 0.2 }}
                d={wordPath}
                fill="none"
                stroke="#7A5CE0"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeDasharray="2 6"
              />
              {trend.fluency.map((y, i) => {
                const x = (i * 760) / Math.max(1, trend.fluency.length - 1);
                return (
                  <motion.circle
                    key={`${timeframe}-${i}`}
                    initial={{ scale: 0, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ delay: 0.2 + i * 0.05, type: 'spring', stiffness: 320, damping: 20 }}
                    cx={x}
                    cy={y}
                    r={hoveredIdx === i ? 7 : 4}
                    fill="#FFFFFF"
                    stroke="#1A7CF0"
                    strokeWidth="2.5"
                    style={{ cursor: 'pointer', transformOrigin: `${x}px ${y}px` }}
                    onMouseEnter={() => setHoveredIdx(i)}
                    onMouseLeave={() => setHoveredIdx(null)}
                  />
                );
              })}
            </svg>
            <AnimatePresence>
              {hoveredIdx !== null && (
                <motion.div
                  initial={{ opacity: 0, y: 4, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 4, scale: 0.96 }}
                  transition={{ duration: 0.14 }}
                  style={{
                    position: 'absolute',
                    top: 8,
                    left: 16,
                    background: '#0E1726',
                    color: '#FFFFFF',
                    padding: '6px 12px',
                    borderRadius: 10,
                    fontSize: 12,
                    fontWeight: 700,
                  }}
                >
                  {trend.labels[hoveredIdx]} · {isAr ? 'مؤشر الطلاقة' : 'Fluency Index'}: {Math.round(180 - trend.fluency[hoveredIdx])}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <div dir="ltr" style={{ display: 'flex', flexWrap: 'wrap', gap: 6, justifyContent: 'space-between', fontSize: 12, color: 'var(--ink-muted)' }}>
            {trend.labels.map((lbl) => (
              <span key={lbl}>{lbl}</span>
            ))}
          </div>
        </section>

        {/* 6 Biomarker Cards */}
        <section
          className="grid-2-auto"
          style={{
            flex: '1 1 300px',
            minWidth: 0,
          }}
        >
          {patient.metrics.map((m, idx) => (
            <motion.div
              key={m.label}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.05 }}
              style={{
                background: 'var(--surface)',
                border: '1px solid var(--border-soft)',
                borderRadius: 20,
                padding: '16px 18px',
                display: 'flex',
                flexDirection: 'column',
                gap: 10,
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: 14, color: 'var(--ink-muted)' }}>{m.label}</span>
                <span
                  style={{
                    fontSize: 13,
                    fontWeight: 700,
                    color: m.tone === 'warn' ? 'var(--warn-ink)' : 'var(--ok-ink)',
                  }}
                >
                  {m.delta}
                </span>
              </div>
              <span style={{ fontSize: 25, fontWeight: 900, lineHeight: 1 }}>{m.value}</span>
              <div style={{ height: 6, background: 'var(--surface-muted)', borderRadius: 6, overflow: 'hidden' }}>
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${m.pct}%` }}
                  transition={{ duration: 0.6, delay: 0.1 + idx * 0.05 }}
                  style={{
                    height: 6,
                    background: m.tone === 'warn' ? '#D9820F' : '#13865A',
                    borderRadius: 6,
                  }}
                />
              </div>
            </motion.div>
          ))}
        </section>
      </div>

      {/* Recordings List + Audio Player & Transcript */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 20, alignItems: 'flex-start' }}>
        <section
          style={{
            flex: '1 1 280px',
            minWidth: 0,
            background: 'var(--surface)',
            border: '1px solid var(--border-soft)',
            borderRadius: 24,
            padding: 18,
            display: 'flex',
            flexDirection: 'column',
            gap: 8,
          }}
        >
          <h2 style={{ margin: '0 0 6px', fontSize: 18, fontWeight: 700 }}>
            {isAr ? 'التسجيلات' : 'Recordings'} ({patient.recordings.length})
          </h2>
          {patient.recordings.length === 0 ? (
            <p style={{ margin: 0, fontSize: 14, color: 'var(--ink-muted)' }}>{isAr ? 'لا توجد تسجيلات بعد.' : 'No recordings yet.'}</p>
          ) : (
            patient.recordings.map((rec) => {
              const active = selectedRec?.id === rec.id;
              return (
                <button
                  key={rec.id}
                  onClick={() => setSelectedRecId(rec.id)}
                  style={{
                    background: active ? 'var(--primary-soft)' : 'var(--surface)',
                    border: active ? '1px solid var(--primary)' : '1px solid var(--border-soft)',
                    borderRadius: 14,
                    padding: '12px 14px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 10,
                    textAlign: 'right',
                    cursor: 'pointer',
                    color: 'var(--ink)',
                  }}
                >
                  <span
                    style={{
                      width: 34,
                      height: 34,
                      borderRadius: '50%',
                      background: active ? '#1A7CF0' : 'var(--surface-muted)',
                      color: active ? '#FFFFFF' : 'var(--ink-secondary)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                    }}
                  >
                    <Play size={14} />
                  </span>
                  <span style={{ display: 'flex', flexDirection: 'column', flex: 1, minWidth: 0 }}>
                    <span style={{ fontSize: 14, fontWeight: 700 }}>{rec.title}</span>
                    <span style={{ fontSize: 12, color: 'var(--ink-muted)' }}>{rec.duration}</span>
                  </span>
                  {rec.notable && (
                    <span
                      style={{
                        background: 'var(--warn-bg)',
                        color: 'var(--warn-ink)',
                        fontSize: 11,
                        fontWeight: 700,
                        padding: '3px 8px',
                        borderRadius: 999,
                      }}
                    >
                      {isAr ? 'ملحوظ' : 'Notable'}
                    </span>
                  )}
                </button>
              );
            })
          )}
        </section>

        {selectedRec && (
          <section
            style={{
              flex: '2 1 520px',
              minWidth: 0,
              background: 'var(--surface)',
              border: '1px solid var(--border-soft)',
              borderRadius: 24,
              padding: '20px 22px',
              display: 'flex',
              flexDirection: 'column',
              gap: 16,
            }}
          >
            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                gap: 10,
                justifyContent: 'space-between',
                alignItems: 'center',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                <h2 style={{ margin: 0, fontSize: 18, fontWeight: 700 }}>
                  {selectedRec.title} · «{selectedRec.prompt}»
                </h2>
                {selectedRec.audioUrl && (
                  <span
                    style={{
                      padding: '3px 10px',
                      borderRadius: 999,
                      background: 'var(--ok-bg)',
                      color: 'var(--ok-ink)',
                      fontSize: 11.5,
                      fontWeight: 800,
                    }}
                  >
                    {isAr ? 'تسجيل صوتي فعلي' : 'Live Recorded Audio'}
                  </span>
                )}
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                {selectedRec.audioUrl && (
                  <a
                    href={selectedRec.audioUrl}
                    download={`voxmind-${selectedRec.id}.webm`}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 5,
                      fontSize: 12.5,
                      fontWeight: 700,
                      color: '#1A7CF0',
                      textDecoration: 'none',
                    }}
                  >
                    <Download size={14} />
                    {isAr ? 'تنزيل الصوت' : 'Download'}
                  </a>
                )}
                <span style={{ fontSize: 13, color: 'var(--ink-muted)' }}>{isAr ? 'تفريغ تلقائي' : 'Auto Transcript'}</span>
              </div>
            </div>

            <audio
              ref={audioRef}
              src={selectedRec.audioUrl || undefined}
              onTimeUpdate={(e) => {
                setPlaySeconds(Math.floor(e.currentTarget.currentTime || 0));
              }}
              onEnded={() => {
                setIsPlaying(false);
                setPlaySeconds(0);
              }}
            />

            {/* Interactive Audio Player */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 12,
                background: 'var(--bg-dash)',
                borderRadius: 999,
                padding: '8px 14px 8px 8px',
              }}
            >
              <button
                onClick={() => setIsPlaying((p) => !p)}
                aria-label={isPlaying ? 'إيقاف' : 'تشغيل'}
                style={{
                  width: 42,
                  height: 42,
                  borderRadius: '50%',
                  border: 'none',
                  background: '#1A7CF0',
                  color: '#FFFFFF',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                  cursor: 'pointer',
                }}
              >
                {isPlaying ? <Pause size={16} /> : <Play size={16} />}
              </button>

              <AnimatedWaveform
                bars={selectedRec.waveformBars || undefined}
                playing={isPlaying}
                progress={playSeconds / Math.max(1, selectedRec.durationSec || 15)}
                onSeek={handleSeek}
              />

              <span style={{ fontSize: 13, color: 'var(--ink-muted)', flexShrink: 0, fontVariantNumeric: 'tabular-nums' }}>
                {formatTime(playSeconds)} / {formatTime(selectedRec.durationSec || 15)}
              </span>

              <button
                type="button"
                onClick={() => setPlaybackRate((r) => (r === 1 ? 1.25 : 1))}
                style={{
                  border: '1px solid var(--border)',
                  background: 'var(--surface)',
                  color: 'var(--ink)',
                  borderRadius: 999,
                  padding: '4px 10px',
                  fontSize: 12,
                  fontWeight: 700,
                  cursor: 'pointer',
                  flexShrink: 0,
                }}
              >
                {playbackRate}x
              </button>
            </div>

            {/* Enhanced Speech-to-Text & Clinical Breakdown */}
            <TranscriptBreakdownCard
              segments={selectedRec.segments}
              durationSec={selectedRec.durationSec || 15}
              pauseEvents={selectedRec.pauseEvents || []}
              confidencePct={selectedRec.confidencePct || null}
              speechLang={selectedRec.speechLang || (isAr ? 'ar-EG' : 'en-US')}
              prompt={selectedRec.prompt}
            />

            {/* Tags */}
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', fontSize: 13 }}>
              {selectedRec.tags.map((t) => (
                <span
                  key={t.label}
                  style={{
                    background: t.tone === 'warn' ? 'var(--warn-bg)' : 'var(--ok-bg)',
                    color: t.tone === 'warn' ? 'var(--warn-ink)' : 'var(--ok-ink)',
                    padding: '5px 12px',
                    borderRadius: 999,
                    fontWeight: 700,
                  }}
                >
                  {t.label}
                </span>
              ))}
            </div>

            {/* Doctor Note */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <label style={{ fontSize: 14, fontWeight: 700 }}>{isAr ? 'ملاحظة الطبيب' : 'Doctor\'s Note'}</label>
              <textarea
                rows={2}
                value={noteDraft}
                onChange={(e) => setNoteDraft(e.target.value)}
                placeholder={isAr ? 'اكتب ملاحظتك على هذا التسجيل…' : 'Write your clinical note on this recording…'}
                style={{
                  fontSize: 15,
                  border: '1px solid var(--border)',
                  borderRadius: 16,
                  padding: '12px 14px',
                  resize: 'vertical',
                  color: 'var(--ink)',
                }}
              />
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <button
                  onClick={handleSaveNote}
                  style={{
                    padding: '9px 18px',
                    borderRadius: 999,
                    border: 'none',
                    background: 'var(--primary)',
                    color: '#FFFFFF',
                    fontSize: 13,
                    fontWeight: 700,
                    cursor: 'pointer',
                  }}
                >
                  {isAr ? 'حفظ الملاحظة' : 'Save Note'}
                </button>
                {noteSaved && (
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: 13, color: '#13865A', fontWeight: 700 }}>
                    <CheckCircle2 size={15} />
                    {isAr ? 'تم الحفظ في ملف المريض' : 'Saved to patient file'}
                  </span>
                )}
              </div>
            </div>
          </section>
        )}
      </div>

      {/* Direct Family & Caregiver Communication Thread */}
      <div id="family-chat-section">
        <DoctorFamilyThread patient={patient} />
      </div>

      {/* Call Companion Modal */}
      <AnimatePresence>
        {callModalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setCallModalOpen(false)}
            style={{
              position: 'fixed',
              inset: 0,
              background: 'rgba(14,23,38,0.5)',
              zIndex: 100,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: 20,
            }}
          >
            <motion.div
              initial={{ scale: 0.94, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.94, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              style={{
                width: '100%',
                maxWidth: 400,
                background: 'var(--surface)',
                borderRadius: 26,
                padding: 26,
                textAlign: 'center',
                display: 'flex',
                flexDirection: 'column',
                gap: 14,
              }}
            >
              <h3 style={{ margin: 0, fontSize: 20, fontWeight: 900 }}>{isAr ? 'الاتصال بالمرافق' : 'Call Caregiver'}</h3>
              <p style={{ margin: 0, fontSize: 15, color: 'var(--ink-muted)' }}>
                {patient.companion} — {patient.companionPhone}
              </p>
              <div style={{ display: 'flex', gap: 10, justifyContent: 'center', marginTop: 6 }}>
                <a
                  href={`tel:${patient.companionPhone}`}
                  style={{
                    padding: '12px 24px',
                    borderRadius: 999,
                    background: '#13865A',
                    color: '#FFFFFF',
                    textDecoration: 'none',
                    fontWeight: 700,
                  }}
                >
                  {isAr ? 'بدء المكالمة' : 'Start Call'}
                </a>
                <button
                  onClick={() => setCallModalOpen(false)}
                  style={{
                    padding: '12px 20px',
                    borderRadius: 999,
                    border: '1px solid var(--border)',
                    background: 'var(--surface)',
                    fontWeight: 700,
                    cursor: 'pointer',
                  }}
                >
                  {isAr ? 'إغلاق' : 'Close'}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* PDF Report Preview Modal */}
      <AnimatePresence>
        {pdfModalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setPdfModalOpen(false)}
            style={{
              position: 'fixed',
              inset: 0,
              background: 'rgba(14,23,38,0.5)',
              zIndex: 100,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: 20,
            }}
          >
            <motion.div
              initial={{ scale: 0.94, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.94, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              style={{
                width: '100%',
                maxWidth: 620,
                background: 'var(--surface)',
                borderRadius: 28,
                padding: 28,
                maxHeight: '88vh',
                overflowY: 'auto',
                display: 'flex',
                flexDirection: 'column',
                gap: 16,
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <h3 style={{ margin: 0, fontSize: 21, fontWeight: 900 }}>
                  {isAr ? `تقرير الزيارة الطبية — ${patient.name}` : `Clinical Visit Report — ${patient.name}`}
                </h3>
                <button
                  onClick={() => setPdfModalOpen(false)}
                  style={{
                    border: 'none',
                    background: 'var(--bg-dash)',
                    width: 36,
                    height: 36,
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
              <div style={{ fontSize: 14, color: 'var(--ink-muted)' }}>
                {isAr ? `ملف #${patient.fileNumber} · ${patient.diagnosis} · الطبيب المعالج: د. سارة الشريف` : `File #${patient.fileNumber} · ${patient.diagnosis} · Physician: Dr. Sara El-Sherif`}
              </div>
              <div
                style={{
                  background: 'var(--surface-soft)',
                  border: '1px solid var(--border-soft)',
                  borderRadius: 16,
                  padding: 16,
                  fontSize: 15,
                  lineHeight: 1.8,
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 7, fontSize: 13.5, fontWeight: 800, marginBottom: 6 }}>
                  <Sparkles size={15} color="#1A7CF0" />
                  <span>{isAr ? 'ملخص الحالة بالذكاء الاصطناعي:' : 'AI Clinical Summary:'}</span>
                </div>
                <span style={{ color: 'var(--ink-secondary)' }}>{patient.aiSummary}</span>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 140px), 1fr))', gap: 10 }}>
                {patient.metrics.map((m) => (
                  <div
                    key={m.label}
                    style={{
                      background: 'var(--surface-soft)',
                      border: '1px solid var(--border-soft)',
                      borderRadius: 14,
                      padding: 12,
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 5,
                    }}
                  >
                    <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--ink-muted)' }}>{m.label}</div>
                    <div style={{ fontSize: 19, fontWeight: 900, fontVariantNumeric: 'tabular-nums' }}>{m.value}</div>
                    <span
                      style={{
                        alignSelf: 'flex-start',
                        padding: '2px 9px',
                        borderRadius: 999,
                        fontSize: 11.5,
                        fontWeight: 700,
                        background: m.tone === 'warn' ? 'var(--warn-bg)' : 'var(--ok-bg)',
                        color: m.tone === 'warn' ? 'var(--warn-ink)' : 'var(--ok-ink)',
                      }}
                    >
                      {m.delta}
                    </span>
                  </div>
                ))}
              </div>
              <div
                style={{
                  background: 'var(--primary-soft)',
                  border: '1px solid rgba(26,124,240,0.2)',
                  borderRadius: 16,
                  padding: 14,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 8,
                }}
              >
                <label style={{ fontSize: 13.5, fontWeight: 800, color: '#1A7CF0' }}>
                  {isAr ? 'توصية أو رسالة للمريض والعائلة (اختياري)' : 'Physician Recommendation for Patient & Family (Optional)'}
                </label>
                <textarea
                  value={reportNoteDraft}
                  onChange={(e) => setReportNoteDraft(e.target.value)}
                  rows={2}
                  placeholder={
                    isAr
                      ? 'أضف توجيهات أو رسالة مطمئنة تظهر مع التقرير في لوحة المريض...'
                      : 'Add guidance or a reassuring note to include in the patient dashboard...'
                  }
                  style={{
                    width: '100%',
                    border: '1px solid var(--border)',
                    borderRadius: 12,
                    padding: '10px 12px',
                    fontFamily: 'inherit',
                    fontSize: 14,
                    background: 'var(--surface)',
                    color: 'var(--ink)',
                    resize: 'vertical',
                    boxSizing: 'border-box',
                  }}
                />
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                <button
                  onClick={() => {
                    sendReportToPatient({
                      patientId: patient.id,
                      reportType: 'visit',
                      doctorNote: reportNoteDraft,
                    });
                    setReportSent(true);
                    setTimeout(() => setReportSent(false), 3500);
                  }}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 8,
                    padding: '12px 20px',
                    borderRadius: 999,
                    border: 'none',
                    background: reportSent
                      ? 'var(--ok-ink)'
                      : 'linear-gradient(180deg, #3A93F7 0%, #1A7CF0 100%)',
                    boxShadow: reportSent ? 'none' : '0 10px 22px -10px rgba(26,124,240,0.65)',
                    color: '#FFFFFF',
                    fontWeight: 700,
                    cursor: 'pointer',
                  }}
                >
                  {reportSent ? <CheckCircle2 size={16} /> : <Send size={16} />}
                  {reportSent
                    ? isAr
                      ? 'تم الإرسال للمريض والعائلة'
                      : 'Sent to Patient & Family'
                    : isAr
                    ? 'إرسال نسخة للمريض'
                    : 'Send to Patient'}
                </button>
                <button
                  onClick={() => window.print()}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 8,
                    padding: '12px 20px',
                    borderRadius: 999,
                    border: '1px solid var(--border)',
                    background: 'var(--surface-soft)',
                    color: 'var(--ink)',
                    fontWeight: 700,
                    cursor: 'pointer',
                  }}
                >
                  <Printer size={16} />
                  {isAr ? 'طباعة / حفظ كـ PDF' : 'Print / Save PDF'}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
