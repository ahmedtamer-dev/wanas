import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Search, Plus, Phone } from 'lucide-react';
import { StatusPill, CountUpNumber } from '../../components/Brand';
import { useZekra } from '../../context/ZekraContext';

function Sparkline({ points, color }) {
  const step = 110 / (points.length - 1);
  const d = points
    .map((y, i) => `${i === 0 ? 'M' : 'L'}${(i * step).toFixed(1)} ${y.toFixed(1)}`)
    .join(' ');
  return (
    <svg width="110" height="36" viewBox="0 0 110 36" aria-hidden="true">
      <motion.path
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 0.7 }}
        d={d}
        fill="none"
        stroke={color}
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export default function DoctorOverview({ onOpenInvite, directoryMode = false }) {
  const { patients, activeAlerts, isAr } = useZekra();
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState('priority');
  const [statusFilter, setStatusFilter] = useState('all');

  const filteredPatients = useMemo(() => {
    const q = search.trim().toLowerCase();
    let list = patients.filter((p) => {
      const matchesQ =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.fileNumber.toLowerCase().includes(q) ||
        p.stage.toLowerCase().includes(q);
      const matchesStatus = statusFilter === 'all' || p.status === statusFilter;
      return matchesQ && matchesStatus;
    });

    if (sortBy === 'priority') {
      list = [...list].sort((a, b) => a.priority - b.priority);
    } else if (sortBy === 'name') {
      list = [...list].sort((a, b) => a.name.localeCompare(b.name, 'ar'));
    } else if (sortBy === 'recent') {
      list = [...list].sort((a, b) => a.lastRecordingHours - b.lastRecordingHours);
    }
    return list;
  }, [patients, search, sortBy, statusFilter]);

  const recordedTodayCount = patients.filter((p) => p.lastRecordingHours <= 12).length;

  return (
    <>
      {/* Top Header */}
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          gap: 16,
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
          <h1 style={{ margin: 0, fontSize: 30, fontWeight: 900 }}>
            {directoryMode ? (isAr ? 'دليل المرضى' : 'Patient Directory') : (isAr ? 'صباح الخير، د. سارة' : 'Good morning, Dr. Sara')}
          </h1>
          <span style={{ fontSize: 15, color: 'var(--ink-muted)' }}>
            {isAr ? `الإثنين 30 نوفمبر · ${activeAlerts.length} مرضى يحتاجون مراجعتك اليوم` : `Mon, Nov 30 · ${activeAlerts.length} patients need review today`}
          </span>
        </div>

        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center', flex: '1 1 280px', justifyContent: 'flex-end' }}>
          <label
            className="search-pill"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 10,
              background: 'var(--surface)',
              border: '1px solid var(--border)',
              borderRadius: 999,
              padding: '0 16px',
              height: 48,
              color: 'var(--ink-muted)',
            }}
          >
            <Search size={18} />
            <input
              type="search"
              aria-label="بحث عن مريض"
              placeholder={isAr ? 'ابحث باسم المريض أو رقم الملف' : 'Search by patient name or file #'}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              style={{
                border: 'none',
                outline: 'none',
                background: 'transparent',
                fontSize: 14,
                width: '100%',
                color: 'var(--ink)',
              }}
            />
          </label>
          <button
            onClick={onOpenInvite}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 8,
              height: 48,
              padding: '0 22px',
              borderRadius: 999,
              border: 'none',
              background: 'linear-gradient(180deg, #3A93F7 0%, #1A7CF0 100%)',
              color: '#FFFFFF',
              fontSize: 15,
              fontWeight: 700,
              cursor: 'pointer',
              boxShadow:
                '0 0 0 4px rgba(26,124,240,0.12), 0 10px 24px -8px rgba(26,124,240,0.6)',
            }}
          >
            <Plus size={16} strokeWidth={2.5} />
            {isAr ? 'دعوة مريض' : 'Invite Patient'}
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      {!directoryMode && (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
            gap: 16,
          }}
        >
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            whileHover={{ y: -4 }}
            transition={{ delay: 0.04 }}
            style={{
              background: 'var(--surface)',
              border: '1px solid var(--border-soft)',
              borderRadius: 22,
              padding: 20,
              display: 'flex',
              flexDirection: 'column',
              gap: 8,
            }}
          >
            <span style={{ fontSize: 14, color: 'var(--ink-muted)' }}>{isAr ? 'مرضى نشطون' : 'Active Patients'}</span>
            <span style={{ fontSize: 38, fontWeight: 900, lineHeight: 1 }}>
              <CountUpNumber value={41 + patients.length} />
            </span>
            <span style={{ fontSize: 13, color: 'var(--ink-muted)' }}>{isAr ? '+4 هذا الشهر' : '+4 this month'}</span>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            whileHover={{ y: -4 }}
            transition={{ delay: 0.09 }}
            style={{
              background: 'linear-gradient(160deg, #3A93F7 0%, #1A6FE0 100%)',
              color: '#FFFFFF',
              borderRadius: 22,
              padding: 20,
              display: 'flex',
              flexDirection: 'column',
              gap: 8,
              boxShadow: '0 18px 36px -18px rgba(26,124,240,0.8)',
            }}
          >
            <span style={{ fontSize: 14, color: '#DCEAFD' }}>{isAr ? 'سجّلوا اليوم' : 'Recorded Today'}</span>
            <span style={{ fontSize: 38, fontWeight: 900, lineHeight: 1 }}>
              <CountUpNumber value={36 + recordedTodayCount} />
            </span>
            <span style={{ fontSize: 13, color: '#DCEAFD' }}>{isAr ? `من ${41 + patients.length} مريض` : `of ${41 + patients.length} patients`}</span>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            whileHover={{ y: -4 }}
            transition={{ delay: 0.14 }}
            style={{
              background: 'var(--surface)',
              border: '1px solid var(--border-soft)',
              borderRadius: 22,
              padding: 20,
              display: 'flex',
              flexDirection: 'column',
              gap: 8,
            }}
          >
            <span style={{ fontSize: 14, color: 'var(--ink-muted)' }}>{isAr ? 'تحتاج مراجعة' : 'Needs Review'}</span>
            <span style={{ fontSize: 38, fontWeight: 900, lineHeight: 1 }}>
              <CountUpNumber value={activeAlerts.length} />
            </span>
            <span style={{ fontSize: 13, color: 'var(--ink-muted)' }}>{isAr ? 'تغيّر عن خط الأساس' : 'Shift from baseline'}</span>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            whileHover={{ y: -4 }}
            transition={{ delay: 0.19 }}
            style={{
              background: 'var(--surface)',
              border: '1px solid var(--border-soft)',
              borderRadius: 22,
              padding: 20,
              display: 'flex',
              flexDirection: 'column',
              gap: 8,
            }}
          >
            <span style={{ fontSize: 14, color: 'var(--ink-muted)' }}>{isAr ? 'متوسط الالتزام' : 'Avg. Adherence'}</span>
            <span style={{ fontSize: 38, fontWeight: 900, lineHeight: 1 }}>
              <CountUpNumber value={89} suffix="%" />
            </span>
            <div style={{ height: 5, background: 'var(--surface-muted)', borderRadius: 999, overflow: 'hidden' }}>
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: '89%' }}
                transition={{ duration: 0.8, delay: 0.2 }}
                style={{ height: '100%', background: '#13865A', borderRadius: 999 }}
              />
            </div>
            <span style={{ fontSize: 13, color: 'var(--ink-muted)' }}>{isAr ? 'آخر 30 يوم' : 'Last 30 days'}</span>
          </motion.div>
        </div>
      )}

      {/* Status filter pills in directoryMode */}
      {directoryMode && (
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {[
            { id: 'all', label: isAr ? 'الكل' : 'All' },
            { id: 'notable', label: isAr ? 'تغيّر ملحوظ' : 'Notable' },
            { id: 'watch', label: isAr ? 'يحتاج متابعة' : 'Follow-up' },
            { id: 'stable', label: isAr ? 'مستقر' : 'Stable' },
            { id: 'missed', label: isAr ? 'لم يسجّل' : 'Missed' },
          ].map((f) => {
            const active = statusFilter === f.id;
            return (
              <button
                key={f.id}
                onClick={() => setStatusFilter(f.id)}
                style={{
                  position: 'relative',
                  border: active ? '1px solid transparent' : '1px solid var(--border)',
                  background: active ? 'transparent' : 'var(--surface)',
                  color: active ? '#FFFFFF' : 'var(--ink-secondary)',
                  padding: '8px 16px',
                  borderRadius: 999,
                  fontSize: 13,
                  fontWeight: 700,
                  cursor: 'pointer',
                  transition: 'color 0.2s ease',
                }}
              >
                {active && (
                  <motion.span
                    layoutId="doctor-filter-pill"
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    style={{
                      position: 'absolute',
                      inset: 0,
                      borderRadius: 999,
                      background: '#1A7CF0',
                      zIndex: 0,
                    }}
                  />
                )}
                <span style={{ position: 'relative', zIndex: 1 }}>{f.label}</span>
              </button>
            );
          })}
        </div>
      )}

      {/* Patients Table + Right Alerts Column */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 20, alignItems: 'flex-start' }}>
        <section
          style={{
            flex: '2 1 560px',
            minWidth: 0,
            background: 'var(--surface)',
            border: '1px solid var(--border-soft)',
            borderRadius: 24,
            overflow: 'hidden',
          }}
        >
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              gap: 12,
              justifyContent: 'space-between',
              alignItems: 'center',
              padding: '20px 20px 14px',
            }}
          >
            <h2 style={{ margin: 0, fontSize: 19, fontWeight: 700 }}>
              {isAr ? 'المرضى' : 'Patients'} ({filteredPatients.length})
            </h2>
            <div
              style={{
                display: 'flex',
                gap: 6,
                background: 'var(--bg-dash)',
                padding: 4,
                borderRadius: 999,
                fontSize: 13,
              }}
            >
              {[
                { id: 'priority', label: isAr ? 'الأولوية' : 'Priority' },
                { id: 'name', label: isAr ? 'الاسم' : 'Name' },
                { id: 'recent', label: isAr ? 'آخر تسجيل' : 'Latest' },
              ].map((s) => (
                <button
                  key={s.id}
                  onClick={() => setSortBy(s.id)}
                  style={{
                    border: 'none',
                    background: sortBy === s.id ? 'var(--surface)' : 'transparent',
                    fontSize: 13,
                    fontWeight: sortBy === s.id ? 700 : 400,
                    padding: '8px 14px',
                    borderRadius: 999,
                    color: sortBy === s.id ? 'var(--ink)' : 'var(--ink-muted)',
                    boxShadow: sortBy === s.id ? '0 2px 6px rgba(14,23,38,0.08)' : 'none',
                    cursor: 'pointer',
                  }}
                >
                  {s.label}
                </button>
              ))}
            </div>
          </div>

          <div className="table-scroll">
            <table
              style={{
                width: '100%',
                borderCollapse: 'collapse',
                minWidth: 640,
                textAlign: 'right',
              }}
            >
              <thead>
                <tr style={{ fontSize: 13, color: 'var(--ink-muted)' }}>
                  <th style={{ padding: '10px 20px', fontWeight: 500 }}>{isAr ? 'المريض' : 'Patient'}</th>
                  <th style={{ padding: '10px 12px', fontWeight: 500 }}>{isAr ? 'المرحلة' : 'Stage'}</th>
                  <th style={{ padding: '10px 12px', fontWeight: 500 }}>{isAr ? 'آخر تسجيل' : 'Last Recording'}</th>
                  <th style={{ padding: '10px 12px', fontWeight: 500 }}>{isAr ? 'مؤشر الطلاقة · 12 أسبوع' : 'Fluency · 12 Weeks'}</th>
                  <th style={{ padding: '10px 20px', fontWeight: 500 }}>{isAr ? 'الحالة' : 'Status'}</th>
                </tr>
              </thead>
              <tbody>
                {filteredPatients.map((p) => (
                  <tr
                    key={p.id}
                    style={{
                      borderTop: '1px solid var(--border-soft)',
                      transition: 'background 0.15s',
                    }}
                  >
                    <td style={{ padding: '14px 20px' }}>
                      <Link
                        to={`/doctor/patient/${p.id}`}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: 12,
                          color: 'var(--ink)',
                          textDecoration: 'none',
                        }}
                      >
                        <span
                          style={{
                            width: 38,
                            height: 38,
                            borderRadius: '50%',
                            background: 'var(--primary-soft)',
                            color: 'var(--primary-dark)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontWeight: 900,
                            flexShrink: 0,
                          }}
                        >
                          {p.initial}
                        </span>
                        <span style={{ display: 'flex', flexDirection: 'column' }}>
                          <span style={{ fontSize: 15, fontWeight: 700 }}>{p.name}</span>
                          <span style={{ fontSize: 12, color: 'var(--ink-muted)' }}>
                            {p.age}{isAr ? ' سنة' : 'y'} · #{p.fileNumber}
                          </span>
                        </span>
                      </Link>
                    </td>
                    <td style={{ padding: '14px 12px', fontSize: 14, color: 'var(--ink-secondary)' }}>
                      {p.stage}
                    </td>
                    <td style={{ padding: '14px 12px', fontSize: 14, color: 'var(--ink-secondary)' }}>
                      {p.lastRecording}
                    </td>
                    <td style={{ padding: '14px 12px' }}>
                      <Sparkline points={p.sparkline} color={p.sparkColor} />
                    </td>
                    <td style={{ padding: '14px 20px' }}>
                      <StatusPill status={p.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {!directoryMode && (
          <section
            style={{
              flex: '1 1 320px',
              minWidth: 0,
              display: 'flex',
              flexDirection: 'column',
              gap: 12,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <motion.span
                animate={{ scale: [1, 1.4, 1], opacity: [1, 0.45, 1] }}
                transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
                style={{
                  width: 10,
                  height: 10,
                  borderRadius: '50%',
                  background: '#D9820F',
                }}
              />
              <h2 style={{ margin: 0, fontSize: 19, fontWeight: 700 }}>{isAr ? 'تحتاج مراجعتك' : 'Needs Your Review'}</h2>
            </div>

            {patients
              .filter((p) => p.status === 'notable')
              .map((p, idx) => (
                <motion.div
                  key={p.id}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.08 * idx }}
                  whileHover={{ y: -3, boxShadow: '0 14px 28px -14px rgba(217,130,15,0.35)' }}
                  style={{ borderRadius: 20 }}
                >
                  <Link
                    to={`/doctor/patient/${p.id}`}
                    style={{
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 10,
                      background: 'var(--surface)',
                      border: '1px solid rgba(217, 130, 15, 0.4)',
                      borderRadius: 20,
                      padding: 18,
                      textDecoration: 'none',
                      color: 'var(--ink)',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ fontSize: 16, fontWeight: 700 }}>
                        {p.name} · {p.age}
                      </span>
                      <span style={{ fontSize: 12, color: 'var(--ink-muted)' }}>{p.alertTime}</span>
                    </div>
                    <p style={{ margin: 0, fontSize: 14, lineHeight: 1.7, color: 'var(--ink-secondary)' }}>
                      {p.alertSummary}
                    </p>
                    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                      {p.alertTags.map((tag) => (
                        <span
                          key={tag}
                          style={{
                            background: 'var(--warn-bg)',
                            color: 'var(--warn-ink)',
                            fontSize: 12,
                            fontWeight: 700,
                            padding: '4px 10px',
                            borderRadius: 999,
                          }}
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </Link>
                </motion.div>
              ))}

            <Link
              to="/doctor/patient/hassan"
              style={{
                background: 'var(--surface)',
                border: '1px solid var(--border-soft)',
                borderRadius: 20,
                padding: 18,
                display: 'flex',
                gap: 12,
                alignItems: 'center',
                textDecoration: 'none',
                color: 'var(--ink)',
              }}
            >
              <span
                style={{
                  width: 44,
                  height: 44,
                  borderRadius: 14,
                  background: 'var(--surface-muted)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                  color: 'var(--ink-secondary)',
                }}
              >
                <Phone size={20} />
              </span>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 2, flex: 1, minWidth: 0 }}>
                <span style={{ fontSize: 15, fontWeight: 700 }}>
                  {isAr ? 'حسن المليجي لم يسجّل منذ 3 أيام' : 'Hassan El-Meligy hasn\'t recorded for 3 days'}
                </span>
                <span style={{ fontSize: 13, color: 'var(--ink-muted)' }}>{isAr ? 'تم إشعار ابنه تلقائياً' : 'His son was notified automatically'}</span>
              </div>
            </Link>
          </section>
        )}
      </div>

      <p style={{ margin: 0, fontSize: 13, color: 'var(--ink-muted)' }}>
        {isAr ? 'مؤشرات VoxMind أداة مساندة لقرار الطبيب، ولا تمثل تشخيصاً.' : 'VoxMind indicators support clinical judgment and do not constitute a medical diagnosis.'}
      </p>
    </>
  );
}
