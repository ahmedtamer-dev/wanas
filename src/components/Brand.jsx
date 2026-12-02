import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence, useScroll, useSpring, useInView } from 'framer-motion';
import { Globe, Sun, Moon, Menu, X } from 'lucide-react';
import { useZekra } from '../context/ZekraContext';

export function ThemeIcon({ darkMode, size = 17 }) {
  return (
    <AnimatePresence mode="wait" initial={false}>
      <motion.span
        key={darkMode ? 'sun' : 'moon'}
        initial={{ opacity: 0, rotate: -90, scale: 0.65 }}
        animate={{ opacity: 1, rotate: 0, scale: 1 }}
        exit={{ opacity: 0, rotate: 90, scale: 0.65 }}
        transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
        style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}
      >
        {darkMode ? <Sun size={size} color="#FBBF24" /> : <Moon size={size} color="#1A7CF0" />}
      </motion.span>
    </AnimatePresence>
  );
}

export function LangToggle({ style = {}, darkSurface = false, dropUp: _dropUp = false }) {
  const { lang, setLang, darkMode } = useZekra();
  const isDark = darkMode || darkSurface;
  const isAr = lang === 'ar';
  const nextLabel = isAr ? 'EN' : 'عربي';
  const labelFont = isAr
    ? "'Plus Jakarta Sans', 'Alexandria', sans-serif"
    : "'Alexandria', 'Plus Jakarta Sans', sans-serif";

  return (
    <motion.button
      type="button"
      onClick={() => setLang(isAr ? 'en' : 'ar')}
      whileHover={{
        y: -1,
        borderColor: isDark ? 'rgba(96, 165, 250, 0.55)' : '#CBD5E1',
        boxShadow: isDark
          ? '0 4px 14px -4px rgba(0, 0, 0, 0.45)'
          : '0 4px 12px -4px rgba(15, 23, 42, 0.1)',
      }}
      whileTap={{ scale: 0.96 }}
      aria-label={isAr ? 'Switch to English' : 'التبديل إلى العربية'}
      title={isAr ? 'Switch to English' : 'التبديل إلى العربية'}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8,
        padding: '8px 16px',
        minHeight: 38,
        borderRadius: 999,
        border: isDark ? '1px solid rgba(148, 163, 184, 0.28)' : '1px solid var(--border)',
        background: isDark ? 'rgba(255, 255, 255, 0.06)' : 'var(--surface)',
        color: isDark ? '#F8FAFC' : 'var(--ink)',
        fontFamily: labelFont,
        fontSize: 14.5,
        fontWeight: 500,
        lineHeight: 1.25,
        cursor: 'pointer',
        flexShrink: 0,
        boxShadow: isDark
          ? '0 2px 8px -2px rgba(0, 0, 0, 0.3)'
          : '0 1px 2px rgba(15, 23, 42, 0.04)',
        transition: 'background-color 0.2s ease, border-color 0.2s ease, color 0.2s ease',
        ...style,
      }}
    >
      <Globe size={16} strokeWidth={1.65} style={{ opacity: 0.88, flexShrink: 0 }} />
      <AnimatePresence mode="wait" initial={false}>
        <motion.span
          key={nextLabel}
          lang={isAr ? 'en' : 'ar'}
          dir={isAr ? 'ltr' : 'rtl'}
          initial={{ opacity: 0, y: 3 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -3 }}
          transition={{ duration: 0.14 }}
          style={{
            display: 'inline-block',
            fontFamily: labelFont,
            fontWeight: 500,
            letterSpacing: isAr ? '0.02em' : 0,
          }}
        >
          {nextLabel}
        </motion.span>
      </AnimatePresence>
    </motion.button>
  );
}

const BADGE_EN = {
  'للأطباء': 'For Doctors',
  'للمستشفيات': 'For Hospitals',
  'تجربة الموبايل': 'Mobile Demo',
  'للمريض والعائلة': 'Patient & Family',
};

export function ScrollProgressBar() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 180, damping: 28, restDelta: 0.001 });
  return (
    <motion.div
      aria-hidden="true"
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        height: 3,
        background: 'linear-gradient(90deg, #1A7CF0, #60A5FA, #7A5CE0)',
        transformOrigin: '0%',
        scaleX,
        zIndex: 200,
      }}
    />
  );
}

export function CountUpNumber({ value, suffix = '', duration = 1.1 }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, amount: 0.4 });
  const target = Number(value) || 0;
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    if (!inView) return;
    let start = null;
    let raf;
    const step = (ts) => {
      if (!start) start = ts;
      const pct = Math.min(1, (ts - start) / (duration * 1000));
      const eased = 1 - Math.pow(1 - pct, 3);
      setDisplay(Math.round(eased * target));
      if (pct < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [inView, target, duration]);

  return (
    <span ref={ref}>
      {display}
      {suffix}
    </span>
  );
}

