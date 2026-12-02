import React, { useMemo } from 'react';
import { FileText, Sparkles, Sliders } from 'lucide-react';
import { analyzeSpeechDetails } from '../utils/speechAnalysis';
import { useZekra } from '../context/ZekraContext';

export default function TranscriptBreakdownCard({
  transcript = '',
  segments = null,
  durationSec = 0,
  pauseEvents = [],
  confidencePct = null,
  speechLang = 'ar-EG',
  prompt = '',
  showLegend = true,
}) {
  const { isAr } = useZekra();

  const analysis = useMemo(
    () =>
      analyzeSpeechDetails({
        transcript,
        segments,
        durationSec,
        pauseEvents,
        confidencePct,
        speechLang,
        prompt,
        isAr,
      }),
    [transcript, segments, durationSec, pauseEvents, confidencePct, speechLang, prompt, isAr]
  );

  const hasHesitationOrRep = analysis.annotatedSegments.some(
    (s) => s.kind === 'hesitation' || s.kind === 'repetition' || (s.highlight && !String(s.highlight).includes('توقف'))
  );
  const hasPause = analysis.annotatedSegments.some(
    (s) => s.kind === 'pause' || (s.highlight && String(s.highlight).includes('توقف'))
  );

  return (
    <div
      style={{
        background: 'var(--surface-soft)',
        border: '1px solid var(--border-soft)',
        borderRadius: 18,
        padding: '15px 16px',
        display: 'flex',
        flexDirection: 'column',
        gap: 12,
      }}
    >
      {/* Top Bar */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: 8,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
          <FileText size={15} color="#1A7CF0" />
          <span style={{ fontSize: 13.5, fontWeight: 800, color: 'var(--ink)' }}>
            {isAr ? 'تحويل الصوت إلى نص وشرح الكلام' : 'Voice-to-Text & Speech Breakdown'}
          </span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
          <span
            style={{
              padding: '3px 9px',
              borderRadius: 999,
              background: 'var(--surface)',
              border: '1px solid var(--border)',
              color: 'var(--ink-secondary)',
              fontSize: 11.5,
              fontWeight: 700,
            }}
          >
            {analysis.dialectLabel}
          </span>
          {analysis.confidencePct > 0 && (
            <span
              style={{
                padding: '3px 9px',
                borderRadius: 999,
                background: 'var(--ok-bg)',
                color: 'var(--ok-ink)',
                fontSize: 11.5,
                fontWeight: 800,
              }}
            >
              {isAr ? `دقة التحويل ${analysis.confidencePct}%` : `${analysis.confidencePct}% Accuracy`}
            </span>
          )}
          <span
            style={{
              padding: '3px 9px',
              borderRadius: 999,
              background: analysis.notable ? 'var(--warn-bg)' : 'var(--primary-soft)',
              color: analysis.notable ? 'var(--warn-ink)' : '#1A7CF0',
              fontSize: 11.5,
              fontWeight: 800,
            }}
          >
            {analysis.clarityLabel}
          </span>
        </div>
      </div>

      {/* Annotated Verbatim Text */}
      {analysis.annotatedSegments.length > 0 && (
        <div
          style={{
            background: 'var(--surface)',
            border: '1px solid var(--border-soft)',
            borderRadius: 14,
            padding: '12px 14px',
          }}
        >
          <p style={{ margin: 0, fontSize: 15.5, lineHeight: 1.95, color: 'var(--ink)' }}>
            {analysis.annotatedSegments.map((seg, idx) => {
              if (!seg.highlight) {
                return <span key={idx}>{seg.text}</span>;
              }
              const isPause =
                seg.kind === 'pause' ||
                String(seg.highlight).includes('توقف') ||
                String(seg.highlight).toLowerCase().includes('pause');
              return (
                <span
                  key={idx}
                  title={seg.highlight}
                  style={{
                    display: 'inline-block',
                    background: isPause ? 'var(--primary-soft)' : 'var(--warn-bg)',
                    color: isPause ? '#1A7CF0' : 'var(--warn-ink)',
                    borderRadius: 7,
                    padding: '0 6px',
                    marginInline: 2,
                    fontWeight: 700,
                    fontSize: 14,
                  }}
                >
                  {seg.text}
                </span>
              );
            })}
          </p>

          {showLegend && (hasHesitationOrRep || hasPause) && (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginTop: 8, fontSize: 11.5, color: 'var(--ink-muted)' }}>
              {hasHesitationOrRep && (
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                  <span style={{ width: 9, height: 9, borderRadius: 3, background: 'var(--warn-bg)', border: '1px solid var(--warn-ink)' }} />
                  {isAr ? 'تردد / بحث عن كلمة / تكرار' : 'Hesitation / Word search / Repetition'}
                </span>
              )}
              {hasPause && (
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                  <span style={{ width: 9, height: 9, borderRadius: 3, background: 'var(--primary-soft)', border: '1px solid #1A7CF0' }} />
                  {isAr ? 'فترة توقف صامتة' : 'Silent pause interval'}
                </span>
              )}
            </div>
          )}
        </div>
      )}

      {/* Detailed Explanation of What Was Said */}
      <div
        style={{
          background: 'var(--primary-soft)',
          border: '1px solid rgba(26,124,240,0.2)',
          borderInlineStart: '3.5px solid #1A7CF0',
          borderRadius: 14,
          padding: '12px 14px',
          display: 'flex',
          flexDirection: 'column',
          gap: 5,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12.5, fontWeight: 800, color: '#1A7CF0' }}>
          <Sparkles size={13} />
          <span>{isAr ? 'شرح وتحليل الكلام في التسجيل:' : 'Speech Explanation & Analysis:'}</span>
        </div>
        <p style={{ margin: 0, fontSize: 14, lineHeight: 1.8, color: 'var(--ink)' }}>
          {analysis.explanation}
        </p>
      </div>

      {/* Compact Linguistic Metrics Strip */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(110px, 1fr))',
          gap: 8,
        }}
      >
        {[
          {
            label: isAr ? 'سرعة الكلام' : 'Speech Pace',
            val: analysis.wpm > 0 ? `${analysis.wpm} ${isAr ? 'ك/د' : 'wpm'}` : '—',
          },
          {
            label: isAr ? 'ثراء المفردات' : 'Lexical Richness',
            val: analysis.wordCount > 0 ? `${analysis.lexicalRichnessPct}%` : '—',
          },
          {
            label: isAr ? 'مؤشرات التوقف' : 'Pauses & Cues',
            val: String(analysis.pauseCount + analysis.hesitationCount + analysis.repetitionCount),
          },
          {
            label: isAr ? 'وضوح الطلاقة' : 'Fluency Score',
            val: `${analysis.fluencyScore}%`,
          },
        ].map((item) => (
          <div
            key={item.label}
            style={{
              background: 'var(--surface)',
              border: '1px solid var(--border-soft)',
              borderRadius: 12,
              padding: '8px 10px',
              display: 'flex',
              flexDirection: 'column',
              gap: 2,
            }}
          >
            <span style={{ fontSize: 11, color: 'var(--ink-muted)', display: 'inline-flex', alignItems: 'center', gap: 4 }}>
              <Sliders size={10} />
              {item.label}
            </span>
            <span style={{ fontSize: 15, fontWeight: 900, fontVariantNumeric: 'tabular-nums', color: 'var(--ink)' }}>
              {item.val}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
