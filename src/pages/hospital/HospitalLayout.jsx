import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutGrid,
  Stethoscope,
  Users,
  Bell,
  FileText,
  Settings,
  X,
  CheckCircle2,
  LogOut,
} from 'lucide-react';
import { ZekraLogo, LangToggle, ThemeIcon } from '../../components/Brand';
import { useZekra } from '../../context/ZekraContext';

export default function HospitalLayout({ children, addDoctorOpen, setAddDoctorOpen }) {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { activeAlerts, addDoctor, darkMode, toggleDarkMode, logout, isAr } = useZekra();

  const [docForm, setDocForm] = useState({
    name: '',
    specialty: 'أخصائي مخ وأعصاب',
    department: 'عيادة الذاكرة والأعصاب',
    phone: '',
  });
  const [addedDocName, setAddedDocName] = useState(null);

  const navItems = [
    {
      to: '/hospital',
      label: isAr ? 'نظرة عامة' : 'Overview',
      icon: <LayoutGrid size={20} />,
      active: pathname === '/hospital',
    },
    {
      to: '/hospital/doctors',
      label: isAr ? 'الأطباء' : 'Doctors',
      icon: <Stethoscope size={20} />,
      active: pathname.startsWith('/hospital/doctors'),
    },
    {
      to: '/hospital/patients',
      label: isAr ? 'توزيع المرضى' : 'Patient Assignment',
      icon: <Users size={20} />,
      active: pathname.startsWith('/hospital/patients'),
    },
    {
      to: '/hospital/alerts',
      label: isAr ? 'التنبيهات والتصعيد' : 'Alerts & Escalation',
      icon: <Bell size={20} />,
      badge: activeAlerts.length,
      active: pathname.startsWith('/hospital/alerts'),
    },
    {
      to: '/hospital/reports',
      label: isAr ? 'تقارير المستشفى' : 'Hospital Reports',
      icon: <FileText size={20} />,
      active: pathname.startsWith('/hospital/reports'),
    },
    {
      to: '/hospital/settings',
      label: isAr ? 'إعدادات المستشفى' : 'Hospital Settings',
      icon: <Settings size={20} />,
      active: pathname.startsWith('/hospital/settings'),
    },
  ];

  const handleAddDoctor = (e) => {
    e.preventDefault();
    const created = addDoctor(docForm);
    setAddedDocName(created.name);
  };

  const closeModal = () => {
    setAddDoctorOpen(false);
    setAddedDocName(null);
    setDocForm({
      name: '',
      specialty: 'أخصائي مخ وأعصاب',
      department: 'عيادة الذاكرة والأعصاب',
      phone: '',
    });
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
            flex: '1 1 250px',
            maxWidth: 270,
            minWidth: 225,
            background: '#0E1726',
            color: '#F7FAFE',
            padding: '24px 16px',
            display: 'flex',
            flexDirection: 'column',
            gap: 4,
          }}
        >
          <div style={{ padding: '0 8px 24px', display: 'flex', alignItems: 'center', gap: 10 }}>
            <Link to="/" style={{ textDecoration: 'none' }}>
              <ZekraLogo size={32} dark />
            </Link>
            <span
              style={{
                fontSize: 12,
                color: '#7CC0FF',
                background: 'rgba(124,192,255,0.14)',
                padding: '3px 9px',
                borderRadius: 999,
                fontWeight: 700,
              }}
            >
              {isAr ? 'للمستشفيات' : 'For Hospitals'}
            </span>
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
                color: item.active ? '#FFFFFF' : '#B4BFD0',
                transition: 'color 0.2s ease',
              }}
            >
              {item.active && (
                <motion.span
                  layoutId="hospital-nav-pill"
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
                      background: item.active ? 'rgba(255,255,255,0.22)' : 'rgba(217,130,15,0.22)',
                      color: item.active ? '#FFFFFF' : '#F3C77F',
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
              borderTop: '1px solid rgba(255,255,255,0.1)',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <span
                style={{
                  width: 40,
                  height: 40,
                  borderRadius: '50%',
                  background: 'rgba(124,192,255,0.2)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: 14,
                  fontWeight: 900,
                  color: '#7CC0FF',
                  flexShrink: 0,
                }}
              >
                {isAr ? 'هـ.ج' : 'HG'}
              </span>
              <div style={{ display: 'flex', flexDirection: 'column' }}>
                <span style={{ fontSize: 14, fontWeight: 700, color: '#FFFFFF' }}>
                  {isAr ? 'أ.د. هشام الجوهري' : 'Prof. Hesham El-Gohary'}
                </span>
                <span style={{ fontSize: 12, color: '#94A3B8' }}>{isAr ? 'المدير الطبي للمستشفى' : 'Chief Medical Director'}</span>
              </div>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <LangToggle darkSurface dropUp style={{ width: '100%' }} />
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
                    border: '1px solid rgba(255,255,255,0.12)',
                    background: 'rgba(255,255,255,0.06)',
                    color: '#F1F5F9',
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
                    border: '1px solid rgba(255,255,255,0.12)',
                    background: 'rgba(239,68,68,0.14)',
                    color: '#FCA5A5',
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

      {/* Add Doctor Modal */}
      <AnimatePresence>
        {addDoctorOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeModal}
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
                <h3 style={{ margin: 0, fontSize: 22, fontWeight: 900 }}>{isAr ? 'إضافة طبيب للمستشفى' : 'Add Hospital Doctor'}</h3>
                <button
                  onClick={closeModal}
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

              {addedDocName ? (
                <div style={{ textAlign: 'center', padding: '16px 0', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14 }}>
                  <CheckCircle2 size={48} color="#13865A" />
                  <div style={{ fontSize: 18, fontWeight: 700 }}>{isAr ? `تم إضافة ${addedDocName} بنجاح` : `${addedDocName} added successfully`}</div>
                  <p style={{ margin: 0, fontSize: 14, color: 'var(--ink-muted)' }}>
                    {isAr ? 'تم تفعيل حساب الطبيب في لوحة المستشفى ويمكن إسناد المرضى له الآن.' : 'Doctor account activated. You can now assign patients to them.'}
                  </p>
                  <button
                    onClick={closeModal}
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
                <form onSubmit={handleAddDoctor} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                  <input
                    required
                    placeholder={isAr ? 'اسم الطبيب (مثلاً: د. محمد العقاد)' : 'Doctor Name (e.g. Dr. Mohamed El-Akkad)'}
                    value={docForm.name}
                    onChange={(e) => setDocForm({ ...docForm, name: e.target.value })}
                    style={{ padding: '12px 14px', borderRadius: 14, border: '1px solid var(--border)', fontSize: 15 }}
                  />
                  <input
                    required
                    placeholder={isAr ? 'التخصص' : 'Specialty'}
                    value={docForm.specialty}
                    onChange={(e) => setDocForm({ ...docForm, specialty: e.target.value })}
                    style={{ padding: '12px 14px', borderRadius: 14, border: '1px solid var(--border)', fontSize: 15 }}
                  />
                  <select
                    value={docForm.department}
                    onChange={(e) => setDocForm({ ...docForm, department: e.target.value })}
                    style={{ padding: '12px 14px', borderRadius: 14, border: '1px solid var(--border)', fontSize: 15, background: 'var(--surface)' }}
                  >
                    <option value="عيادة الذاكرة والأعصاب">{isAr ? 'عيادة الذاكرة والأعصاب' : 'Memory & Neurology Clinic'}</option>
                    <option value="وحدة رعاية كبار السن">{isAr ? 'وحدة رعاية كبار السن' : 'Senior Care Unit'}</option>
                    <option value="قسم المتابعة عن بُعد">{isAr ? 'قسم المتابعة عن بُعد' : 'Tele-Monitoring Unit'}</option>
                  </select>
                  <input
                    required
                    placeholder={isAr ? 'رقم الهاتف' : 'Phone Number'}
                    value={docForm.phone}
                    onChange={(e) => setDocForm({ ...docForm, phone: e.target.value })}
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
                    {isAr ? 'تفعيل وإضافة الطبيب' : 'Activate & Add Doctor'}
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
