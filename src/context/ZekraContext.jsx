import React, { createContext, useContext, useState, useEffect, useMemo } from 'react';
import {
  PATIENTS,
  DOCTORS,
  INITIAL_FAMILY_MESSAGES,
  localizePatient,
  localizeDoctor,
} from '../data/mockData';

const ZekraContext = createContext(null);

export function ZekraProvider({ children }) {
  const [darkMode, setDarkMode] = useState(() => {
    try {
      return localStorage.getItem('zekra_dark_mode') === 'true';
    } catch {
      return false;
    }
  });

  const [lang, setLang] = useState(() => {
    try {
      return localStorage.getItem('voxmind_lang') === 'en' ? 'en' : 'ar';
    } catch {
      return 'ar';
    }
  });

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', darkMode ? 'dark' : 'light');
    try {
      localStorage.setItem('zekra_dark_mode', String(darkMode));
    } catch {}
  }, [darkMode]);

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    try {
      localStorage.setItem('voxmind_lang', lang);
    } catch {}
  }, [lang]);

  const toggleDarkMode = () => setDarkMode((d) => !d);
  const toggleLang = () => setLang((l) => (l === 'ar' ? 'en' : 'ar'));
  const [patients, setPatients] = useState(
    PATIENTS.map((p, idx) => ({
      ...p,
      doctorId: idx < 4 ? 'dr-sara' : idx === 4 ? 'dr-tarek' : idx === 5 ? 'dr-layla' : 'dr-karim',
    }))
  );
  const [doctors, setDoctors] = useState(DOCTORS);
  const [resolvedAlerts, setResolvedAlerts] = useState({});
  const [escalatedAlerts, setEscalatedAlerts] = useState({});
  const [familyMessages, setFamilyMessages] = useState(INITIAL_FAMILY_MESSAGES);
  const [familyNotifyTwoDays, setFamilyNotifyTwoDays] = useState(true);
  const [patientReminderTime, setPatientReminderTime] = useState('10:00 ص');
  const [patientFontLarge, setPatientFontLarge] = useState(false);
  const [authUser, setAuthUser] = useState(() => {
    try {
      const raw = sessionStorage.getItem('voxmind_auth');
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  });

  const loginAs = (role, email) => {
    const user =
      role === 'hospital'
        ? { role: 'hospital', name: 'أ.د. هشام الجوهري', title: 'المدير الطبي للمستشفى', email }
        : role === 'patient'
        ? { role: 'patient', name: 'محمود عبد الحميد', title: 'ملف #A-2041 · المرافق: منى', email }
        : { role: 'doctor', name: 'د. سارة الشريف', title: 'استشاري مخ وأعصاب', email };
    setAuthUser(user);
    try {
      sessionStorage.setItem('voxmind_auth', JSON.stringify(user));
    } catch {}
    return user;
  };

  const logout = () => {
    setAuthUser(null);
    try {
      sessionStorage.removeItem('voxmind_auth');
    } catch {}
  };

  const addPatientRecording = ({ prompt, durationSec, transcriptText, audioUrl }) => {
    const mins = Math.floor(durationSec / 60);
    const secs = durationSec % 60;
    const formattedDuration = `${mins}:${String(secs).padStart(2, '0')} د`;
    const newRec = {
      id: `rec-live-${Date.now()}`,
      title: 'الآن · تسجيل جديد',
      duration: formattedDuration,
      durationSec,
      audioUrl: audioUrl || null,
      prompt,
      notable: false,
      segments: [
        {
          text:
            transcriptText ||
            '«النهارده صحيت بدري وفطرت مع العيلة، وبعدين قعدت أسمع الراديو شوية في البلكونة. الجو جميل الحمد لله.»',
        },
      ],
      tags: [
        { label: 'طلاقة طبيعية', tone: 'ok' },
        { label: 'ترابط القصة جيد', tone: 'ok' },
      ],
      note: '',
    };

    setPatients((prev) =>
      prev.map((p) =>
        p.id === 'mahmoud'
          ? {
              ...p,
              lastRecording: 'الآن',
              lastRecordingHours: 0,
              streakDays: p.streakDays + 1,
              recordings: [newRec, ...p.recordings],
            }
          : p
      )
    );
  };

  const updateRecordingNote = (patientId, recordingId, note) => {
    setPatients((prev) =>
      prev.map((p) =>
        p.id === patientId
          ? {
              ...p,
              recordings: p.recordings.map((r) =>
                r.id === recordingId ? { ...r, note } : r
              ),
            }
          : p
      )
    );
  };

  const invitePatient = ({ name, age, stage, companion, companionPhone }) => {
    const initial = name.trim().charAt(0) || 'م';
    const fileNumber = `A-${Math.floor(2200 + Math.random() * 700)}`;
    const newPatient = {
      id: `p-${Date.now()}`,
      initial,
      name,
      age: Number(age) || 75,
      fileNumber,
      stage,
      diagnosis: stage === 'خفيف إدراكي' ? 'ضعف إدراكي خفيف (MCI)' : `زهايمر مرحلة ${stage}`,
      since: 'نوفمبر 2026',
      companion: companion || 'غير محدد',
      companionPhone: companionPhone || '0100-000-0000',
      lastRecording: 'لم يسجّل بعد',
      lastRecordingHours: 999,
      status: 'missed',
      priority: 10,
      fluencyScore: 80,
      streakDays: 0,
      sparkline: [16, 16, 16, 16, 16, 16, 16, 16, 16, 16, 16, 16],
      sparkColor: '#A7B3C6',
      alertSummary: 'تم إرسال رمز الدعوة للمريض وبانتظار أول تسجيل.',
      alertTime: 'الآن',
      alertTags: ['دعوة جديدة'],
      aiSummary: 'حساب جديد — سيتم بناء خط الأساس بعد أول 5 تسجيلات يومية.',
      trends: PATIENTS[3].trends,
      metrics: PATIENTS[3].metrics,
      recordings: [],
    };
    setPatients((prev) => [newPatient, ...prev]);
    return fileNumber;
  };

  const resolveAlert = (patientId) => {
    setResolvedAlerts((prev) => ({ ...prev, [patientId]: true }));
  };

  const addDoctor = ({ name, specialty, department, phone }) => {
    const clean = name.trim();
    const parts = clean.replace(/^د\.\s*/, '').split(/\s+/);
    const initials = `د.${parts[0]?.charAt(0) || 'ط'}`;
    const newDoc = {
      id: `dr-${Date.now()}`,
      initials,
      name: clean.startsWith('د.') ? clean : `د. ${clean}`,
      specialty,
      department,
      activePatients: 0,
      recordedToday: 0,
      pendingAlerts: 0,
      adherence: 100,
      avgReviewHours: 1.0,
      status: 'active',
      phone: phone || '0100-000-0000',
      weeklyTrend: [95, 96, 96, 97, 98, 100],
    };
    setDoctors((prev) => [newDoc, ...prev]);
    return newDoc;
  };

  const reassignPatientDoctor = (patientId, newDoctorId) => {
    setPatients((prev) =>
      prev.map((p) => (p.id === patientId ? { ...p, doctorId: newDoctorId } : p))
    );
  };

  const toggleDoctorStatus = (doctorId) => {
    setDoctors((prev) =>
      prev.map((d) =>
        d.id === doctorId
          ? { ...d, status: d.status === 'active' ? 'busy' : 'active' }
          : d
      )
    );
  };

  const escalateAlert = (patientId) => {
    setEscalatedAlerts((prev) => ({ ...prev, [patientId]: true }));
  };

  const sendFamilyMessage = (text, sender = 'family') => {
    if (!text.trim()) return;
    setFamilyMessages((prev) => [
      ...prev,
      {
        id: `msg-${Date.now()}`,
        sender,
        author: sender === 'doctor' ? 'د. سارة الشريف' : 'منى (المرافق)',
        time: 'الآن',
        text: text.trim(),
      },
    ]);
  };

  const isAr = lang === 'ar';

  const localizedPatients = useMemo(
    () => patients.map((p) => localizePatient(p, isAr)),
    [patients, isAr]
  );

  const localizedDoctors = useMemo(
    () => doctors.map((d) => localizeDoctor(d, isAr)),
    [doctors, isAr]
  );

  const activeAlerts = localizedPatients.filter(
    (p) => (p.status === 'notable' || p.status === 'missed') && !resolvedAlerts[p.id]
  );

  const localizedFamilyMessages = useMemo(
    () =>
      isAr
        ? familyMessages
        : familyMessages.map((m) => ({
            ...m,
            author: m.sender === 'doctor' ? 'Dr. Sara El-Sherif' : 'Mona (Caregiver)',
            time: m.time.replace('أمس', 'Yesterday').replace('الآن', 'Just now').replace('م', 'PM').replace('ص', 'AM'),
            text:
              m.id === 'msg-1'
                ? 'Hello Mona. I reviewed Mahmoud’s recordings this week — overall status is stable with minor word-finding hesitations. Let’s keep the daily schedule.'
                : m.id === 'msg-2'
                ? 'Thank you Dr. Sara. I noticed he occasionally forgets kitchen tool names, though he really enjoys the morning voice prompt.'
                : m.text,
          })),
    [familyMessages, isAr]
  );

  return (
    <ZekraContext.Provider
      value={{
        darkMode,
        toggleDarkMode,
        lang,
        setLang,
        toggleLang,
        isAr,
        authUser,
        loginAs,
        logout,
        patients: localizedPatients,
        doctors: localizedDoctors,
        addDoctor,
        reassignPatientDoctor,
        toggleDoctorStatus,
        activeAlerts,
        resolvedAlerts,
        resolveAlert,
        escalatedAlerts,
        escalateAlert,
        addPatientRecording,
        updateRecordingNote,
        invitePatient,
        familyMessages: localizedFamilyMessages,
        sendFamilyMessage,
        familyNotifyTwoDays,
        setFamilyNotifyTwoDays,
        patientReminderTime,
        setPatientReminderTime,
        patientFontLarge,
        setPatientFontLarge,
      }}
    >
      {children}
    </ZekraContext.Provider>
  );
}

export function useZekra() {
  const ctx = useContext(ZekraContext);
  if (!ctx) throw new Error('useZekra must be used within ZekraProvider');
  return ctx;
}
