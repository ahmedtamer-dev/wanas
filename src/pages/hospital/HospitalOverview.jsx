import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search,
  Plus,
  Stethoscope,
  Clock,
  AlertTriangle,
  ArrowLeft,
  X,
  Phone,
  CheckCircle2,
} from 'lucide-react';
import { StatusPill, CountUpNumber } from '../../components/Brand';
import { useZekra } from '../../context/ZekraContext';

export default function HospitalOverview({ onOpenAddDoctor, doctorsOnlyMode = false }) {
  const { doctors, patients, activeAlerts, toggleDoctorStatus, isAr } = useZekra();
  const [search, setSearch] = useState('');
  const [deptFilter, setDeptFilter] = useState('الكل');
  const [selectedDoctor, setSelectedDoctor] = useState(null);

  const departments = isAr ? ['الكل', 'عيادة الذاكرة والأعصاب', 'وحدة رعاية كبار السن', 'قسم المتابعة عن بُعد'] : ['All', 'Memory & Neurology Clinic', 'Senior Care Unit', 'Tele-Monitoring Unit'];

  const filteredDoctors = useMemo(() => {
    const q = search.trim().toLowerCase();
    return doctors.filter((d) => {
      const matchQ =
        !q ||
        d.name.toLowerCase().includes(q) ||
        d.specialty.toLowerCase().includes(q) ||
        d.department.toLowerCase().includes(q);
      const matchDept = deptFilter === 'الكل' || deptFilter === 'All' || d.department === deptFilter;
      return matchQ && matchDept;
    });
  }, [doctors, search, deptFilter]);

  const totalPatients = doctors.reduce((acc, d) => acc + d.activePatients, 0);
  const totalRecorded = doctors.reduce((acc, d) => acc + d.recordedToday, 0);
  const avgAdherence = Math.round(
    doctors.reduce((acc, d) => acc + d.adherence, 0) / Math.max(1, doctors.length)
  );
  const totalPendingAlerts = doctors.reduce((acc, d) => acc + d.pendingAlerts, 0);

  return (
    <>
      {/* Header */}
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
            {doctorsOnlyMode ? (isAr ? 'إدارة الأطباء' : 'Doctors Management') : (isAr ? 'لوحة إدارة المستشفى' : 'Hospital Admin Dashboard')}
          </h1>
          <span style={{ fontSize: 15, color: 'var(--ink-muted)' }}>
            {isAr ? `مستشفى النور التخصصي · ${doctors.length} أطباء يشرفون على ${totalPatients} مريض` : `Al-Noor Specialist Hospital · ${doctors.length} doctors overseeing ${totalPatients} patients`}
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
              placeholder={isAr ? 'ابحث باسم الطبيب أو القسم' : 'Search by doctor name or department'}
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
            onClick={onOpenAddDoctor}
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
            {isAr ? 'إضافة طبيب' : 'Add Doctor'}
          </button>
        </div>
      </div>

      {/* KPIs */}
      {!doctorsOnlyMode && (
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
            <span style={{ fontSize: 14, color: 'var(--ink-muted)' }}>{isAr ? 'الأطباء النشطون' : 'Active Doctors'}</span>
            <span style={{ fontSize: 38, fontWeight: 900, lineHeight: 1 }}><CountUpNumber value={doctors.length} /></span>
            <span style={{ fontSize: 13, color: '#13865A', fontWeight: 700 }}>{isAr ? '3 أقسام متصلة' : '3 connected departments'}</span>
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
            <span style={{ fontSize: 14, color: '#DCEAFD' }}>{isAr ? 'إجمالي المرضى' : 'Total Patients'}</span>
            <span style={{ fontSize: 38, fontWeight: 900, lineHeight: 1 }}><CountUpNumber value={totalPatients} /></span>
            <span style={{ fontSize: 13, color: '#DCEAFD' }}>
              {isAr ? `${totalRecorded} سجّلوا اليوم` : `${totalRecorded} recorded today`}
            </span>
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
            <span style={{ fontSize: 14, color: 'var(--ink-muted)' }}>{isAr ? 'متوسط التزام المستشفى' : 'Hospital Adherence'}</span>
            <span style={{ fontSize: 38, fontWeight: 900, lineHeight: 1 }}><CountUpNumber value={avgAdherence} suffix="%" /></span>
            <span style={{ fontSize: 13, color: 'var(--ink-muted)' }}>{isAr ? 'آخر 30 يوم' : 'Last 30 days'}</span>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            whileHover={{ y: -4 }}
            transition={{ delay: 0.19 }}
            style={{
              background: 'var(--surface)',
              border: '1px solid rgba(217, 130, 15, 0.4)',
              borderRadius: 22,
              padding: 20,
              display: 'flex',
              flexDirection: 'column',
              gap: 8,
            }}
          >
            <span style={{ fontSize: 14, color: 'var(--warn-ink)' }}>{isAr ? 'تنبيهات بانتظار المراجعة' : 'Pending Alerts'}</span>
            <span style={{ fontSize: 38, fontWeight: 900, lineHeight: 1, color: 'var(--warn-ink)' }}>
              <CountUpNumber value={totalPendingAlerts} />
            </span>
            <span style={{ fontSize: 13, color: 'var(--ink-muted)' }}>{isAr ? 'عبر جميع العيادات' : 'Across all clinics'}</span>
          </motion.div>
        </div>
      )}

      {/* Department Filter Pills */}
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        {departments.map((dept) => {
          const active = deptFilter === dept;
          return (
            <button
              key={dept}
              onClick={() => setDeptFilter(dept)}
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
                  layoutId="hospital-dept-pill"
                  transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                  style={{
                    position: 'absolute',
                    inset: 0,
                    borderRadius: 999,
                    background: 'var(--primary)',
                    zIndex: 0,
                  }}
                />
              )}
              <span style={{ position: 'relative', zIndex: 1 }}>{dept}</span>
            </button>
          );
        })}
      </div>

      {/* Doctors Table + Escalations */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 20, alignItems: 'flex-start' }}>
        <section
          style={{
            flex: '2 1 580px',
            minWidth: 0,
            background: 'var(--surface)',
            border: '1px solid var(--border-soft)',
            borderRadius: 24,
            overflow: 'hidden',
          }}
        >
          <div style={{ padding: '20px 20px 14px', display: 'flex', flexWrap: 'wrap', gap: 8, justifyContent: 'space-between', alignItems: 'center' }}>
            <h2 style={{ margin: 0, fontSize: 19, fontWeight: 700 }}>
              {isAr ? 'أطباء المستشفى' : 'Hospital Doctors'} ({filteredDoctors.length})
            </h2>
            <span style={{ fontSize: 13, color: 'var(--ink-muted)' }}>{isAr ? 'اضغط على أي طبيب لعرض ملفه' : 'Click any doctor to view details'}</span>
          </div>

          <div className="table-scroll">
            <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: 680, textAlign: 'right' }}>
              <thead>
                <tr style={{ fontSize: 13, color: 'var(--ink-muted)' }}>
                  <th style={{ padding: '10px 20px', fontWeight: 500 }}>{isAr ? 'الطبيب' : 'Doctor'}</th>
                  <th style={{ padding: '10px 12px', fontWeight: 500 }}>{isAr ? 'القسم' : 'Department'}</th>
                  <th style={{ padding: '10px 12px', fontWeight: 500 }}>{isAr ? 'المرضى' : 'Patients'}</th>
                  <th style={{ padding: '10px 12px', fontWeight: 500 }}>{isAr ? 'الالتزام' : 'Adherence'}</th>
                  <th style={{ padding: '10px 12px', fontWeight: 500 }}>{isAr ? 'سرعة المراجعة' : 'Review Time'}</th>
                  <th style={{ padding: '10px 20px', fontWeight: 500 }}>{isAr ? 'التنبيهات' : 'Alerts'}</th>
                </tr>
              </thead>
              <tbody>
                {filteredDoctors.map((doc) => (
                  <tr
                    key={doc.id}
                    onClick={() => setSelectedDoctor(doc)}
                    style={{
                      borderTop: '1px solid var(--border-soft)',
                      cursor: 'pointer',
                      transition: 'background 0.15s',
                    }}
                  >
                    <td style={{ padding: '14px 20px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                        <span
                          style={{
                            width: 40,
                            height: 40,
                            borderRadius: '50%',
                            background: 'linear-gradient(160deg, #CFE5FD, #9CCBFB)',
                            color: '#0B5BC4',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontWeight: 900,
                            fontSize: 13,
                            flexShrink: 0,
                          }}
                        >
                          {doc.initials}
                        </span>
                        <div>
                          <div style={{ fontSize: 15, fontWeight: 700 }}>{doc.name}</div>
                          <div style={{ fontSize: 12, color: 'var(--ink-muted)' }}>{doc.specialty}</div>
                        </div>
                      </div>
                    </td>
                    <td style={{ padding: '14px 12px', fontSize: 14, color: 'var(--ink-secondary)' }}>
                      {doc.department}
                    </td>
                    <td style={{ padding: '14px 12px', fontSize: 14, fontWeight: 700 }}>
                      {doc.activePatients}
                    </td>
                    <td style={{ padding: '14px 12px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <div style={{ width: 56, height: 6, background: 'var(--surface-muted)', borderRadius: 6, overflow: 'hidden' }}>
                          <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${doc.adherence}%` }}
                            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
                            style={{
                              height: 6,
                              background: doc.adherence >= 85 ? '#13865A' : '#D9820F',
                              borderRadius: 6,
                            }}
                          />
                        </div>
                        <span style={{ fontSize: 13, fontWeight: 700 }}>{doc.adherence}%</span>
                      </div>
                    </td>
                    <td style={{ padding: '14px 12px', fontSize: 13, color: 'var(--ink-muted)' }}>
                      {doc.avgReviewHours}{isAr ? ' ساعة' : 'h'}
                    </td>
                    <td style={{ padding: '14px 20px' }}>
                      {doc.pendingAlerts > 0 ? (
                        <span
                          style={{
                            background: 'var(--warn-bg)',
                            color: 'var(--warn-ink)',
                            fontSize: 12,
                            fontWeight: 700,
                            padding: '4px 10px',
                            borderRadius: 999,
                          }}
                        >
                          {doc.pendingAlerts} {isAr ? 'تنبيهات' : 'alerts'}
                        </span>
                      ) : (
                        <span
                          style={{
                            background: 'var(--ok-bg)',
                            color: 'var(--ok-ink)',
                            fontSize: 12,
                            fontWeight: 700,
                            padding: '4px 10px',
                            borderRadius: 999,
                          }}
                        >
                          {isAr ? 'مكتمل' : 'Clear'}
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {!doctorsOnlyMode && (
          <section
            style={{
              flex: '1 1 310px',
              minWidth: 0,
              display: 'flex',
              flexDirection: 'column',
              gap: 12,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <AlertTriangle size={18} color="#D9820F" />
              <h2 style={{ margin: 0, fontSize: 19, fontWeight: 700 }}>{isAr ? 'حالات تحتاج متابعة' : 'Cases Needing Attention'}</h2>
            </div>

            {activeAlerts.slice(0, 3).map((p) => {
              const doc = doctors.find((d) => d.id === p.doctorId) || doctors[0];
              return (
                <div
                  key={p.id}
                  style={{
                    background: 'var(--surface)',
                    border: '1px solid rgba(217, 130, 15, 0.4)',
                    borderRadius: 20,
                    padding: 18,
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 8,
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontSize: 15, fontWeight: 700 }}>{p.name}</span>
                    <StatusPill status={p.status} />
                  </div>
                  <div style={{ fontSize: 13, color: '#1A7CF0', fontWeight: 700 }}>
                    {isAr ? 'الطبيب المسؤول:' : 'Physician:'} {doc.name}
                  </div>
                  <p style={{ margin: 0, fontSize: 13, color: 'var(--ink-secondary)', lineHeight: 1.6 }}>
                    {p.alertSummary}
                  </p>
                </div>
              );
            })}

            <Link
              to="/hospital/alerts"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 8,
                padding: '12px 18px',
                borderRadius: 16,
                background: 'var(--surface)',
                border: '1px solid var(--border)',
                color: 'var(--ink)',
                textDecoration: 'none',
                fontSize: 14,
                fontWeight: 700,
              }}
            >
              {isAr ? 'عرض كل التنبيهات والتصعيد' : 'View All Alerts & Escalations'}
              <ArrowLeft size={16} />
            </Link>
          </section>
        )}
      </div>

      {/* Doctor Detail Drawer */}
      <AnimatePresence>
        {selectedDoctor && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedDoctor(null)}
            style={{
              position: 'fixed',
              inset: 0,
              background: 'rgba(14,23,38,0.45)',
              backdropFilter: 'blur(3px)',
              zIndex: 100,
              display: 'flex',
              justifyContent: 'flex-end',
            }}
          >
            <motion.div
              initial={{ x: -360 }}
              animate={{ x: 0 }}
              exit={{ x: -360 }}
              transition={{ type: 'spring', damping: 28, stiffness: 280 }}
              onClick={(e) => e.stopPropagation()}
              style={{
                width: '100%',
                maxWidth: 440,
                background: 'var(--surface)',
                height: '100%',
                padding: 28,
                overflowY: 'auto',
                display: 'flex',
                flexDirection: 'column',
                gap: 20,
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <span
                    style={{
                      width: 52,
                      height: 52,
                      borderRadius: '50%',
                      background: 'linear-gradient(160deg, #CFE5FD, #9CCBFB)',
                      color: '#0B5BC4',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontWeight: 900,
                      fontSize: 18,
                    }}
                  >
                    {selectedDoctor.initials}
                  </span>
                  <div>
                    <h3 style={{ margin: 0, fontSize: 20, fontWeight: 900 }}>{selectedDoctor.name}</h3>
                    <span style={{ fontSize: 13, color: 'var(--ink-muted)' }}>{selectedDoctor.specialty}</span>
                  </div>
                </div>
                <button
                  onClick={() => setSelectedDoctor(null)}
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

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <div style={{ background: 'var(--bg-landing)', borderRadius: 16, padding: 14 }}>
                  <div style={{ fontSize: 12, color: 'var(--ink-muted)' }}>{isAr ? 'المرضى النشطون' : 'Active Patients'}</div>
                  <div style={{ fontSize: 26, fontWeight: 900 }}>{selectedDoctor.activePatients}</div>
                </div>
                <div style={{ background: 'var(--bg-landing)', borderRadius: 16, padding: 14 }}>
                  <div style={{ fontSize: 12, color: 'var(--ink-muted)' }}>{isAr ? 'نسبة الالتزام' : 'Adherence'}</div>
                  <div style={{ fontSize: 26, fontWeight: 900, color: '#13865A' }}>
                    {selectedDoctor.adherence}%
                  </div>
                </div>
                <div style={{ background: 'var(--bg-landing)', borderRadius: 16, padding: 14 }}>
                  <div style={{ fontSize: 12, color: 'var(--ink-muted)' }}>{isAr ? 'متوسط وقت المراجعة' : 'Avg. Review Time'}</div>
                  <div style={{ fontSize: 20, fontWeight: 900 }}>{selectedDoctor.avgReviewHours}{isAr ? ' س' : 'h'}</div>
                </div>
                <div style={{ background: 'var(--bg-landing)', borderRadius: 16, padding: 14 }}>
                  <div style={{ fontSize: 12, color: 'var(--ink-muted)' }}>{isAr ? 'القسم' : 'Department'}</div>
                  <div style={{ fontSize: 14, fontWeight: 700, marginTop: 4 }}>{selectedDoctor.department}</div>
                </div>
              </div>

              <div>
                <h4 style={{ margin: '0 0 10px', fontSize: 16, fontWeight: 700 }}>
                  {isAr ? 'أبرز المرضى المسندين' : 'Assigned Patients'} ({patients.filter((p) => p.doctorId === selectedDoctor.id).length})
                </h4>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {patients
                    .filter((p) => p.doctorId === selectedDoctor.id)
                    .map((p) => (
                      <Link
                        key={p.id}
                        to={`/doctor/patient/${p.id}`}
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          padding: '10px 14px',
                          borderRadius: 14,
                          border: '1px solid var(--border-soft)',
                          textDecoration: 'none',
                          color: 'var(--ink)',
                        }}
                      >
                        <span style={{ fontWeight: 700, fontSize: 14 }}>{p.name}</span>
                        <StatusPill status={p.status} />
                      </Link>
                    ))}
                </div>
              </div>

              <div style={{ marginTop: 'auto', display: 'flex', gap: 10 }}>
                <Link
                  to="/doctor"
                  style={{
                    flex: 1,
                    textAlign: 'center',
                    padding: '12px 16px',
                    borderRadius: 999,
                    background: '#1A7CF0',
                    color: '#FFFFFF',
                    textDecoration: 'none',
                    fontWeight: 700,
                    fontSize: 14,
                  }}
                >
                  {isAr ? 'فتح لوحة الطبيب' : 'Open Doctor Portal'}
                </Link>
                <a
                  href={`tel:${selectedDoctor.phone}`}
                  style={{
                    padding: '12px 16px',
                    borderRadius: 999,
                    border: '1px solid var(--border)',
                    color: 'var(--ink)',
                    textDecoration: 'none',
                    fontWeight: 700,
                    fontSize: 14,
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 6,
                  }}
                >
                  <Phone size={15} />
                  {isAr ? 'اتصال' : 'Call'}
                </a>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
