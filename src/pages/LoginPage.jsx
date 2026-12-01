import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Stethoscope, Building2, User, Lock, Mail, ArrowRight, ShieldCheck } from 'lucide-react';
import { ZekraLogo, LangToggle, ThemeIcon } from '../components/Brand';
import { useZekra } from '../context/ZekraContext';

export default function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { loginAs, darkMode, toggleDarkMode, isAr } = useZekra();

  const fromPath = location.state?.from || '';
  const initialRole = fromPath.startsWith('/hospital')
    ? 'hospital'
    : fromPath.startsWith('/patient-dashboard')
    ? 'patient'
    : 'doctor';
  const [role, setRole] = useState(initialRole);
  const [email, setEmail] = useState(
    initialRole === 'hospital'
      ? 'director@noor-hospital.eg'
      : initialRole === 'patient'
      ? 'mahmoud.family@voxmind.health'
      : 'sara.elsherif@voxmind.health'
  );
  const [password, setPassword] = useState('••••••••••');

  const switchRole = (newRole) => {
    setRole(newRole);
    setEmail(
      newRole === 'hospital'
        ? 'director@noor-hospital.eg'
        : newRole === 'patient'
        ? 'mahmoud.family@voxmind.health'
        : 'sara.elsherif@voxmind.health'
    );
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    loginAs(role, email);
    const dest =
      role === 'hospital'
        ? '/hospital'
        : role === 'patient'
        ? '/patient-dashboard'
        : '/doctor';
    navigate(dest, { replace: true });
  };

  return (
    <div
      dir={isAr ? 'rtl' : 'ltr'}
      style={{
        minHeight: '100vh',
        background:
          'radial-gradient(ellipse 65% 50% at 50% 0%, rgba(26,124,240,0.18) 0%, rgba(26,124,240,0) 70%), var(--bg-landing)',
        color: 'var(--ink)',
        display: 'flex',
        flexDirection: 'column',
        padding: 'clamp(14px, 4vw, 24px)',
      }}
    >
      {/* Top Bar */}
      <div
        style={{
          maxWidth: 1140,
          width: '100%',
          margin: '0 auto',
          display: 'flex',
          flexWrap: 'wrap',
          gap: 12,
          justifyContent: 'space-between',
          alignItems: 'center',
        }}
      >
        <Link to="/" style={{ textDecoration: 'none' }}>
          <ZekraLogo size={32} />
        </Link>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <LangToggle />
          <motion.button
            whileHover={{ y: -1, scale: 1.04 }}
            whileTap={{ scale: 0.94 }}
            onClick={toggleDarkMode}
            aria-label="تبديل الوضع"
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
            to="/"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              padding: '9px 16px',
              borderRadius: 999,
              background: 'var(--surface)',
              border: '1px solid var(--border)',
              color: 'var(--ink)',
              textDecoration: 'none',
              fontSize: 14,
              fontWeight: 600,
            }}
          >
            <ArrowRight size={15} />
            {isAr ? 'الرئيسية' : 'Home'}
          </Link>
        </div>
      </div>

      {/* Login Card */}
      <div
        style={{
          flex: 1,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '32px 0',
        }}
      >
        <motion.div
          className="login-card"
          initial={{ opacity: 0, y: 24, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          style={{
            width: '100%',
            maxWidth: 460,
            background: 'var(--surface)',
            border: '1px solid var(--border)',
            borderRadius: 32,
            padding: '34px 30px',
            boxShadow: '0 30px 70px -30px rgba(14,23,38,0.28)',
            display: 'flex',
            flexDirection: 'column',
            gap: 22,
          }}
        >
          <div style={{ textAlign: 'center', display: 'flex', flexDirection: 'column', gap: 6 }}>
            <span
              style={{
                alignSelf: 'center',
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                background: 'var(--primary-soft)',
                color: 'var(--primary)',
                padding: '5px 14px',
                borderRadius: 999,
                fontSize: 13,
                fontWeight: 700,
              }}
            >
              <ShieldCheck size={15} />
              {isAr ? 'بوابة VoxMind الطبية' : 'VoxMind Medical Portal'}
            </span>
            <h1 style={{ margin: '6px 0 0', fontSize: 28, fontWeight: 900 }}>
              {isAr ? 'تسجيل الدخول' : 'Sign In'}
            </h1>
            <p style={{ margin: 0, fontSize: 14, color: 'var(--ink-muted)' }}>
              {isAr
                ? 'اختر نوع الحساب للوصول إلى لوحة المتابعة الخاصة بك'
                : 'Choose your account type to access your dashboard'}
            </p>
          </div>

          {/* Role Selector */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(3, 1fr)',
              gap: 6,
              background: 'var(--bg-dash)',
              padding: 6,
              borderRadius: 18,
            }}
          >
            {[
              { id: 'patient', icon: User, label: isAr ? 'المريض' : 'Patient' },
              { id: 'doctor', icon: Stethoscope, label: isAr ? 'الطبيب' : 'Doctor' },
              { id: 'hospital', icon: Building2, label: isAr ? 'المستشفى' : 'Hospital' },
            ].map((item) => {
              const Icon = item.icon;
              const active = role === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => switchRole(item.id)}
                  style={{
                    position: 'relative',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: 6,
                    padding: '11px 6px',
                    borderRadius: 14,
                    border: 'none',
                    background: 'transparent',
                    color: active ? 'var(--primary)' : 'var(--ink-muted)',
                    fontWeight: 700,
                    fontSize: 13,
                    cursor: 'pointer',
                    transition: 'color 0.2s ease',
                  }}
                >
                  {active && (
                    <motion.span
                      layoutId="login-role-pill"
                      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                      style={{
                        position: 'absolute',
                        inset: 0,
                        borderRadius: 14,
                        background: 'var(--surface)',
                        boxShadow: '0 4px 12px rgba(14,23,38,0.08)',
                        zIndex: 0,
                      }}
                    />
                  )}
                  <span style={{ position: 'relative', zIndex: 1, display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                    <Icon size={16} />
                    {item.label}
                  </span>
                </button>
              );
            })}
          </div>

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <label style={{ display: 'flex', flexDirection: 'column', gap: 6, fontSize: 14, fontWeight: 700 }}>
              {isAr ? 'البريد الإلكتروني الطبي' : 'Email Address'}
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 10,
                  border: '1px solid var(--border)',
                  borderRadius: 14,
                  padding: '0 14px',
                  background: 'var(--surface-soft)',
                }}
              >
                <Mail size={17} color="var(--ink-muted)" />
                <input
                  required
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  style={{
                    flex: 1,
                    border: 'none',
                    outline: 'none',
                    background: 'transparent',
                    padding: '13px 0',
                    fontSize: 15,
                    color: 'var(--ink)',
                  }}
                />
              </div>
            </label>

            <label style={{ display: 'flex', flexDirection: 'column', gap: 6, fontSize: 14, fontWeight: 700 }}>
              {isAr ? 'كلمة المرور' : 'Password'}
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 10,
                  border: '1px solid var(--border)',
                  borderRadius: 14,
                  padding: '0 14px',
                  background: 'var(--surface-soft)',
                }}
              >
                <Lock size={17} color="var(--ink-muted)" />
                <input
                  required
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  style={{
                    flex: 1,
                    border: 'none',
                    outline: 'none',
                    background: 'transparent',
                    padding: '13px 0',
                    fontSize: 15,
                    color: 'var(--ink)',
                  }}
                />
              </div>
            </label>

            <motion.button
              whileHover={{
                y: -2,
                boxShadow: '0 0 0 4px rgba(26,124,240,0.2), 0 16px 32px -8px rgba(26,124,240,0.72)',
              }}
              whileTap={{ scale: 0.98 }}
              type="submit"
              style={{
                marginTop: 6,
                padding: '15px 20px',
                borderRadius: 999,
                border: 'none',
                background: 'linear-gradient(180deg, #3A93F7 0%, #1A7CF0 100%)',
                color: '#FFFFFF',
                fontSize: 16,
                fontWeight: 700,
                cursor: 'pointer',
                boxShadow:
                  '0 0 0 4px rgba(26,124,240,0.14), 0 12px 26px -8px rgba(26,124,240,0.6)',
              }}
            >
              <AnimatePresence mode="wait" initial={false}>
                <motion.span
                  key={`${role}-${isAr}`}
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.16 }}
                  style={{ display: 'inline-block' }}
                >
                  {isAr
                    ? role === 'hospital'
                      ? 'دخول لوحة المستشفى'
                      : role === 'patient'
                      ? 'دخول لوحة المريض'
                      : 'دخول لوحة الطبيب'
                    : role === 'hospital'
                    ? 'Enter Hospital Dashboard'
                    : role === 'patient'
                    ? 'Enter Patient Dashboard'
                    : 'Enter Doctor Dashboard'}
                </motion.span>
              </AnimatePresence>
            </motion.button>
          </form>

          <div
            style={{
              textAlign: 'center',
              fontSize: 12,
              color: 'var(--ink-muted)',
              borderTop: '1px solid var(--border-soft)',
              paddingTop: 14,
            }}
          >
            {isAr
              ? 'بيانات الدخول التجريبية مملوءة مسبقاً — اضغط دخول للمتابعة مباشرة'
              : 'Demo credentials are pre-filled — click Enter to continue'}
          </div>
        </motion.div>
      </div>
    </div>
  );
}
