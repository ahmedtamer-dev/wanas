import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutGrid,
  Users,
  Bell,
  Mic,
  FileText,
  Settings,
  X,
  CheckCircle2,
  Copy,
  LogOut,
} from 'lucide-react';
import { ZekraLogo, LangToggle, ThemeIcon } from '../../components/Brand';
import { useZekra } from '../../context/ZekraContext';

export default function DoctorLayout({ children, inviteModalOpen, setInviteModalOpen }) {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { activeAlerts, invitePatient, darkMode, toggleDarkMode, logout, isAr } = useZekra();

  const [inviteForm, setInviteForm] = useState({
    name: '',
    age: '74',
    stage: 'مبكرة',
    companion: '',
    companionPhone: '',
  });
  const [createdCode, setCreatedCode] = useState(null);

  const navItems = [
    { to: '/doctor', label: isAr ? 'الرئيسية' : 'Overview', icon: <LayoutGrid size={20} />, active: pathname === '/doctor' },
    {
      to: '/doctor/patients',
      label: isAr ? 'المرضى' : 'Patients',
      icon: <Users size={20} />,
      active: pathname.startsWith('/doctor/patients') || pathname.startsWith('/doctor/patient/'),
    },
    {
      to: '/doctor/alerts',
      label: isAr ? 'التنبيهات' : 'Alerts',
      icon: <Bell size={20} />,
      badge: activeAlerts.length,
      active: pathname.startsWith('/doctor/alerts'),
    },
    {
      to: '/doctor/recordings',
      label: isAr ? 'التسجيلات' : 'Recordings',
      icon: <Mic size={20} />,
      active: pathname.startsWith('/doctor/recordings'),
    },
    {
      to: '/doctor/reports',
      label: isAr ? 'التقارير' : 'Reports',
      icon: <FileText size={20} />,
      active: pathname.startsWith('/doctor/reports'),
    },
    {
      to: '/doctor/settings',
      label: isAr ? 'الإعدادات' : 'Settings',
      icon: <Settings size={20} />,
      active: pathname.startsWith('/doctor/settings'),
    },
  ];

  const handleInviteSubmit = (e) => {
    e.preventDefault();
    const code = invitePatient(inviteForm);
    setCreatedCode(code);
  };

  const closeInvite = () => {
    setInviteModalOpen(false);
    setCreatedCode(null);
    setInviteForm({ name: '', age: '74', stage: 'مبكرة', companion: '', companionPhone: '' });
  };

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg-dash)', display: 'flex', flexDirection: 'column' }}>
      <div
        dir={isAr ? 'rtl' : 'ltr'}
        style={{
          flex: 1,
          color: 'var(--ink)',
          background: 'var(--bg-dash)',
          display: 'flex',
          flexWrap: 'wrap',
        }}
      >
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
              <ZekraLogo size={32} badge="للأطباء" />
            </Link>
          </div>

          {navItems.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              style={{
                position: 'relative',
                display: 'flex',
                alignItems: 'center',
                gap: 12,
                padding: '12px 14px',
                borderRadius: 14,
                textDecoration: 'none',
                fontSize: 15,
                fontWeight: item.active ? 700 : 500,
                color: item.active ? '#FFFFFF' : 'var(--ink-secondary)',
                transition: 'color 0.2s ease',
              }}
            >
              {item.active && (
                <motion.span
                  layoutId="doctor-nav-pill"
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
              <span style={{ position: 'relative', zIndex: 1, display: 'flex', alignItems: 'center', gap: 12, width: '100%' }}>
                {item.icon}
                <span>{item.label}</span>
                {typeof item.badge === 'number' && item.badge > 0 && (
                  <span
                    style={{
                      marginInlineStart: 'auto',
                      background: item.active ? 'rgba(255,255,255,0.22)' : 'var(--warn-bg)',
                      color: item.active ? '#FFFFFF' : 'var(--warn-ink)',
                      fontSize: 12,
                      fontWeight: 700,
                      padding: '2px 8px',
                      borderRadius: 999,
                    }}
                  >
                    {item.badge}
                  </span>
                )}
              </span>
            </Link>
          ))}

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
                  background: 'linear-gradient(160deg, #CFE5FD, #9CCBFB)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: 14,
                  fontWeight: 900,
                  color: '#0B5BC4',
                  flexShrink: 0,
                }}
              >
                {isAr ? 'د.س' : 'DS'}
              </span>
              <div style={{ display: 'flex', flexDirection: 'column' }}>
                <span style={{ fontSize: 14, fontWeight: 700 }}>{isAr ? 'د. سارة الشريف' : 'Dr. Sara El-Sherif'}</span>
                <span style={{ fontSize: 12, color: 'var(--ink-muted)' }}>{isAr ? 'استشاري مخ وأعصاب' : 'Neurology Consultant'}</span>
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
          {children}
        </main>
      </div>

      {/* Invite Patient Modal */}
      <AnimatePresence>
        {inviteModalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeInvite}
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
              initial={{ scale: 0.94, opacity: 0, y: 14 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.94, opacity: 0, y: 14 }}
              onClick={(e) => e.stopPropagation()}
              style={{
                width: '100%',
                maxWidth: 460,
                background: 'var(--surface)',
                borderRadius: 28,
                padding: 28,
                boxShadow: '0 24px 60px -20px rgba(14,23,38,0.45)',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 }}>
                <h3 style={{ margin: 0, fontSize: 22, fontWeight: 900 }}>{isAr ? 'دعوة مريض جديد' : 'Invite New Patient'}</h3>
                <button
                  onClick={closeInvite}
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

              {createdCode ? (
                <div style={{ textAlign: 'center', padding: '16px 0', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14 }}>
                  <CheckCircle2 size={48} color="#13865A" />
                  <div style={{ fontSize: 18, fontWeight: 700 }}>{isAr ? 'تم إضافة المريض وإنشاء رمز الدعوة' : 'Patient Added & Invite Code Created'}</div>
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 10,
                      background: 'var(--primary-soft)',
                      color: 'var(--primary-dark)',
                      padding: '10px 20px',
                      borderRadius: 14,
                      fontSize: 20,
                      fontWeight: 900,
                    }}
                  >
                    <span>{createdCode}</span>
                    <Copy size={18} />
                  </div>
                  <p style={{ margin: 0, fontSize: 14, color: 'var(--ink-muted)' }}>
                    {isAr ? 'أرسل هذا الرمز للمرافق لتفعيل تطبيق المريض مباشرة.' : 'Share this code with the caregiver to activate the patient app.'}
                  </p>
                  <button
                    onClick={closeInvite}
                    style={{
                      marginTop: 6,
                      padding: '12px 28px',
                      borderRadius: 999,
                      border: 'none',
                      background: '#1A7CF0',
                      color: '#FFFFFF',
                      fontWeight: 700,
                      fontSize: 15,
                      cursor: 'pointer',
                    }}
                  >
                    {isAr ? 'تم' : 'Done'}
                  </button>
                </div>
              ) : (
                <form onSubmit={handleInviteSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                  <input
                    required
                    placeholder={isAr ? 'اسم المريض ثلاثي' : 'Patient Full Name'}
                    value={inviteForm.name}
                    onChange={(e) => setInviteForm({ ...inviteForm, name: e.target.value })}
                    style={{ padding: '12px 14px', borderRadius: 14, border: '1px solid var(--border)', fontSize: 15 }}
                  />
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                    <input
                      required
                      type="number"
                      placeholder={isAr ? 'السن' : 'Age'}
                      value={inviteForm.age}
                      onChange={(e) => setInviteForm({ ...inviteForm, age: e.target.value })}
                      style={{ padding: '12px 14px', borderRadius: 14, border: '1px solid var(--border)', fontSize: 15 }}
                    />
                    <select
                      value={inviteForm.stage}
                      onChange={(e) => setInviteForm({ ...inviteForm, stage: e.target.value })}
                      style={{ padding: '12px 14px', borderRadius: 14, border: '1px solid var(--border)', fontSize: 15, background: 'var(--surface)' }}
                    >
                      <option value="خفيف إدراكي">{isAr ? 'خفيف إدراكي' : 'Mild MCI'}</option>
                      <option value="مبكرة">{isAr ? 'مبكرة' : 'Early'}</option>
                      <option value="متوسطة">{isAr ? 'متوسطة' : 'Moderate'}</option>
                    </select>
                  </div>
                  <input
                    required
                    placeholder={isAr ? 'اسم المرافق (مثلاً: منى - ابنته)' : 'Caregiver Name (e.g. Mona - Daughter)'}
                    value={inviteForm.companion}
                    onChange={(e) => setInviteForm({ ...inviteForm, companion: e.target.value })}
                    style={{ padding: '12px 14px', borderRadius: 14, border: '1px solid var(--border)', fontSize: 15 }}
                  />
                  <input
                    required
                    placeholder={isAr ? 'رقم هاتف المرافق' : 'Caregiver Phone'}
                    value={inviteForm.companionPhone}
                    onChange={(e) => setInviteForm({ ...inviteForm, companionPhone: e.target.value })}
                    style={{ padding: '12px 14px', borderRadius: 14, border: '1px solid var(--border)', fontSize: 15 }}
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
                    {isAr ? 'إرسال الدعوة وإضافة المريض' : 'Send Invite & Add Patient'}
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
