import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Bell,
  Check,
  Sparkles,
  TrendingUp,
  MessageSquare,
  User,
  Send,
  ShieldCheck,
  Phone,
  Settings,
  X,
} from 'lucide-react';
import AppSwitcherBar from '../components/AppSwitcherBar';
import { useZekra } from '../context/ZekraContext';

const WEEK_DAYS = [
  { day: 'سبت', dayEn: 'Sat', done: true, note: 'تسجيل 1:15 د · حديث عن زيارة العيلة', noteEn: '1:15 min · Talked about family visit' },
  { day: 'أحد', dayEn: 'Sun', done: true, note: 'تسجيل 0:58 د · حالة مستقرة', noteEn: '0:58 min · Stable status' },
  { day: 'اثن', dayEn: 'Mon', done: true, note: 'تسجيل 1:08 د · حديث عن الملوخية', noteEn: '1:08 min · Shared favorite recipe' },
  { day: 'ثلا', dayEn: 'Tue', done: false, note: 'لم يسجّل في هذا اليوم', noteEn: 'No recording on this day' },
  { day: 'أرب', dayEn: 'Wed', done: true, note: 'تسجيل 1:10 د · حالة مستقرة', noteEn: '1:10 min · Stable status' },
  { day: 'خمي', dayEn: 'Thu', done: true, note: 'تسجيل 1:02 د · حالة مستقرة', noteEn: '1:02 min · Stable status' },
  { day: 'جمع', dayEn: 'Fri', done: true, today: true, note: 'تسجيل اليوم · وصل لد. سارة', noteEn: 'Today’s recording · Sent to Dr. Sara' },
];

