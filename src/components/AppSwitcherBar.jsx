import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Home, Mic, Users, Sun, Moon } from 'lucide-react';
import { useZekra } from '../context/ZekraContext';
import { LangToggle } from './Brand';

export default function AppSwitcherBar() {
  const { pathname } = useLocation();
  const { darkMode, toggleDarkMode, isAr } = useZekra();

  const items = [
    { to: '/', label: isAr ? 'صفحة الهبوط' : 'Home', icon: <Home size={15} />, active: pathname === '/' },
    {
      to: '/try',
      label: isAr ? 'تجربة الموبايل' : 'Mobile Demo',
      icon: <Mic size={15} />,
      active: pathname.startsWith('/try') || pathname.startsWith('/patient'),
    },
    {
      to: '/family',
      label: isAr ? 'تطبيق العائلة' : 'Family App',
      icon: <Users size={15} />,
      active: pathname.startsWith('/family'),
    },
  ];

  return (
    <div
      dir="rtl"
      style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        gap: 10,
        padding: '12px 16px',
        background: 'var(--bg-switcher)',
        borderBottom: '1px solid var(--border)',
        flexWrap: 'wrap',
      }}
    >
      <div
        style={{
          display: 'inline-flex',
          gap: 6,
          background: 'var(--surface)',
          padding: 5,
          borderRadius: 999,
          border: '1px solid var(--border)',
          boxShadow: '0 4px 14px -6px rgba(14,23,38,0.12)',
          flexWrap: 'wrap',
          justifyContent: 'center',
        }}
      >
        {items.map((item) => (
          <Link
            key={item.to}
            to={item.to}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              padding: '7px 14px',
              borderRadius: 999,
              textDecoration: 'none',
              fontSize: 13,
              fontWeight: item.active ? 700 : 500,
              background: item.active ? 'var(--primary)' : 'transparent',
              color: item.active ? '#FFFFFF' : 'var(--ink-secondary)',
            }}
          >
            {item.icon}
            {item.label}
          </Link>
        ))}
      </div>

      <LangToggle style={{ boxShadow: '0 4px 14px -6px rgba(14,23,38,0.12)' }} />

      <button
        onClick={toggleDarkMode}
        aria-label={darkMode ? 'تفعيل الوضع الفاتح' : 'تفعيل الوضع الداكن'}
        title={darkMode ? 'الوضع الفاتح' : 'الوضع الداكن'}
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: 6,
          padding: '8px 14px',
          borderRadius: 999,
          border: '1px solid var(--border)',
          background: 'var(--surface)',
          color: 'var(--ink)',
          fontSize: 13,
          fontWeight: 700,
          cursor: 'pointer',
          boxShadow: '0 4px 14px -6px rgba(14,23,38,0.12)',
        }}
      >
        {darkMode ? <Sun size={15} color="#FBBF24" /> : <Moon size={15} color="#1A7CF0" />}
        <span>{darkMode ? (isAr ? 'فاتح' : 'Light') : (isAr ? 'داكن' : 'Dark')}</span>
      </button>
    </div>
  );
}