export function ZekraLogo({ size = 34, dark = false, badge }) {
  const { isAr } = useZekra();
  const displayBadge = isAr ? badge : BADGE_EN[badge] || badge;
  return (
    <motion.div
      whileHover={{ scale: 1.03 }}
      transition={{ type: 'spring', stiffness: 400, damping: 24 }}
      style={{ display: 'inline-flex', alignItems: 'center', gap: 10 }}
    >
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
        VoxMind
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
            whiteSpace: 'nowrap',
          }}
        >
          {displayBadge}
        </span>
      )}
    </motion.div>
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
      initial={{ opacity: 0, y: 24, scale: 0.98 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{ duration: 0.55, delay, ease: [0.22, 1, 0.36, 1] }}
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
      whileHover={{
        y: -5,
        scale: 1.01,
        boxShadow: '0 22px 44px -18px rgba(26, 124, 240, 0.25)',
      }}
      whileTap={onClick ? { scale: 0.98 } : undefined}
      transition={{ type: 'spring', stiffness: 320, damping: 24 }}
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
        const isLtr = getComputedStyle(e.currentTarget).direction === 'ltr';
        const ratio = isLtr
          ? Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width))
          : Math.min(1, Math.max(0, (rect.right - e.clientX) / rect.width));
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

export function DashboardShell({
  dir = 'rtl',
  darkSidebar = false,
  activeKey,
  mobileLogo,
  sidebarContent,
  children,
}) {
  const { darkMode, toggleDarkMode } = useZekra();
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth <= 920 : false
  );
  const [drawerOpen, setDrawerOpen] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 920px)');
    const onChange = (e) => {
      setIsMobile(e.matches);
      if (!e.matches) setDrawerOpen(false);
    };
    setIsMobile(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    setDrawerOpen(false);
  }, [activeKey]);

  const sidebarStyles = {
    background: darkSidebar ? '#0E1726' : 'var(--surface)',
    color: darkSidebar ? '#F7FAFE' : 'var(--ink)',
    borderInlineEnd: darkSidebar ? '1px solid rgba(255,255,255,0.08)' : '1px solid var(--border-soft)',
  };

  return (
    <div dir={dir} className="dash-shell">
      {isMobile ? (
        <>
          <header
            className="dash-mobile-bar"
            style={{
              background: darkSidebar ? 'rgba(14, 23, 38, 0.94)' : 'var(--header-glass)',
              color: darkSidebar ? '#F7FAFE' : 'var(--ink)',
              borderBottom: darkSidebar ? '1px solid rgba(255,255,255,0.1)' : '1px solid var(--border)',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <button
                type="button"
                onClick={() => setDrawerOpen(true)}
                aria-label="Open menu"
                style={{
                  width: 38,
                  height: 38,
                  borderRadius: 11,
                  border: darkSidebar ? '1px solid rgba(255,255,255,0.14)' : '1px solid var(--border)',
                  background: darkSidebar ? 'rgba(255,255,255,0.08)' : 'var(--surface)',
                  color: darkSidebar ? '#FFFFFF' : 'var(--ink)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer',
                }}
              >
                <Menu size={19} />
              </button>
              {mobileLogo}
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <motion.button
                type="button"
                whileTap={{ scale: 0.94 }}
                onClick={toggleDarkMode}
                aria-label={darkMode ? 'تفعيل الوضع الفاتح' : 'تفعيل الوضع الداكن'}
                style={{
                  width: 38,
                  height: 38,
                  borderRadius: '50%',
                  border: darkSidebar ? '1px solid rgba(148, 163, 184, 0.28)' : '1px solid var(--border)',
                  background: darkSidebar ? 'rgba(255, 255, 255, 0.06)' : 'var(--surface)',
                  color: darkSidebar ? '#F8FAFC' : 'var(--ink)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer',
                  flexShrink: 0,
                }}
              >
                <ThemeIcon darkMode={darkMode} size={16} />
              </motion.button>
              <LangToggle darkSurface={darkSidebar} />
            </div>
          </header>

          <AnimatePresence>
            {drawerOpen && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                onClick={() => setDrawerOpen(false)}
                style={{
                  position: 'fixed',
                  inset: 0,
                  zIndex: 120,
                  background: 'rgba(9, 15, 26, 0.55)',
                  backdropFilter: 'blur(4px)',
                  display: 'flex',
                  justifyContent: 'flex-start',
                }}
              >
                <motion.aside
                  initial={{ x: dir === 'rtl' ? '100%' : '-100%' }}
                  animate={{ x: 0 }}
                  exit={{ x: dir === 'rtl' ? '100%' : '-100%' }}
                  transition={{ type: 'spring', stiffness: 360, damping: 34 }}
                  onClick={(e) => e.stopPropagation()}
                  style={{
                    width: 272,
                    maxWidth: '85vw',
                    height: '100%',
                    overflowY: 'auto',
                    padding: '20px 16px',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 4,
                    ...sidebarStyles,
                  }}
                >
                  <button
                    type="button"
                    onClick={() => setDrawerOpen(false)}
                    aria-label="Close menu"
                    style={{
                      alignSelf: 'flex-end',
                      width: 34,
                      height: 34,
                      borderRadius: '50%',
                      border: 'none',
                      background: darkSidebar ? 'rgba(255,255,255,0.1)' : 'var(--bg-dash)',
                      color: darkSidebar ? '#FFFFFF' : 'var(--ink)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      cursor: 'pointer',
                      marginBottom: 8,
                    }}
                  >
                    <X size={17} />
                  </button>
                  {sidebarContent}
                </motion.aside>
              </motion.div>
            )}
          </AnimatePresence>
        </>
      ) : (
        <aside className="dash-sidebar" style={sidebarStyles}>
          {sidebarContent}
        </aside>
      )}

      <main className="dash-main">{children}</main>
    </div>
  );
}
