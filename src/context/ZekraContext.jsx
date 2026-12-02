import React, { createContext, useContext, useState, useEffect, useMemo } from 'react';
import {
  PATIENTS,
  DOCTORS,
  INITIAL_FAMILY_MESSAGES,
  localizePatient,
  localizeDoctor,
} from '../data/mockData';
import { formatAudioTime } from '../hooks/useVoiceRecorder';
import { analyzeSpeechDetails } from '../utils/speechAnalysis';

const ZekraContext = createContext(null);

const SHARED_REPORTS_STORAGE_KEY = 'voxmind_shared_reports';
const RECORDING_NOTES_STORAGE_KEY = 'voxmind_recording_notes';
const CUSTOM_RECORDINGS_STORAGE_KEY = 'voxmind_custom_recordings';
const FAMILY_MESSAGES_STORAGE_KEY = 'voxmind_family_messages';
const FAMILY_MEMBERS_STORAGE_KEY = 'voxmind_family_members';
const FAMILY_NOTIFY_STORAGE_KEY = 'voxmind_family_notify';
const INITIAL_REC_NOTE_AR = 'تردد بسيط عند استدعاء كلمة "الجرنال".';
const INITIAL_REC_NOTE_EN = 'Brief hesitation when recalling the word "newspaper".';

const INITIAL_ALL_FAMILY_MESSAGES = [
  ...INITIAL_FAMILY_MESSAGES.map((m) => ({
    ...m,
    patientId: 'mahmoud',
    authorEn: m.sender === 'doctor' ? 'Dr. Sara El-Sherif' : 'Mona (Caregiver)',
    readByDoctor: m.sender === 'doctor',
    readByFamily: true,
  })),
  {
    id: 'msg-fatma-1',
    patientId: 'fatma',
    sender: 'family',
    author: 'أحمد (ابنها)',
    authorEn: 'Ahmed (Son)',
    time: 'اليوم · 9:20 ص',
    timeEn: 'Today · 9:20 AM',
    text: 'صباح الخير يا دكتورة سارة، والدتي سألت عن موعد المتابعة القادم وهل نستمر على التسجيل الصباحي يومياً؟',
    textEn: 'Good morning Dr. Sara, my mother asked about the next follow-up date and whether we should keep the daily morning check-ins.',
    readByDoctor: false,
    readByFamily: true,
  },
];

const INITIAL_FAMILY_MEMBERS = [
  {
    id: 'fam-mona',
    patientId: 'mahmoud',
    name: 'منى محمود',
    nameEn: 'Mona Mahmoud',
    relation: 'ابنته · المرافق الرئيسي',
    relationEn: 'Daughter · Primary Caregiver',
    initial: 'م',
    initialEn: 'M',
    phone: '0109-442-8190',
    receiveAlerts: true,
    primary: true,
  },
  {
    id: 'fam-kareem',
    patientId: 'mahmoud',
    name: 'كريم محمود',
    nameEn: 'Kareem Mahmoud',
    relation: 'حفيده · متابع من العائلة',
    relationEn: 'Grandson · Family Member',
    initial: 'ك',
    initialEn: 'K',
    phone: '0102-311-4090',
    receiveAlerts: false,
    primary: false,
  },
];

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

function buildInitialPatients() {
  const basePatients = PATIENTS.map((p, idx) => ({
    ...p,
    doctorId: idx < 4 ? 'dr-sara' : idx === 4 ? 'dr-tarek' : idx === 5 ? 'dr-layla' : 'dr-karim',
  }));
  const customList = loadStoredJson(CUSTOM_RECORDINGS_STORAGE_KEY, []);
  const withCustom = Array.isArray(customList) && customList.length > 0
    ? basePatients.map((p) => {
        const extra = customList.filter((item) => item?.patientId === p.id && item?.recording).map((i) => i.recording);
        return extra.length > 0
          ? {
              ...p,
              lastRecording: 'الآن',
              lastRecordingHours: 0,
              streakDays: p.streakDays + extra.length,
              recordings: [...extra, ...(p.recordings || [])],
            }
          : p;
      })
    : basePatients;
  const savedNotes = loadStoredJson(RECORDING_NOTES_STORAGE_KEY, {});
  return applyRecordingNotesMap(withCustom, savedNotes);
}

