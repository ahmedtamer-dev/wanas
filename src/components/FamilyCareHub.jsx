import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Check,
  Sparkles,
  MessageSquare,
  Users,
  Send,
  ShieldCheck,
  Phone,
  Bell,
  Plus,
  Trash2,
  Stethoscope,
  ArrowLeft,
  ArrowRight,
  X,
} from 'lucide-react';
import { useZekra } from '../context/ZekraContext';

const FAMILY_WEEK_DAYS = [
  { day: 'سبت', dayEn: 'Sat', done: true, note: 'تسجيل منتظم · حديث هادئ مع العائلة', noteEn: 'Regular check-in · Calm chat with family' },
  { day: 'أحد', dayEn: 'Sun', done: true, note: 'تسجيل الصباح · حالة مستقرة', noteEn: 'Morning recording · Stable baseline' },
  { day: 'اثن', dayEn: 'Mon', done: true, note: 'تحدّث عن وجبته المفضلة بوضوح', noteEn: 'Described favorite dish clearly' },
  { day: 'ثلا', dayEn: 'Tue', done: false, note: 'لم يسجّل في هذا اليوم', noteEn: 'No recording on this day' },
  { day: 'أرب', dayEn: 'Wed', done: true, note: 'طلاقة مستقرة · مزاج جيد', noteEn: 'Steady fluency · Good mood' },
  { day: 'خمي', dayEn: 'Thu', done: true, note: 'إيقاع حديث مطمئن', noteEn: 'Reassuring speech cadence' },
  { day: 'جمع', dayEn: 'Fri', done: true, today: true, note: 'اليوم · بانتظار أو مراجعة د. سارة', noteEn: 'Today · Synced with Dr. Sara' },
];

