import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Sparkles,
  ArrowLeft,
  ArrowRight,
  Mic,
  Phone,
  Bell,
  Play,
  Pause,
  FileText,
  Clock,
  TrendingUp,
  Users,
  Lock,
  ShieldCheck,
  Trash2,
  Plus,
  CheckCircle2,
  X,
  MoreVertical,
  Flame,
  ArrowUp,
  Mail,
  Menu,
} from 'lucide-react';
import {
  ZekraLogo,
  FadeUp,
  InteractiveCard,
  AnimatedWaveform,
  LangToggle,
  ThemeIcon,
  ScrollProgressBar,
  CountUpNumber,
} from '../components/Brand';
import { TOPIC_HINTS } from '../data/mockData';
import { useZekra } from '../context/ZekraContext';

const TOPIC_QUESTIONS = {
  الفطار: 'فطرت إيه النهارده الصبح… ومين كان معاك؟',
  العيلة: 'احكِ لنا عن يومك… عملت إيه النهارده؟',
  'الشغل زمان': 'احكِ لنا عن موقف حلو من شغلك زمان',
  الجيران: 'شفت حد من الجيران قريب… اتكلمتوا في إيه؟',
  المشي: 'بتحب تتمشى فين… وإيه أكتر مكان بيريّحك؟',
};

const TOPIC_QUESTIONS_EN = {
  الفطار: 'What did you have for breakfast… and who was with you?',
  العيلة: 'Tell us about your day… what did you do today?',
  'الشغل زمان': 'Share a favorite memory from your work years',
  الجيران: 'Did you chat with any neighbors recently?',
  المشي: 'Where do you enjoy going for a walk?',
};

const FAQ_ITEMS = [
  {
    q: 'هل يشخّص VoxMind مرض الزهايمر؟',
    qEn: 'Does VoxMind diagnose Alzheimer\'s disease?',
    a: 'لا. VoxMind أداة متابعة مساندة ترصد التغيّرات في الكلام وتعرضها على الطبيب. التشخيص وقرار العلاج للطبيب المختص وحده.',
    aEn: 'No. VoxMind is a supportive monitoring tool that tracks speech changes for the physician. Diagnosis and treatment belong solely to the specialist.',
  },
  {
    q: 'كم دقيقة يحتاج المريض يومياً؟',
    qEn: 'How many minutes does a patient need daily?',
    a: 'دقيقة إلى دقيقتين تكفي. المهم الانتظام يومياً، لا طول التسجيل.',
    aEn: 'One to two minutes is enough. Daily consistency matters more than recording length.',
  },
  {
    q: 'هل يفهم اللهجة المصرية والخليجية؟',
    qEn: 'Does it understand Arabic dialects and English?',
    a: 'نعم، النموذج مدرّب على العربية الفصحى واللهجات، ويقارن المريض بنفسه، فلا تؤثر لهجته على النتيجة.',
    aEn: 'Yes. The model is trained on Arabic dialects and compares each patient against their own baseline.',
  },
  {
    q: 'كيف أضيف عيادتي ومرضاي؟',
    qEn: 'How do I onboard my clinic and patients?',
    a: 'اطلب عرضاً وسيجهّز فريقنا حساب العيادة. بعدها ترسل لكل مريض رمز دعوة يفعّل به التطبيق.',
    aEn: 'Request a demo and our team will set up your clinic account. You can then invite patients with one click.',
  },
];

