import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import {
  MessageSquare,
  Send,
  Phone,
  Bell,
  Users,
  ArrowLeft,
  ArrowRight,
} from 'lucide-react';
import { StatusPill } from './Brand';
import { useZekra } from '../context/ZekraContext';

export default function DoctorFamilyThread({
  patient,
  showPatientLink = false,
  autoMarkRead = true,
}) {
  const {
    allFamilyMessages,
    sendFamilyMessage,
    markFamilyMessagesRead,
    familyMembers,
    familyNotifyTwoDays,
    isAr,
  } = useZekra();

  const [draft, setDraft] = useState('');
  const threadScrollRef = useRef(null);

  const threadMessages = allFamilyMessages.filter(
    (m) => (m.patientId || 'mahmoud') === patient.id
  );
  const unreadCount = threadMessages.filter(
    (m) => m.sender === 'family' && !m.readByDoctor
  ).length;

  useEffect(() => {
    if (autoMarkRead && unreadCount > 0) {
      markFamilyMessagesRead('doctor', patient.id);
    }
  }, [autoMarkRead, unreadCount, patient.id, markFamilyMessagesRead]);

  useEffect(() => {
    if (threadScrollRef.current) {
      threadScrollRef.current.scrollTop = threadScrollRef.current.scrollHeight;
    }
  }, [threadMessages.length, patient.id]);

  const quickReplies = isAr
    ? [
        'شكراً لملاحظتكم اليومية، الحالة الصوتية مستقرة ومطمئنة.',
        'نستمر على التسجيل الصباحي يومياً بنفس الموعد.',
        'اطّلعت على أحدث تسجيل وسأراجعه معكم في الزيارة القادمة.',
      ]
    : [
        'Thank you for sharing these daily observations — vocal stability remains encouraging.',
        'Please keep the daily morning voice check-in at the same hour.',
        'I reviewed the latest recording and we will discuss it on the next visit.',
      ];

  const handleSend = (e) => {
    e.preventDefault();
    if (!draft.trim()) return;
    sendFamilyMessage(draft, 'doctor', patient.id);
    setDraft('');
  };

  return (
    <div
      style={{
        position: 'relative',
        overflow: 'hidden',
        background: 'var(--surface)',
        border: '1px solid var(--border-soft)',
        borderRadius: 24,
        padding: 'clamp(18px, 3vw, 24px)',
        display: 'flex',
        flexDirection: 'column',
        gap: 16,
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

      {/* Header */}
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
          <div
            style={{
              width: 44,
              height: 44,
              borderRadius: 14,
              background: 'var(--primary-soft)',
              color: '#1A7CF0',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
            }}
          >
            <Users size={21} />
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
              <h2 style={{ margin: 0, fontSize: 18, fontWeight: 900 }}>
                {isAr
                  ? `تواصل العائلة والمرافق: ${patient.companion}`
                  : `Family & Caregiver Thread: ${patient.companion}`}
              </h2>
              <StatusPill status={patient.status} />
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap', fontSize: 12.5, color: 'var(--ink-muted)' }}>
              <span>{patient.name} · #{patient.fileNumber}</span>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                <Phone size={12} color="#1A7CF0" />
                {patient.companionPhone}
              </span>
              {patient.id === 'mahmoud' && (
                <span
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 4,
                    padding: '2px 8px',
                    borderRadius: 999,
                    background: familyNotifyTwoDays ? 'var(--ok-bg)' : 'var(--surface-soft)',
                    color: familyNotifyTwoDays ? 'var(--ok-ink)' : 'var(--ink-muted)',
                    fontSize: 11.5,
                    fontWeight: 700,
                  }}
                >
                  <Bell size={11} />
                  {isAr
                    ? `${familyMembers.length} أفراد متصلين · ${familyNotifyTwoDays ? 'تنبيه الغياب مفعّل' : 'التنبيه متوقف'}`
                    : `${familyMembers.length} family connected`}
                </span>
              )}
            </div>
          </div>
        </div>

        {showPatientLink && (
          <Link
            to={`/doctor/patient/${patient.id}`}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              padding: '8px 14px',
              borderRadius: 999,
              border: '1px solid var(--border)',
              background: 'var(--surface-soft)',
              color: '#1A7CF0',
              fontSize: 13,
              fontWeight: 700,
              textDecoration: 'none',
            }}
          >
            <span>{isAr ? 'ملف المريض' : 'Patient File'}</span>
            {isAr ? <ArrowLeft size={14} /> : <ArrowRight size={14} />}
          </Link>
        )}
      </div>

      {/* Messages List */}
      <div
        ref={threadScrollRef}
        style={{
          display: 'flex',
          flexDirection: 'column',
          gap: 10,
          minHeight: 200,
          maxHeight: 340,
          overflowY: 'auto',
          padding: '4px 4px',
        }}
      >
        {threadMessages.length === 0 ? (
          <div
            style={{
              flex: 1,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '32px 16px',
              textAlign: 'center',
              color: 'var(--ink-muted)',
              gap: 8,
            }}
          >
            <MessageSquare size={26} color="#1A7CF0" />
            <div style={{ fontSize: 14.5, fontWeight: 700, color: 'var(--ink)' }}>
              {isAr ? 'ابدأ محادثة مع عائلة المريض' : 'Start a conversation with the patient’s family'}
            </div>
            <span style={{ fontSize: 13 }}>
              {isAr
                ? 'ستصل رسالتك مباشرة إلى لوحة المريض وتطبيق العائلة.'
                : 'Your message syncs directly with the Patient Dashboard and Family App.'}
            </span>
          </div>
        ) : (
          threadMessages.map((m) => {
            const isDoc = m.sender === 'doctor';
            return (
              <div
                key={m.id}
                style={{
                  alignSelf: isDoc ? 'flex-end' : 'flex-start',
                  maxWidth: '82%',
                  background: isDoc
                    ? 'linear-gradient(160deg, #3A93F7 0%, #1A7CF0 100%)'
                    : 'var(--surface-soft)',
                  color: isDoc ? '#FFFFFF' : 'var(--ink)',
                  border: isDoc ? 'none' : '1px solid var(--border)',
                  borderRadius: 18,
                  padding: '11px 15px',
                  fontSize: 14.5,
                  lineHeight: 1.7,
                  boxShadow: isDoc ? '0 8px 18px -12px rgba(26,124,240,0.65)' : 'none',
                }}
              >
                <div style={{ fontSize: 11.5, opacity: 0.78, marginBottom: 4, fontWeight: 700 }}>
                  {m.author} · {m.time}
                </div>
                {m.text}
              </div>
            );
          })
        )}
      </div>

      {/* Quick Physician Replies */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
        {quickReplies.map((reply) => (
          <button
            key={reply}
            type="button"
            onClick={() => setDraft(reply)}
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
            + {reply}
          </button>
        ))}
      </div>

      {/* Input Form */}
      <form onSubmit={handleSend} style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
        <input
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder={
            isAr
              ? `اكتب رداً أو توجيهاً لعائلة ${patient.name}…`
              : `Write a reply or guidance to ${patient.name}’s family…`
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
          {isAr ? 'إرسال للعائلة' : 'Send to Family'}
        </button>
      </form>
    </div>
  );
}
