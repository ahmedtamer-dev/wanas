import React, { useState, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Bell,
  CheckCircle2,
  Play,
  Pause,
  FileText,
  Printer,
  ArrowLeft,
  Save,
  Send,
  Sparkles,
  Download,
  MessageSquare,
} from 'lucide-react';
import { StatusPill, AnimatedWaveform } from '../../components/Brand';
import DoctorFamilyThread from '../../components/DoctorFamilyThread';
import TranscriptBreakdownCard from '../../components/TranscriptBreakdownCard';
import { formatAudioTime } from '../../hooks/useVoiceRecorder';
import { useZekra } from '../../context/ZekraContext';

export function DoctorAlerts() {
  const { patients, resolvedAlerts, resolveAlert, isAr } = useZekra();
  const [filter, setFilter] = useState('active');

  const alertPatients = patients.filter(
    (p) => p.status === 'notable' || p.status === 'watch' || p.status === 'missed'
  );

  const visible = alertPatients.filter((p) => {
    const isResolved = !!resolvedAlerts[p.id];
    if (filter === 'active') return !isResolved;
    if (filter === 'resolved') return isResolved;
    return true;
  });

  return (
    <>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h1 style={{ margin: 0, fontSize: 28, fontWeight: 900 }}>{isAr ? 'مركز التنبيهات' : 'Alerts Center'}</h1>
          <span style={{ fontSize: 14, color: 'var(--ink-muted)' }}>
            {isAr ? 'تنبيهات ذكية عند تغيّر المؤشرات عن خط الأساس الخاص بكل مريض' : 'Smart alerts when speech biomarkers shift from patient baseline'}
          </span>
        </div>
        <div style={{ display: 'flex', gap: 6, background: 'var(--surface)', padding: 4, borderRadius: 999, border: '1px solid var(--border-soft)' }}>
          {[
            { id: 'active', label: isAr ? 'تحتاج مراجعة' : 'Needs Review' },
            { id: 'resolved', label: isAr ? 'تمت مراجعتها' : 'Reviewed' },
            { id: 'all', label: isAr ? 'الكل' : 'All' },
          ].map((t) => (
            <button
              key={t.id}
              onClick={() => setFilter(t.id)}
              style={{
                border: 'none',
                background: filter === t.id ? '#1A7CF0' : 'transparent',
                color: filter === t.id ? '#FFFFFF' : 'var(--ink-muted)',
                padding: '8px 16px',
                borderRadius: 999,
                fontSize: 13,
                fontWeight: 700,
                cursor: 'pointer',
              }}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        {visible.length === 0 ? (
          <div style={{ background: 'var(--surface)', borderRadius: 22, padding: 36, textAlign: 'center', color: 'var(--ink-muted)' }}>
            {isAr ? 'لا توجد تنبيهات في هذا القسم.' : 'No alerts in this view.'}
          </div>
        ) : (
          visible.map((p) => {
            const isResolved = !!resolvedAlerts[p.id];
            return (
              <motion.div
                key={p.id}
                layout
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                style={{
                  background: 'var(--surface)',
                  border: isResolved ? '1px solid var(--border-soft)' : '1px solid rgba(217, 130, 15, 0.4)',
                  borderRadius: 22,
                  padding: 20,
                  display: 'flex',
                  flexWrap: 'wrap',
                  gap: 16,
                  alignItems: 'center',
                  justifyContent: 'space-between',
                }}
              >
                <div style={{ flex: '1 1 260px', minWidth: 0, display: 'flex', flexDirection: 'column', gap: 8 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                    <span style={{ fontSize: 18, fontWeight: 900 }}>{p.name}</span>
                    <StatusPill status={p.status} />
                    <span style={{ fontSize: 12, color: 'var(--ink-muted)' }}>{p.alertTime}</span>
                  </div>
                  <p style={{ margin: 0, fontSize: 15, color: 'var(--ink-secondary)', lineHeight: 1.7 }}>
                    {p.alertSummary}
                  </p>
                  <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                    {p.alertTags.map((tag) => (
                      <span
                        key={tag}
                        style={{
                          background: 'var(--warn-bg)',
                          color: 'var(--warn-ink)',
                          fontSize: 12,
                          fontWeight: 700,
                          padding: '4px 10px',
                          borderRadius: 999,
                        }}
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>

                <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                  <Link
                    to={`/doctor/patient/${p.id}`}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 6,
                      padding: '10px 18px',
                      borderRadius: 999,
                      background: 'var(--bg-dash)',
                      color: 'var(--ink)',
                      textDecoration: 'none',
                      fontSize: 14,
                      fontWeight: 700,
                    }}
                  >
                    {isAr ? 'فتح الملف' : 'Open File'}
                    <ArrowLeft size={15} />
                  </Link>
                  {!isResolved && (
                    <button
                      onClick={() => resolveAlert(p.id)}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 6,
                        padding: '10px 18px',
                        borderRadius: 999,
                        border: 'none',
                        background: '#13865A',
                        color: '#FFFFFF',
                        fontSize: 14,
                        fontWeight: 700,
                        cursor: 'pointer',
                      }}
                    >
                      <CheckCircle2 size={16} />
                      {isAr ? 'تمت المراجعة' : 'Mark Reviewed'}
                    </button>
                  )}
                </div>
              </motion.div>
            );
          })
        )}
      </div>
    </>
  );
}

export function DoctorRecordings() {
  const { patients, isAr } = useZekra();
  const [onlyNotable, setOnlyNotable] = useState(false);
  const [playingId, setPlayingId] = useState(null);
  const [playSeconds, setPlaySeconds] = useState(0);
  const audioRef = useRef(null);

  const allRecordings = patients.flatMap((p) =>
    p.recordings.map((r) => ({ ...r, patient: p }))
  );
  const filtered = onlyNotable ? allRecordings.filter((r) => r.notable) : allRecordings;
  const activeRec = allRecordings.find((r) => r.id === playingId) || null;

  useEffect(() => {
    if (!activeRec || activeRec.audioUrl) return;
    const timer = setInterval(() => {
      setPlaySeconds((s) => {
        if (s + 1 >= (activeRec.durationSec || 15)) {
          setPlayingId(null);
          return 0;
        }
        return s + 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [activeRec]);

  const togglePlay = (rec) => {
    if (playingId === rec.id) {
      if (audioRef.current) audioRef.current.pause();
      setPlayingId(null);
      return;
    }
    setPlaySeconds(0);
    setPlayingId(rec.id);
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

  const handleSeek = (rec, ratio) => {
    if (playingId !== rec.id) return;
    const nextSec = Math.max(0, Math.min(rec.durationSec || 15, ratio * (rec.durationSec || 15)));
    setPlaySeconds(Math.round(nextSec));
    if (rec.audioUrl && audioRef.current) {
      audioRef.current.currentTime = nextSec;
    }
  };

  return (
    <>
      <audio
        ref={audioRef}
        onTimeUpdate={(e) => setPlaySeconds(Math.floor(e.currentTarget.currentTime || 0))}
        onEnded={() => {
          setPlayingId(null);
          setPlaySeconds(0);
        }}
      />
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h1 style={{ margin: 0, fontSize: 28, fontWeight: 900 }}>{isAr ? 'سجل التسجيلات' : 'Recordings Feed'}</h1>
          <span style={{ fontSize: 14, color: 'var(--ink-muted)' }}>
            {isAr ? 'جميع التسجيلات اليومية للمرضى مع التفريغ التلقائي' : 'All daily patient voice recordings with transcripts'}
          </span>
        </div>
        <button
          onClick={() => setOnlyNotable(!onlyNotable)}
          style={{
            border: '1px solid var(--border)',
            background: onlyNotable ? 'var(--warn-bg)' : 'var(--surface)',
            color: onlyNotable ? 'var(--warn-ink)' : 'var(--ink)',
            padding: '10px 18px',
            borderRadius: 999,
            fontSize: 14,
            fontWeight: 700,
            cursor: 'pointer',
          }}
        >
          {isAr ? (onlyNotable ? 'عرض الكل' : 'التسجيلات الملحوظة فقط') : (onlyNotable ? 'Show All' : 'Notable Only')}
        </button>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        {filtered.map((rec) => {
          const playing = playingId === rec.id;
          return (
            <div
              key={rec.id}
              style={{
                background: 'var(--surface)',
                border: playing ? '1.5px solid #1A7CF0' : '1px solid var(--border-soft)',
                borderRadius: 22,
                padding: 20,
                display: 'flex',
                flexDirection: 'column',
                gap: 12,
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <span
                    style={{
                      width: 40,
                      height: 40,
                      borderRadius: '50%',
                      background: 'var(--primary-soft)',
                      color: 'var(--primary-dark)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontWeight: 900,
                    }}
                  >
                    {rec.patient.initial}
                  </span>
                  <div>
                    <Link
                      to={`/doctor/patient/${rec.patient.id}`}
                      style={{ fontSize: 16, fontWeight: 700, color: 'var(--ink)', textDecoration: 'none' }}
                    >
                      {rec.patient.name}
                    </Link>
                    <div style={{ fontSize: 13, color: 'var(--ink-muted)' }}>
                      {rec.title} · «{rec.prompt}»
                    </div>
                  </div>
                </div>
                <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                  {rec.audioUrl && (
                    <span style={{ background: 'var(--ok-bg)', color: 'var(--ok-ink)', fontSize: 11.5, fontWeight: 800, padding: '4px 10px', borderRadius: 999 }}>
                      {isAr ? 'تسجيل صوتي فعلي' : 'Live Audio'}
                    </span>
                  )}
                  {rec.notable && (
                    <span style={{ background: 'var(--warn-bg)', color: 'var(--warn-ink)', fontSize: 12, fontWeight: 700, padding: '4px 10px', borderRadius: 999 }}>
                      {isAr ? 'ملحوظ' : 'Notable'}
                    </span>
                  )}
                  {rec.audioUrl && (
                    <a
                      href={rec.audioUrl}
                      download={`voxmind-${rec.id}.webm`}
                      title={isAr ? 'تنزيل الصوت' : 'Download'}
                      style={{ color: '#1A7CF0', display: 'inline-flex', alignItems: 'center' }}
                    >
                      <Download size={15} />
                    </a>
                  )}
                  <span style={{ fontSize: 13, color: 'var(--ink-muted)' }}>{rec.duration}</span>
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: 12, background: 'var(--bg-dash)', borderRadius: 999, padding: '6px 14px 6px 8px' }}>
                <button
                  onClick={() => togglePlay(rec)}
                  style={{
                    width: 38,
                    height: 38,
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
                  {playing ? <Pause size={15} /> : <Play size={15} />}
                </button>
                <AnimatedWaveform
                  bars={rec.waveformBars || undefined}
                  playing={playing}
                  progress={playing ? playSeconds / Math.max(1, rec.durationSec || 15) : 0.3}
                  onSeek={(ratio) => handleSeek(rec, ratio)}
                  height={24}
                />
                <span style={{ fontSize: 12, color: 'var(--ink-muted)', fontVariantNumeric: 'tabular-nums', flexShrink: 0 }}>
                  {playing ? formatAudioTime(playSeconds) : '0:00'} / {formatAudioTime(rec.durationSec || 15)}
                </span>
              </div>

              <TranscriptBreakdownCard
                segments={rec.segments}
                durationSec={rec.durationSec || 15}
                pauseEvents={rec.pauseEvents || []}
                confidencePct={rec.confidencePct || null}
                speechLang={rec.speechLang || (isAr ? 'ar-EG' : 'en-US')}
                prompt={rec.prompt}
              />
            </div>
          );
        })}
      </div>
    </>
  );
}

export function DoctorReports() {
  const { patients, sharedReports, sendReportToPatient, isAr } = useZekra();
  const [selectedPatientId, setSelectedPatientId] = useState(patients[0]?.id);
  const [doctorNote, setDoctorNote] = useState('');
  const [sentPatientId, setSentPatientId] = useState(null);

  const selectedPatient = patients.find((p) => p.id === selectedPatientId) || patients[0];

  const quickTemplates = isAr
    ? [
        'الاستمرار على التسجيل الصباحي يومياً بنفس الموعد.',
        'تنشيط الذاكرة بمحادثات عائلية حول الصور والذكريات القديمة.',
        'يُنصح بموعد متابعة في العيادة الأسبوع القادم.',
      ]
    : [
        'Continue daily morning voice check-ins at the same hour.',
        'Encourage gentle family memory chats around old photos.',
        'Schedule an in-clinic follow-up next week.',
      ];

  const handleSelectPatient = (p) => {
    setSelectedPatientId(p.id);
    setDoctorNote('');
    setSentPatientId(null);
  };

  const applyTemplate = (tpl) => {
    setDoctorNote((prev) => {
      const trimmed = prev.trim();
      if (!trimmed) return tpl;
      return trimmed.includes(tpl) ? trimmed : `${trimmed} ${tpl}`;
    });
  };

  const handleSendReport = () => {
    if (!selectedPatient) return;
    sendReportToPatient({
      patientId: selectedPatient.id,
      reportType: 'periodic',
      doctorNote,
    });
    setSentPatientId(selectedPatient.id);
    setTimeout(() => setSentPatientId((cur) => (cur === selectedPatient.id ? null : cur)), 3500);
  };

  const isSentForCurrent = sentPatientId === selectedPatient?.id;

  return (
    <>
      <div>
        <h1 style={{ margin: 0, fontSize: 28, fontWeight: 900 }}>{isAr ? 'التقارير السريرية للزيارات' : 'Clinical Visit Reports'}</h1>
        <span style={{ fontSize: 14, color: 'var(--ink-muted)' }}>
          {isAr
            ? 'ملخصات جاهزة للطباعة أو الإرسال المباشر إلى لوحة المريض والعائلة'
            : 'Print-ready clinical visit summaries that can be sent directly to the patient & family dashboard'}
        </span>
      </div>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 20, alignItems: 'flex-start' }}>
        <div
          style={{
            flex: '1 1 260px',
            minWidth: 0,
            background: 'var(--surface)',
            border: '1px solid var(--border-soft)',
            borderRadius: 24,
            padding: 16,
            display: 'flex',
            flexDirection: 'column',
            gap: 8,
          }}
        >
          <span style={{ fontSize: 15, fontWeight: 800, padding: '4px 8px' }}>{isAr ? 'اختر المريض' : 'Select Patient'}</span>
          {patients.map((p) => {
            const active = selectedPatient.id === p.id;
            const sentCount = sharedReports.filter((r) => r.patientId === p.id).length;
            return (
              <button
                key={p.id}
                onClick={() => handleSelectPatient(p)}
                style={{
                  border: active ? '1.5px solid var(--primary)' : '1px solid var(--border-soft)',
                  background: active ? 'var(--primary-soft)' : 'var(--surface-soft)',
                  color: 'var(--ink)',
                  borderRadius: 16,
                  padding: '10px 12px',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: 10,
                  cursor: 'pointer',
                  textAlign: isAr ? 'right' : 'left',
                  transition: 'border-color 0.2s ease, background 0.2s ease',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
                  <span
                    style={{
                      width: 34,
                      height: 34,
                      borderRadius: '50%',
                      background: active ? '#1A7CF0' : 'var(--surface-muted)',
                      color: active ? '#FFFFFF' : 'var(--ink)',
                      fontSize: 13,
                      fontWeight: 800,
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                    }}
                  >
                    {p.initial}
                  </span>
                  <div style={{ display: 'flex', flexDirection: 'column', minWidth: 0 }}>
                    <span style={{ fontSize: 14, fontWeight: 700, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {p.name}
                    </span>
                    <span style={{ fontSize: 11.5, color: 'var(--ink-muted)' }}>
                      #{p.fileNumber} · {p.stage}
                    </span>
                  </div>
                </div>
                {sentCount > 0 && (
                  <span
                    style={{
                      padding: '2px 8px',
                      borderRadius: 999,
                      background: 'var(--ok-bg)',
                      color: 'var(--ok-ink)',
                      fontSize: 11,
                      fontWeight: 700,
                      flexShrink: 0,
                    }}
                  >
                    {isAr ? `${sentCount} مرسل` : `${sentCount} sent`}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        <div
          style={{
            position: 'relative',
            overflow: 'hidden',
            flex: '2 1 360px',
            minWidth: 0,
            background: 'var(--surface)',
            border: '1px solid var(--border-soft)',
            borderRadius: 26,
            padding: 'clamp(20px, 3vw, 28px)',
            boxShadow: '0 10px 28px -22px rgba(14,23,38,0.2)',
            display: 'flex',
            flexDirection: 'column',
            gap: 18,
          }}
        >
          <div
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              height: 3.5,
              background: 'linear-gradient(90deg, #1A7CF0 0%, #60A5FA 100%)',
            }}
          />

          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'flex-start',
              flexWrap: 'wrap',
              gap: 14,
              paddingBottom: 16,
              borderBottom: '1px solid var(--border-soft)',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
              <div
                style={{
                  width: 48,
                  height: 48,
                  borderRadius: 16,
                  background: 'linear-gradient(135deg, #3A93F7 0%, #1A7CF0 100%)',
                  color: '#FFFFFF',
                  fontSize: 18,
                  fontWeight: 900,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  boxShadow: '0 10px 22px -10px rgba(26,124,240,0.65)',
                  flexShrink: 0,
                }}
              >
                {selectedPatient.initial}
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                  <span
                    style={{
                      padding: '3px 10px',
                      borderRadius: 999,
                      background: 'var(--primary-soft)',
                      color: '#1A7CF0',
                      fontSize: 12,
                      fontWeight: 700,
                    }}
                  >
                    {isAr ? 'تقرير متابعة دوري · VoxMind' : 'Periodic Follow-up Report · VoxMind'}
                  </span>
                  <StatusPill status={selectedPatient.status} />
                </div>
                <h2 style={{ margin: '2px 0 0', fontSize: 22, fontWeight: 900 }}>
                  {selectedPatient.name}
                </h2>
                <span style={{ fontSize: 13, color: 'var(--ink-muted)' }}>
                  {selectedPatient.age}{isAr ? ' سنة' : 'y'} · {selectedPatient.diagnosis} · #{selectedPatient.fileNumber}
                </span>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
              <button
                onClick={handleSendReport}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 8,
                  padding: '11px 18px',
                  borderRadius: 999,
                  border: 'none',
                  background: isSentForCurrent
                    ? 'var(--ok-ink)'
                    : 'linear-gradient(180deg, #3A93F7 0%, #1A7CF0 100%)',
                  boxShadow: isSentForCurrent
                    ? 'none'
                    : '0 10px 22px -10px rgba(26,124,240,0.65)',
                  color: '#FFFFFF',
                  fontWeight: 700,
                  cursor: 'pointer',
                }}
              >
                {isSentForCurrent ? <CheckCircle2 size={16} /> : <Send size={16} />}
                {isSentForCurrent
                  ? isAr
                    ? 'تم الإرسال للمريض والعائلة'
                    : 'Sent to Patient & Family'
                  : isAr
                  ? 'إرسال للمريض والعائلة'
                  : 'Send to Patient & Family'}
              </button>
              <button
                onClick={() => window.print()}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 8,
                  padding: '11px 18px',
                  borderRadius: 999,
                  border: '1px solid var(--border)',
                  background: 'var(--surface-soft)',
                  color: 'var(--ink)',
                  fontWeight: 700,
                  cursor: 'pointer',
                }}
              >
                <Printer size={16} />
                {isAr ? 'طباعة / PDF' : 'Print / PDF'}
              </button>
            </div>
          </div>

          <div
            style={{
              background: 'var(--surface-soft)',
              border: '1px solid var(--border-soft)',
              borderRadius: 18,
              padding: 16,
              display: 'flex',
              flexDirection: 'column',
              gap: 6,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 7, fontSize: 13.5, fontWeight: 800, color: 'var(--ink)' }}>
              <Sparkles size={15} color="#1A7CF0" />
              <span>{isAr ? 'ملخص الذكاء الاصطناعي للمتابعة:' : 'VoxMind AI Follow-up Summary:'}</span>
            </div>
            <p style={{ margin: 0, fontSize: 15, lineHeight: 1.8, color: 'var(--ink-secondary)' }}>
              {selectedPatient.aiSummary}
            </p>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 12 }}>
            {selectedPatient.metrics.map((m) => (
              <div
                key={m.label}
                style={{
                  background: 'var(--surface-soft)',
                  border: '1px solid var(--border-soft)',
                  borderRadius: 16,
                  padding: 14,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 6,
                }}
              >
                <div style={{ fontSize: 12.5, fontWeight: 600, color: 'var(--ink-muted)' }}>{m.label}</div>
                <div style={{ fontSize: 21, fontWeight: 900, fontVariantNumeric: 'tabular-nums' }}>{m.value}</div>
                <span
                  style={{
                    alignSelf: 'flex-start',
                    padding: '3px 10px',
                    borderRadius: 999,
                    fontSize: 12,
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
              borderRadius: 18,
              padding: 16,
              display: 'flex',
              flexDirection: 'column',
              gap: 10,
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
              <label style={{ fontSize: 14, fontWeight: 800, color: '#1A7CF0' }}>
                {isAr ? 'توصية أو رسالة الطبيب للمريض والعائلة (اختياري)' : 'Doctor’s Note / Recommendation for Patient & Family (Optional)'}
              </label>
              <span style={{ fontSize: 12, color: 'var(--ink-muted)' }}>
                {isAr ? 'تصل فوراً لتبويب «تقارير الطبيب» لدى المريض' : 'Appears live in Patient → Doctor Reports'}
              </span>
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
              {quickTemplates.map((tpl) => (
                <button
                  key={tpl}
                  type="button"
                  onClick={() => applyTemplate(tpl)}
                  style={{
                    border: '1px solid rgba(26,124,240,0.25)',
                    background: 'var(--surface)',
                    color: 'var(--ink-secondary)',
                    borderRadius: 999,
                    padding: '5px 12px',
                    fontSize: 12,
                    fontWeight: 600,
                    cursor: 'pointer',
                  }}
                >
                  + {tpl}
                </button>
              ))}
            </div>

            <textarea
              value={doctorNote}
              onChange={(e) => setDoctorNote(e.target.value)}
              rows={3}
              placeholder={
                isAr
                  ? 'اكتب توصية طبية مطمئنة أو اختر من القوالب السريعة أعلاه...'
                  : 'Write a reassuring clinical recommendation or pick a quick template above...'
              }
              style={{
                width: '100%',
                border: '1px solid var(--border)',
                borderRadius: 14,
                padding: '12px 14px',
                fontFamily: 'inherit',
                fontSize: 14,
                background: 'var(--surface)',
                color: 'var(--ink)',
                resize: 'vertical',
                boxSizing: 'border-box',
              }}
            />
          </div>
        </div>
      </div>
    </>
  );
}

export function DoctorSettings() {
  const { isAr, darkMode, toggleDarkMode, toggleLang } = useZekra();
  const [doctorName, setDoctorName] = useState(isAr ? 'د. سارة الشريف' : 'Dr. Sara El-Sherif');
  const [clinicName, setClinicName] = useState(isAr ? 'عيادة د. سارة الشريف للمخ والأعصاب' : 'Dr. Sara Neurology Clinic');
  const [threshold, setThreshold] = useState('25');
  const [missedDays, setMissedDays] = useState('2');
  const [emailDigest, setEmailDigest] = useState(true);
  const [instantAlert, setInstantAlert] = useState(true);
  const [saved, setSaved] = useState(false);

  const handleSave = (e) => {
    e.preventDefault();
    setSaved(true);
    setTimeout(() => setSaved(false), 2200);
  };

  return (
    <>
      <div>
        <h1 style={{ margin: 0, fontSize: 28, fontWeight: 900 }}>{isAr ? 'إعدادات العيادة والتنبيهات' : 'Clinic & Alert Settings'}</h1>
        <span style={{ fontSize: 14, color: 'var(--ink-muted)' }}>
          {isAr ? 'تخصيص حساسية التنبيهات وبيانات الطبيب المعالج' : 'Customize alert sensitivity and clinic details'}
        </span>
      </div>

      <form
        onSubmit={handleSave}
        style={{
          maxWidth: 680,
          background: 'var(--surface)',
          border: '1px solid var(--border-soft)',
          borderRadius: 24,
          padding: 26,
          display: 'flex',
          flexDirection: 'column',
          gap: 18,
        }}
      >
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 14 }}>
          <label style={{ display: 'flex', flexDirection: 'column', gap: 6, fontSize: 14, fontWeight: 700 }}>
            {isAr ? 'اسم الطبيب' : 'Doctor Name'}
            <input
              value={doctorName}
              onChange={(e) => setDoctorName(e.target.value)}
              style={{ padding: '12px 14px', borderRadius: 14, border: '1px solid var(--border)', fontSize: 15, fontWeight: 400 }}
            />
          </label>
          <label style={{ display: 'flex', flexDirection: 'column', gap: 6, fontSize: 14, fontWeight: 700 }}>
            {isAr ? 'اسم العيادة' : 'Clinic Name'}
            <input
              value={clinicName}
              onChange={(e) => setClinicName(e.target.value)}
              style={{ padding: '12px 14px', borderRadius: 14, border: '1px solid var(--border)', fontSize: 15, fontWeight: 400 }}
            />
          </label>
        </div>

        <label style={{ display: 'flex', flexDirection: 'column', gap: 6, fontSize: 14, fontWeight: 700 }}>
          {isAr ? 'نسبة التغيّر المطلوبة لإرسال تنبيه طبي (%)' : 'Deviation Threshold for Clinical Alert (%)'}
          <select
            value={threshold}
            onChange={(e) => setThreshold(e.target.value)}
            style={{ padding: '12px 14px', borderRadius: 14, border: '1px solid var(--border)', fontSize: 15, background: 'var(--surface)' }}
          >
            <option value="15">{isAr ? '15% — حساسية عالية' : '15% — High Sensitivity'}</option>
            <option value="25">{isAr ? '25% — متوازن (موصى به)' : '25% — Balanced (Recommended)'}</option>
            <option value="35">{isAr ? '35% — التغيّرات الكبيرة فقط' : '35% — Major Shifts Only'}</option>
          </select>
        </label>

        <label style={{ display: 'flex', flexDirection: 'column', gap: 6, fontSize: 14, fontWeight: 700 }}>
          {isAr ? 'إشعار المرافق تلقائياً عند الانقطاع لمدة' : 'Auto-notify Caregiver After Inactivity'}
          <select
            value={missedDays}
            onChange={(e) => setMissedDays(e.target.value)}
            style={{ padding: '12px 14px', borderRadius: 14, border: '1px solid var(--border)', fontSize: 15, background: 'var(--surface)' }}
          >
            <option value="1">{isAr ? 'يوم واحد' : '1 Day'}</option>
            <option value="2">{isAr ? 'يومين' : '2 Days'}</option>
            <option value="3">{isAr ? '3 أيام' : '3 Days'}</option>
          </select>
        </label>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 12, borderTop: '1px solid var(--border-soft)', paddingTop: 14 }}>
          <label style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 14, fontWeight: 700, cursor: 'pointer' }}>
            <span>{isAr ? 'تنبيه فوري عند تغيّر مؤشر الطلاقة' : 'Instant alert on fluency shift'}</span>
            <input type="checkbox" checked={instantAlert} onChange={(e) => setInstantAlert(e.target.checked)} style={{ width: 18, height: 18 }} />
          </label>
          <label style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 14, fontWeight: 700, cursor: 'pointer' }}>
            <span>{isAr ? 'ملخص يومي عبر البريد الإلكتروني' : 'Daily email digest'}</span>
            <input type="checkbox" checked={emailDigest} onChange={(e) => setEmailDigest(e.target.checked)} style={{ width: 18, height: 18 }} />
          </label>
        </div>

        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', borderTop: '1px solid var(--border-soft)', paddingTop: 14 }}>
          <button
            type="button"
            onClick={toggleDarkMode}
            style={{
              padding: '9px 16px',
              borderRadius: 999,
              border: '1px solid var(--border)',
              background: 'var(--surface-soft)',
              color: 'var(--ink)',
              fontSize: 13,
              fontWeight: 700,
              cursor: 'pointer',
            }}
          >
            {darkMode ? (isAr ? 'التبديل للوضع الفاتح' : 'Switch to Light Mode') : (isAr ? 'التبديل للوضع الداكن' : 'Switch to Dark Mode')}
          </button>
          <button
            type="button"
            onClick={toggleLang}
            style={{
              padding: '9px 16px',
              borderRadius: 999,
              border: '1px solid var(--border)',
              background: 'var(--surface-soft)',
              color: 'var(--ink)',
              fontSize: 13,
              fontWeight: 700,
              cursor: 'pointer',
            }}
          >
            {isAr ? 'التبديل للإنجليزية (EN)' : 'Switch to Arabic (عربي)'}
          </button>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <button
            type="submit"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 8,
              padding: '12px 24px',
              borderRadius: 999,
              border: 'none',
              background: 'linear-gradient(180deg, #3A93F7 0%, #1A7CF0 100%)',
              color: '#FFFFFF',
              fontSize: 15,
              fontWeight: 700,
              cursor: 'pointer',
            }}
          >
            <Save size={16} />
            {isAr ? 'حفظ الإعدادات' : 'Save Settings'}
          </button>
          {saved && (
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, color: '#13865A', fontSize: 14, fontWeight: 700 }}>
              <CheckCircle2 size={16} />
              {isAr ? 'تم حفظ الإعدادات' : 'Settings Saved'}
            </span>
          )}
        </div>
      </form>
    </>
  );
}

export function DoctorFamilyInbox() {
  const { patients, allFamilyMessages, unreadFamilyForDoctorCount, isAr } = useZekra();
  const [selectedPatientId, setSelectedPatientId] = useState(patients[0]?.id || 'mahmoud');
  const selectedPatient = patients.find((p) => p.id === selectedPatientId) || patients[0];

  return (
    <>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h1 style={{ margin: 0, fontSize: 28, fontWeight: 900 }}>
            {isAr ? 'تواصل الطبيب مع العائلات والمرافقين' : 'Family & Caregiver Inbox'}
          </h1>
          <span style={{ fontSize: 14, color: 'var(--ink-muted)' }}>
            {isAr
              ? 'مربوط مباشرة بقسم العائلة في لوحة المريض وتطبيق العائلة المستقل'
              : 'Synced live with the Patient Dashboard Family Hub and standalone Family App'}
          </span>
        </div>

        {unreadFamilyForDoctorCount > 0 && (
          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              padding: '7px 14px',
              borderRadius: 999,
              background: 'var(--warn-bg)',
              color: 'var(--warn-ink)',
              fontSize: 13,
              fontWeight: 800,
            }}
          >
            <MessageSquare size={14} />
            {isAr ? `${unreadFamilyForDoctorCount} رسائل جديدة من العائلات` : `${unreadFamilyForDoctorCount} Unread Family Messages`}
          </span>
        )}
      </div>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 20, alignItems: 'flex-start' }}>
        {/* Patient / Caregiver Conversations Directory */}
        <div
          style={{
            flex: '1 1 270px',
            minWidth: 0,
            background: 'var(--surface)',
            border: '1px solid var(--border-soft)',
            borderRadius: 24,
            padding: 16,
            display: 'flex',
            flexDirection: 'column',
            gap: 8,
          }}
        >
          <span style={{ fontSize: 15, fontWeight: 800, padding: '4px 8px' }}>
            {isAr ? 'محادثات العائلات' : 'Caregiver Threads'}
          </span>
          {patients.map((p) => {
            const active = selectedPatient.id === p.id;
            const msgs = allFamilyMessages.filter((m) => (m.patientId || 'mahmoud') === p.id);
            const unread = msgs.filter((m) => m.sender === 'family' && !m.readByDoctor).length;
            const lastMsg = msgs[msgs.length - 1];
            return (
              <button
                key={p.id}
                onClick={() => setSelectedPatientId(p.id)}
                style={{
                  border: active ? '1.5px solid var(--primary)' : '1px solid var(--border-soft)',
                  background: active ? 'var(--primary-soft)' : 'var(--surface-soft)',
                  color: 'var(--ink)',
                  borderRadius: 16,
                  padding: '11px 12px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 10,
                  cursor: 'pointer',
                  textAlign: isAr ? 'right' : 'left',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
                  <span
                    style={{
                      width: 38,
                      height: 38,
                      borderRadius: '50%',
                      background: active ? '#1A7CF0' : 'var(--surface-muted)',
                      color: active ? '#FFFFFF' : 'var(--ink)',
                      fontSize: 14,
                      fontWeight: 900,
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                    }}
                  >
                    {p.initial}
                  </span>
                  <div style={{ minWidth: 0, display: 'flex', flexDirection: 'column', gap: 2 }}>
                    <span style={{ fontSize: 14, fontWeight: 800, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {p.companion}
                    </span>
                    <span style={{ fontSize: 12, color: 'var(--ink-muted)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {lastMsg ? lastMsg.text : `${p.name} · #${p.fileNumber}`}
                    </span>
                  </div>
                </div>
                {unread > 0 && (
                  <span
                    style={{
                      minWidth: 22,
                      height: 22,
                      padding: '0 6px',
                      borderRadius: 999,
                      background: '#1A7CF0',
                      color: '#FFFFFF',
                      fontSize: 11.5,
                      fontWeight: 800,
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                    }}
                  >
                    {unread}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Active Chat Thread */}
        <div style={{ flex: '2 1 380px', minWidth: 0 }}>
          {selectedPatient && (
            <DoctorFamilyThread patient={selectedPatient} showPatientLink />
          )}
        </div>
      </div>
    </>
  );
}
