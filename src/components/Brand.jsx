import React from 'react';
import { motion } from 'framer-motion';
import { Globe } from 'lucide-react';
import { useZekra } from '../context/ZekraContext';

export function LangToggle({ style = {} }) {
  const { lang, toggleLang } = useZekra();
  return (
    <button
      onClick={toggleLang}
      aria-label={lang === 'ar' ? 'Switch to English' : 'التبديل للعربية'}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 6,
        padding: '8px 13px',
        borderRadius: 999,
        border: '1px solid var(--border)',
        background: 'var(--surface)',
        color: 'var(--ink)',
        fontSize: 13,
        fontWeight: 700,
        cursor: 'pointer',
        ...style,
      }}
    >
      <Globe size={15} color="#1A7CF0" />
      <span>{lang === 'ar' ? 'EN' : 'عربي'}</span>
    </button>
  );
}

const BADGE_EN = {
  'للأطباء': 'For Doctors',
  'للمستشفيات': 'For Hospitals',
  'تجربة الموبايل': 'Mobile Demo',
  'للمريض والعائلة': 'Patient & Family',
};

export function ZekraLogo({ size = 34, dark = false, badge }) {
  const { isAr } = useZekra();
  const displayBadge = isAr ? badge : BADGE_EN[badge] || badge;
  return (
    <div style={{ display: 'inline-flex', alignItems: 'center', gap: 10 }}>
      <svg width={size} height={size} viewBox="0 0 34 34" aria-hidden="true">
        <rect width="34" height="34" rx="10" fill={dark ? '#7CC0FF' : '#1A7CF0'} />
        <path
          d="M9 17h2.5M13.5 12v10M17 9v16M20.5 13v8M23.5 15.5v3M25.5 17h0"
          stroke={dark ? '#0E1726' : '#F7FAFE'}
          strokeWidth="2.2"
          strokeLinecap="round"
        />
      </svg>
      <span
        style={{
          fontSize: size * 0.72,
          fontWeight: 900,
          letterSpacing: '-0.5px',
          color: dark ? '#F7FAFE' : 'var(--ink)',
        }}
      >
        {isAr ? 'ونس' : 'Wans'}
      </span>
      {displayBadge && (
        <span
          style={{
            fontSize: 12,
            color: 'var(--ink-muted)',
            background: 'var(--surface-muted)',
            padding: '3px 8px',
            borderRadius: 999,
            fontWeight: 500,
          }}
        >
          {displayBadge}
        </span>
      )}
    </div>
  );
}

export function StatusPill({ status }) {
  const { isAr } = useZekra();
  const map = {
    notable: {
      label: isAr ? 'تغيّر ملحوظ' : 'Notable Change',
      bg: 'var(--warn-bg)',
      color: 'var(--warn-ink)',
      dot: '#D9820F',
    },
    watch: {
      label: isAr ? 'يحتاج متابعة' : 'Needs Follow-up',
      bg: 'var(--warn-bg)',
      color: 'var(--warn-ink)',
      dot: '#C9A227',
    },
    stable: {
      label: isAr ? 'مستقر' : 'Stable',
      bg: 'var(--ok-bg)',
      color: 'var(--ok-ink)',
      dot: '#13865A',
    },
    missed: {
      label: isAr ? 'لم يسجّل' : 'Missed',
      bg: 'var(--surface-muted)',
      color: 'var(--ink-secondary)',
      dot: '#A7B3C6',
    },
  };
  const cfg = map[status] || map.stable;
  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 6,
        background: cfg.bg,
        color: cfg.color,
        fontSize: 13,
        fontWeight: 700,
        padding: '5px 12px',
        borderRadius: 999,
        whiteSpace: 'nowrap',
      }}
    >
      <span
        style={{
          width: 7,
          height: 7,
          borderRadius: '50%',
          background: cfg.dot,
        }}
      />
      {cfg.label}
    </span>
  );
}

export function FadeUp({ children, delay = 0, style = {}, className = '' }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{ duration: 0.45, delay, ease: [0.22, 1, 0.36, 1] }}
      style={style}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function InteractiveCard({ children, style = {}, onClick, className = '' }) {
  return (
    <motion.div
      whileHover={{ y: -3, boxShadow: '0 18px 38px -18px rgba(14, 23, 38, 0.18)' }}
      whileTap={onClick ? { scale: 0.99 } : undefined}
      transition={{ duration: 0.2 }}
      onClick={onClick}
      style={style}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function AnimatedWaveform({
  bars = [11, 19, 26, 28, 25, 17, 19, 15, 8, 14, 24, 19, 15, 10, 16, 13, 17, 20, 8, 16, 7, 11, 8, 25, 22, 20, 12, 7, 14, 18, 16, 22, 15, 30, 22, 30, 19, 15, 11, 23],
  playing = false,
  progress = 0.4,
  activeColor = '#1A7CF0',
  inactiveColor = '#B4CDF0',
  height = 30,
  barWidth = 3,
  gap = 2,
  onSeek,
}) {
  return (
    <div
      onClick={(e) => {
        if (!onSeek) return;
        const rect = e.currentTarget.getBoundingClientRect();
        // RTL: right side is start (0), left side is end (1)
        const ratio = Math.min(1, Math.max(0, (rect.right - e.clientX) / rect.width));
        onSeek(ratio);
      }}
      style={{
        display: 'flex',
        alignItems: 'center',
        gap,
        height,
        flex: 1,
        minWidth: 0,
        overflow: 'hidden',
        cursor: onSeek ? 'pointer' : 'default',
      }}
    >
      {bars.map((h, i) => {
        const ratio = i / bars.length;
        const isActive = ratio <= progress;
        return (
          <motion.span
            key={i}
            animate={
              playing
                ? {
                    height: [
                      Math.max(5, h * 0.65),
                      Math.min(height, h * 1.15),
                      Math.max(5, h * 0.75),
                    ],
                  }
                : { height: h }
            }
            transition={
              playing
                ? {
                    duration: 0.55 + (i % 5) * 0.12,
                    repeat: Infinity,
                    repeatType: 'reverse',
                    ease: 'easeInOut',
                  }
                : { duration: 0.2 }
            }
            style={{
              width: barWidth,
              height: h,
              borderRadius: barWidth,
              background: isActive ? activeColor : inactiveColor,
              flexShrink: 0,
            }}
          />
        );
      })}
    </div>
  );
}