export default function LandingPage() {
  const { darkMode, toggleDarkMode, isAr } = useZekra();
  const [selectedTopic, setSelectedTopic] = useState('العيلة');
  const [heroPlaying, setHeroPlaying] = useState(true);
  const [signalPlaying, setSignalPlaying] = useState(false);
  const [previewTab, setPreviewTab] = useState('patients');
  const [openFaq, setOpenFaq] = useState(0);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [demoModalOpen, setDemoModalOpen] = useState(false);
  const [demoSubmitted, setDemoSubmitted] = useState(false);
  const [demoForm, setDemoForm] = useState({ name: '', clinic: '', phone: '' });

  const navLinks = [
    { href: '#how', label: isAr ? 'كيف يعمل' : 'How it works' },
    { href: '#signals', label: isAr ? 'ماذا يسمع الذكاء الاصطناعي' : 'AI Signals' },
    { href: '#doctors', label: isAr ? 'للأطباء' : 'For Doctors' },
    { href: '#families', label: isAr ? 'للعائلات' : 'For Families' },
    { href: '#faq', label: isAr ? 'الأسئلة' : 'FAQ' },
  ];

  const handleDemoSubmit = (e) => {
    e.preventDefault();
    setDemoSubmitted(true);
    setTimeout(() => {
      setDemoModalOpen(false);
      setDemoSubmitted(false);
      setDemoForm({ name: '', clinic: '', phone: '' });
    }, 1800);
  };

  return (
    <div
      dir={isAr ? 'rtl' : 'ltr'}
      style={{
        fontFamily: 'var(--font-sans)',
        background: 'var(--bg-landing)',
        color: 'var(--ink)',
        minHeight: '100vh',
        overflowX: 'clip',
      }}
    >
      <ScrollProgressBar />
      {/* ============ NAV ============ */}
      <header
        style={{
          position: 'sticky',
          top: 0,
          zIndex: 60,
          background: 'var(--header-glass)',
          backdropFilter: 'blur(16px)',
          WebkitBackdropFilter: 'blur(16px)',
          borderBottom: '1px solid var(--border)',
          boxShadow: '0 8px 28px -18px rgba(14, 23, 38, 0.18)',
        }}
      >
        <nav
          aria-label="الرئيسية"
          style={{
            maxWidth: 1240,
            margin: '0 auto',
            padding: '12px clamp(14px, 3vw, 24px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 16,
          }}
        >
          <a href="#top" style={{ textDecoration: 'none', flexShrink: 0 }}>
            <ZekraLogo size={32} />
          </a>

          <div
            className="landing-desktop-links"
            style={{
              gap: 24,
              fontSize: 15,
              fontWeight: 500,
            }}
          >
            {navLinks.map((item) => (
              <a
                key={item.href}
                href={item.href}
                style={{ color: 'var(--ink-secondary)', textDecoration: 'none', whiteSpace: 'nowrap' }}
              >
                {item.label}
              </a>
            ))}
          </div>

          <div className="landing-desktop-actions" style={{ gap: 10 }}>
            <LangToggle />
            <motion.button
              whileHover={{ y: -1, scale: 1.05 }}
              whileTap={{ scale: 0.94 }}
              onClick={toggleDarkMode}
              aria-label={darkMode ? 'تفعيل الوضع الفاتح' : 'تفعيل الوضع الداكن'}
              style={{
                width: 40,
                height: 40,
                borderRadius: '50%',
                border: '1px solid var(--border)',
                background: 'var(--surface)',
                color: 'var(--ink)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
              }}
            >
              <ThemeIcon darkMode={darkMode} size={17} />
            </motion.button>
            <Link
              to="/login"
              style={{
                padding: '10px 18px',
                borderRadius: 999,
                color: 'var(--ink)',
                background: 'var(--surface)',
                border: '1px solid var(--border)',
                textDecoration: 'none',
                fontWeight: 700,
                fontSize: 14,
                whiteSpace: 'nowrap',
              }}
            >
              {isAr ? 'دخول النظام' : 'System Login'}
            </Link>
            <Link
              to="/try"
              style={{
                padding: '11px 22px',
                borderRadius: 999,
                background: 'linear-gradient(180deg, #3A93F7 0%, #1A7CF0 100%)',
                boxShadow:
                  '0 0 0 4px rgba(26,124,240,0.12), 0 10px 24px -8px rgba(26,124,240,0.6)',
                color: '#FFFFFF',
                textDecoration: 'none',
                fontWeight: 700,
                fontSize: 14,
                whiteSpace: 'nowrap',
              }}
            >
              {isAr ? 'جرّب التطبيق الآن' : 'Try Live Demo'}
            </Link>
          </div>

          {/* Mobile Navbar Controls */}
          <div className="landing-mobile-controls">
            <LangToggle />
            <motion.button
              whileTap={{ scale: 0.94 }}
              onClick={toggleDarkMode}
              aria-label={darkMode ? 'تفعيل الوضع الفاتح' : 'تفعيل الوضع الداكن'}
              style={{
                width: 38,
                height: 38,
                borderRadius: '50%',
                border: '1px solid var(--border)',
                background: 'var(--surface)',
                color: 'var(--ink)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
              }}
            >
              <ThemeIcon darkMode={darkMode} size={16} />
            </motion.button>
            <motion.button
              whileTap={{ scale: 0.94 }}
              type="button"
              onClick={() => setMobileMenuOpen((o) => !o)}
              aria-label={isAr ? 'القائمة' : 'Menu'}
              aria-expanded={mobileMenuOpen}
              style={{
                width: 38,
                height: 38,
                borderRadius: 12,
                border: '1px solid var(--border)',
                background: 'var(--surface)',
                color: 'var(--ink)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
              }}
            >
              {mobileMenuOpen ? <X size={18} /> : <Menu size={18} />}
            </motion.button>
          </div>
        </nav>

        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.22 }}
              style={{
                overflow: 'hidden',
                borderTop: '1px solid var(--border)',
                background: 'var(--surface)',
              }}
            >
              <div
                style={{
                  maxWidth: 1240,
                  margin: '0 auto',
                  padding: '16px clamp(16px, 4vw, 24px) 20px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 10,
                }}
              >
                {navLinks.map((item) => (
                  <a
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileMenuOpen(false)}
                    style={{
                      padding: '10px 12px',
                      borderRadius: 12,
                      color: 'var(--ink)',
                      textDecoration: 'none',
                      fontSize: 15,
                      fontWeight: 600,
                      background: 'var(--surface-soft)',
                    }}
                  >
                    {item.label}
                  </a>
                ))}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginTop: 6 }}>
                  <Link
                    to="/login"
                    onClick={() => setMobileMenuOpen(false)}
                    style={{
                      textAlign: 'center',
                      padding: '11px 14px',
                      borderRadius: 999,
                      color: 'var(--ink)',
                      background: 'var(--surface-soft)',
                      border: '1px solid var(--border)',
                      textDecoration: 'none',
                      fontWeight: 700,
                      fontSize: 14,
                    }}
                  >
                    {isAr ? 'دخول النظام' : 'System Login'}
                  </Link>
                  <Link
                    to="/try"
                    onClick={() => setMobileMenuOpen(false)}
                    style={{
                      textAlign: 'center',
                      padding: '11px 14px',
                      borderRadius: 999,
                      background: 'linear-gradient(180deg, #3A93F7 0%, #1A7CF0 100%)',
                      color: '#FFFFFF',
                      textDecoration: 'none',
                      fontWeight: 700,
                      fontSize: 14,
                    }}
                  >
                    {isAr ? 'جرّب التطبيق' : 'Live Demo'}
                  </Link>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* ============ HERO ============ */}
      <section
        id="top"
        style={{
          position: 'relative',
          overflow: 'hidden',
          background:
            'radial-gradient(ellipse 60% 55% at 50% 100%, rgba(26,124,240,0.30) 0%, rgba(26,124,240,0) 70%), radial-gradient(ellipse 40% 40% at 10% 70%, rgba(120,190,255,0.28) 0%, rgba(120,190,255,0) 70%), radial-gradient(ellipse 40% 40% at 92% 60%, rgba(120,190,255,0.26) 0%, rgba(120,190,255,0) 70%), var(--bg-landing)',
        }}
      >
        {/* Ambient breathing glow orbs */}
        <motion.div
          aria-hidden="true"
          animate={{ scale: [1, 1.18, 1], opacity: [0.35, 0.6, 0.35] }}
          transition={{ duration: 7, repeat: Infinity, ease: 'easeInOut' }}
          style={{
            position: 'absolute',
            top: -90,
            right: '12%',
            width: 340,
            height: 340,
            borderRadius: '50%',
            background: 'radial-gradient(circle, rgba(58,147,247,0.32) 0%, rgba(58,147,247,0) 70%)',
            pointerEvents: 'none',
          }}
        />
        <motion.div
          aria-hidden="true"
          animate={{ scale: [1, 1.15, 1], opacity: [0.28, 0.5, 0.28] }}
          transition={{ duration: 8.5, repeat: Infinity, ease: 'easeInOut', delay: 1.5 }}
          style={{
            position: 'absolute',
            top: 80,
            left: '8%',
            width: 280,
            height: 280,
            borderRadius: '50%',
            background: 'radial-gradient(circle, rgba(122,92,224,0.24) 0%, rgba(122,92,224,0) 70%)',
            pointerEvents: 'none',
          }}
        />
        <div
          style={{
            maxWidth: 1240,
            margin: '0 auto',
            padding: 'clamp(36px, 6vw, 64px) clamp(16px, 4vw, 24px) 0',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            textAlign: 'center',
            gap: 20,
          }}
        >
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 10,
              background: 'var(--card-glass)',
              border: '1px solid var(--border)',
              padding: '6px 6px 6px 16px',
              borderRadius: 999,
              fontSize: 15,
              color: 'var(--ink-secondary)',
              boxShadow: '0 6px 20px -10px rgba(26,124,240,0.35)',
            }}
          >
            <span
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 6,
                background: 'var(--primary-soft)',
                color: '#1A7CF0',
                padding: '5px 12px',
                borderRadius: 999,
                fontWeight: 700,
              }}
            >
              <Sparkles size={14} />
              {isAr ? 'جديد' : 'New'}
            </span>
            <span>{isAr ? 'رفيق ذكي لمتابعة الذاكرة بالصوت' : 'AI Voice Companion for Memory Care'}</span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.08 }}
            style={{
              margin: 0,
              fontSize: 'clamp(42px, 6vw, 82px)',
              lineHeight: 1.15,
              letterSpacing: '-1px',
              maxWidth: 980,
            }}
          >
            {isAr ? (
              <>
                <span style={{ fontWeight: 900, color: '#1A7CF0' }}>ذكاء اصطناعي</span>{' '}
                <span style={{ fontWeight: 300, color: 'var(--ink-muted)' }}>يسمع صوته</span>
                <br />
                <span style={{ fontWeight: 300, color: 'var(--ink-muted)' }}>ويحرس</span>{' '}
                <span style={{ fontWeight: 900, color: 'var(--ink)' }}>ذاكرته</span>
              </>
            ) : (
              <>
                <span style={{ fontWeight: 900, color: '#1A7CF0' }}>AI That Listens</span>{' '}
                <span style={{ fontWeight: 300, color: 'var(--ink-muted)' }}>to Their Voice</span>
                <br />
                <span style={{ fontWeight: 300, color: 'var(--ink-muted)' }}>And Guards</span>{' '}
                <span style={{ fontWeight: 900, color: 'var(--ink)' }}>Their Memory</span>
              </>
            )}
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.16 }}
            style={{
              margin: 0,
              fontSize: 20,
              lineHeight: 1.75,
              color: 'var(--ink-muted)',
              maxWidth: 640,
            }}
          >
            {isAr
              ? 'دقيقة صوت كل يوم يحكي فيها المريض عن يومه. VoxMind يحلل طريقة كلامه، يرصد أي تغيّر في الذاكرة مبكراً، ويضعه أمام طبيبه في لوحة متابعة واضحة.'
              : 'One minute of voice each day sharing how their day went. VoxMind analyzes speech patterns, spots early memory shifts, and surfaces clear insights to their doctor.'}
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.24 }}
            style={{ display: 'flex', gap: 12, flexWrap: 'wrap', justifyContent: 'center' }}
          >
            <Link
              to="/try"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 10,
                padding: '16px 28px',
                borderRadius: 999,
                background: 'linear-gradient(180deg, #3A93F7 0%, #1A7CF0 100%)',
                color: '#FFFFFF',
                textDecoration: 'none',
                fontSize: 18,
                fontWeight: 700,
                boxShadow:
                  '0 0 0 4px rgba(26,124,240,0.14), 0 14px 30px -8px rgba(26,124,240,0.65)',
              }}
            >
              {isAr ? 'جرّب التطبيق بالمايك' : 'Try Live Voice Demo'}
              <ArrowLeft size={18} />
            </Link>
            <Link
              to="/login"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 10,
                padding: '16px 28px',
                borderRadius: 999,
                background: 'var(--card-glass)',
                color: 'var(--ink)',
                border: '1px solid var(--border)',
                textDecoration: 'none',
                fontSize: 18,
                fontWeight: 600,
              }}
            >
              {isAr ? 'دخول الأطباء والمستشفيات' : 'Medical Portal Login'}
              <ArrowLeft size={18} />
            </Link>
          </motion.div>

          {/* stage: phone + floating cards */}
          <div className="hero-stage">
            {/* right cards */}
            <motion.div
              initial={{ opacity: 0, x: 24 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6, delay: 0.3 }}
              className="float-slow hero-float-right"
              style={{
                display: 'flex',
                gap: 10,
                padding: 10,
                borderRadius: 26,
                background: 'var(--card-glass)',
                border: '1px solid var(--border)',
                boxShadow: '0 20px 50px -20px rgba(26,124,240,0.35)',
                backdropFilter: 'blur(14px)',
              }}
            >
              <div
                className="hero-float-stat"
                style={{
                  background: 'var(--surface)',
                  borderRadius: 18,
                  padding: 14,
                  textAlign: 'right',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 6,
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: 13, color: 'var(--ink-muted)' }}>{isAr ? 'مؤشر الطلاقة' : 'Fluency Index'}</span>
                  <span
                    style={{
                      width: 26,
                      height: 26,
                      borderRadius: 8,
                      background: 'var(--primary-soft)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: '#1A7CF0',
                    }}
                  >
                    <TrendingUp size={15} />
                  </span>
                </div>
                <div style={{ display: 'flex', alignItems: 'baseline', gap: 4 }}>
                  <span style={{ fontSize: 30, fontWeight: 900, lineHeight: 1 }}><CountUpNumber value={82} /></span>
                  <span style={{ fontSize: 12, color: 'var(--ink-muted)' }}>/100</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11 }}>
                  <span style={{ color: 'var(--ink-muted)' }}>{isAr ? 'آخر 30 يوم' : 'Last 30d'}</span>
                  <span style={{ color: '#13865A', fontWeight: 700 }}>{isAr ? 'مستقر' : 'Stable'}</span>
                </div>
              </div>

              <div
                className="hero-float-stat"
                style={{
                  background: 'var(--surface)',
                  borderRadius: 18,
                  padding: 14,
                  textAlign: 'right',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 6,
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: 13, color: 'var(--ink-muted)' }}>{isAr ? 'الالتزام' : 'Streak'}</span>
                  <span
                    style={{
                      width: 26,
                      height: 26,
                      borderRadius: 8,
                      background: 'var(--warn-bg)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: '#C26A06',
                    }}
                  >
                    <Flame size={15} />
                  </span>
                </div>
                <div style={{ display: 'flex', alignItems: 'baseline', gap: 4 }}>
                  <span style={{ fontSize: 30, fontWeight: 900, lineHeight: 1 }}><CountUpNumber value={12} /></span>
                  <span style={{ fontSize: 12, color: 'var(--ink-muted)' }}>{isAr ? 'يوم' : 'days'}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11 }}>
                  <span style={{ color: 'var(--ink-muted)' }}>{isAr ? 'تسجيل يومي' : 'Daily voice'}</span>
                  <span style={{ color: '#1A7CF0', fontWeight: 700 }}>{isAr ? 'متتالي' : 'In a row'}</span>
                </div>
              </div>
            </motion.div>

            {/* left card */}
            <motion.div
              initial={{ opacity: 0, x: -24 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6, delay: 0.35 }}
              className="float-slow-delayed hero-float-left"
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 12,
                padding: 12,
                borderRadius: 26,
                background: 'var(--card-glass)',
                border: '1px solid var(--border)',
                boxShadow: '0 20px 50px -20px rgba(26,124,240,0.35)',
                backdropFilter: 'blur(14px)',
              }}
            >
              <div
                style={{
                  flex: 1,
                  minWidth: 0,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 12,
                  background: 'var(--surface)',
                  borderRadius: 18,
                  padding: '12px 14px',
                  textAlign: 'right',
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
                    flexShrink: 0,
                    fontSize: 16,
                    fontWeight: 900,
                    color: 'var(--primary-dark)',
                  }}
                >
                  {isAr ? 'د.س' : 'DS'}
                </span>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 2, minWidth: 0 }}>
                  <span style={{ fontSize: 16, fontWeight: 700 }}>{isAr ? 'تواصل مع الطبيب' : 'Doctor Connected'}</span>
                  <span style={{ fontSize: 12, color: 'var(--ink-muted)' }}>
                    {isAr ? 'د. سارة اطّلعت على تسجيل اليوم' : 'Dr. Sara reviewed today\'s recording'}
                  </span>
                </div>
              </div>
              <Link
                to="/family"
                title="افتح تواصل العائلة مع الطبيب"
                style={{
                  width: 52,
                  height: 52,
                  borderRadius: '50%',
                  background: '#0E1726',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                  color: '#FFFFFF',
                }}
              >
                <Phone size={20} />
              </Link>
            </motion.div>

            {/* interactive phone */}
            <motion.div
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.25 }}
              className="hero-phone"
              style={{
                borderRadius: '52px 52px 0 0',
                background: '#121A2A',
                padding: '11px 11px 0',
                boxShadow: '0 40px 80px -30px rgba(14,23,38,0.55)',
              }}
            >
              <div
                style={{
                  position: 'relative',
                  height: '100%',
                  borderRadius: '42px 42px 0 0',
                  overflow: 'hidden',
                  background: 'linear-gradient(180deg, #5AA8FA 0%, #2F8BF2 45%, #1A6FE0 100%)',
                  padding: '48px 18px 0',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: 16,
                  color: '#FFFFFF',
                }}
              >
                <div
                  style={{
                    position: 'absolute',
                    top: 12,
                    left: '50%',
                    transform: 'translateX(-50%)',
                    width: 96,
                    height: 28,
                    borderRadius: 999,
                    background: '#121A2A',
                  }}
                />
                <div
                  style={{
                    width: '100%',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                  }}
                >
                  <Link
                    to="/patient"
                    aria-label="افتح تطبيق المريض"
                    style={{
                      width: 38,
                      height: 38,
                      borderRadius: '50%',
                      background: 'rgba(255,255,255,0.18)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: '#FFFFFF',
                    }}
                  >
                    <ArrowRight size={18} />
                  </Link>
                  <span style={{ fontSize: 17, fontWeight: 700 }}>{isAr ? 'سؤال اليوم' : 'Today\'s Question'}</span>
                  <button
                    onClick={() => setHeroPlaying((p) => !p)}
                    aria-label="تبديل الموجة"
                    style={{
                      width: 38,
                      height: 38,
                      borderRadius: '50%',
                      background: 'rgba(255,255,255,0.18)',
                      border: 'none',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: '#FFFFFF',
                      cursor: 'pointer',
                    }}
                  >
                    <MoreVertical size={18} />
                  </button>
                </div>

                <AnimatePresence mode="wait">
                  <motion.p
                    key={selectedTopic}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.2 }}
                    style={{
                      margin: '6px 0 0',
                      fontSize: 21,
                      lineHeight: 1.45,
                      fontWeight: 700,
                      textAlign: 'center',
                      minHeight: 62,
                    }}
                  >
                    {isAr ? TOPIC_QUESTIONS[selectedTopic] : (TOPIC_QUESTIONS_EN[selectedTopic] || 'Tell us about your day… what did you do today?')}
                  </motion.p>
                </AnimatePresence>

                <div
                  style={{
                    display: 'flex',
                    flexWrap: 'wrap',
                    justifyContent: 'center',
                    gap: 8,
                    marginTop: 2,
                  }}
                >
                  {TOPIC_HINTS.map((topic) => {
                    const active = selectedTopic === topic;
                    return (
                      <button
                        key={isAr ? topic : ({ 'الفطار': 'Breakfast', 'العيلة': 'Family', 'الشغل زمان': 'Past Work', 'الجيران': 'Neighbors', 'المشي': 'Walking' }[topic] || topic)}
                        onClick={() => setSelectedTopic(topic)}
                        style={{
                          background: active ? '#FFFFFF' : 'rgba(255,255,255,0.22)',
                          color: active ? '#1A6FE0' : '#FFFFFF',
                          border: active ? 'none' : '1px solid rgba(255,255,255,0.35)',
                          padding: '6px 12px',
                          borderRadius: 999,
                          fontSize: 13,
                          fontWeight: active ? 700 : 500,
                          cursor: 'pointer',
                        }}
                      >
                        {isAr ? topic : ({ 'الفطار': 'Breakfast', 'العيلة': 'Family', 'الشغل زمان': 'Past Work', 'الجيران': 'Neighbors', 'المشي': 'Walking' }[topic] || topic)}
                      </button>
                    );
                  })}
                </div>

                <div style={{ marginTop: 14, width: '100%', display: 'flex', justifyContent: 'center' }}>
                  <AnimatedWaveform
                    bars={[11, 26, 32, 18, 10, 22, 27, 33, 11, 10, 29, 27, 37, 32, 22, 20, 40, 20, 15, 12, 23, 24, 19, 22, 25, 29, 33, 24, 14, 29]}
                    playing={heroPlaying}
                    progress={1}
                    activeColor="rgba(255,255,255,0.88)"
                    height={40}
                    barWidth={4}
                    gap={3}
                  />
                </div>

                <Link
                  to="/patient/recording"
                  aria-label="ابدأ تجربة التسجيل"
                  className="pulse-ring-white"
                  style={{
                    marginTop: 8,
                    width: 108,
                    height: 108,
                    borderRadius: '50%',
                    background:
                      'radial-gradient(circle at 35% 30%, #FFFFFF 0%, #CFE8FF 22%, #7FC0FF 50%, #3A8CF5 75%, rgba(58,140,245,0.4) 100%)',
                    boxShadow:
                      '0 0 0 10px rgba(255,255,255,0.14), 0 0 60px 10px rgba(180,220,255,0.7)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: '#0B5BC4',
                  }}
                >
                  <Mic size={36} />
                </Link>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ============ PROBLEM ============ */}
      <section className="landing-section">
        <FadeUp>
          <div
            style={{
              background: 'var(--surface)',
              borderRadius: 'clamp(22px, 4vw, 32px)',
              padding: 'clamp(24px, 5vw, 56px)',
              display: 'flex',
              flexWrap: 'wrap',
              gap: 'clamp(28px, 4vw, 48px)',
              alignItems: 'center',
              border: '1px solid var(--border)',
            }}
          >
            <div style={{ flex: '1 1 300px', minWidth: 0 }}>
              <p style={{ margin: '0 0 14px', fontSize: 15, fontWeight: 700, color: '#1A7CF0' }}>
                {isAr ? 'لماذا VoxMind؟' : 'Why VoxMind?'}
              </p>
              <h2
                style={{
                  margin: 0,
                  fontSize: 'clamp(32px, 3.6vw, 48px)',
                  lineHeight: 1.2,
                  fontWeight: 900,
                }}
              >
                {isAr ? 'الزهايمر لا ينتظر موعد العيادة' : 'Alzheimer\'s doesn\'t wait for clinic visits'}
              </h2>
            </div>

            <div
              style={{
                flex: '1.4 1 380px',
                minWidth: 0,
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 210px), 1fr))',
                gap: 28,
              }}
            >
              {[
                {
                  num: '01',
                  title: isAr ? 'التغيّر يحدث بين الزيارات' : 'Changes happen between visits',
                  desc: isAr ? 'الطبيب يرى المريض دقائق كل بضعة شهور، بينما التغيّر يتراكم يوماً بعد يوم بصمت.' : 'Doctors see patients for minutes every few months, while subtle shifts accumulate silently every day.',
                },
                {
                  num: '02',
                  title: isAr ? 'الكلام يسبق الأعراض الواضحة' : 'Speech reflects changes early',
                  desc: isAr ? 'صعوبة إيجاد الكلمة والتوقف الطويل والتكرار علامات تظهر في الكلام قبل أن تلاحظها الأسرة.' : 'Word-finding pauses and repetition appear in daily speech long before families notice.',
                },
                {
                  num: '03',
                  title: isAr ? 'الأسرة تحتاج من يطمئنها' : 'Families need peace of mind',
                  desc: isAr ? 'بدل القلق اليومي والتخمين، صورة واضحة عن حال من تحبهم ومتى يجب التدخل.' : 'Instead of daily guesswork, get a clear picture of how your loved one is doing.',
                },
              ].map((item) => (
                <div key={item.num} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  <span style={{ fontSize: 44, fontWeight: 900, color: '#D3DEEC', lineHeight: 1 }}>
                    {item.num}
                  </span>
                  <h3 style={{ margin: 0, fontSize: 20, fontWeight: 700 }}>{item.title}</h3>
                  <p style={{ margin: 0, fontSize: 16, lineHeight: 1.7, color: 'var(--ink-muted)' }}>
                    {item.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </FadeUp>
      </section>

      {/* ============ HOW IT WORKS ============ */}
      <section id="how" className="landing-section-tight">
        <FadeUp>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14, maxWidth: 720, marginBottom: 'clamp(28px, 4vw, 48px)' }}>
            <p style={{ margin: 0, fontSize: 15, fontWeight: 700, color: '#1A7CF0' }}>{isAr ? 'كيف يعمل' : 'How it works'}</p>
            <h2
              style={{
                margin: 0,
                fontSize: 'clamp(32px, 3.6vw, 48px)',
                lineHeight: 1.2,
                fontWeight: 900,
              }}
            >
              {isAr ? 'ثلاث خطوات، ودقيقة واحدة في اليوم' : 'Three steps, one minute a day'}
            </h2>
          </div>
        </FadeUp>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 270px), 1fr))',
            gap: 20,
          }}
        >
          <FadeUp delay={0.05}>
            <div
              style={{
                background: 'var(--surface)',
                border: '1px solid var(--border)',
                borderRadius: 28,
                padding: 32,
                display: 'flex',
                flexDirection: 'column',
                gap: 20,
                height: '100%',
              }}
            >
              <div
                style={{
                  width: 56,
                  height: 56,
                  borderRadius: 16,
                  background: 'var(--primary-soft)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#1A7CF0',
                }}
              >
                <Mic size={28} />
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                <span style={{ fontSize: 14, color: 'var(--ink-muted)', fontWeight: 500 }}>
                  {isAr ? 'الخطوة 1 · المريض' : 'Step 1 · Patient'}
                </span>
                <h3 style={{ margin: 0, fontSize: 24, fontWeight: 700 }}>{isAr ? 'يحكي عن يومه' : 'Shares their day'}</h3>
                <p style={{ margin: 0, fontSize: 16, lineHeight: 1.75, color: 'var(--ink-muted)' }}>
                  {isAr ? 'زر واحد كبير وسؤال بسيط: «احكِ لنا عن يومك». يتكلم بطريقته وبلهجته، والتطبيق يذكّره بلطف في موعده كل يوم.' : 'One large button and a gentle daily prompt. They speak naturally in their own voice while the app reminds them kindly every day.'}
                </p>
              </div>
            </div>
          </FadeUp>

          <FadeUp delay={0.12}>
            <div
              style={{
                background: '#1A7CF0',
                color: '#F7FAFE',
                borderRadius: 28,
                padding: 32,
                display: 'flex',
                flexDirection: 'column',
                gap: 20,
                height: '100%',
                boxShadow: '0 24px 48px -24px rgba(26,124,240,0.8)',
              }}
            >
              <div
                style={{
                  width: 56,
                  height: 56,
                  borderRadius: 16,
                  background: 'rgba(255,255,255,0.14)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#F7FAFE',
                }}
              >
                <Sparkles size={28} />
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                <span style={{ fontSize: 14, color: '#CFE3FD', fontWeight: 500 }}>
                  {isAr ? 'الخطوة 2 · الذكاء الاصطناعي' : 'Step 2 · AI Analysis'}
                </span>
                <h3 style={{ margin: 0, fontSize: 24, fontWeight: 700 }}>{isAr ? 'يسمع ما بين الكلمات' : 'Listens between words'}</h3>
                <p style={{ margin: 0, fontSize: 16, lineHeight: 1.75, color: '#DCEAFD' }}>
                  {isAr ? 'يحلل أكثر من مؤشر لغوي وصوتي، ويقارن كل تسجيل بخط الأساس الخاص بالمريض نفسه — لا بمتوسط عام.' : 'Analyzes 6+ linguistic and acoustic biomarkers, comparing every recording against the patient\'s own personal baseline.'}
                </p>
              </div>
            </div>
          </FadeUp>

          <FadeUp delay={0.18}>
            <div
              style={{
                background: 'var(--surface)',
                border: '1px solid var(--border)',
                borderRadius: 28,
                padding: 32,
                display: 'flex',
                flexDirection: 'column',
                gap: 20,
                height: '100%',
              }}
            >
              <div
                style={{
                  width: 56,
                  height: 56,
                  borderRadius: 16,
                  background: '#F6E7CF',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: 'var(--warn-ink)',
                }}
              >
                <TrendingUp size={28} />
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                <span style={{ fontSize: 14, color: 'var(--ink-muted)', fontWeight: 500 }}>
                  {isAr ? 'الخطوة 3 · الطبيب' : 'Step 3 · Doctor'}
                </span>
                <h3 style={{ margin: 0, fontSize: 24, fontWeight: 700 }}>{isAr ? 'يتابع ويتدخل في الوقت الصح' : 'Acts at the right time'}</h3>
                <p style={{ margin: 0, fontSize: 16, lineHeight: 1.75, color: 'var(--ink-muted)' }}>
                  {isAr ? 'لوحة متابعة تعرض الاتجاه على مدى أسابيع، وتنبّه الطبيب فور ظهور تغيّر يستحق المراجعة.' : 'A clinical dashboard showing multi-week trends and alerting doctors as soon as a meaningful shift appears.'}
                </p>
              </div>
            </div>
          </FadeUp>
        </div>
      </section>

      {/* ============ SIGNALS ============ */}
      <section id="signals" style={{ background: '#0E1726', color: '#F7FAFE' }}>
        <div
          className="landing-section"
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: 'clamp(32px, 5vw, 64px)',
          }}
        >
          <div style={{ flex: '1 1 310px', minWidth: 0, display: 'flex', flexDirection: 'column', gap: 20 }}>
            <p style={{ margin: 0, fontSize: 15, fontWeight: 700, color: '#E9A23B' }}>
              {isAr ? 'ماذا يسمع الذكاء الاصطناعي؟' : 'What does the AI hear?'}
            </p>
            <h2
              style={{
                margin: 0,
                fontSize: 'clamp(32px, 3.6vw, 48px)',
                lineHeight: 1.2,
                fontWeight: 900,
              }}
            >
              {isAr ? 'ست إشارات في كل تسجيل' : 'Six signals in every recording'}
            </h2>
            <p style={{ margin: 0, fontSize: 18, lineHeight: 1.8, color: '#B4BFD0' }}>
              {isAr ? 'لا يهتم VoxMind بما يقوله المريض بقدر ما يهتم بكيف يقوله. كل إشارة تُقاس يومياً وتُرسم على خط زمني أمام الطبيب.' : 'VoxMind focuses not on what the patient says, but how they say it. Every signal is measured daily on a clear timeline.'}
            </p>

            <motion.div
              animate={{
                boxShadow: signalPlaying
                  ? '0 0 0 1px rgba(124, 192, 255, 0.38), 0 20px 44px -18px rgba(26, 124, 240, 0.45)'
                  : '0 0 0 1px rgba(255, 255, 255, 0.04)',
              }}
              transition={{ duration: 0.35 }}
              style={{
                marginTop: 12,
                background: '#18243A',
                borderRadius: 20,
                padding: '20px 22px',
                display: 'flex',
                flexDirection: 'column',
                gap: 14,
              }}
            >
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  fontSize: 14,
                  color: '#B4BFD0',
                }}
              >
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                  {signalPlaying && (
                    <motion.span
                      animate={{ scale: [1, 1.35, 1], opacity: [1, 0.45, 1] }}
                      transition={{ duration: 1.2, repeat: Infinity }}
                      style={{
                        width: 8,
                        height: 8,
                        borderRadius: '50%',
                        background: '#38BDF8',
                        display: 'inline-block',
                      }}
                    />
                  )}
                  {isAr ? 'تسجيل الثلاثاء' : 'Tuesday Recording'}
                </span>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <span>{isAr ? '0:52 د' : '0:52 min'}</span>
                  <motion.button
                    whileHover={{ scale: 1.08 }}
                    whileTap={{ scale: 0.92 }}
                    onClick={() => setSignalPlaying((p) => !p)}
                    aria-label={signalPlaying ? 'إيقاف مؤقت' : 'تشغيل'}
                    style={{
                      width: 32,
                      height: 32,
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
                    {signalPlaying ? <Pause size={14} /> : <Play size={14} />}
                  </motion.button>
                </div>
              </div>

              <AnimatedWaveform
                bars={[11, 13, 24, 7, 8, 18, 25, 20, 6, 10, 19, 12, 10, 23, 23, 17, 18, 19, 26, 20, 20, 20, 7, 24, 22, 20]}
                playing={signalPlaying}
                progress={1}
                activeColor="#7CC0FF"
                height={30}
                barWidth={4}
                gap={3}
              />

              <p style={{ margin: 0, fontSize: 15, lineHeight: 1.8, color: '#E4EAF3' }}>
                {isAr ? '«النهارده صحيت بدري وعملت الشاي و…' : '"This morning I woke up early, made tea, and…'}{' '}
                <motion.span
                  animate={
                    signalPlaying
                      ? {
                          backgroundColor: [
                            'rgba(233,162,59,0.2)',
                            'rgba(233,162,59,0.45)',
                            'rgba(233,162,59,0.2)',
                          ],
                          scale: [1, 1.03, 1],
                        }
                      : { backgroundColor: 'rgba(233,162,59,0.22)', scale: 1 }
                  }
                  transition={{
                    duration: 1.6,
                    repeat: signalPlaying ? Infinity : 0,
                    ease: 'easeInOut',
                  }}
                  style={{
                    display: 'inline-block',
                    color: '#F3C77F',
                    borderRadius: 6,
                    padding: '0 6px',
                  }}
                >
                  {isAr ? 'إمم… اسمه إيه' : 'umm… what\'s it called'}
                </motion.span>{' '}
                {isAr ? '… الجرنال، وقعدت في البلكونة»' : '… the newspaper, and sat on the balcony"'}
              </p>

              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', fontSize: 13 }}>
                <motion.span
                  animate={
                    signalPlaying
                      ? { y: [0, -2, 0], boxShadow: ['0 0 0 rgba(233,162,59,0)', '0 0 12px rgba(233,162,59,0.38)', '0 0 0 rgba(233,162,59,0)'] }
                      : { y: 0 }
                  }
                  transition={{ duration: 1.8, repeat: signalPlaying ? Infinity : 0 }}
                  style={{
                    background: 'rgba(233,162,59,0.16)',
                    color: '#F3C77F',
                    padding: '5px 10px',
                    borderRadius: 999,
                  }}
                >
                  {isAr ? 'توقف 2.4 ث' : 'Pause 2.4s'}
                </motion.span>
                <motion.span
                  animate={
                    signalPlaying
                      ? { y: [0, -2, 0], boxShadow: ['0 0 0 rgba(233,162,59,0)', '0 0 12px rgba(233,162,59,0.38)', '0 0 0 rgba(233,162,59,0)'] }
                      : { y: 0 }
                  }
                  transition={{ duration: 1.8, delay: 0.45, repeat: signalPlaying ? Infinity : 0 }}
                  style={{
                    background: 'rgba(233,162,59,0.16)',
                    color: '#F3C77F',
                    padding: '5px 10px',
                    borderRadius: 999,
                  }}
                >
                  {isAr ? 'بحث عن كلمة' : 'Word finding'}
                </motion.span>
              </div>
            </motion.div>
          </div>

          <div
            style={{
              flex: '1.5 1 420px',
              minWidth: 0,
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 220px), 1fr))',
              gap: 1,
              background: '#223049',
              borderRadius: 28,
              overflow: 'hidden',
            }}
          >
            {[
              {
                title: isAr ? 'التوقف والتردد' : 'Pauses & Hesitation',
                desc: isAr ? 'طول الصمت وعدده، وأصوات التردد مثل «إمم» و«آآ».' : 'Silence duration, frequency, and hesitation fillers like "umm".',
              },
              {
                title: isAr ? 'إيجاد الكلمات' : 'Word Finding',
                desc: isAr ? 'استبدال الأسماء بكلمات عامة مثل «الحاجة دي» أو الدوران حول الكلمة.' : 'Replacing specific nouns with generic words or circumlocution.',
              },
              {
                title: isAr ? 'التكرار' : 'Repetition',
                desc: isAr ? 'إعادة نفس الجملة أو القصة داخل التسجيل الواحد أو عبر الأيام.' : 'Repeating the same phrase or story within a session or across days.',
              },
              {
                title: isAr ? 'سرعة الكلام' : 'Speech Rate',
                desc: isAr ? 'عدد الكلمات في الدقيقة وإيقاع الجمل مقارنة بخط أساسه.' : 'Words per minute and sentence rhythm compared to personal baseline.',
              },
              {
                title: isAr ? 'ثراء المفردات' : 'Vocabulary Richness',
                desc: isAr ? 'تنوّع الكلمات المستخدمة، وانكماش القاموس اليومي مع الوقت.' : 'Lexical diversity and shifts in daily vocabulary range over time.',
              },
              {
                title: isAr ? 'ترابط الحديث' : 'Discourse Coherence',
                desc: isAr ? 'هل يكمل الفكرة؟ هل يتذكر أحداث الأمس والأسماء والأماكن؟' : 'Completing thoughts and recalling recent events, names, and places.',
              },
            ].map((s, idx) => (
              <motion.div
                key={s.title}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.45, delay: idx * 0.06 }}
                whileHover={{ backgroundColor: '#132038', y: -2 }}
                style={{
                  background: '#0E1726',
                  padding: 28,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 12,
                  transition: 'background-color 0.2s ease',
                }}
              >
                <motion.span
                  animate={{ scale: [1, 1.35, 1], opacity: [0.75, 1, 0.75] }}
                  transition={{ duration: 2.6, repeat: Infinity, delay: idx * 0.3 }}
                  style={{
                    width: 10,
                    height: 10,
                    borderRadius: '50%',
                    background: '#7CC0FF',
                    display: 'inline-block',
                  }}
                />
                <h3 style={{ margin: 0, fontSize: 20, fontWeight: 700 }}>{s.title}</h3>
                <p style={{ margin: 0, fontSize: 15, lineHeight: 1.7, color: '#B4BFD0' }}>
                  {s.desc}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ============ DOCTORS ============ */}
      <section id="doctors" className="landing-section">
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: 'clamp(28px, 4vw, 48px)',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: 'clamp(28px, 4vw, 48px)',
          }}
        >
          <div
            style={{
              flex: '1 1 320px',
              minWidth: 0,
              display: 'flex',
              flexDirection: 'column',
              gap: 14,
              maxWidth: 600,
            }}
          >
            <p style={{ margin: 0, fontSize: 15, fontWeight: 700, color: '#1A7CF0' }}>{isAr ? 'للأطباء' : 'For Doctors'}</p>
            <h2
              style={{
                margin: 0,
                fontSize: 'clamp(32px, 3.6vw, 48px)',
                lineHeight: 1.2,
                fontWeight: 900,
              }}
            >
              {isAr ? 'كل مرضاك في لوحة واحدة، والأهم يظهر أولاً' : 'All your patients in one dashboard, prioritized'}
            </h2>
            <p style={{ margin: 0, fontSize: 18, lineHeight: 1.8, color: 'var(--ink-muted)' }}>
              {isAr ? 'يرتّب VoxMind المرضى حسب درجة التغيّر، فتبدأ يومك بمن يحتاجك فعلاً. اسمع أي تسجيل، واقرأ نصه، وشاهد الاتجاه على مدى شهور.' : 'VoxMind prioritizes patients by degree of change so you start your day with those who need you most.'}
            </p>
            <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginTop: 8 }}>
              <Link
                to="/doctor"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 10,
                  padding: '15px 26px',
                  borderRadius: 999,
                  background: 'linear-gradient(180deg, #3A93F7 0%, #1A7CF0 100%)',
                  color: '#FFFFFF',
                  textDecoration: 'none',
                  fontSize: 16,
                  fontWeight: 700,
                  boxShadow:
                    '0 0 0 4px rgba(26,124,240,0.12), 0 12px 26px -8px rgba(26,124,240,0.6)',
                }}
              >
                {isAr ? 'افتح لوحة الطبيب الكاملة' : 'Open Doctor Dashboard'}
                <ArrowLeft size={16} />
              </Link>
              <button
                onClick={() => setDemoModalOpen(true)}
                style={{
                  padding: '15px 24px',
                  borderRadius: 999,
                  background: 'var(--surface)',
                  border: '1px solid var(--border)',
                  color: 'var(--ink)',
                  fontSize: 16,
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                {isAr ? 'اطلب عرضاً لعيادتك' : 'Request Clinic Demo'}
              </button>
            </div>
          </div>

          <div
            style={{
              flex: '1 1 380px',
              minWidth: 0,
              position: 'relative',
              aspectRatio: '4 / 3',
              borderRadius: 28,
              overflow: 'hidden',
              background: '#DCEAFB',
            }}
          >
            <img
              src="/assets/090de0e6f8464488e12478c0e23a9590.jpg"
              alt="طبيبة تتابع حالة مريض على حاسوبها في العيادة"
              style={{
                position: 'absolute',
                inset: 0,
                width: '100%',
                height: '100%',
                objectFit: 'cover',
                objectPosition: '70% center',
              }}
            />
            <div
              style={{
                position: 'absolute',
                bottom: 16,
                right: 16,
                display: 'flex',
                alignItems: 'center',
                gap: 10,
                background: 'linear-gradient(180deg, #3A93F7 0%, #1A7CF0 100%)',
                borderRadius: 999,
                padding: '8px 18px 8px 10px',
                boxShadow: '0 12px 26px -10px rgba(26,124,240,0.75)',
              }}
            >
              <span
                style={{
                  width: 32,
                  height: 32,
                  borderRadius: '50%',
                  background: 'rgba(255,255,255,0.2)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#FFFFFF',
                }}
              >
                <Bell size={16} />
              </span>
              <span style={{ fontSize: 14, fontWeight: 700, color: '#FFFFFF' }}>
                {isAr ? '3 مرضى يحتاجون مراجعتك اليوم' : '3 patients need your review today'}
              </span>
            </div>
          </div>
        </div>

        {/* interactive dashboard preview */}
        <FadeUp>
          <div
            style={{
              background: 'var(--surface)',
              border: '1px solid var(--border)',
              borderRadius: 28,
              padding: 14,
              boxShadow: '0 40px 80px -40px rgba(14,23,38,0.3)',
            }}
          >
            <div
              style={{
                background: 'var(--surface-soft)',
                borderRadius: 18,
                display: 'flex',
                flexWrap: 'wrap',
                minHeight: 460,
                overflow: 'hidden',
              }}
            >
              <div
                className="mock-dash-sidebar"
                style={{
                  flex: '0 1 220px',
                  minWidth: 0,
                  background: '#0E1726',
                  color: '#F7FAFE',
                  padding: '24px 18px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 6,
                }}
              >
                <div style={{ marginBottom: 16 }}>
                  <ZekraLogo size={26} dark />
                </div>
                {[
                  { id: 'patients', label: isAr ? 'المرضى' : 'Patients' },
                  { id: 'alerts', label: isAr ? 'التنبيهات' : 'Alerts' },
                  { id: 'recordings', label: isAr ? 'التسجيلات' : 'Recordings' },
                  { id: 'reports', label: isAr ? 'التقارير' : 'Reports' },
                ].map((t) => (
                  <button
                    key={t.id}
                    onClick={() => setPreviewTab(t.id)}
                    style={{
                      textAlign: 'right',
                      border: 'none',
                      background:
                        previewTab === t.id ? 'rgba(124,192,255,0.16)' : 'transparent',
                      color: previewTab === t.id ? '#FFFFFF' : '#A7B3C6',
                      padding: '10px 12px',
                      borderRadius: 10,
                      fontSize: 14,
                      fontWeight: previewTab === t.id ? 700 : 400,
                      cursor: 'pointer',
                    }}
                  >
                    {t.label}
                  </button>
                ))}
                <Link
                  to="/doctor"
                  style={{
                    marginTop: 'auto',
                    textAlign: 'center',
                    padding: '10px 12px',
                    borderRadius: 10,
                    background: '#1A7CF0',
                    color: '#FFFFFF',
                    textDecoration: 'none',
                    fontSize: 13,
                    fontWeight: 700,
                  }}
                >
                  {isAr ? 'فتح الداشبورد كاملة' : 'Open Full Dashboard'}
                </Link>
              </div>

              <div
                className="mock-dash-body"
                style={{
                  flex: '999 1 420px',
                  minWidth: 0,
                  padding: 24,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 18,
                }}
              >
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 145px), 1fr))',
                    gap: 12,
                  }}
                >
                  <div
                    style={{
                      background: 'var(--surface)',
                      borderRadius: 14,
                      padding: 16,
                      border: '1px solid var(--border-soft)',
                    }}
                  >
                    <span style={{ fontSize: 13, color: 'var(--ink-muted)' }}>{isAr ? 'مرضى نشطون' : 'Active Patients'}</span>
                    <div style={{ fontSize: 30, fontWeight: 900, marginTop: 4 }}><CountUpNumber value={48} /></div>
                  </div>
                  <div
                    style={{
                      background: 'var(--surface)',
                      borderRadius: 14,
                      padding: 16,
                      border: '1px solid var(--border-soft)',
                    }}
                  >
                    <span style={{ fontSize: 13, color: 'var(--ink-muted)' }}>{isAr ? 'تسجيلات اليوم' : 'Today\'s Recordings'}</span>
                    <div style={{ fontSize: 30, fontWeight: 900, marginTop: 4 }}><CountUpNumber value={41} /></div>
                  </div>
                  <div
                    style={{
                      background: 'var(--warn-bg)',
                      borderRadius: 14,
                      padding: 16,
                      border: '1px solid var(--border)',
                    }}
                  >
                    <span style={{ fontSize: 13, color: 'var(--warn-ink)' }}>{isAr ? 'تحتاج مراجعة' : 'Needs Review'}</span>
                    <div style={{ fontSize: 30, fontWeight: 900, marginTop: 4, color: 'var(--warn-ink)' }}>
                      <CountUpNumber value={3} />
                    </div>
                  </div>
                </div>

                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 14 }}>
                  <div
                    style={{
                      flex: '1.4 1 340px',
                      minWidth: 0,
                      background: 'var(--surface)',
                      borderRadius: 14,
                      padding: 18,
                      border: '1px solid var(--border-soft)',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 10,
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ fontSize: 16, fontWeight: 700 }}>
                        {isAr ? 'أ. محمود عبد الحميد · 76 سنة' : 'Mahmoud Abdel Hamid · 76y'}
                      </span>
                      <span
                        style={{
                          fontSize: 12,
                          background: 'var(--warn-bg)',
                          color: 'var(--warn-ink)',
                          padding: '4px 10px',
                          borderRadius: 999,
                          fontWeight: 700,
                        }}
                      >
                        {isAr ? (previewTab === 'alerts' ? 'تنبيه عاجل' : 'تغيّر ملحوظ') : (previewTab === 'alerts' ? 'Urgent Alert' : 'Notable Change')}
                      </span>
                    </div>
                    <span style={{ fontSize: 13, color: 'var(--ink-muted)' }}>
                      {isAr ? 'مؤشر الطلاقة · آخر 12 أسبوعاً' : 'Fluency Index · Last 12 Weeks'}
                    </span>
                    <svg viewBox="0 0 480 150" width="100%" height="150">
                      <path
                        d="M0 40H480M0 80H480M0 120H480"
                        stroke="var(--border-soft)"
                        strokeWidth="1"
                      />
                      <path
                        d="M0 52 L44 48 L88 54 L132 46 L176 50 L220 47 L264 53 L308 58 L352 72 L396 84 L440 92 L480 98 L480 150 L0 150Z"
                        fill="var(--primary-soft)"
                        opacity="0.7"
                      />
                      <motion.path
                        initial={{ pathLength: 0 }}
                        whileInView={{ pathLength: 1 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.9, ease: 'easeOut' }}
                        d="M0 52 L44 48 L88 54 L132 46 L176 50 L220 47 L264 53 L308 58"
                        fill="none"
                        stroke="#1A7CF0"
                        strokeWidth="3"
                        strokeLinecap="round"
                      />
                      <motion.path
                        initial={{ pathLength: 0 }}
                        whileInView={{ pathLength: 1 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.65, delay: 0.65, ease: 'easeOut' }}
                        d="M308 58 L352 72 L396 84 L440 92 L480 98"
                        fill="none"
                        stroke="#C97A14"
                        strokeWidth="3"
                        strokeLinecap="round"
                      />
                      <motion.circle
                        cx="440"
                        cy="92"
                        r="11"
                        fill="rgba(201,122,20,0.22)"
                        animate={{ scale: [1, 1.5, 1], opacity: [0.7, 0.15, 0.7] }}
                        transition={{ duration: 1.8, repeat: Infinity }}
                      />
                      <circle cx="440" cy="92" r="6" fill="#FFFFFF" stroke="#C97A14" strokeWidth="3" />
                    </svg>
                  </div>

                  <div
                    style={{
                      flex: '1 1 240px',
                      minWidth: 0,
                      background: 'var(--surface)',
                      borderRadius: 14,
                      padding: 18,
                      border: '1px solid var(--border-soft)',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 12,
                    }}
                  >
                    <span style={{ fontSize: 16, fontWeight: 700 }}>{isAr ? 'ما الذي تغيّر؟' : 'What changed?'}</span>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 10, fontSize: 14 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                        <span>{isAr ? 'مدة التوقف' : 'Pause Duration'}</span>
                        <span style={{ color: 'var(--warn-ink)', fontWeight: 700 }}>+38%</span>
                      </div>
                      <div style={{ height: 6, background: 'var(--surface-muted)', borderRadius: 6, overflow: 'hidden' }}>
                        <motion.div
                          initial={{ width: 0 }}
                          whileInView={{ width: '72%' }}
                          viewport={{ once: true }}
                          transition={{ duration: 0.8, delay: 0.2 }}
                          style={{ height: 6, background: '#C97A14', borderRadius: 6 }}
                        />
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                        <span>{isAr ? 'البحث عن الكلمات' : 'Word Finding'}</span>
                        <span style={{ color: 'var(--warn-ink)', fontWeight: 700 }}>+24%</span>
                      </div>
                      <div style={{ height: 6, background: 'var(--surface-muted)', borderRadius: 6, overflow: 'hidden' }}>
                        <motion.div
                          initial={{ width: 0 }}
                          whileInView={{ width: '54%' }}
                          viewport={{ once: true }}
                          transition={{ duration: 0.8, delay: 0.35 }}
                          style={{ height: 6, background: '#C97A14', borderRadius: 6 }}
                        />
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                        <span>{isAr ? 'سرعة الكلام' : 'Speech Rate'}</span>
                        <span style={{ color: '#1A7CF0', fontWeight: 700 }}>{isAr ? 'مستقرة' : 'Stable'}</span>
                      </div>
                      <div style={{ height: 6, background: 'var(--surface-muted)', borderRadius: 6, overflow: 'hidden' }}>
                        <motion.div
                          initial={{ width: 0 }}
                          whileInView={{ width: '30%' }}
                          viewport={{ once: true }}
                          transition={{ duration: 0.8, delay: 0.5 }}
                          style={{ height: 6, background: '#1A7CF0', borderRadius: 6 }}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </FadeUp>
      </section>

      {/* ============ FAMILIES ============ */}
      <section id="families" className="landing-section-tight">
        <FadeUp>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'clamp(28px, 4vw, 56px)', alignItems: 'center' }}>
            <motion.div
              whileHover={{ scale: 1.015 }}
              transition={{ type: 'spring', stiffness: 260, damping: 22 }}
              style={{
                flex: '1 1 320px',
                minWidth: 0,
                position: 'relative',
                aspectRatio: '16 / 11',
                borderRadius: 'clamp(22px, 4vw, 32px)',
                overflow: 'hidden',
                background: '#DCEAFB',
                boxShadow: '0 22px 46px -22px rgba(14,23,38,0.28)',
              }}
            >
              <motion.img
                whileHover={{ scale: 1.05 }}
                transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                src="/assets/2e714028101f87939818fe7bbe8db020.jpg"
                alt="ابنة تحتضن والدتها وهما تتصفحان ألبوم صور قديم"
                style={{
                  position: 'absolute',
                  inset: 0,
                  width: '100%',
                  height: '100%',
                  objectFit: 'cover',
                  objectPosition: '60% center',
                }}
              />
            </motion.div>

            <div
              style={{
                flex: '1 1 320px',
                minWidth: 0,
                display: 'flex',
                flexDirection: 'column',
                gap: 20,
              }}
            >
              <p style={{ margin: 0, fontSize: 15, fontWeight: 700, color: '#1A7CF0' }}>{isAr ? 'للعائلات' : 'For Families'}</p>
              <h2
                style={{
                  margin: 0,
                  fontSize: 'clamp(32px, 3.6vw, 48px)',
                  lineHeight: 1.2,
                  fontWeight: 900,
                }}
              >
                {isAr ? 'اطمئن عليه حتى لو كنت بعيداً' : 'Stay reassured even from afar'}
              </h2>
              <p style={{ margin: 0, fontSize: 18, lineHeight: 1.8, color: 'var(--ink-muted)' }}>
                {isAr ? 'اربط حسابك بحساب والدك أو والدتك، وتابع ملخصاً أسبوعياً بلغة بسيطة، بالقدر الذي يسمح به المريض وطبيبه.' : 'Connect your account to your parent\'s and receive simple weekly summaries approved by the patient and doctor.'}
              </p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                {[
                  {
                    icon: <Clock size={20} />,
                    title: isAr ? 'تذكير لطيف بموعد التسجيل' : 'Gentle daily reminders',
                    desc: isAr ? 'وإشعار لك لو مرّ يومان بلا تسجيل.' : 'And a notification for you if two days pass without a check-in.',
                  },
                  {
                    icon: <TrendingUp size={20} />,
                    title: isAr ? 'ملخص أسبوعي واضح' : 'Clear weekly summary',
                    desc: isAr ? '«مستقر»، «يحتاج متابعة»… بلا مصطلحات طبية معقدة.' : '"Stable", "Needs follow-up"… without complex medical jargon.',
                  },
                  {
                    icon: <Users size={20} />,
                    title: isAr ? 'قناة مباشرة مع الطبيب' : 'Direct channel with doctor',
                    desc: isAr ? 'شارك ملاحظاتك اليومية لتكتمل الصورة أمامه.' : 'Share daily observations to complete the clinical picture.',
                  },
                ].map((item, idx) => (
                  <FadeUp key={item.title} delay={idx * 0.08}>
                    <InteractiveCard
                      style={{
                        display: 'flex',
                        gap: 14,
                        alignItems: 'flex-start',
                        background: 'var(--surface)',
                        border: '1px solid var(--border)',
                        borderRadius: 18,
                        padding: 18,
                      }}
                    >
                      <span
                        style={{
                          width: 40,
                          height: 40,
                          flexShrink: 0,
                          borderRadius: 12,
                          background: 'var(--primary-soft)',
                          color: '#1A7CF0',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                        }}
                      >
                        {item.icon}
                      </span>
                      <div>
                        <h3 style={{ margin: '0 0 4px', fontSize: 17, fontWeight: 700 }}>{item.title}</h3>
                        <p style={{ margin: 0, fontSize: 15, color: 'var(--ink-muted)', lineHeight: 1.6 }}>
                          {item.desc}
                        </p>
                      </div>
                    </InteractiveCard>
                  </FadeUp>
                ))}
              </div>
              <motion.div whileHover={{ y: -2 }} whileTap={{ scale: 0.97 }} style={{ alignSelf: 'flex-start' }}>
                <Link
                  to="/family"
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 8,
                    padding: '13px 24px',
                    borderRadius: 999,
                    background: '#0E1726',
                    color: '#FFFFFF',
                    textDecoration: 'none',
                    fontWeight: 700,
                    fontSize: 15,
                  }}
                >
                  {isAr ? 'جرّب تطبيق العائلة' : 'Try Family App'}
                  <ArrowLeft size={16} />
                </Link>
              </motion.div>
            </div>
          </div>
        </FadeUp>
      </section>

      {/* ============ APP DOWNLOAD ============ */}
      <section id="download" className="landing-section-tight">
        <div
          style={{
            background: 'var(--primary-soft)',
            borderRadius: 'clamp(24px, 4vw, 40px)',
            padding: 'clamp(28px, 5vw, 64px) clamp(20px, 5vw, 56px) 0',
            display: 'flex',
            flexWrap: 'wrap',
            gap: 'clamp(24px, 4vw, 48px)',
            alignItems: 'flex-end',
            overflow: 'hidden',
          }}
        >
          <div
            style={{
              flex: '1 1 320px',
              minWidth: 0,
              display: 'flex',
              flexDirection: 'column',
              gap: 22,
              paddingBottom: 'clamp(16px, 4vw, 64px)',
            }}
          >
            <p style={{ margin: 0, fontSize: 15, fontWeight: 700, color: '#1A7CF0' }}>{isAr ? 'تطبيق المريض' : 'Patient App'}</p>
            <h2
              style={{
                margin: 0,
                fontSize: 'clamp(32px, 3.6vw, 48px)',
                lineHeight: 1.2,
                fontWeight: 900,
              }}
            >
              {isAr ? 'صُمّم لجدك قبل أي أحد' : 'Designed for seniors first'}
            </h2>
            <p style={{ margin: 0, fontSize: 18, lineHeight: 1.8, color: 'var(--ink-secondary)' }}>
              {isAr ? 'خط كبير، زر واحد، لا كلمات مرور تُنسى. يفتح التطبيق على سؤال اليوم مباشرة، ويُرسل التسجيل وحده.' : 'Large typography, one button, no passwords to forget. Opens directly to today\'s question and sends automatically.'}
            </p>
            <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginTop: 8 }}>
              <Link
                to="/patient"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 10,
                  padding: '14px 24px',
                  borderRadius: 999,
                  background: '#1A7CF0',
                  color: '#FFFFFF',
                  textDecoration: 'none',
                  fontWeight: 700,
                  fontSize: 16,
                }}
              >
                {isAr ? 'افتح تطبيق المريض الآن' : 'Open Patient App'}
                <ArrowLeft size={16} />
              </Link>
            </div>
          </div>

          <div
            style={{
              flex: '1 1 320px',
              minWidth: 0,
              alignSelf: 'stretch',
              position: 'relative',
              minHeight: 'clamp(260px, 45vw, 420px)',
              borderRadius: '28px 28px 0 0',
              overflow: 'hidden',
              background: '#DCEAFB',
            }}
          >
            <img
              src="/assets/194e5b7b3fcf6f162e5cf98784240c6d.jpg"
              alt="رجل مسن يبتسم وهو يسجّل رسالة صوتية على هاتفه بجوار الشباك"
              style={{
                position: 'absolute',
                inset: 0,
                width: '100%',
                height: '100%',
                objectFit: 'cover',
                objectPosition: 'center 30%',
              }}
            />
          </div>
        </div>
      </section>

      {/* ============ PRIVACY ============ */}
      <section className="landing-section-tight">
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'clamp(28px, 4vw, 48px)', alignItems: 'center' }}>
          <div style={{ flex: '1 1 310px', minWidth: 0, display: 'flex', flexDirection: 'column', gap: 16 }}>
            <p style={{ margin: 0, fontSize: 15, fontWeight: 700, color: '#1A7CF0' }}>{isAr ? 'الخصوصية' : 'Privacy'}</p>
            <h2
              style={{
                margin: 0,
                fontSize: 'clamp(30px, 3.2vw, 42px)',
                lineHeight: 1.25,
                fontWeight: 900,
              }}
            >
              {isAr ? 'صوته أمانة عندنا' : 'Their voice is safe with us'}
            </h2>
            <p style={{ margin: 0, fontSize: 18, lineHeight: 1.8, color: 'var(--ink-muted)' }}>
              {isAr ? 'لا يرى التسجيلات إلا الطبيب المعالج ومن يأذن لهم المريض أو وليّه. يمكن حذف أي تسجيل أو الحساب كاملاً في أي وقت.' : 'Only the treating doctor and authorized family members can access recordings. Delete any data anytime.'}
            </p>
          </div>
          <div
            style={{
              flex: '1.3 1 380px',
              minWidth: 0,
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 190px), 1fr))',
              gap: 14,
            }}
          >
            {[
              { icon: <Lock size={24} />, title: isAr ? 'تشفير كامل' : 'End-to-end encryption', desc: isAr ? 'أثناء الإرسال والتخزين.' : 'In transit and at rest.' },
              {
                icon: <ShieldCheck size={24} />,
                title: isAr ? 'موافقة صريحة' : 'Explicit consent',
                desc: isAr ? 'من المريض أو وليّه قبل أي مشاركة.' : 'From patient or guardian before sharing.',
              },
              { icon: <Trash2 size={24} />, title: isAr ? 'حذف بضغطة' : 'One-tap deletion', desc: isAr ? 'التحكم الكامل لصاحب البيانات.' : 'Full ownership of your data.' },
            ].map((item) => (
              <div
                key={item.title}
                style={{
                  background: 'var(--surface)',
                  border: '1px solid var(--border)',
                  borderRadius: 20,
                  padding: 22,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 10,
                }}
              >
                <span style={{ color: '#1A7CF0' }}>{item.icon}</span>
                <span style={{ fontSize: 17, fontWeight: 700 }}>{item.title}</span>
                <span style={{ fontSize: 14, color: 'var(--ink-muted)', lineHeight: 1.6 }}>{item.desc}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ============ FAQ ============ */}
      <section id="faq" style={{ maxWidth: 880, margin: '0 auto', padding: '0 clamp(16px, 4vw, 24px) clamp(56px, 7vw, 112px)' }}>
        <h2
          style={{
            margin: '0 0 32px',
            fontSize: 'clamp(30px, 3.2vw, 42px)',
            lineHeight: 1.25,
            fontWeight: 900,
            textAlign: 'center',
          }}
        >
          {isAr ? 'أسئلة شائعة' : 'Frequently Asked Questions'}
        </h2>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {FAQ_ITEMS.map((item, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div
                key={item.q}
                style={{
                  background: 'var(--surface)',
                  border: '1px solid var(--border)',
                  borderRadius: 18,
                  padding: '20px 24px',
                }}
              >
                <button
                  onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                  style={{
                    width: '100%',
                    border: 'none',
                    background: 'transparent',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: 16,
                    fontSize: 19,
                    fontWeight: 700,
                    color: 'var(--ink)',
                    cursor: 'pointer',
                    textAlign: 'right',
                    padding: 0,
                  }}
                >
                  <span>{isAr ? item.q : item.qEn}</span>
                  <motion.span
                    animate={{ rotate: isOpen ? 45 : 0 }}
                    transition={{ duration: 0.2 }}
                    style={{ color: '#1A7CF0', flexShrink: 0, display: 'flex' }}
                  >
                    <Plus size={22} />
                  </motion.span>
                </button>
                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.25 }}
                      style={{ overflow: 'hidden' }}
                    >
                      <p style={{ margin: '14px 0 0', fontSize: 16, lineHeight: 1.8, color: 'var(--ink-muted)' }}>
                        {isAr ? item.a : item.aEn}
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </section>

      {/* ============ CTA ============ */}
      <section id="cta" style={{ maxWidth: 1240, margin: '0 auto', padding: '0 clamp(16px, 4vw, 24px) clamp(56px, 7vw, 96px)' }}>
        <div
          className="cta-banner"
          style={{
            background: '#1A7CF0',
            color: '#FFFFFF',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 24,
            textAlign: 'center',
            position: 'relative',
            overflow: 'hidden',
          }}
        >
          {/* Animated background voice equalizer */}
          <div
            aria-hidden="true"
            style={{
              position: 'absolute',
              inset: 'auto 0 0 0',
              height: 110,
              display: 'flex',
              alignItems: 'flex-end',
              justifyContent: 'center',
              gap: 7,
              opacity: 0.18,
              pointerEvents: 'none',
            }}
          >
            {[40, 72, 56, 98, 64, 88, 48, 108, 70, 36, 92, 60, 80, 44, 102, 58, 76, 38].map((h, i) => (
              <motion.span
                key={i}
                animate={{ height: [h * 0.55, h, h * 0.65] }}
                transition={{
                  duration: 1.4 + (i % 4) * 0.35,
                  repeat: Infinity,
                  repeatType: 'reverse',
                  ease: 'easeInOut',
                  delay: i * 0.08,
                }}
                style={{ width: 6, height: h, background: '#FFFFFF', borderRadius: 6 }}
              />
            ))}
          </div>
          <h2
            style={{
              position: 'relative',
              margin: 0,
              fontSize: 'clamp(34px, 4.4vw, 60px)',
              lineHeight: 1.15,
              fontWeight: 900,
              maxWidth: 800,
            }}
          >
            {isAr ? 'ذكرياتهم تستحق من يحرسها' : 'Their memories deserve a guardian'}
          </h2>
          <p
            style={{
              position: 'relative',
              margin: 0,
              fontSize: 19,
              lineHeight: 1.7,
              color: '#DCEAFD',
              maxWidth: 560,
            }}
          >
            {isAr ? 'ابدأ اليوم بأول تسجيل، أو افتح لوحة الطبيب وشاهد لوحة المتابعة التفاعلية بنفسك.' : 'Start your first voice check-in today, or explore the interactive medical portal.'}
          </p>
          <div
            style={{
              position: 'relative',
              display: 'flex',
              gap: 12,
              flexWrap: 'wrap',
              justifyContent: 'center',
            }}
          >
            <Link
              to="/patient"
              style={{
                padding: '16px 28px',
                borderRadius: 999,
                background: 'var(--bg-landing)',
                color: 'var(--ink)',
                textDecoration: 'none',
                fontSize: 17,
                fontWeight: 700,
              }}
            >
              {isAr ? 'تطبيق المريض' : 'Patient App'}
            </Link>
            <Link
              to="/doctor"
              style={{
                padding: '16px 28px',
                borderRadius: 999,
                border: '1px solid rgba(255,255,255,0.45)',
                color: '#FFFFFF',
                textDecoration: 'none',
                fontSize: 17,
                fontWeight: 700,
              }}
            >
              {isAr ? 'لوحة الطبيب' : 'Doctor Portal'}
            </Link>
          </div>
        </div>
      </section>

      {/* ============ FOOTER ============ */}
      <footer
        style={{
          borderTop: '1px solid var(--border)',
          background:
            'radial-gradient(ellipse 65% 50% at 50% 0%, rgba(26,124,240,0.06) 0%, transparent 75%), var(--surface)',
        }}
      >
        <FadeUp>
          <div style={{ maxWidth: 1240, margin: '0 auto', padding: '64px 24px 32px' }}>
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))',
                gap: 40,
                paddingBottom: 44,
              }}
            >
              {/* Brand Column */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                <a href="#top" style={{ textDecoration: 'none', alignSelf: 'flex-start' }}>
                  <ZekraLogo size={30} />
                </a>
                <p style={{ margin: 0, fontSize: 14, color: 'var(--ink-muted)', lineHeight: 1.75 }}>
                  {isAr
                    ? 'منصة ذكاء اصطناعي لمتابعة الإشارات الصوتية واللغوية المبكرة ومساندة الأطباء والعائلات في رعاية مرضى الزهايمر.'
                    : "AI platform monitoring early vocal & linguistic markers to support doctors and families in Alzheimer's care."}
                </p>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                  <span
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 5,
                      fontSize: 12,
                      fontWeight: 600,
                      padding: '5px 10px',
                      borderRadius: 999,
                      background: 'var(--primary-soft)',
                      color: 'var(--primary)',
                    }}
                  >
                    <Lock size={12} />
                    {isAr ? 'تشفير AES-256' : 'AES-256 Encrypted'}
                  </span>
                  <span
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 5,
                      fontSize: 12,
                      fontWeight: 600,
                      padding: '5px 10px',
                      borderRadius: 999,
                      background: 'var(--ok-bg)',
                      color: 'var(--ok-ink)',
                    }}
                  >
                    <ShieldCheck size={12} />
                    {isAr ? 'خصوصية طبية' : 'Clinical Privacy'}
                  </span>
                </div>
              </div>

              {/* Section Links */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                <h3 style={{ margin: '0 0 4px', fontSize: 14, fontWeight: 800, color: 'var(--ink)' }}>
                  {isAr ? 'أقسام المنصة' : 'Platform'}
                </h3>
                {[
                  { href: '#how', label: isAr ? 'كيف يعمل' : 'How it works' },
                  { href: '#signals', label: isAr ? 'إشارات الذكاء الاصطناعي' : 'AI Signals' },
                  { href: '#doctors', label: isAr ? 'للأطباء' : 'For Doctors' },
                  { href: '#families', label: isAr ? 'للعائلات' : 'For Families' },
                  { href: '#faq', label: isAr ? 'الأسئلة الشائعة' : 'FAQ' },
                ].map((item) => (
                  <motion.a
                    key={item.href}
                    href={item.href}
                    whileHover={{ x: isAr ? -4 : 4, color: 'var(--primary)' }}
                    transition={{ duration: 0.16 }}
                    style={{
                      color: 'var(--ink-secondary)',
                      textDecoration: 'none',
                      fontSize: 14,
                      fontWeight: 500,
                      alignSelf: 'flex-start',
                    }}
                  >
                    {item.label}
                  </motion.a>
                ))}
              </div>

              {/* Portal Links */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                <h3 style={{ margin: '0 0 4px', fontSize: 14, fontWeight: 800, color: 'var(--ink)' }}>
                  {isAr ? 'البوابات والتجربة' : 'Portals & Demo'}
                </h3>
                {[
                  { to: '/try', label: isAr ? 'تجربة الموبايل الحية' : 'Live Mobile Demo' },
                  { to: '/family', label: isAr ? 'تطبيق العائلة' : 'Family App' },
                  { to: '/login', label: isAr ? 'دخول النظام' : 'System Login' },
                  { to: '/doctor', label: isAr ? 'لوحة الطبيب' : 'Doctor Portal' },
                  { to: '/hospital', label: isAr ? 'لوحة المستشفى' : 'Hospital Portal' },
                ].map((item) => (
                  <motion.div
                    key={item.to}
                    whileHover={{ x: isAr ? -4 : 4 }}
                    transition={{ duration: 0.16 }}
                    style={{ alignSelf: 'flex-start' }}
                  >
                    <Link
                      to={item.to}
                      style={{
                        color: 'var(--ink-secondary)',
                        textDecoration: 'none',
                        fontSize: 14,
                        fontWeight: 500,
                      }}
                    >
                      {item.label}
                    </Link>
                  </motion.div>
                ))}
              </div>

              {/* Clinic CTA & Contact */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                <h3 style={{ margin: 0, fontSize: 14, fontWeight: 800, color: 'var(--ink)' }}>
                  {isAr ? 'للعيادات والمستشفيات' : 'Clinics & Hospitals'}
                </h3>
                <p style={{ margin: 0, fontSize: 13.5, color: 'var(--ink-muted)', lineHeight: 1.7 }}>
                  {isAr
                    ? 'هل تدير عيادة أعصاب أو مركز رعاية؟ اطلب عرضاً توضيحياً لفريقك الطبي.'
                    : 'Running a neurology clinic or care center? Schedule a walkthrough for your medical team.'}
                </p>
                <motion.button
                  type="button"
                  whileHover={{ y: -2 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={() => setDemoModalOpen(true)}
                  style={{
                    alignSelf: 'flex-start',
                    padding: '10px 18px',
                    borderRadius: 999,
                    border: 'none',
                    background: 'linear-gradient(180deg, #3A93F7 0%, #1A7CF0 100%)',
                    color: '#FFFFFF',
                    fontSize: 13.5,
                    fontWeight: 700,
                    cursor: 'pointer',
                    boxShadow: '0 8px 20px -8px rgba(26,124,240,0.65)',
                  }}
                >
                  {isAr ? 'اطلب عرضاً لعيادتك' : 'Request Clinic Demo'}
                </motion.button>
                <a
                  href="mailto:care@voxmind.health"
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 6,
                    fontSize: 13,
                    color: 'var(--ink-muted)',
                    textDecoration: 'none',
                    alignSelf: 'flex-start',
                  }}
                >
                  <Mail size={14} color="var(--primary)" />
                  <span>care@voxmind.health</span>
                </a>
              </div>
            </div>

            {/* Bottom Legal & Back-to-top Bar */}
            <div
              style={{
                borderTop: '1px solid var(--border-soft)',
                paddingTop: 22,
                display: 'flex',
                flexWrap: 'wrap',
                gap: 16,
                justifyContent: 'space-between',
                alignItems: 'center',
              }}
            >
              <span style={{ fontSize: 13, color: 'var(--ink-muted)', fontWeight: 600 }}>
                © 2026 VoxMind. {isAr ? 'جميع الحقوق محفوظة.' : 'All rights reserved.'}
              </span>

              <p style={{ margin: 0, fontSize: 13, color: 'var(--ink-muted)', lineHeight: 1.6 }}>
                {isAr
                  ? 'VoxMind أداة متابعة مساندة ولا تُغني عن التشخيص أو الاستشارة الطبية.'
                  : 'VoxMind is a supportive monitoring tool and does not replace medical diagnosis or clinical advice.'}
              </p>

              <motion.a
                href="#top"
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.96 }}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 6,
                  padding: '7px 14px',
                  borderRadius: 999,
                  border: '1px solid var(--border)',
                  background: 'var(--surface-soft)',
                  color: 'var(--ink)',
                  textDecoration: 'none',
                  fontSize: 13,
                  fontWeight: 600,
                }}
              >
                <ArrowUp size={14} />
                {isAr ? 'الرجوع للأعلى' : 'Back to top'}
              </motion.a>
            </div>
          </div>
        </FadeUp>
      </footer>

      {/* ============ DEMO REQUEST MODAL ============ */}
      <AnimatePresence>
        {demoModalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setDemoModalOpen(false)}
            style={{
              position: 'fixed',
              inset: 0,
              background: 'rgba(14, 23, 38, 0.5)',
              backdropFilter: 'blur(4px)',
              zIndex: 100,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: 20,
            }}
          >
            <motion.div
              initial={{ scale: 0.94, opacity: 0, y: 12 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.94, opacity: 0, y: 12 }}
              onClick={(e) => e.stopPropagation()}
              style={{
                width: '100%',
                maxWidth: 440,
                background: 'var(--surface)',
                borderRadius: 28,
                padding: 28,
                boxShadow: '0 24px 60px -20px rgba(14,23,38,0.45)',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 }}>
                <h3 style={{ margin: 0, fontSize: 22, fontWeight: 900 }}>{isAr ? 'اطلب عرضاً لعيادتك' : 'Request Clinic Demo'}</h3>
                <button
                  onClick={() => setDemoModalOpen(false)}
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
              {demoSubmitted ? (
                <div style={{ textAlign: 'center', padding: '24px 0', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12 }}>
                  <CheckCircle2 size={48} color="#13865A" />
                  <p style={{ margin: 0, fontSize: 18, fontWeight: 700 }}>{isAr ? 'تم استلام طلبك بنجاح!' : 'Request received!'}</p>
                  <p style={{ margin: 0, fontSize: 14, color: 'var(--ink-muted)' }}>
                    {isAr ? 'سيتواصل معك فريق VoxMind خلال 24 ساعة لتجهيز حساب العيادة.' : 'Our team will contact you within 24 hours to set up your clinic.'}
                  </p>
                </div>
              ) : (
                <form onSubmit={handleDemoSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                  <input
                    required
                    placeholder={isAr ? 'اسم الطبيب' : 'Doctor Name'}
                    value={demoForm.name}
                    onChange={(e) => setDemoForm({ ...demoForm, name: e.target.value })}
                    style={{
                      padding: '12px 16px',
                      borderRadius: 14,
                      border: '1px solid var(--border)',
                      fontSize: 15,
                    }}
                  />
                  <input
                    required
                    placeholder={isAr ? 'اسم العيادة أو المستشفى' : 'Clinic or Hospital Name'}
                    value={demoForm.clinic}
                    onChange={(e) => setDemoForm({ ...demoForm, clinic: e.target.value })}
                    style={{
                      padding: '12px 16px',
                      borderRadius: 14,
                      border: '1px solid var(--border)',
                      fontSize: 15,
                    }}
                  />
                  <input
                    required
                    placeholder={isAr ? 'رقم الهاتف' : 'Phone Number'}
                    value={demoForm.phone}
                    onChange={(e) => setDemoForm({ ...demoForm, phone: e.target.value })}
                    style={{
                      padding: '12px 16px',
                      borderRadius: 14,
                      border: '1px solid var(--border)',
                      fontSize: 15,
                    }}
                  />
                  <button
                    type="submit"
                    style={{
                      marginTop: 6,
                      padding: '14px 20px',
                      borderRadius: 999,
                      border: 'none',
                      background: 'linear-gradient(180deg, #3A93F7 0%, #1A7CF0 100%)',
                      color: '#FFFFFF',
                      fontSize: 16,
                      fontWeight: 700,
                      cursor: 'pointer',
                    }}
                  >
                    {isAr ? 'إرسال الطلب' : 'Submit Request'}
                  </button>
                </form>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