export default function FamilyCareHub({ compactChatOnly = false }) {
  const {
    patients,
    familyMessages,
    sendFamilyMessage,
    markFamilyMessagesRead,
    familyMembers,
    addFamilyMember,
    removeFamilyMember,
    toggleFamilyMemberAlerts,
    familyNotifyTwoDays,
    setFamilyNotifyTwoDays,
    isAr,
  } = useZekra();

  const mahmoud = patients.find((p) => p.id === 'mahmoud') || patients[0];
  const [selectedDay, setSelectedDay] = useState(FAMILY_WEEK_DAYS[6]);
  const [senderMemberId, setSenderMemberId] = useState(familyMembers[0]?.id || 'fam-mona');
  const [draftMsg, setDraftMsg] = useState('');
  const [addFormOpen, setAddFormOpen] = useState(false);
  const [newMember, setNewMember] = useState({ name: '', relation: '', phone: '' });

  const chatScrollRef = useRef(null);

  const activeSender =
    familyMembers.find((m) => m.id === senderMemberId) || familyMembers[0];

  useEffect(() => {
    markFamilyMessagesRead('family', 'mahmoud');
  }, [familyMessages.length, markFamilyMessagesRead]);

  useEffect(() => {
    if (chatScrollRef.current) {
      chatScrollRef.current.scrollTop = chatScrollRef.current.scrollHeight;
    }
  }, [familyMessages.length]);

  const quickNotes = isAr
    ? [
        'نسي أسماء بعض الأدوات اليوم لكنه متفاعل جيداً.',
        'حالته المعنوية ممتازة وأكمل التسجيل الصباحي بسهولة.',
        'هل تنصحين بأي تمارين ذاكرة إضافية هذا الأسبوع؟',
      ]
    : [
        'He hesitated on a few object names today, otherwise very engaged.',
        'Mood is bright and he completed today’s morning recording easily.',
        'Do you recommend any extra memory exercises for this week?',
      ];

  const handleSend = (e) => {
    e.preventDefault();
    if (!draftMsg.trim()) return;
    const authorLabel = activeSender
      ? `${activeSender.name} (${activeSender.relation.split('·')[0].trim()})`
      : isAr
      ? 'منى (المرافق)'
      : 'Mona (Caregiver)';
    sendFamilyMessage(draftMsg, 'family', mahmoud.id, authorLabel);
    setDraftMsg('');
  };

  const handleAddMember = (e) => {
    e.preventDefault();
    if (!newMember.name.trim()) return;
    const created = addFamilyMember({
      patientId: mahmoud.id,
      name: newMember.name,
      relation: newMember.relation || (isAr ? 'أحد أفراد العائلة' : 'Family Member'),
      phone: newMember.phone,
      receiveAlerts: true,
    });
    if (created) setSenderMemberId(created.id);
    setNewMember({ name: '', relation: '', phone: '' });
    setAddFormOpen(false);
  };

  const chatPanel = (
    <div
      style={{
        flex: '1.35 1 380px',
        minWidth: 0,
        background: 'var(--surface)',
        border: '1px solid var(--border-soft)',
        borderRadius: 26,
        padding: 'clamp(18px, 3vw, 24px)',
        display: 'flex',
        flexDirection: 'column',
        gap: 14,
      }}
    >
      {/* Doctor Online Header */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: 12,
          paddingBottom: 14,
          borderBottom: '1px solid var(--border-soft)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <span
            style={{
              width: 46,
              height: 46,
              borderRadius: 15,
              background: 'linear-gradient(135deg, #3A93F7 0%, #1A7CF0 100%)',
              color: '#FFFFFF',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 8px 18px -8px rgba(26,124,240,0.6)',
              flexShrink: 0,
            }}
          >
            <Stethoscope size={22} />
          </span>
          <div>
            <div style={{ fontSize: 16.5, fontWeight: 800 }}>
              {isAr ? 'د. سارة الشريف' : 'Dr. Sara El-Sherif'}
            </div>
            <div style={{ fontSize: 12.5, color: 'var(--ok-ink)', fontWeight: 700, display: 'flex', alignItems: 'center', gap: 6 }}>
              <span style={{ width: 7, height: 7, borderRadius: '50%', background: '#13865A' }} />
              {isAr ? 'متصلة بلوحة الطبيب · مزامنة فورية' : 'Connected to Doctor Dashboard · Live Sync'}
            </div>
          </div>
        </div>

        <a
          href="tel:0227359100"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 6,
            padding: '7px 13px',
            borderRadius: 999,
            border: '1px solid var(--border)',
            background: 'var(--surface-soft)',
            color: 'var(--ink)',
            fontSize: 12.5,
            fontWeight: 700,
            textDecoration: 'none',
          }}
        >
          <Phone size={13} color="#1A7CF0" />
          02-2735-9100
        </a>
      </div>

      {/* Active Family Sender Switcher */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
        <span style={{ fontSize: 12.5, fontWeight: 700, color: 'var(--ink-muted)' }}>
          {isAr ? 'إرسال بصفتك:' : 'Send as:'}
        </span>
        {familyMembers.map((mem) => {
          const isCurrent = (activeSender?.id || '') === mem.id;
          return (
            <button
              key={mem.id}
              type="button"
              onClick={() => setSenderMemberId(mem.id)}
              style={{
                border: isCurrent ? '1px solid #1A7CF0' : '1px solid var(--border)',
                background: isCurrent ? 'var(--primary-soft)' : 'var(--surface-soft)',
                color: isCurrent ? '#1A7CF0' : 'var(--ink-secondary)',
                borderRadius: 999,
                padding: '4px 12px',
                fontSize: 12.5,
                fontWeight: 700,
                cursor: 'pointer',
              }}
            >
              {mem.name}
            </button>
          );
        })}
      </div>

      {/* Chat Thread */}
      <div
        ref={chatScrollRef}
        style={{
          display: 'flex',
          flexDirection: 'column',
          gap: 10,
          minHeight: 240,
          maxHeight: 380,
          overflowY: 'auto',
          padding: '6px 4px',
        }}
      >
        {familyMessages.map((m) => {
          const isFamily = m.sender === 'family';
          return (
            <div
              key={m.id}
              style={{
                alignSelf: isFamily ? 'flex-start' : 'flex-end',
                maxWidth: '84%',
                background: isFamily
                  ? 'linear-gradient(160deg, #3A93F7 0%, #1A7CF0 100%)'
                  : 'var(--surface-soft)',
                color: isFamily ? '#FFFFFF' : 'var(--ink)',
                border: isFamily ? 'none' : '1px solid var(--border)',
                borderRadius: 18,
                padding: '11px 15px',
                fontSize: 14.5,
                lineHeight: 1.7,
                boxShadow: isFamily ? '0 8px 18px -12px rgba(26,124,240,0.65)' : 'none',
              }}
            >
              <div style={{ fontSize: 11.5, opacity: 0.78, marginBottom: 4, fontWeight: 700 }}>
                {m.author} · {m.time}
              </div>
              {m.text}
            </div>
          );
        })}
      </div>

      {/* Quick Family Observation Chips */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
        {quickNotes.map((note) => (
          <button
            key={note}
            type="button"
            onClick={() => setDraftMsg(note)}
            style={{
              border: '1px solid rgba(26,124,240,0.22)',
              background: 'var(--primary-soft)',
              color: '#1A7CF0',
              borderRadius: 999,
              padding: '5px 11px',
              fontSize: 12,
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            + {note}
          </button>
        ))}
      </div>

      {/* Message Form */}
      <form onSubmit={handleSend} style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
        <input
          value={draftMsg}
          onChange={(e) => setDraftMsg(e.target.value)}
          placeholder={
            isAr
              ? `اكتب ملاحظة أو استفسار لد. سارة باسم ${activeSender?.name || 'العائلة'}…`
              : `Write a family note to Dr. Sara as ${activeSender?.name || 'Caregiver'}…`
          }
          style={{
            flex: '1 1 220px',
            minWidth: 0,
            padding: '12px 16px',
            borderRadius: 999,
            border: '1px solid var(--border)',
            background: 'var(--surface-soft)',
            fontSize: 14.5,
            outline: 'none',
          }}
        />
        <button
          type="submit"
          style={{
            padding: '12px 22px',
            borderRadius: 999,
            border: 'none',
            background: 'linear-gradient(180deg, #3A93F7 0%, #1A7CF0 100%)',
            boxShadow: '0 8px 20px -10px rgba(26,124,240,0.65)',
            color: '#FFFFFF',
            fontWeight: 700,
            display: 'inline-flex',
            alignItems: 'center',
            gap: 6,
            cursor: 'pointer',
          }}
        >
          <Send size={16} />
          {isAr ? 'إرسال للطبيب' : 'Send to Doctor'}
        </button>
      </form>
    </div>
  );

  if (compactChatOnly) {
    return chatPanel;
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 14 }}>
        <div>
          <h1 style={{ margin: 0, fontSize: 28, fontWeight: 900 }}>
            {isAr ? 'قسم العائلة والمرافقين' : 'Family & Caregiver Hub'}
          </h1>
          <span style={{ fontSize: 14.5, color: 'var(--ink-muted)' }}>
            {isAr
              ? 'نفس تجربة تطبيق العائلة مرتبطة مباشرة بلوحة د. سارة لمتابعة حالة الحاج محمود يومياً'
              : 'Full Family App experience connected directly to Dr. Sara’s dashboard for daily follow-up'}
          </span>
        </div>

        <Link
          to="/family"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 8,
            padding: '10px 18px',
            borderRadius: 999,
            border: '1px solid var(--border)',
            background: 'var(--surface)',
            color: 'var(--ink)',
            fontSize: 13.5,
            fontWeight: 700,
            textDecoration: 'none',
          }}
        >
          <Users size={15} color="#1A7CF0" />
          <span>{isAr ? 'فتح تطبيق العائلة المستقل' : 'Open Standalone Family App'}</span>
          {isAr ? <ArrowLeft size={14} /> : <ArrowRight size={14} />}
        </Link>
      </div>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 20, alignItems: 'flex-start' }}>
        {/* Left Column: Family Summary + Check-in Calendar + Family Members */}
        <div style={{ flex: '1 1 320px', minWidth: 0, display: 'flex', flexDirection: 'column', gap: 16 }}>
          {/* Blue Status Summary Card (from FamilyApp) */}
          <div
            style={{
              background: 'linear-gradient(160deg, #3A93F7 0%, #1A6FE0 100%)',
              color: '#FFFFFF',
              borderRadius: 26,
              padding: 22,
              display: 'flex',
              flexDirection: 'column',
              gap: 14,
              boxShadow: '0 20px 40px -20px rgba(26,124,240,0.75)',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <span
                style={{
                  width: 48,
                  height: 48,
                  borderRadius: '50%',
                  background: 'rgba(255,255,255,0.22)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: 18,
                  fontWeight: 900,
                  flexShrink: 0,
                }}
              >
                {mahmoud.initial}
              </span>
              <div style={{ display: 'flex', flexDirection: 'column' }}>
                <span style={{ fontSize: 18, fontWeight: 800 }}>{mahmoud.name}</span>
                <span style={{ fontSize: 13, color: '#DCEAFD' }}>
                  {isAr ? `ملف #${mahmoud.fileNumber} · المرافق: ${mahmoud.companion}` : `File #${mahmoud.fileNumber} · Caregiver: ${mahmoud.companion}`}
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
                <span style={{ fontSize: 12.5, color: '#DCEAFD' }}>{isAr ? 'ملخص العائلة هذا الأسبوع' : 'Family Weekly Status'}</span>
                <span style={{ fontSize: 21, fontWeight: 900 }}>{isAr ? 'مستقر ومطمئن' : 'Stable & Steady'}</span>
              </div>
              <svg width="110" height="36" viewBox="0 0 120 40" aria-hidden="true">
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

          {/* Interactive Family Day Tracker */}
          <div
            style={{
              background: 'var(--surface)',
              border: '1px solid var(--border-soft)',
              borderRadius: 24,
              padding: 18,
              display: 'flex',
              flexDirection: 'column',
              gap: 12,
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: 16, fontWeight: 800 }}>{isAr ? 'متابعة الالتزام الأسبوعي' : 'Weekly Family Check-ins'}</span>
              <span style={{ fontSize: 12.5, color: 'var(--ink-muted)' }}>{isAr ? '6 من 7 أيام' : '6 of 7 days'}</span>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, minmax(0, 1fr))', gap: 4, textAlign: 'center', fontSize: 11.5 }}>
              {FAMILY_WEEK_DAYS.map((d) => {
                const isSelected = selectedDay.day === d.day;
                return (
                  <button
                    key={d.day}
                    type="button"
                    onClick={() => setSelectedDay(d)}
                    style={{
                      border: 'none',
                      background: 'transparent',
                      padding: 0,
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 5,
                      alignItems: 'center',
                      cursor: 'pointer',
                      color: isSelected ? 'var(--ink)' : 'var(--ink-muted)',
                      fontWeight: isSelected ? 800 : 500,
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
                        boxShadow: isSelected ? '0 0 0 4px rgba(26,124,240,0.2)' : 'none',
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
                fontSize: 13.5,
                color: 'var(--ink-secondary)',
                background: 'var(--surface-soft)',
                border: '1px solid var(--border-soft)',
                borderRadius: 12,
                padding: '9px 12px',
              }}
            >
              <strong>{isAr ? selectedDay.day : selectedDay.dayEn}:</strong>{' '}
              {isAr ? selectedDay.note : selectedDay.noteEn}
            </div>

            {/* 2-day alert toggle */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 12,
                paddingTop: 10,
                borderTop: '1px solid var(--border-soft)',
              }}
            >
              <div>
                <div style={{ fontSize: 14, fontWeight: 700 }}>{isAr ? 'نبّه العائلة لو فات يومين' : 'Alert family if 2 days missed'}</div>
                <div style={{ fontSize: 12, color: 'var(--ink-muted)' }}>{isAr ? 'مفعّل على تطبيق العائلة' : 'Synced with Family App'}</div>
              </div>
              <button
                type="button"
                onClick={() => setFamilyNotifyTwoDays(!familyNotifyTwoDays)}
                aria-pressed={familyNotifyTwoDays}
                style={{
                  width: 50,
                  height: 30,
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
                    left: familyNotifyTwoDays ? 3 : 22,
                    width: 24,
                    height: 24,
                    borderRadius: '50%',
                    background: '#FFFFFF',
                    transition: 'left 0.2s ease',
                  }}
                />
              </button>
            </div>
          </div>

          {/* Care Circle & Add Relative */}
          <div
            style={{
              background: 'var(--surface)',
              border: '1px solid var(--border-soft)',
              borderRadius: 24,
              padding: 18,
              display: 'flex',
              flexDirection: 'column',
              gap: 12,
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <ShieldCheck size={18} color="#13865A" />
                <span style={{ fontSize: 16, fontWeight: 800 }}>{isAr ? 'أفراد العائلة المتصلون' : 'Connected Family Circle'}</span>
              </div>
              <button
                type="button"
                onClick={() => setAddFormOpen((v) => !v)}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 5,
                  padding: '6px 12px',
                  borderRadius: 999,
                  border: '1px solid var(--border)',
                  background: 'var(--surface-soft)',
                  color: '#1A7CF0',
                  fontSize: 12.5,
                  fontWeight: 700,
                  cursor: 'pointer',
                }}
              >
                {addFormOpen ? <X size={13} /> : <Plus size={13} />}
                {addFormOpen ? (isAr ? 'إلغاء' : 'Cancel') : isAr ? 'إضافة قريب' : 'Add Member'}
              </button>
            </div>

            <AnimatePresence>
              {addFormOpen && (
                <motion.form
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  onSubmit={handleAddMember}
                  style={{
                    overflow: 'hidden',
                    background: 'var(--surface-soft)',
                    border: '1px solid var(--border-soft)',
                    borderRadius: 16,
                    padding: 12,
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 8,
                  }}
                >
                  <input
                    required
                    value={newMember.name}
                    onChange={(e) => setNewMember({ ...newMember, name: e.target.value })}
                    placeholder={isAr ? 'الاسم (مثال: طارق محمود)' : 'Full name'}
                    style={{ border: '1px solid var(--border)', borderRadius: 10, padding: '8px 10px', fontSize: 13 }}
                  />
                  <div style={{ display: 'flex', gap: 8 }}>
                    <input
                      value={newMember.relation}
                      onChange={(e) => setNewMember({ ...newMember, relation: e.target.value })}
                      placeholder={isAr ? 'صلة القرابة (ابنه، شقيقه...)' : 'Relation'}
                      style={{ flex: 1, minWidth: 0, border: '1px solid var(--border)', borderRadius: 10, padding: '8px 10px', fontSize: 13 }}
                    />
                    <input
                      value={newMember.phone}
                      onChange={(e) => setNewMember({ ...newMember, phone: e.target.value })}
                      placeholder={isAr ? 'رقم الهاتف' : 'Phone'}
                      style={{ flex: 1, minWidth: 0, border: '1px solid var(--border)', borderRadius: 10, padding: '8px 10px', fontSize: 13 }}
                    />
                  </div>
                  <button
                    type="submit"
                    style={{
                      border: 'none',
                      background: '#1A7CF0',
                      color: '#FFFFFF',
                      borderRadius: 10,
                      padding: '8px 12px',
                      fontSize: 13,
                      fontWeight: 700,
                      cursor: 'pointer',
                    }}
                  >
                    {isAr ? 'حفظ وإتاحة التواصل مع الطبيب' : 'Save & Grant Doctor Access'}
                  </button>
                </motion.form>
              )}
            </AnimatePresence>

            {familyMembers.map((mem) => (
              <div
                key={mem.id}
                style={{
                  background: 'var(--surface-soft)',
                  border: '1px solid var(--border-soft)',
                  borderRadius: 16,
                  padding: '10px 12px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 10,
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
                  <span
                    style={{
                      width: 38,
                      height: 38,
                      borderRadius: '50%',
                      background: mem.primary ? 'var(--primary-soft)' : 'var(--surface)',
                      color: mem.primary ? '#1A7CF0' : 'var(--ink)',
                      border: '1px solid var(--border-soft)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontWeight: 900,
                      flexShrink: 0,
                    }}
                  >
                    {mem.initial}
                  </span>
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontSize: 14, fontWeight: 700 }}>{mem.name}</div>
                    <div style={{ fontSize: 12, color: 'var(--ink-muted)' }}>{mem.relation}</div>
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexShrink: 0 }}>
                  <button
                    type="button"
                    onClick={() => toggleFamilyMemberAlerts(mem.id)}
                    title={isAr ? 'تفعيل/إيقاف التنبيهات' : 'Toggle alerts'}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 4,
                      padding: '5px 10px',
                      borderRadius: 999,
                      border: 'none',
                      background: mem.receiveAlerts ? 'var(--ok-bg)' : 'var(--surface-muted)',
                      color: mem.receiveAlerts ? 'var(--ok-ink)' : 'var(--ink-muted)',
                      fontSize: 11.5,
                      fontWeight: 700,
                      cursor: 'pointer',
                    }}
                  >
                    <Bell size={12} />
                    {mem.receiveAlerts ? (isAr ? 'تنبيه مفعّل' : 'Alerts On') : (isAr ? 'صامت' : 'Muted')}
                  </button>
                  {!mem.primary && (
                    <button
                      type="button"
                      onClick={() => removeFamilyMember(mem.id)}
                      title={isAr ? 'إزالة' : 'Remove'}
                      style={{
                        border: 'none',
                        background: 'transparent',
                        color: '#EF4444',
                        cursor: 'pointer',
                        padding: 4,
                      }}
                    >
                      <Trash2 size={14} />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right Column: Synced Doctor Chat */}
        {chatPanel}
      </div>
    </div>
  );
}
