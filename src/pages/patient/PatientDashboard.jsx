import React, { useState, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  LayoutGrid,
  Mic,
  MessageSquare,
  Settings,
  LogOut,
  Flame,
  Sparkles,
  Check,
  Play,
  Pause,
  Send,
  CheckCircle2,
} from 'lucide-react';
import { ZekraLogo, AnimatedWaveform, StatusPill, LangToggle, ThemeIcon } from '../../components/Brand';
import { useZekra } from '../../context/ZekraContext';

const WEEK_DAYS = [
  { day: 'السبت', dayEn: 'Sat', done: true },
  { day: 'الأحد', dayEn: 'Sun', done: true },
  { day: 'الإثنين', dayEn: 'Mon', done: true },
  { day: 'الثلاثاء', dayEn: 'Tue', done: false },
  { day: 'الأربعاء', dayEn: 'Wed', done: true },
  { day: 'الخميس', dayEn: 'Thu', done: true },
  { day: 'الجمعة', dayEn: 'Fri', done: true },
];

export default function PatientDashboard() {
  const navigate = useNavigate();
  const {
    patients,
    familyMessages,
    sendFamilyMessage,
    familyNotifyTwoDays,
    setFamilyNotifyTwoDays,
    patientReminderTime,
    setPatientReminderTime,
    darkMode,
    toggleDarkMode,
    logout,
    isAr,
  } = useZekra();

  const mahmoud = patients.find((p) => p.id === 'mahmoud') || patients[0];
  const [tab, setTab] = useState('overview'); // 'overview' | 'recordings' | 'doctor' | 'settings'
  const [playingId, setPlayingId] = useState(null);
  const [draftMsg, setDraftMsg] = useState('');
  const [savedToast, setSavedToast] = useState(false);
  const audioRef = useRef(null);

  const togglePlay = (rec) => {
    if (playingId === rec.id) {
      if (audioRef.current) audioRef.current.pause();
      setPlayingId(null);
      return;
    }
    setPlayingId(rec.id);
    if (rec.audioUrl && audioRef.current) {
      audioRef.current.src = rec.audioUrl;
      audioRef.current.play().catch(() => {});
    }
  };

  const handleSendMsg = (e) => {
    e.preventDefault();
    if (!draftMsg.trim()) return;
    sendFamilyMessage(draftMsg, 'family');
    setDraftMsg('');
  };

  const navItems = [
    { id: 'overview', label: isAr ? 'الرئيسية' : 'Overview', icon: <LayoutGrid size={20} /> },
    { id: 'recordings', label: isAr ? 'تسجيلاتي' : 'Recordings', icon: <Mic size={20} /> },
    { id: 'doctor', label: isAr ? 'التواصل مع الطبيب' : 'Doctor Chat', icon: <MessageSquare size={20} /> },
    { id: 'settings', label: isAr ? 'الإعدادات' : 'Settings', icon: <Settings size={20} /> },
  ];

  return (
    <div dir={isAr ? 'rtl' : 'ltr'} style={{ minHeight: '100vh', background: 'var(--bg-dash)', color: 'var(--ink)', display: 'flex', flexWrap: 'wrap' }}>
      <audio ref={audioRef} onEnded={() => setPlayingId(null)} />

      {/* Sidebar */}
      <aside
        style={{
          flex: '1 1 240px',
          maxWidth: 260,
          minWidth: 220,
          background: 'var(--surface)',
          borderLeft: '1px solid var(--border-soft)',
          padding: '24px 16px',
          display: 'flex',
          flexDirection: 'column',
          gap: 4,
        }}
      >
        <div style={{ padding: '0 8px 24px' }}>
          <Link to="/" style={{ textDecoration: 'none' }}>
            <ZekraLogo size={32} badge="للمريض والعائلة" />
          </Link>
        </div>

        {navItems.map((item) => {
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setTab(item.id)}
              style={{
                position: 'relative',
                display: 'flex',
                alignItems: 'center',
                gap: 12,
                padding: '12px 14px',
                borderRadius: 14,
                border: 'none',
                textAlign: 'right',
                fontSize: 15,
                fontWeight: active ? 700 : 500,
                background: 'transparent',
                color: active ? '#FFFFFF' : 'var(--ink-secondary)',
                cursor: 'pointer',
                transition: 'color 0.2s ease',
              }}
            >
              {active && (
                <motion.span
                  layoutId="patient-nav-pill"
                  transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                  style={{
                    position: 'absolute',
                    inset: 0,
                    borderRadius: 14,
                    background: 'linear-gradient(180deg, #3A93F7 0%, #1A7CF0 100%)',
                    boxShadow: '0 10px 22px -10px rgba(26,124,240,0.7)',
                    zIndex: 0,
                  }}
                />
              )}
              <span style={{ position: 'relative', zIndex: 1, display: 'flex', alignItems: 'center', gap: 12 }}>
                {item.icon}
                <span>{item.label}</span>
              </span>
            </button>
          );
        })}

        <div
          style={{
            marginTop: 'auto',
            display: 'flex',
            flexDirection: 'column',
            gap: 10,
            padding: '16px 8px 0',
            borderTop: '1px solid var(--border-soft)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <span
              style={{
                width: 40,
                height: 40,
                borderRadius: '50%',
                background: 'var(--primary-soft)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: 15,
                fontWeight: 900,
                color: 'var(--primary)',
                flexShrink: 0,
              }}
            >
              {isAr ? 'م' : 'M'}
            </span>
            <div>
              <div style={{ fontSize: 14, fontWeight: 700 }}>{mahmoud.name}</div>
              <div style={{ fontSize: 12, color: 'var(--ink-muted)' }}>{isAr ? 'ملف' : 'File'} #{mahmoud.fileNumber}</div>
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <LangToggle dropUp style={{ width: '100%' }} />
            <div style={{ display: 'flex', gap: 8 }}>
              <motion.button
                whileHover={{ y: -1 }}
                whileTap={{ scale: 0.96 }}
                onClick={toggleDarkMode}
                style={{
                  flex: 1,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 6,
                  padding: '8px 10px',
                  borderRadius: 12,
                  border: '1px solid var(--border)',
                  background: 'var(--surface-soft)',
                  color: 'var(--ink)',
                  fontSize: 12,
                  fontWeight: 700,
                  cursor: 'pointer',
                }}
              >
                <ThemeIcon darkMode={darkMode} size={14} />
                {darkMode ? (isAr ? 'فاتح' : 'Light') : (isAr ? 'داكن' : 'Dark')}
              </motion.button>
              <button
                onClick={() => {
                  logout();
                  navigate('/login');
                }}
                style={{
                  flex: 1,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 6,
                  padding: '8px 10px',
                  borderRadius: 12,
                  border: '1px solid var(--border)',
                  background: 'var(--surface-soft)',
                  color: '#EF4444',
                  fontSize: 12,
                  fontWeight: 700,
                  cursor: 'pointer',
                }}
              >
                <LogOut size={14} />
                {isAr ? 'خروج' : 'Logout'}
              </button>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main
        style={{
          flex: '999 1 560px',
          minWidth: 0,
          padding: '28px 32px 40px',
          display: 'flex',
          flexDirection: 'column',
          gap: 24,
        }}
      >
        {tab === 'overview' && (
          <>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 14 }}>
              <div>
                <h1 style={{ margin: 0, fontSize: 28, fontWeight: 900 }}>{isAr ? 'أهلاً يا حاج محمود ومنى' : 'Welcome, Mahmoud & Mona'}</h1>
                <span style={{ fontSize: 15, color: 'var(--ink-muted)' }}>
                  {isAr ? `الطبيب المعالج: د. سارة الشريف · آخر تسجيل: ${mahmoud.lastRecording}` : `Doctor: Dr. Sara El-Sherif · Last recording: ${mahmoud.lastRecording}`}
                </span>
              </div>
              <Link
                to="/try"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 8,
                  padding: '12px 22px',
                  borderRadius: 999,
                  background: 'linear-gradient(180deg, #3A93F7 0%, #1A7CF0 100%)',
                  color: '#FFFFFF',
                  textDecoration: 'none',
                  fontSize: 15,
                  fontWeight: 700,
                  boxShadow: '0 10px 24px -8px rgba(26,124,240,0.6)',
                }}
              >
                <Mic size={17} />
                {isAr ? 'سجّل صوتك اليوم' : 'Record Today\'s Voice'}
              </Link>
            </div>

            {/* KPIs */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 16 }}>
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                style={{
                  background: 'linear-gradient(160deg, #3A93F7 0%, #1A6FE0 100%)',
                  color: '#FFFFFF',
                  borderRadius: 22,
                  padding: 20,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 8,
                }}
              >
                <span style={{ fontSize: 14, color: '#DCEAFD' }}>{isAr ? 'الالتزام اليومي' : 'Daily Streak'}</span>
                <span style={{ fontSize: 36, fontWeight: 900, display: 'flex', alignItems: 'center', gap: 8 }}>
                  {mahmoud.streakDays} {isAr ? 'يوم' : 'days'} <Flame size={26} />
                </span>
                <span style={{ fontSize: 13, color: '#DCEAFD' }}>{isAr ? 'متتالية · برافو عليك' : 'In a row · Great job!'}</span>
              </motion.div>

              <div style={{ background: 'var(--surface)', border: '1px solid var(--border-soft)', borderRadius: 22, padding: 20, display: 'flex', flexDirection: 'column', gap: 8 }}>
                <span style={{ fontSize: 14, color: 'var(--ink-muted)' }}>{isAr ? 'الحالة العامة' : 'Overall Status'}</span>
                <div style={{ marginTop: 4 }}>
                  <StatusPill status="stable" />
                </div>
                <span style={{ fontSize: 13, color: 'var(--ink-muted)' }}>{isAr ? 'بمتابعة د. سارة الشريف' : 'Monitored by Dr. Sara'}</span>
              </div>

              <div style={{ background: 'var(--surface)', border: '1px solid var(--border-soft)', borderRadius: 22, padding: 20, display: 'flex', flexDirection: 'column', gap: 8 }}>
                <span style={{ fontSize: 14, color: 'var(--ink-muted)' }}>{isAr ? 'إجمالي التسجيلات' : 'Total Recordings'}</span>
                <span style={{ fontSize: 36, fontWeight: 900 }}>{mahmoud.recordings.length}</span>
                <span style={{ fontSize: 13, color: 'var(--ink-muted)' }}>{isAr ? 'تسجيل محفوظ' : 'Saved recordings'}</span>
              </div>
            </div>

            {/* Weekly Tracker & AI Summary */}
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 20 }}>
              <div style={{ flex: '1 1 360px', background: 'var(--surface)', border: '1px solid var(--border-soft)', borderRadius: 24, padding: 22, display: 'flex', flexDirection: 'column', gap: 16 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <h2 style={{ margin: 0, fontSize: 18, fontWeight: 700 }}>{isAr ? 'تسجيلات هذا الأسبوع' : 'This Week\'s Check-ins'}</h2>
                  <span style={{ fontSize: 13, color: 'var(--ink-muted)' }}>{isAr ? '6 من 7 أيام' : '6 of 7 days'}</span>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 8, textAlign: 'center', fontSize: 12, color: 'var(--ink-muted)' }}>
                  {WEEK_DAYS.map((d) => (
                    <div key={d.day} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
                      <span
                        style={{
                          width: 36,
                          height: 36,
                          borderRadius: '50%',
                          background: d.done ? '#1A7CF0' : 'var(--surface-muted)',
                          border: d.done ? 'none' : '1.5px dashed #A7B3C6',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          color: '#FFFFFF',
                        }}
                      >
                        {d.done && <Check size={15} strokeWidth={3} />}
                      </span>
                      {isAr ? d.day : d.dayEn}
                    </div>
                  ))}
                </div>
              </div>

              <div style={{ flex: '1 1 360px', background: 'var(--surface)', border: '1px solid var(--border-soft)', borderRadius: 24, padding: 22, display: 'flex', flexDirection: 'column', gap: 10 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <Sparkles size={19} color="#1A7CF0" />
                  <h2 style={{ margin: 0, fontSize: 18, fontWeight: 700 }}>{isAr ? 'ملخص VoxMind المطمئن' : 'VoxMind Weekly Reassurance'}</h2>
                </div>
                <p style={{ margin: 0, fontSize: 15, lineHeight: 1.8, color: 'var(--ink-secondary)' }}>
                  {isAr ? 'كلام الحاج محمود هذا الأسبوع قريب من معدله المعتاد. اتكلم عن الجنينة وزيارة أحفاده يوم الجمعة. د. سارة اطّلعت على التسجيلات وتتابع الحالة بانتظام.' : 'Mahmoud\'s speech this week is close to his usual baseline. Dr. Sara reviewed the recordings and continues regular monitoring.'}
                </p>
              </div>
            </div>
          </>
        )}

        {tab === 'recordings' && (
          <>
            <h1 style={{ margin: 0, fontSize: 28, fontWeight: 900 }}>{isAr ? 'تسجيلاتي' : 'My Recordings'} ({mahmoud.recordings.length})</h1>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              {mahmoud.recordings.map((rec) => {
                const isPlaying = playingId === rec.id;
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
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <div>
                        <div style={{ fontSize: 16, fontWeight: 700 }}>{rec.title}</div>
                        <div style={{ fontSize: 13, color: 'var(--ink-muted)' }}>«{rec.prompt}» · {rec.duration}</div>
                      </div>
                      <button
                        onClick={() => togglePlay(rec)}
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
                    <AnimatedWaveform playing={isPlaying} progress={isPlaying ? 0.65 : 0.25} height={26} />
                  </div>
                );
              })}
            </div>
          </>
        )}

        {tab === 'doctor' && (
          <>
            <div>
              <h1 style={{ margin: 0, fontSize: 28, fontWeight: 900 }}>{isAr ? 'التواصل مع د. سارة الشريف' : 'Chat with Dr. Sara El-Sherif'}</h1>
              <span style={{ fontSize: 14, color: 'var(--ink-muted)' }}>{isAr ? 'قناة مباشرة لإرسال ملاحظات العائلة اليومية' : 'Direct channel for daily family observations'}</span>
            </div>
            <div style={{ background: 'var(--surface)', border: '1px solid var(--border-soft)', borderRadius: 24, padding: 22, display: 'flex', flexDirection: 'column', gap: 14, maxWidth: 720 }}>
              {familyMessages.map((m) => {
                const isFamily = m.sender === 'family';
                return (
                  <div
                    key={m.id}
                    style={{
                      alignSelf: isFamily ? 'flex-start' : 'flex-end',
                      maxWidth: '80%',
                      background: isFamily ? '#1A7CF0' : 'var(--surface-soft)',
                      color: isFamily ? '#FFFFFF' : 'var(--ink)',
                      border: isFamily ? 'none' : '1px solid var(--border)',
                      borderRadius: 18,
                      padding: '12px 16px',
                      fontSize: 15,
                      lineHeight: 1.7,
                    }}
                  >
                    <div style={{ fontSize: 12, opacity: 0.75, marginBottom: 4, fontWeight: 700 }}>
                      {m.author} · {m.time}
                    </div>
                    {m.text}
                  </div>
                );
              })}
              <form onSubmit={handleSendMsg} style={{ display: 'flex', gap: 10, marginTop: 8 }}>
                <input
                  value={draftMsg}
                  onChange={(e) => setDraftMsg(e.target.value)}
                  placeholder={isAr ? 'اكتب رسالتك لد. سارة…' : 'Write a message to Dr. Sara…'}
                  style={{ flex: 1, padding: '12px 16px', borderRadius: 999, border: '1px solid var(--border)', fontSize: 15 }}
                />
                <button
                  type="submit"
                  style={{
                    padding: '0 22px',
                    borderRadius: 999,
                    border: 'none',
                    background: '#1A7CF0',
                    color: '#FFFFFF',
                    fontWeight: 700,
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 6,
                    cursor: 'pointer',
                  }}
                >
                  <Send size={16} />
                  {isAr ? 'إرسال' : 'Send'}
                </button>
              </form>
            </div>
          </>
        )}

        {tab === 'settings' && (
          <>
            <h1 style={{ margin: 0, fontSize: 28, fontWeight: 900 }}>{isAr ? 'إعدادات حساب المريض والعائلة' : 'Patient & Family Settings'}</h1>
            <div style={{ maxWidth: 560, background: 'var(--surface)', border: '1px solid var(--border-soft)', borderRadius: 24, padding: 24, display: 'flex', flexDirection: 'column', gap: 18 }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                <span style={{ fontSize: 15, fontWeight: 700 }}>{isAr ? 'موعد التذكير اليومي' : 'Daily Reminder Time'}</span>
                <div style={{ display: 'flex', gap: 8 }}>
                  {['10:00 AM', '12:00 PM', '5:00 PM'].map((t) => (
                    <button
                      key={t}
                      onClick={() => {
                        setPatientReminderTime(t);
                        setSavedToast(true);
                        setTimeout(() => setSavedToast(false), 1800);
                      }}
                      style={{
                        flex: 1,
                        padding: 10,
                        borderRadius: 12,
                        border: patientReminderTime === t ? '2px solid #1A7CF0' : '1px solid var(--border)',
                        background: patientReminderTime === t ? 'var(--primary-soft)' : 'var(--surface)',
                        color: 'var(--ink)',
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
                <div>
                  <div style={{ fontSize: 15, fontWeight: 700 }}>{isAr ? 'نبّه العائلة لو فات يومين بدون تسجيل' : 'Alert family if 2 days missed'}</div>
                  <div style={{ fontSize: 13, color: 'var(--ink-muted)' }}>{isAr ? 'إشعار تلقائي لمنى' : 'Auto-notify Mona'}</div>
                </div>
                <button
                  onClick={() => setFamilyNotifyTwoDays(!familyNotifyTwoDays)}
                  style={{
                    width: 52,
                    height: 32,
                    borderRadius: 999,
                    border: 'none',
                    background: familyNotifyTwoDays ? '#1A7CF0' : '#CBD5E1',
                    position: 'relative',
                    cursor: 'pointer',
                  }}
                >
                  <span
                    style={{
                      position: 'absolute',
                      top: 3,
                      left: familyNotifyTwoDays ? 3 : 23,
                      width: 26,
                      height: 26,
                      borderRadius: '50%',
                      background: '#FFFFFF',
                      transition: 'left 0.2s',
                    }}
                  />
                </button>
              </div>

              {savedToast && (
                <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, color: 'var(--ok-ink)', fontSize: 14, fontWeight: 700 }}>
                  <CheckCircle2 size={16} />
                  {isAr ? 'تم حفظ التعديلات' : 'Changes saved'}
                </div>
              )}
            </div>
          </>
        )}
      </main>
    </div>
  );
}