function persistCustomRecordings(records) {
  try {
    localStorage.setItem(CUSTOM_RECORDINGS_STORAGE_KEY, JSON.stringify(records));
  } catch {
    // If localStorage quota is tight with large audio payloads, store metadata + recent audio only
    try {
      const stripped = records.map((item, idx) =>
        idx < 2 ? item : { ...item, recording: { ...item.recording, audioUrl: null } }
      );
      localStorage.setItem(CUSTOM_RECORDINGS_STORAGE_KEY, JSON.stringify(stripped));
    } catch {}
  }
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
  const [patients, setPatients] = useState(buildInitialPatients);
  const [customRecordings, setCustomRecordings] = useState(() => {
    const raw = loadStoredJson(CUSTOM_RECORDINGS_STORAGE_KEY, []);
    return Array.isArray(raw) ? raw : [];
  });
  const [doctors, setDoctors] = useState(DOCTORS);
  const [resolvedAlerts, setResolvedAlerts] = useState({});
  const [escalatedAlerts, setEscalatedAlerts] = useState({});
  const [familyMessages, setFamilyMessages] = useState(() => {
    const raw = loadStoredJson(FAMILY_MESSAGES_STORAGE_KEY, INITIAL_ALL_FAMILY_MESSAGES);
    return Array.isArray(raw) && raw.length > 0 ? raw : INITIAL_ALL_FAMILY_MESSAGES;
  });
  const [familyMembers, setFamilyMembers] = useState(() => {
    const raw = loadStoredJson(FAMILY_MEMBERS_STORAGE_KEY, INITIAL_FAMILY_MEMBERS);
    return Array.isArray(raw) && raw.length > 0 ? raw : INITIAL_FAMILY_MEMBERS;
  });
  const [sharedReports, setSharedReports] = useState(() =>
    loadStoredJson(SHARED_REPORTS_STORAGE_KEY, INITIAL_SHARED_REPORTS)
  );
  const [familyNotifyTwoDays, setFamilyNotifyTwoDaysState] = useState(() => {
    try {
      const raw = localStorage.getItem(FAMILY_NOTIFY_STORAGE_KEY);
      return raw === null ? true : raw === 'true';
    } catch {
      return true;
    }
  });
  const setFamilyNotifyTwoDays = (nextVal) => {
    setFamilyNotifyTwoDaysState((prev) => {
      const resolved = typeof nextVal === 'function' ? nextVal(prev) : Boolean(nextVal);
      try {
        localStorage.setItem(FAMILY_NOTIFY_STORAGE_KEY, String(resolved));
      } catch {}
      return resolved;
    });
  };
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
      if (e.key === CUSTOM_RECORDINGS_STORAGE_KEY && e.newValue) {
        try {
          const parsed = JSON.parse(e.newValue);
          if (Array.isArray(parsed)) {
            setCustomRecordings(parsed);
            setPatients(buildInitialPatients());
          }
        } catch {}
      }
      if (e.key === FAMILY_MESSAGES_STORAGE_KEY && e.newValue) {
        try {
          const parsed = JSON.parse(e.newValue);
          if (Array.isArray(parsed)) setFamilyMessages(parsed);
        } catch {}
      }
      if (e.key === FAMILY_MEMBERS_STORAGE_KEY && e.newValue) {
        try {
          const parsed = JSON.parse(e.newValue);
          if (Array.isArray(parsed)) setFamilyMembers(parsed);
        } catch {}
      }
      if (e.key === FAMILY_NOTIFY_STORAGE_KEY && e.newValue !== null) {
        setFamilyNotifyTwoDaysState(e.newValue === 'true');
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

  const addPatientRecording = ({
    patientId = 'mahmoud',
    prompt,
    durationSec,
    transcriptText,
    audioUrl = null,
    waveformBars = null,
    micMode = 'live',
    speechLang = 'ar-EG',
    confidencePct = null,
    pauseEvents = [],
  }) => {
    const safeSec = Math.max(1, Math.round(Number(durationSec) || 1));
    const formattedClock = formatAudioTime(safeSec);
    const cleanText = String(transcriptText || '').trim();
    const fallbackTextAr =
      micMode === 'fallback'
        ? '«النهارده صحيت بدري وفطرت مع العيلة، وبعدين قعدت أسمع الراديو شوية في البلكونة. الجو جميل الحمد لله.»'
        : '';
    const fallbackTextEn =
      micMode === 'fallback'
        ? '"I woke up early, had breakfast with the family, and listened to the radio on the balcony."'
        : '';

    const textForAr = cleanText || fallbackTextAr;
    const textForEn = cleanText || fallbackTextEn;

    const detailsAr = analyzeSpeechDetails({
      transcript: textForAr,
      durationSec: safeSec,
      pauseEvents,
      confidencePct,
      speechLang,
      prompt,
      isAr: true,
    });
    const detailsEn = analyzeSpeechDetails({
      transcript: textForEn,
      durationSec: safeSec,
      pauseEvents,
      confidencePct,
      speechLang,
      prompt,
      isAr: false,
    });

    const now = new Date();
    const timeAr = now.toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' });
    const timeEn = now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });

    const newRec = {
      id: `rec-live-${Date.now()}`,
      isCustom: true,
      isRealAudio: Boolean(audioUrl),
      title: `اليوم · ${timeAr}`,
      titleEn: `Today · ${timeEn}`,
      duration: `${formattedClock} د`,
      durationEn: `${formattedClock} min`,
      durationSec: safeSec,
      audioUrl,
      waveformBars: Array.isArray(waveformBars) && waveformBars.length > 0 ? waveformBars : null,
      micMode,
      speechLang,
      confidencePct: detailsAr.confidencePct || confidencePct,
      pauseEvents,
      wordCount: detailsAr.wordCount,
      wpm: detailsAr.wpm,
      fluencyScore: detailsAr.fluencyScore,
      prompt: prompt || 'حديث حر',
      promptEn: prompt || 'Free check-in',
      notable: detailsAr.notable,
      segments:
        detailsAr.annotatedSegments.length > 0
          ? detailsAr.annotatedSegments
          : [{ text: textForAr || '«تسجيل صوتي مباشر عبر الميكروفون — تم حفظ المقطع الصوتي بنجاح.»' }],
      segmentsEn:
        detailsEn.annotatedSegments.length > 0
          ? detailsEn.annotatedSegments
          : [{ text: textForEn || '"Direct voice recording via microphone — audio clip saved successfully."' }],
      tags: detailsAr.tags,
      tagsEn: detailsEn.tags,
      note: '',
    };

    setPatients((prev) =>
      prev.map((p) =>
        p.id === patientId
          ? {
              ...p,
              lastRecording: 'الآن',
              lastRecordingHours: 0,
              streakDays: p.streakDays + 1,
              recordings: [newRec, ...(p.recordings || [])],
            }
          : p
      )
    );

    setCustomRecordings((prev) => {
      const updated = [{ patientId, recording: newRec }, ...prev];
      persistCustomRecordings(updated);
      return updated;
    });

    return newRec;
  };

  const deletePatientRecording = (patientId, recordingId) => {
    setPatients((prev) =>
      prev.map((p) =>
        p.id === patientId
          ? {
              ...p,
              recordings: (p.recordings || []).filter((r) => r.id !== recordingId),
            }
          : p
      )
    );
    setCustomRecordings((prev) => {
      const updated = prev.filter((item) => item?.recording?.id !== recordingId);
      persistCustomRecordings(updated);
      return updated;
    });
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

  const sendFamilyMessage = (
    text,
    sender = 'family',
    patientId = 'mahmoud',
    customAuthor = null
  ) => {
    const clean = String(text || '').trim();
    if (!clean) return null;

    const rawPatient = patients.find((p) => p.id === patientId) || patients[0];
    const enPatient = localizePatient(rawPatient, false);
    const rawDoc = doctors.find((d) => d.id === rawPatient?.doctorId) || doctors[0];
    const enDoc = localizeDoctor(rawDoc, false);

    const now = new Date();
    const timeAr = `اليوم · ${now.toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' })}`;
    const timeEn = `Today · ${now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}`;

    const defaultFamilyAuthorAr = rawPatient?.companion || 'منى (المرافق)';
    const defaultFamilyAuthorEn = enPatient?.companion || 'Mona (Caregiver)';

    const msg = {
      id: `msg-${Date.now()}`,
      patientId,
      sender,
      author:
        sender === 'doctor'
          ? rawDoc?.name || 'د. سارة الشريف'
          : customAuthor?.trim() || defaultFamilyAuthorAr,
      authorEn:
        sender === 'doctor'
          ? enDoc?.name || 'Dr. Sara El-Sherif'
          : customAuthor?.trim() || defaultFamilyAuthorEn,
      time: timeAr,
      timeEn: timeEn,
      text: clean,
      readByDoctor: sender === 'doctor',
      readByFamily: sender === 'family',
    };

    setFamilyMessages((prev) => {
      const updated = [...prev, msg];
      try {
        localStorage.setItem(FAMILY_MESSAGES_STORAGE_KEY, JSON.stringify(updated));
      } catch {}
      return updated;
    });
    return msg;
  };

  const markFamilyMessagesRead = (readerRole, patientId = null) => {
    setFamilyMessages((prev) => {
      let changed = false;
      const updated = prev.map((m) => {
        const msgPatient = m.patientId || 'mahmoud';
        if (patientId && msgPatient !== patientId) return m;
        if (readerRole === 'doctor' && m.sender === 'family' && !m.readByDoctor) {
          changed = true;
          return { ...m, readByDoctor: true };
        }
        if (readerRole === 'family' && m.sender === 'doctor' && !m.readByFamily) {
          changed = true;
          return { ...m, readByFamily: true };
        }
        return m;
      });
      if (!changed) return prev;
      try {
        localStorage.setItem(FAMILY_MESSAGES_STORAGE_KEY, JSON.stringify(updated));
      } catch {}
      return updated;
    });
  };

  const addFamilyMember = ({ patientId = 'mahmoud', name, relation, phone, receiveAlerts = true }) => {
    const cleanName = String(name || '').trim();
    if (!cleanName) return null;
    const newMember = {
      id: `fam-${Date.now()}`,
      patientId,
      name: cleanName,
      nameEn: cleanName,
      relation: String(relation || '').trim() || 'عضو بالعائلة',
      relationEn: String(relation || '').trim() || 'Family Member',
      initial: cleanName.charAt(0),
      initialEn: cleanName.charAt(0).toUpperCase(),
      phone: String(phone || '').trim() || '0100-000-0000',
      receiveAlerts: Boolean(receiveAlerts),
      primary: false,
    };
    setFamilyMembers((prev) => {
      const updated = [...prev, newMember];
      try {
        localStorage.setItem(FAMILY_MEMBERS_STORAGE_KEY, JSON.stringify(updated));
      } catch {}
      return updated;
    });
    return newMember;
  };

  const removeFamilyMember = (memberId) => {
    setFamilyMembers((prev) => {
      const updated = prev.filter((m) => m.id !== memberId || m.primary);
      try {
        localStorage.setItem(FAMILY_MEMBERS_STORAGE_KEY, JSON.stringify(updated));
      } catch {}
      return updated;
    });
  };

  const toggleFamilyMemberAlerts = (memberId) => {
    setFamilyMembers((prev) => {
      const updated = prev.map((m) =>
        m.id === memberId ? { ...m, receiveAlerts: !m.receiveAlerts } : m
      );
      try {
        localStorage.setItem(FAMILY_MEMBERS_STORAGE_KEY, JSON.stringify(updated));
      } catch {}
      return updated;
    });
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
        const rawById = Object.fromEntries((p.recordings || []).map((r) => [r.id, r]));
        return {
          ...lp,
          recordings: (lp.recordings || []).map((r) => {
            const rawRec = rawById[r.id];
            if (rawRec?.isCustom) {
              return {
                ...rawRec,
                title: rawRec.titleEn || rawRec.title,
                duration: rawRec.durationEn || rawRec.duration,
                prompt: rawRec.promptEn || rawRec.prompt,
                segments: rawRec.segmentsEn || rawRec.segments,
                tags: rawRec.tagsEn || rawRec.tags,
              };
            }
            return {
              ...r,
              note: r.note === INITIAL_REC_NOTE_AR ? INITIAL_REC_NOTE_EN : r.note,
            };
          }),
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

  const allFamilyMessages = useMemo(
    () =>
      familyMessages.map((m) => {
        if (isAr) return { ...m, patientId: m.patientId || 'mahmoud' };
        const fallbackTime = String(m.time || '')
          .replace('أمس', 'Yesterday')
          .replace('اليوم', 'Today')
          .replace('الآن', 'Just now')
          .replace('م', 'PM')
          .replace('ص', 'AM');
        return {
          ...m,
          patientId: m.patientId || 'mahmoud',
          author:
            m.authorEn ||
            (m.sender === 'doctor' ? 'Dr. Sara El-Sherif' : 'Mona (Caregiver)'),
          time: m.timeEn || fallbackTime,
          text:
            m.id === 'msg-1'
              ? 'Hello Mona. I reviewed Mahmoud’s recordings this week — overall status is stable with minor word-finding hesitations. Let’s keep the daily schedule.'
              : m.id === 'msg-2'
              ? 'Thank you Dr. Sara. I noticed he occasionally forgets kitchen tool names, though he really enjoys the morning voice prompt.'
              : m.textEn || m.text,
        };
      }),
    [familyMessages, isAr]
  );

  const localizedFamilyMessages = useMemo(
    () => allFamilyMessages.filter((m) => (m.patientId || 'mahmoud') === 'mahmoud'),
    [allFamilyMessages]
  );

  const localizedFamilyMembers = useMemo(
    () =>
      familyMembers.map((mem) =>
        isAr
          ? mem
          : {
              ...mem,
              name: mem.nameEn || mem.name,
              relation: mem.relationEn || mem.relation,
              initial: mem.initialEn || mem.initial,
            }
      ),
    [familyMembers, isAr]
  );

  const unreadFamilyForDoctorCount = useMemo(
    () => allFamilyMessages.filter((m) => m.sender === 'family' && !m.readByDoctor).length,
    [allFamilyMessages]
  );

  const unreadFamilyForPatientCount = useMemo(
    () => localizedFamilyMessages.filter((m) => m.sender === 'doctor' && !m.readByFamily).length,
    [localizedFamilyMessages]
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
        deletePatientRecording,
        updateRecordingNote,
        invitePatient,
        sharedReports: localizedSharedReports,
        sendReportToPatient,
        markReportRead,
        familyMessages: localizedFamilyMessages,
        allFamilyMessages,
        sendFamilyMessage,
        markFamilyMessagesRead,
        unreadFamilyForDoctorCount,
        unreadFamilyForPatientCount,
        familyMembers: localizedFamilyMembers,
        addFamilyMember,
        removeFamilyMember,
        toggleFamilyMemberAlerts,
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