export default function FamilyApp() {
  const {
    patients,
    familyMessages,
    sendFamilyMessage,
    markFamilyMessagesRead,
    unreadFamilyForPatientCount,
    familyNotifyTwoDays,
    setFamilyNotifyTwoDays,
    patientReminderTime,
    setPatientReminderTime,
    darkMode,
    toggleDarkMode,
    isAr,
    toggleLang,
  } = useZekra();
  const mahmoud = patients.find((p) => p.id === 'mahmoud') || patients[0];

  const [tab, setTab] = useState('summary');
  const [selectedDay, setSelectedDay] = useState(WEEK_DAYS[6]);
  const [notifOpen, setNotifOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [draftMsg, setDraftMsg] = useState('');

  useEffect(() => {
    if (tab === 'doctor' && unreadFamilyForPatientCount > 0) {
      markFamilyMessagesRead('family', 'mahmoud');
    }
  }, [tab, unreadFamilyForPatientCount, markFamilyMessagesRead]);

  const handleSend = (e) => {
    e.preventDefault();
    if (!draftMsg.trim()) return;
    sendFamilyMessage(draftMsg, 'family', 'mahmoud');
    setDraftMsg('');
  };

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg-mobile-outer)', display: 'flex', flexDirection: 'column' }}>
      <AppSwitcherBar />
      <div
        className="family-phone-wrap"
        style={{
          flex: 1,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '20px 12px',
        }}
      >
        <div
          className="family-phone-frame"
          dir={isAr ? 'rtl' : 'ltr'}
          style={{
            width: 390,
            maxWidth: '100%',
            height: 820,
            maxHeight: 'calc(100vh - 90px)',
            background: 'var(--bg-landing)',
            borderRadius: 42,
            boxShadow: '0 32px 70px -24px rgba(14,23,38,0.35), 0 0 0 8px #121A2A',
            display: 'flex',
            flexDirection: 'column',
            overflow: 'hidden',
            position: 'relative',
          }}
        >
          {/* Header */}
          <div
            style={{
              padding: '36px 20px 10px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}
          >
            <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              <span style={{ fontSize: 14, color: 'var(--ink-muted)' }}>{isAr ? 'أهلاً منى' : 'Welcome, Mona'}</span>
              <h1 style={{ margin: 0, fontSize: 24, fontWeight: 900 }}>
                {tab === 'summary'
                  ? isAr ? 'بابا هذا الأسبوع' : 'Dad This Week'
                  : tab === 'doctor'
                  ? isAr ? 'التواصل مع الطبيب' : 'Doctor Chat'
                  : isAr ? 'حساب العائلة' : 'Family Account'}
              </h1>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <button
                onClick={() => setSettingsOpen(true)}
                aria-label={isAr ? 'الإعدادات' : 'Settings'}
                style={{
                  width: 44,
                  height: 44,
                  borderRadius: '50%',
                  border: '1px solid var(--border)',
                  background: 'var(--surface)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer',
                }}
              >
                <Settings size={19} color="var(--ink)" />
              </button>
              <button
                onClick={() => setNotifOpen((o) => !o)}
                aria-label={isAr ? 'الإشعارات' : 'Notifications'}
                style={{
                  position: 'relative',
                  width: 44,
                  height: 44,
                  borderRadius: '50%',
                  border: '1px solid var(--border)',
                  background: 'var(--surface)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer',
                }}
              >
                <Bell size={19} color="var(--ink)" />
                <span
                  style={{
                    position: 'absolute',
                    top: 10,
                    right: 11,
                    width: 8,
                    height: 8,
                    borderRadius: '50%',
                    background: '#1A7CF0',
                  }}
                />
              </button>
            </div>
          </div>

          {/* Notifications dropdown */}
          <AnimatePresence>
            {notifOpen && (
              <motion.div
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                style={{
                  position: 'absolute',
                  top: 90,
                  left: 20,
                  right: 20,
                  background: 'var(--surface)',
                  border: '1px solid var(--border)',
                  borderRadius: 20,
                  padding: 16,
                  boxShadow: '0 20px 40px -16px rgba(14,23,38,0.25)',
                  zIndex: 20,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 10,
                }}
              >
                <div style={{ fontSize: 14, fontWeight: 700 }}>{isAr ? 'آخر الإشعارات' : 'Recent Notifications'}</div>
                <div style={{ fontSize: 13, color: 'var(--ink-secondary)', background: 'var(--bg-landing)', padding: 10, borderRadius: 12 }}>
                  {isAr ? `تم استلام تسجيل الحاج محمود اليوم (${mahmoud.lastRecording}).` : `Mahmoud\'s recording received today.`}
                </div>
                <div style={{ fontSize: 13, color: 'var(--ink-secondary)', background: 'var(--bg-landing)', padding: 10, borderRadius: 12 }}>
                  {isAr ? 'د. سارة الشريف أرسلت لك رسالة جديدة.' : 'Dr. Sara El-Sherif sent you a new message.'}
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Content */}
          <div
            style={{
              flex: 1,
              overflowY: 'auto',
              padding: '6px 20px 16px',
              display: 'flex',
              flexDirection: 'column',
              gap: 14,
            }}
          >
            <AnimatePresence mode="wait">
              {tab === 'summary' && (
                <motion.div
                  key="summary"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  style={{ display: 'flex', flexDirection: 'column', gap: 14 }}
                >
                  {/* Blue status card */}
                  <div
                    style={{
                      background: 'linear-gradient(160deg, #3A93F7 0%, #1A6FE0 100%)',
                      color: '#FFFFFF',
                      borderRadius: 26,
                      padding: 20,
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 14,
                      boxShadow: '0 20px 40px -18px rgba(26,124,240,0.7)',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                      <span
                        style={{
                          width: 50,
                          height: 50,
                          borderRadius: '50%',
                          background: 'rgba(255,255,255,0.22)',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontSize: 18,
                          fontWeight: 900,
                        }}
                      >
                        {isAr ? 'م' : 'M'}
                      </span>
                      <div style={{ display: 'flex', flexDirection: 'column' }}>
                        <span style={{ fontSize: 18, fontWeight: 700 }}>{mahmoud.name}</span>
                        <span style={{ fontSize: 13, color: '#DCEAFD' }}>
                          {isAr ? 'آخر تسجيل:' : 'Last recording:'} {mahmoud.lastRecording}
                        </span>
                      </div>
                    </div>

                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        background: 'rgba(255,255,255,0.16)',
                        borderRadius: 18,
                        padding: '14px 16px',
                      }}
                    >
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                        <span style={{ fontSize: 13, color: '#DCEAFD' }}>{isAr ? 'الحالة العامة' : 'Overall Status'}</span>
                        <span style={{ fontSize: 22, fontWeight: 900 }}>{isAr ? 'مستقر' : 'Stable'}</span>
                      </div>
                      <svg width="120" height="40" viewBox="0 0 120 40" aria-hidden="true">
                        <motion.path
                          initial={{ pathLength: 0 }}
                          animate={{ pathLength: 1 }}
                          transition={{ duration: 0.9 }}
                          d="M0 24 L15 20 L30 23 L45 17 L60 20 L75 15 L90 18 L105 13 L120 15"
                          fill="none"
                          stroke="#FFFFFF"
                          strokeWidth="2.5"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    </div>
                  </div>

                  {/* Weekly streak */}
                  <div
                    style={{
                      background: 'var(--surface)',
                      border: '1px solid var(--border)',
                      borderRadius: 22,
                      padding: 18,
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 12,
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ fontSize: 16, fontWeight: 700 }}>{isAr ? 'التسجيلات' : 'Check-ins'}</span>
                      <span style={{ fontSize: 13, color: 'var(--ink-muted)' }}>{isAr ? '6 من 7 أيام' : '6 of 7 days'}</span>
                    </div>
                    <div
                      style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(7, minmax(0, 1fr))',
                        gap: 6,
                        textAlign: 'center',
                        fontSize: 12,
                        color: 'var(--ink-muted)',
                      }}
                    >
                      {WEEK_DAYS.map((d) => {
                        const isSelected = selectedDay.day === d.day;
                        return (
                          <button
                            key={d.day}
                            onClick={() => setSelectedDay(d)}
                            style={{
                              border: 'none',
                              background: 'transparent',
                              padding: 0,
                              display: 'flex',
                              flexDirection: 'column',
                              gap: 6,
                              alignItems: 'center',
                              cursor: 'pointer',
                              color: isSelected ? 'var(--ink)' : 'var(--ink-muted)',
                              fontWeight: isSelected ? 700 : 400,
                            }}
                          >
                            <span
                              style={{
                                width: 34,
                                height: 34,
                                borderRadius: '50%',
                                background: d.done ? '#1A7CF0' : 'var(--surface-muted)',
                                border: d.done ? 'none' : '1.5px dashed #A7B3C6',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                color: '#FFFFFF',
                                boxShadow: isSelected
                                  ? '0 0 0 4px rgba(26,124,240,0.2)'
                                  : 'none',
                              }}
                            >
                              {d.done && <Check size={14} strokeWidth={3} />}
                            </span>
                            {isAr ? d.day : d.dayEn}
                          </button>
                        );
                      })}
                    </div>
                    <div
                      style={{
                        fontSize: 13,
                        color: 'var(--ink-secondary)',
                        background: 'var(--bg-landing)',
                        borderRadius: 12,
                        padding: '8px 12px',
                      }}
                    >
                      <strong>{isAr ? selectedDay.day : selectedDay.dayEn}:</strong>{' '}
                      {isAr ? selectedDay.note : selectedDay.noteEn}
                    </div>
                  </div>

                  {/* AI summary */}
                  <div
                    style={{
                      background: 'var(--surface)',
                      border: '1px solid var(--border)',
                      borderRadius: 22,
                      padding: 18,
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 10,
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <Sparkles size={18} color="#1A7CF0" />
                      <span style={{ fontSize: 16, fontWeight: 700 }}>{isAr ? 'ملخص VoxMind' : 'VoxMind Summary'}</span>
                    </div>
                    <p style={{ margin: 0, fontSize: 15, lineHeight: 1.75, color: 'var(--ink-secondary)' }}>
                      {isAr ? 'كلام بابا هذا الأسبوع قريب من معدله المعتاد. اتكلم كتير عن الجنينة وزيارة أحفاده يوم الجمعة. لا يوجد ما يستدعي القلق.' : 'Dad\'s speech this week is close to his usual baseline. He talked happily about the garden and Friday\'s family visit. No concerns.'}
                    </p>
                  </div>

                  {/* Alert toggle */}
                  <div
                    style={{
                      background: 'var(--surface)',
                      border: '1px solid var(--border)',
                      borderRadius: 22,
                      padding: '16px 18px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: 12,
                    }}
                  >
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                      <span style={{ fontSize: 16, fontWeight: 700 }}>{isAr ? 'نبّهني لو فات يومين' : 'Alert me if 2 days missed'}</span>
                      <span style={{ fontSize: 13, color: 'var(--ink-muted)' }}>{isAr ? 'بدون تسجيل' : 'Without recording'}</span>
                    </div>
                    <button
                      onClick={() => setFamilyNotifyTwoDays(!familyNotifyTwoDays)}
                      aria-label="تفعيل التنبيه"
                      aria-pressed={familyNotifyTwoDays}
                      style={{
                        width: 52,
                        height: 32,
                        borderRadius: 999,
                        border: 'none',
                        background: familyNotifyTwoDays ? '#1A7CF0' : '#CBD5E1',
                        position: 'relative',
                        flexShrink: 0,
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
                          background: 'var(--surface)',
                          transition: 'left 0.2s ease',
                        }}
                      />
                    </button>
                  </div>
                </motion.div>
              )}

              {tab === 'doctor' && (
                <motion.div
                  key="doctor"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  style={{ display: 'flex', flexDirection: 'column', gap: 12, flex: 1 }}
                >
                  <div
                    style={{
                      background: 'var(--surface)',
                      border: '1px solid var(--border)',
                      borderRadius: 20,
                      padding: 14,
                      display: 'flex',
                      alignItems: 'center',
                      gap: 12,
                    }}
                  >
                    <span
                      style={{
                        width: 44,
                        height: 44,
                        borderRadius: '50%',
                        background: 'linear-gradient(160deg, #CFE5FD, #9CCBFB)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontWeight: 900,
                        color: '#0B5BC4',
                      }}
                    >
                      {isAr ? 'د.س' : 'DS'}
                    </span>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: 16, fontWeight: 700 }}>{isAr ? 'د. سارة الشريف' : 'Dr. Sara El-Sherif'}</div>
                      <div style={{ fontSize: 12, color: '#13865A', fontWeight: 700 }}>
                        {isAr ? 'استشاري مخ وأعصاب · متصلة' : 'Neurology Consultant · Online'}
                      </div>
                    </div>
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: 10, flex: 1 }}>
                    {familyMessages.map((m) => {
                      const isFamily = m.sender === 'family';
                      return (
                        <div
                          key={m.id}
                          style={{
                            alignSelf: isFamily ? 'flex-start' : 'flex-end',
                            maxWidth: '88%',
                            background: isFamily ? '#1A7CF0' : 'var(--surface)',
                            color: isFamily ? '#FFFFFF' : 'var(--ink)',
                            border: isFamily ? 'none' : '1px solid var(--border)',
                            borderRadius: 18,
                            padding: '12px 14px',
                            fontSize: 14,
                            lineHeight: 1.65,
                          }}
                        >
                          <div
                            style={{
                              fontSize: 11,
                              opacity: 0.75,
                              marginBottom: 4,
                              fontWeight: 700,
                            }}
                          >
                            {m.author} · {m.time}
                          </div>
                          {m.text}
                        </div>
                      );
                    })}
                  </div>

                  <form onSubmit={handleSend} style={{ display: 'flex', gap: 8, marginTop: 8 }}>
                    <input
                      value={draftMsg}
                      onChange={(e) => setDraftMsg(e.target.value)}
                      placeholder={isAr ? 'اكتبي ملاحظتك لد. سارة…' : 'Write a note to Dr. Sara…'}
                      style={{
                        flex: 1,
                        padding: '12px 14px',
                        borderRadius: 999,
                        border: '1px solid var(--border)',
                        background: 'var(--surface)',
                        fontSize: 14,
                        outline: 'none',
                      }}
                    />
                    <button
                      type="submit"
                      aria-label="إرسال"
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
                      <Send size={18} />
                    </button>
                  </form>
                </motion.div>
              )}

              {tab === 'account' && (
                <motion.div
                  key="account"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  style={{ display: 'flex', flexDirection: 'column', gap: 12 }}
                >
                  <div
                    style={{
                      background: 'var(--surface)',
                      border: '1px solid var(--border)',
                      borderRadius: 22,
                      padding: 18,
                      display: 'flex',
                      alignItems: 'center',
                      gap: 14,
                    }}
                  >
                    <span
                      style={{
                        width: 54,
                        height: 54,
                        borderRadius: '50%',
                        background: 'var(--primary-soft)',
                        color: 'var(--primary-dark)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: 20,
                        fontWeight: 900,
                      }}
                    >
                      {isAr ? 'م' : 'M'}
                    </span>
                    <div>
                      <div style={{ fontSize: 18, fontWeight: 700 }}>{isAr ? 'منى محمود عبد الحميد' : 'Mona Mahmoud Abdel Hamid'}</div>
                      <div style={{ fontSize: 13, color: 'var(--ink-muted)' }}>
                        {isAr ? 'مرافق معتمد · ملف' : 'Authorized Caregiver · File'} #{mahmoud.fileNumber}
                      </div>
                    </div>
                  </div>

                  <div
                    style={{
                      background: 'var(--surface)',
                      border: '1px solid var(--border)',
                      borderRadius: 22,
                      padding: 18,
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 12,
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10, fontWeight: 700 }}>
                      <ShieldCheck size={20} color="#13865A" />
                      {isAr ? 'صلاحيات الخصوصية' : 'Privacy Permissions'}
                    </div>
                    <p style={{ margin: 0, fontSize: 14, color: 'var(--ink-muted)', lineHeight: 1.7 }}>
                      {isAr
                        ? 'تظهر لك الملخصات الأسبوعية وحالة الالتزام بموافقة المريض ود. سارة الشريف.'
                        : 'Weekly summaries and adherence are visible with patient and Dr. Sara El-Sherif’s consent.'}
                    </p>
                  </div>

                  <div
                    style={{
                      background: 'var(--surface)',
                      border: '1px solid var(--border)',
                      borderRadius: 22,
                      padding: 18,
                      display: 'flex',
                      alignItems: 'center',
                      gap: 12,
                    }}
                  >
                    <Phone size={20} color="#1A7CF0" />
                    <div>
                      <div style={{ fontSize: 15, fontWeight: 700 }}>
                        {isAr ? 'عيادة د. سارة الشريف' : 'Dr. Sara El-Sherif’s Clinic'}
                      </div>
                      <div style={{ fontSize: 13, color: 'var(--ink-muted)' }}>02-2735-9100</div>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Family Settings Drawer */}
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
                  zIndex: 30,
                }}
              >
                <motion.div
                  initial={{ y: 280 }}
                  animate={{ y: 0 }}
                  exit={{ y: 280 }}
                  onClick={(e) => e.stopPropagation()}
                  style={{
                    width: '100%',
                    background: 'var(--surface)',
                    borderRadius: '28px 28px 0 0',
                    padding: 24,
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 16,
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <h3 style={{ margin: 0, fontSize: 20, fontWeight: 900 }}>
                      {isAr ? 'الإعدادات' : 'Settings'}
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
                    <span style={{ fontSize: 14, fontWeight: 700 }}>
                      {isAr ? 'موعد التذكير اليومي للمريض' : 'Patient Daily Reminder'}
                    </span>
                    <div style={{ display: 'flex', gap: 8 }}>
                      {['10:00 AM', '12:00 PM', '5:00 PM'].map((t) => (
                        <button
                          key={t}
                          onClick={() => setPatientReminderTime(t)}
                          style={{
                            flex: 1,
                            padding: 9,
                            borderRadius: 12,
                            border: patientReminderTime === t ? '2px solid #1A7CF0' : '1px solid var(--border)',
                            background: patientReminderTime === t ? 'var(--primary-soft)' : 'var(--surface)',
                            color: 'var(--ink)',
                            fontSize: 12,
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
                    <span style={{ fontSize: 15, fontWeight: 700 }}>
                      {isAr ? 'تنبيه لو فات يومين' : 'Alert if 2 days missed'}
                    </span>
                    <button
                      onClick={() => setFamilyNotifyTwoDays(!familyNotifyTwoDays)}
                      style={{
                        width: 50,
                        height: 30,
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
                          width: 24,
                          height: 24,
                          borderRadius: '50%',
                          background: '#FFFFFF',
                          transition: 'left 0.2s',
                        }}
                      />
                    </button>
                  </div>

                  <div style={{ display: 'flex', gap: 8 }}>
                    <button
                      onClick={toggleDarkMode}
                      style={{
                        flex: 1,
                        padding: 10,
                        borderRadius: 12,
                        border: '1px solid var(--border)',
                        background: 'var(--surface-soft)',
                        color: 'var(--ink)',
                        fontWeight: 700,
                        fontSize: 13,
                        cursor: 'pointer',
                      }}
                    >
                      {darkMode ? (isAr ? 'الوضع الفاتح' : 'Light Mode') : (isAr ? 'الوضع الداكن' : 'Dark Mode')}
                    </button>
                    <button
                      onClick={toggleLang}
                      style={{
                        flex: 1,
                        padding: 10,
                        borderRadius: 12,
                        border: '1px solid var(--border)',
                        background: 'var(--surface-soft)',
                        color: 'var(--ink)',
                        fontWeight: 700,
                        fontSize: 13,
                        cursor: 'pointer',
                      }}
                    >
                      {isAr ? 'English' : 'العربية'}
                    </button>
                  </div>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Bottom Nav */}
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
              { id: 'summary', label: isAr ? 'الملخص' : 'Summary', icon: <TrendingUp size={22} /> },
              { id: 'doctor', label: isAr ? 'الطبيب' : 'Doctor', icon: <MessageSquare size={22} /> },
              { id: 'account', label: isAr ? 'حسابي' : 'Account', icon: <User size={22} /> },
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
                    minHeight: 50,
                    justifyContent: 'center',
                    color: active ? '#1A7CF0' : 'var(--ink-muted)',
                    fontSize: 13,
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
        </div>
      </div>
    </div>
  );
}
