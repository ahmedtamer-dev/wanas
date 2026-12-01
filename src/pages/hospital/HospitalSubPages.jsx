import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  CheckCircle2,
  AlertTriangle,
  Printer,
  Save,
  ArrowLeft,
  Send,
} from 'lucide-react';
import { StatusPill } from '../../components/Brand';
import { useZekra } from '../../context/ZekraContext';

export function HospitalPatients() {
  const { patients, doctors, reassignPatientDoctor, isAr } = useZekra();
  const [savedId, setSavedId] = useState(null);

  const handleAssign = (patientId, newDoctorId) => {
    reassignPatientDoctor(patientId, newDoctorId);
    setSavedId(patientId);
    setTimeout(() => setSavedId(null), 1600);
  };

  return (
    <>
      <div>
        <h1 style={{ margin: 0, fontSize: 28, fontWeight: 900 }}>{isAr ? 'توزيع المرضى على الأطباء' : 'Patient-to-Doctor Assignment'}</h1>
        <span style={{ fontSize: 14, color: 'var(--ink-muted)' }}>
          {isAr ? 'إدارة إسناد المرضى وإعادة التوزيع بين أطباء المستشفى' : 'Manage patient assignments and redistribute across doctors'}
        </span>
      </div>

      <section
        style={{
          background: 'var(--surface)',
          border: '1px solid var(--border-soft)',
          borderRadius: 24,
          overflow: 'hidden',
        }}
      >
        <div className="table-scroll">
          <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: 680, textAlign: 'right' }}>
            <thead>
              <tr style={{ fontSize: 13, color: 'var(--ink-muted)' }}>
                <th style={{ padding: '14px 20px', fontWeight: 500 }}>{isAr ? 'المريض' : 'Patient'}</th>
                <th style={{ padding: '14px 12px', fontWeight: 500 }}>{isAr ? 'المرحلة' : 'Stage'}</th>
                <th style={{ padding: '14px 12px', fontWeight: 500 }}>{isAr ? 'الحالة' : 'Status'}</th>
                <th style={{ padding: '14px 20px', fontWeight: 500 }}>{isAr ? 'الطبيب المعالج' : 'Assigned Doctor'}</th>
              </tr>
            </thead>
            <tbody>
              {patients.map((p) => (
                <tr key={p.id} style={{ borderTop: '1px solid var(--border-soft)' }}>
                  <td style={{ padding: '14px 20px' }}>
                    <Link
                      to={`/doctor/patient/${p.id}`}
                      style={{ fontWeight: 700, color: 'var(--ink)', textDecoration: 'none' }}
                    >
                      {p.name}
                    </Link>
                    <div style={{ fontSize: 12, color: 'var(--ink-muted)' }}>
                      {p.age}{isAr ? ' سنة' : 'y'} · #{p.fileNumber}
                    </div>
                  </td>
                  <td style={{ padding: '14px 12px', fontSize: 14, color: 'var(--ink-secondary)' }}>{p.stage}</td>
                  <td style={{ padding: '14px 12px' }}>
                    <StatusPill status={p.status} />
                  </td>
                  <td style={{ padding: '14px 20px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <select
                        value={p.doctorId || doctors[0].id}
                        onChange={(e) => handleAssign(p.id, e.target.value)}
                        style={{
                          padding: '8px 12px',
                          borderRadius: 12,
                          border: '1px solid var(--border)',
                          background: 'var(--bg-landing)',
                          fontSize: 14,
                          fontWeight: 600,
                        }}
                      >
                        {doctors.map((d) => (
                          <option key={d.id} value={d.id}>
                            {d.name} ({d.department})
                          </option>
                        ))}
                      </select>
                      {savedId === p.id && (
                        <span style={{ color: '#13865A', fontSize: 12, fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                          <CheckCircle2 size={14} />
                          {isAr ? 'تم التحديث' : 'Updated'}
                        </span>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}

export function HospitalAlerts() {
  const { patients, doctors, activeAlerts, escalatedAlerts, escalateAlert, resolveAlert, isAr } = useZekra();

  return (
    <>
      <div>
        <h1 style={{ margin: 0, fontSize: 28, fontWeight: 900 }}>{isAr ? 'التنبيهات والتصعيد الطبي' : 'Medical Alerts & Escalations'}</h1>
        <span style={{ fontSize: 14, color: 'var(--ink-muted)' }}>
          {isAr ? 'متابعة الحالات الحرجة وتوجيه إشعارات فورية للأطباء المسؤولين' : 'Monitor critical cases and escalate directly to responsible doctors'}
        </span>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        {activeAlerts.length === 0 ? (
          <div style={{ background: 'var(--surface)', borderRadius: 22, padding: 36, textAlign: 'center', color: 'var(--ink-muted)' }}>
            {isAr ? 'جميع التنبيهات تمت مراجعتها في المستشفى.' : 'All hospital alerts have been reviewed.'}
          </div>
        ) : (
          activeAlerts.map((p) => {
            const doc = doctors.find((d) => d.id === p.doctorId) || doctors[0];
            const isEscalated = !!escalatedAlerts[p.id];
            return (
              <motion.div
                key={p.id}
                layout
                style={{
                  background: 'var(--surface)',
                  border: '1px solid rgba(217, 130, 15, 0.4)',
                  borderRadius: 22,
                  padding: 20,
                  display: 'flex',
                  flexWrap: 'wrap',
                  gap: 16,
                  alignItems: 'center',
                  justifyContent: 'space-between',
                }}
              >
                <div style={{ flex: '1 1 260px', minWidth: 0, display: 'flex', flexDirection: 'column', gap: 8 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                    <span style={{ fontSize: 18, fontWeight: 900 }}>{p.name}</span>
                    <StatusPill status={p.status} />
                    <span style={{ fontSize: 13, color: '#1A7CF0', fontWeight: 700 }}>
                      {isAr ? 'المسؤول:' : 'Physician:'} {doc.name}
                    </span>
                  </div>
                  <p style={{ margin: 0, fontSize: 15, color: 'var(--ink-secondary)', lineHeight: 1.7 }}>
                    {p.alertSummary}
                  </p>
                </div>

                <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                  <Link
                    to={`/doctor/patient/${p.id}`}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 6,
                      padding: '10px 16px',
                      borderRadius: 999,
                      background: 'var(--bg-dash)',
                      color: 'var(--ink)',
                      textDecoration: 'none',
                      fontSize: 13,
                      fontWeight: 700,
                    }}
                  >
                    {isAr ? 'ملف المريض' : 'Patient File'}
                    <ArrowLeft size={14} />
                  </Link>
                  <button
                    onClick={() => escalateAlert(p.id)}
                    disabled={isEscalated}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 6,
                      padding: '10px 16px',
                      borderRadius: 999,
                      border: 'none',
                      background: isEscalated ? 'var(--surface-muted)' : '#D9820F',
                      color: isEscalated ? 'var(--ink-muted)' : '#FFFFFF',
                      fontSize: 13,
                      fontWeight: 700,
                      cursor: isEscalated ? 'default' : 'pointer',
                    }}
                  >
                    <Send size={14} />
                    {isAr ? (isEscalated ? 'تم إشعار الطبيب' : 'تصعيد للطبيب') : (isEscalated ? 'Doctor Notified' : 'Escalate')}
                  </button>
                  <button
                    onClick={() => resolveAlert(p.id)}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 6,
                      padding: '10px 16px',
                      borderRadius: 999,
                      border: 'none',
                      background: '#13865A',
                      color: '#FFFFFF',
                      fontSize: 13,
                      fontWeight: 700,
                      cursor: 'pointer',
                    }}
                  >
                    <CheckCircle2 size={14} />
                    {isAr ? 'إغلاق' : 'Resolve'}
                  </button>
                </div>
              </motion.div>
            );
          })
        )}
      </div>
    </>
  );
}

export function HospitalReports() {
  const { doctors, isAr } = useZekra();
  const totalPatients = doctors.reduce((a, d) => a + d.activePatients, 0);

  return (
    <>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h1 style={{ margin: 0, fontSize: 28, fontWeight: 900 }}>{isAr ? 'تقارير أداء المستشفى' : 'Hospital Performance Reports'}</h1>
          <span style={{ fontSize: 14, color: 'var(--ink-muted)' }}>
            {isAr ? 'ملخص شهري لأداء الأقسام والأطباء والتزام المرضى' : 'Monthly performance summary across departments and doctors'}
          </span>
        </div>
        <button
          onClick={() => window.print()}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 8,
            padding: '12px 22px',
            borderRadius: 999,
            border: 'none',
            background: '#1A7CF0',
            color: '#FFFFFF',
            fontWeight: 700,
            cursor: 'pointer',
          }}
        >
          <Printer size={16} />
          {isAr ? 'طباعة التقرير الشهري PDF' : 'Print Monthly Report PDF'}
        </button>
      </div>

      <div
        style={{
          background: 'var(--surface)',
          border: '1px solid var(--border-soft)',
          borderRadius: 24,
          padding: 28,
          display: 'flex',
          flexDirection: 'column',
          gap: 20,
        }}
      >
        <div style={{ fontSize: 18, fontWeight: 900 }}>
          {isAr ? `التقرير التنفيذي — نوفمبر 2026 · إجمالي المرضى: ${totalPatients}` : `Executive Report — Nov 2026 · Total Patients: ${totalPatients}`}
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 14 }}>
          {doctors.map((d) => (
            <div key={d.id} style={{ border: '1px solid var(--border-soft)', borderRadius: 18, padding: 16 }}>
              <div style={{ fontSize: 15, fontWeight: 700 }}>{d.name}</div>
              <div style={{ fontSize: 12, color: 'var(--ink-muted)', marginBottom: 10 }}>{d.department}</div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 14 }}>
                <span>{isAr ? 'المرضى:' : 'Patients:'} <strong>{d.activePatients}</strong></span>
                <span style={{ color: '#13865A', fontWeight: 700 }}>{isAr ? 'التزام' : 'Adherence'} {d.adherence}%</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}

export function HospitalSettings() {
  const { isAr, darkMode, toggleDarkMode, toggleLang } = useZekra();
  const [hospitalName, setHospitalName] = useState(isAr ? 'مستشفى النور التخصصي' : 'Al-Noor Specialist Hospital');
  const [directorName, setDirectorName] = useState(isAr ? 'أ.د. هشام الجوهري' : 'Prof. Hesham El-Gohary');
  const [slaHours, setSlaHours] = useState('12');
  const [maxPatients, setMaxPatients] = useState('60');
  const [autoEscalate, setAutoEscalate] = useState(true);
  const [weeklyPdf, setWeeklyPdf] = useState(true);
  const [saved, setSaved] = useState(false);

  const handleSave = (e) => {
    e.preventDefault();
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <>
      <div>
        <h1 style={{ margin: 0, fontSize: 28, fontWeight: 900 }}>{isAr ? 'إعدادات وسياسات المستشفى' : 'Hospital Policies & Settings'}</h1>
        <span style={{ fontSize: 14, color: 'var(--ink-muted)' }}>
          {isAr ? 'ضبط حدود استيعاب الأطباء ومهلة مراجعة التنبيهات الحرجة' : 'Configure doctor capacity and critical alert SLA'}
        </span>
      </div>

      <form
        onSubmit={handleSave}
        style={{
          maxWidth: 680,
          background: 'var(--surface)',
          border: '1px solid var(--border-soft)',
          borderRadius: 24,
          padding: 26,
          display: 'flex',
          flexDirection: 'column',
          gap: 18,
        }}
      >
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 14 }}>
          <label style={{ display: 'flex', flexDirection: 'column', gap: 6, fontSize: 14, fontWeight: 700 }}>
            {isAr ? 'اسم المستشفى' : 'Hospital Name'}
            <input
              value={hospitalName}
              onChange={(e) => setHospitalName(e.target.value)}
              style={{ padding: '12px 14px', borderRadius: 14, border: '1px solid var(--border)', fontSize: 15, fontWeight: 400 }}
            />
          </label>
          <label style={{ display: 'flex', flexDirection: 'column', gap: 6, fontSize: 14, fontWeight: 700 }}>
            {isAr ? 'المدير الطبي' : 'Medical Director'}
            <input
              value={directorName}
              onChange={(e) => setDirectorName(e.target.value)}
              style={{ padding: '12px 14px', borderRadius: 14, border: '1px solid var(--border)', fontSize: 15, fontWeight: 400 }}
            />
          </label>
        </div>

        <label style={{ display: 'flex', flexDirection: 'column', gap: 6, fontSize: 14, fontWeight: 700 }}>
          {isAr ? 'مهلة مراجعة التنبيهات قبل التصعيد للمدير الطبي (ساعات)' : 'Alert Review SLA Before Escalation (hours)'}
          <select
            value={slaHours}
            onChange={(e) => setSlaHours(e.target.value)}
            style={{ padding: '12px 14px', borderRadius: 14, border: '1px solid var(--border)', fontSize: 15, background: 'var(--surface)' }}
          >
            <option value="6">{isAr ? '6 ساعات' : '6 hours'}</option>
            <option value="12">{isAr ? '12 ساعة' : '12 hours'}</option>
            <option value="24">{isAr ? '24 ساعة' : '24 hours'}</option>
          </select>
        </label>

        <label style={{ display: 'flex', flexDirection: 'column', gap: 6, fontSize: 14, fontWeight: 700 }}>
          {isAr ? 'الحد الأقصى للمرضى لكل طبيب' : 'Max Patients per Doctor'}
          <input
            type="number"
            value={maxPatients}
            onChange={(e) => setMaxPatients(e.target.value)}
            style={{ padding: '12px 14px', borderRadius: 14, border: '1px solid var(--border)', fontSize: 15 }}
          />
        </label>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 12, borderTop: '1px solid var(--border-soft)', paddingTop: 14 }}>
          <label style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 14, fontWeight: 700, cursor: 'pointer' }}>
            <span>{isAr ? 'تصعيد تلقائي للحالات غير المراجَعة' : 'Auto-escalate unreviewed critical alerts'}</span>
            <input type="checkbox" checked={autoEscalate} onChange={(e) => setAutoEscalate(e.target.checked)} style={{ width: 18, height: 18 }} />
          </label>
          <label style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 14, fontWeight: 700, cursor: 'pointer' }}>
            <span>{isAr ? 'إرسال تقرير أسبوعي لإدارة المستشفى' : 'Send weekly PDF report to hospital admin'}</span>
            <input type="checkbox" checked={weeklyPdf} onChange={(e) => setWeeklyPdf(e.target.checked)} style={{ width: 18, height: 18 }} />
          </label>
        </div>

        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', borderTop: '1px solid var(--border-soft)', paddingTop: 14 }}>
          <button
            type="button"
            onClick={toggleDarkMode}
            style={{
              padding: '9px 16px',
              borderRadius: 999,
              border: '1px solid var(--border)',
              background: 'var(--surface-soft)',
              color: 'var(--ink)',
              fontSize: 13,
              fontWeight: 700,
              cursor: 'pointer',
            }}
          >
            {darkMode ? (isAr ? 'التبديل للوضع الفاتح' : 'Switch to Light Mode') : (isAr ? 'التبديل للوضع الداكن' : 'Switch to Dark Mode')}
          </button>
          <button
            type="button"
            onClick={toggleLang}
            style={{
              padding: '9px 16px',
              borderRadius: 999,
              border: '1px solid var(--border)',
              background: 'var(--surface-soft)',
              color: 'var(--ink)',
              fontSize: 13,
              fontWeight: 700,
              cursor: 'pointer',
            }}
          >
            {isAr ? 'التبديل للإنجليزية (EN)' : 'Switch to Arabic (عربي)'}
          </button>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <button
            type="submit"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 8,
              padding: '12px 24px',
              borderRadius: 999,
              border: 'none',
              background: 'linear-gradient(180deg, #3A93F7 0%, #1A7CF0 100%)',
              color: '#FFFFFF',
              fontSize: 15,
              fontWeight: 700,
              cursor: 'pointer',
            }}
          >
            <Save size={16} />
            {isAr ? 'حفظ سياسات المستشفى' : 'Save Hospital Policies'}
          </button>
          {saved && (
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, color: '#13865A', fontSize: 14, fontWeight: 700 }}>
              <CheckCircle2 size={16} />
              {isAr ? 'تم الحفظ بنجاح' : 'Saved successfully'}
            </span>
          )}
        </div>
      </form>
    </>
  );
}
