import React, { createContext, useContext, useState, useEffect, useMemo } from 'react';
import {
  PATIENTS,
  DOCTORS,
  INITIAL_FAMILY_MESSAGES,
  localizePatient,
  localizeDoctor,
} from '../data/mockData';

const ZekraContext = createContext(null);

const SHARED_REPORTS_STORAGE_KEY = 'voxmind_shared_reports';
const RECORDING_NOTES_STORAGE_KEY = 'voxmind_recording_notes';
const INITIAL_REC_NOTE_AR = 'تردد بسيط عند استدعاء كلمة "الجرنال".';
const INITIAL_REC_NOTE_EN = 'Brief hesitation when recalling the word "newspaper".';

const INITIAL_SHARED_REPORTS = [
  {
    id: 'rep-initial-mahmoud',
    patientId: 'mahmoud',
    reportType: 'periodic',
    doctorName: 'د. سارة الشريف',
    doctorNameEn: 'Dr. Sara El-Sherif',
    doctorSpecialty: 'استشاري مخ وأعصاب',
    doctorSpecialtyEn: 'Consultant Neurologist',
    title: 'تقرير متابعة دوري · VoxMind',
    titleEn: 'Periodic Follow-up Report · VoxMind',
    createdAt: 'منذ يومين · ١١:٣٠ ص',
    createdAtEn: '2 days ago · 11:30 AM',
    status: 'stable',
    doctorNote:
      'أداء محمود الصوتي هذا الأسبوع مستقر ومشجع جداً. يُنصح بالاستمرار على التسجيل الصوتي الصباحي اليومي والتحدث مع العائلة حول الصور القديمة لتنشيط الاستدعاء اللغوي.',
    doctorNoteEn:
      'Mahmoud’s vocal performance this week is stable and very encouraging. Please continue the daily morning voice check-in and chatting with family around old photos to gently stimulate word recall.',
    summary:
      'الحالة الصوتية مستقرة ضمن خط الأساس مقارنة بالشهر الماضي، مع انتظام ممتاز في التسجيل اليومي لمدة 14 يوماً متصلة وترابط سردي جيد.',
    summaryEn:
      'Speech baseline remains stable compared to last month, with strong adherence across 14 consecutive daily check-ins and good narrative coherence.',
    metrics: [
      { label: 'الطلاقة اللغوية', labelEn: 'Speech Fluency', value: '91%', delta: 'مستقر', deltaEn: 'Stable', tone: 'ok' },
      { label: 'معدل التوقفات', labelEn: 'Pause Rate', value: '1.1 ث', delta: 'طبيعي', deltaEn: 'Normal', tone: 'ok' },
      { label: 'سرعة الكلام', labelEn: 'Speech Rate', value: '124 ك/د', delta: 'جيد', deltaEn: 'Good', tone: 'ok' },
    ],
    readByPatient: false,
  },
];

function loadStoredJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return parsed ?? fallback;
  } catch {
    return fallback;
  }
}

