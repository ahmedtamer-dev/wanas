import React, { useState } from 'react';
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
} from 'lucide-react';
import { StatusPill, AnimatedWaveform } from '../../components/Brand';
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

  const allRecordings = patients.flatMap((p) =>
    p.recordings.map((r) => ({ ...r, patient: p }))
  );
  const filtered = onlyNotable ? allRecordings.filter((r) => r.notable) : allRecordings;

  return (
    <>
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
                border: '1px solid var(--border-soft)',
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
                  {rec.notable && (
                    <span style={{ background: 'var(--warn-bg)', color: 'var(--warn-ink)', fontSize: 12, fontWeight: 700, padding: '4px 10px', borderRadius: 999 }}>
                      {isAr ? 'ملحوظ' : 'Notable'}
                    </span>
                  )}
                  <span style={{ fontSize: 13, color: 'var(--ink-muted)' }}>{rec.duration}</span>
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: 12, background: 'var(--bg-dash)', borderRadius: 999, padding: '6px 14px 6px 8px' }}>
                <button
                  onClick={() => setPlayingId(playing ? null : rec.id)}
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
                  }}
                >
                  {playing ? <Pause size={15} /> : <Play size={15} />}
                </button>
                <AnimatedWaveform playing={playing} progress={playing ? 0.65 : 0.3} height={24} />
              </div>

              <p style={{ margin: 0, fontSize: 15, lineHeight: 1.9, color: 'var(--ink-secondary)' }}>
                {rec.segments.map((s, idx) =>
                  s.highlight ? (
                    <span key={idx} style={{ background: 'var(--warn-bg)', color: 'var(--warn-ink)', borderRadius: 6, padding: '0 5px' }}>
                      {s.text}
                    </span>
                  ) : (
                    <span key={idx}>{s.text}</span>
                  )
                )}
              </p>
            </div>
          );
        })}
      </div>
    </>
  );
}

export function DoctorReports() {
  const { patients, isAr } = useZekra();
  const [selectedPatient, setSelectedPatient] = useState(patients[0]);

  return (
    <>
      <div>
        <h1 style={{ margin: 0, fontSize: 28, fontWeight: 900 }}>{isAr ? 'التقارير السريرية للزيارات' : 'Clinical Visit Reports'}</h1>
        <span style={{ fontSize: 14, color: 'var(--ink-muted)' }}>
          {isAr ? 'ملخصات جاهزة للطباعة أو الإرفاق في ملف المريض بصيغة PDF' : 'Print-ready clinical visit summaries in PDF format'}
        </span>
      </div>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 20, alignItems: 'flex-start' }}>
        <div
          style={{
            flex: '1 1 250px',
            minWidth: 0,
            background: 'var(--surface)',
            border: '1px solid var(--border-soft)',
            borderRadius: 22,
            padding: 16,
            display: 'flex',
            flexDirection: 'column',
            gap: 8,
          }}
        >
          <span style={{ fontSize: 15, fontWeight: 700, padding: '4px 8px' }}>{isAr ? 'اختر المريض' : 'Select Patient'}</span>
          {patients.map((p) => {
            const active = selectedPatient.id === p.id;
            return (
              <button
                key={p.id}
                onClick={() => setSelectedPatient(p)}
                style={{
                  border: active ? '1px solid var(--primary)' : '1px solid transparent',
                  background: active ? 'var(--primary-soft)' : 'transparent',
                  color: 'var(--ink)',
                  borderRadius: 14,
                  padding: '10px 12px',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  cursor: 'pointer',
                  textAlign: 'right',
                }}
              >
                <span style={{ fontSize: 14, fontWeight: 700 }}>{p.name}</span>
                <span style={{ fontSize: 12, color: 'var(--ink-muted)' }}>#{p.fileNumber}</span>
              </button>
            );
          })}
        </div>

        <div
          style={{
            flex: '2 1 340px',
            minWidth: 0,
            background: 'var(--surface)',
            border: '1px solid var(--border-soft)',
            borderRadius: 24,
            padding: 'clamp(18px, 3vw, 28px)',
            display: 'flex',
            flexDirection: 'column',
            gap: 18,
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
            <div>
              <div style={{ fontSize: 13, color: '#1A7CF0', fontWeight: 700 }}>{isAr ? 'تقرير متابعة دوري · VoxMind' : 'Periodic Follow-up Report · VoxMind'}</div>
              <h2 style={{ margin: '4px 0 0', fontSize: 22, fontWeight: 900 }}>
                {selectedPatient.name}
              </h2>
              <span style={{ fontSize: 13, color: 'var(--ink-muted)' }}>
                {selectedPatient.age}{isAr ? ' سنة' : 'y'} · {selectedPatient.diagnosis} · #{selectedPatient.fileNumber}
              </span>
            </div>
            <button
              onClick={() => window.print()}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 8,
                padding: '11px 20px',
                borderRadius: 999,
                border: 'none',
                background: '#1A7CF0',
                color: '#FFFFFF',
                fontWeight: 700,
                cursor: 'pointer',
              }}
            >
              <Printer size={16} />
              {isAr ? 'طباعة / PDF' : 'Print / PDF'}
            </button>
          </div>

          <div style={{ background: 'var(--bg-landing)', borderRadius: 16, padding: 16, fontSize: 15, lineHeight: 1.8 }}>
            <strong>{isAr ? 'ملخص الذكاء الاصطناعي:' : 'AI Summary:'}</strong> {selectedPatient.aiSummary}
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 10 }}>
            {selectedPatient.metrics.map((m) => (
              <div key={m.label} style={{ border: '1px solid var(--border-soft)', borderRadius: 14, padding: 12 }}>
                <div style={{ fontSize: 12, color: 'var(--ink-muted)' }}>{m.label}</div>
                <div style={{ fontSize: 19, fontWeight: 900, marginTop: 4 }}>{m.value}</div>
                <div style={{ fontSize: 12, color: m.tone === 'warn' ? 'var(--warn-ink)' : 'var(--ok-ink)', fontWeight: 700 }}>
                  {m.delta}
                </div>
              </div>
            ))}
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