function applyRecordingNotesMap(list, notesMap) {
  if (!notesMap || typeof notesMap !== 'object') return list;
  return list.map((p) => ({
    ...p,
    recordings: (p.recordings || []).map((r) => {
      const key = `${p.id}:${r.id}`;
      return Object.prototype.hasOwnProperty.call(notesMap, key)
        ? { ...r, note: notesMap[key] }
        : r;
    }),
  }));
}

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
  const [patients, setPatients] = useState(() => {
    const basePatients = PATIENTS.map((p, idx) => ({
      ...p,
      doctorId: idx < 4 ? 'dr-sara' : idx === 4 ? 'dr-tarek' : idx === 5 ? 'dr-layla' : 'dr-karim',
    }));
    const savedNotes = loadStoredJson(RECORDING_NOTES_STORAGE_KEY, {});
    return applyRecordingNotesMap(basePatients, savedNotes);
  });
  const [doctors, setDoctors] = useState(DOCTORS);
  const [resolvedAlerts, setResolvedAlerts] = useState({});
  const [escalatedAlerts, setEscalatedAlerts] = useState({});
  const [familyMessages, setFamilyMessages] = useState(INITIAL_FAMILY_MESSAGES);
  const [sharedReports, setSharedReports] = useState(() =>
    loadStoredJson(SHARED_REPORTS_STORAGE_KEY, INITIAL_SHARED_REPORTS)
  );
  const [familyNotifyTwoDays, setFamilyNotifyTwoDays] = useState(true);
  const [patientReminderTime, setPatientReminderTime] = useState('10:00 ص');
  const [patientFontLarge, setPatientFontLarge] = useState(false);

  useEffect(() => {
    const handleStorage = (e) => {
      if (e.key === SHARED_REPORTS_STORAGE_KEY && e.newValue) {
        try {
          const parsed = JSON.parse(e.newValue);
          if (Array.isArray(parsed)) setSharedReports(parsed);
        } catch {}
      }
      if (e.key === RECORDING_NOTES_STORAGE_KEY && e.newValue) {
        try {
          const notesMap = JSON.parse(e.newValue);
          if (notesMap && typeof notesMap === 'object') {
            setPatients((prev) => applyRecordingNotesMap(prev, notesMap));
          }
        } catch {}
      }
    };
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);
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
    try {
      const existing = loadStoredJson(RECORDING_NOTES_STORAGE_KEY, {});
      localStorage.setItem(
        RECORDING_NOTES_STORAGE_KEY,
        JSON.stringify({ ...existing, [`${patientId}:${recordingId}`]: note })
      );
    } catch {}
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

  const sendReportToPatient = ({ patientId, reportType = 'periodic', doctorNote = '' }) => {
    const rawPatient = patients.find((p) => p.id === patientId) || patients[0];
    if (!rawPatient) return null;
    const enPatient = localizePatient(rawPatient, false);
    const rawDoc = doctors.find((d) => d.id === rawPatient.doctorId) || doctors[0];
    const enDoc = localizeDoctor(rawDoc, false);

    const isVisit = reportType === 'visit';
    const now = new Date();
    const timeAr = now.toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' });
    const timeEn = now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });

    const newReport = {
      id: `rep-${Date.now()}`,
      patientId: rawPatient.id,
      reportType,
      doctorName: rawDoc?.name || 'د. سارة الشريف',
      doctorNameEn: enDoc?.name || 'Dr. Sara El-Sherif',
      doctorSpecialty: rawDoc?.specialty || 'استشاري مخ وأعصاب',
      doctorSpecialtyEn: enDoc?.specialty || 'Consultant Neurologist',
      title: isVisit ? 'تقرير زيارة سريرية · VoxMind' : 'تقرير متابعة دوري · VoxMind',
      titleEn: isVisit ? 'Clinical Visit Report · VoxMind' : 'Periodic Follow-up Report · VoxMind',
      createdAt: `اليوم · ${timeAr}`,
      createdAtEn: `Today · ${timeEn}`,
      status: rawPatient.status || 'stable',
      doctorNote: doctorNote.trim(),
      doctorNoteEn: doctorNote.trim(),
      summary: rawPatient.aiSummary,
      summaryEn: enPatient.aiSummary,
      metrics: (rawPatient.metrics || []).map((m, idx) => ({
        label: m.label,
        labelEn: enPatient.metrics?.[idx]?.label || m.label,
        value: m.value,
        valueEn: enPatient.metrics?.[idx]?.value || m.value,
        delta: m.delta,
        deltaEn: enPatient.metrics?.[idx]?.delta || m.delta,
        tone: m.tone,
      })),
      readByPatient: false,
    };

    setSharedReports((prev) => {
      const updated = [newReport, ...prev];
      try {
        localStorage.setItem(SHARED_REPORTS_STORAGE_KEY, JSON.stringify(updated));
      } catch {}
      return updated;
    });
    return newReport;
  };

  const markReportRead = (reportId) => {
    setSharedReports((prev) => {
      let changed = false;
      const updated = prev.map((rep) => {
        if (rep.id === reportId && !rep.readByPatient) {
          changed = true;
          return { ...rep, readByPatient: true };
        }
        return rep;
      });
      if (!changed) return prev;
      try {
        localStorage.setItem(SHARED_REPORTS_STORAGE_KEY, JSON.stringify(updated));
      } catch {}
      return updated;
    });
  };

  const isAr = lang === 'ar';

  const localizedPatients = useMemo(
    () =>
      patients.map((p) => {
        const lp = localizePatient(p, isAr);
        if (isAr) return lp;
        return {
          ...lp,
          recordings: (lp.recordings || []).map((r) => ({
            ...r,
            note: r.note === INITIAL_REC_NOTE_AR ? INITIAL_REC_NOTE_EN : r.note,
          })),
        };
      }),
    [patients, isAr]
  );

  const localizedDoctors = useMemo(
    () => doctors.map((d) => localizeDoctor(d, isAr)),
    [doctors, isAr]
  );

  const localizedSharedReports = useMemo(
    () =>
      sharedReports.map((rep) => ({
        ...rep,
        doctorName: isAr ? rep.doctorName : rep.doctorNameEn || rep.doctorName,
        doctorSpecialty: isAr ? rep.doctorSpecialty : rep.doctorSpecialtyEn || rep.doctorSpecialty,
        title: isAr ? rep.title : rep.titleEn || rep.title,
        createdAt: isAr ? rep.createdAt : rep.createdAtEn || rep.createdAt,
        doctorNote: isAr ? rep.doctorNote : rep.doctorNoteEn || rep.doctorNote,
        summary: isAr ? rep.summary : rep.summaryEn || rep.summary,
        metrics: (rep.metrics || []).map((m) => ({
          ...m,
          label: isAr ? m.label : m.labelEn || m.label,
          value: isAr ? m.value : m.valueEn || m.value,
          delta: isAr ? m.delta : m.deltaEn || m.delta,
        })),
      })),
    [sharedReports, isAr]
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
        sharedReports: localizedSharedReports,
        sendReportToPatient,
        markReportRead,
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
