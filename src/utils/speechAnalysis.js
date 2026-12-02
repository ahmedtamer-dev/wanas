/**
 * Linguistic normalization, segment annotation, and readable speech explanation
 * for VoxMind client-side voice recordings and transcripts.
 */

const HESITATION_PATTERNS = [
  /(?:إمم+|امم+|آه+|أه+|يعني|الحاجة دي|الحاجه دي|اسمه إيه|اسمها إيه|مش فاكر|مش فاكرة|بتاع إيه|كده يعني|إزاي أقول)/gi,
  /\b(?:um+|uh+|er+|hmm+|what(?:'s| is) it called|you know|i forgot)\b/gi,
];

const STOPWORDS = new Set([
  'و', 'في', 'من', 'على', 'إلى', 'عن', 'مع', 'إن', 'أن', 'ما', 'لا', 'ده', 'دي', 'اللي',
  'بس', 'كان', 'كانت', 'هو', 'هي', 'هم', 'أنا', 'احنا', 'بعدين', 'شوية', 'جدا', 'جداً',
  'the', 'and', 'a', 'an', 'in', 'on', 'to', 'for', 'of', 'with', 'that', 'this', 'it', 'is', 'was',
]);

export function formatTimeClock(totalSeconds) {
  const safe = Math.max(0, Math.floor(Number(totalSeconds) || 0));
  const m = Math.floor(safe / 60);
  const s = safe % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

/**
 * Cleans raw ASR text by normalizing Arabic punctuation, collapsing spacing errors,
 * and formatting embedded pause cues cleanly.
 */
export function normalizeTranscriptText(rawText = '') {
  return String(rawText)
    .replace(/\s+/g, ' ')
    .replace(/\s+([،,.!؟?])/g, '$1')
    .replace(/([،,.!؟?])([^\s»"])/g, '$1 $2')
    .trim();
}

/**
 * Splits plain text into annotated segments highlighting filler hesitations,
 * word-search pauses, silence markers, and immediate word repetitions.
 */
export function buildAnnotatedSegments({ transcript = '', pauseEvents = [], isAr = true }) {
  const clean = normalizeTranscriptText(transcript);
  if (!clean) return [];

  const hesitationRegex = new RegExp(
    `(${HESITATION_PATTERNS.map((r) => r.source).join('|')}|⏸\\s*\\d+(?:\\.\\d+)?\\s*(?:ث|s))`,
    'gi'
  );

  // Also tag immediate consecutive word repetitions (e.g., "الشوربة الشوربة")
  const tokens = clean.split(' ');
  const repeatedTokenIndices = new Set();
  for (let i = 1; i < tokens.length; i++) {
    const prev = tokens[i - 1].replace(/[،,.!؟?«»"]/g, '');
    const cur = tokens[i].replace(/[،,.!؟?«»"]/g, '');
    if (cur.length >= 2 && cur === prev) {
      repeatedTokenIndices.add(i);
    }
  }

  let rebuilt = clean;
  if (repeatedTokenIndices.size > 0) {
    rebuilt = tokens
      .map((tok, idx) => (repeatedTokenIndices.has(idx) ? `[[REP:${tok}]]` : tok))
      .join(' ');
  }

  // Append recorded silence-pause badge cleanly if hardware detected pauses and none embedded yet
  if (
    Array.isArray(pauseEvents) &&
    pauseEvents.length > 0 &&
    !rebuilt.includes('⏸')
  ) {
    const longestPause = Math.max(...pauseEvents.map((p) => Number(p.durationSec) || 0));
    if (longestPause >= 1.6) {
      rebuilt = `${rebuilt} ⏸ ${longestPause.toFixed(1)} ${isAr ? 'ث' : 's'}`;
    }
  }

  const parts = rebuilt.split(/(\[\[REP:[^\]]+\]\])/g).filter(Boolean);
  const rawSegments = [];

  parts.forEach((part) => {
    if (part.startsWith('[[REP:') && part.endsWith(']]')) {
      rawSegments.push({
        text: part.slice(6, -2),
        highlight: isAr ? 'تكرار لفظي' : 'Repetition',
        kind: 'repetition',
      });
      return;
    }

    let lastIdx = 0;
    hesitationRegex.lastIndex = 0;
    let match;
    while ((match = hesitationRegex.exec(part)) !== null) {
      if (match.index > lastIdx) {
        rawSegments.push({ text: part.slice(lastIdx, match.index) });
      }
      const matchedText = match[0];
      const isPause = matchedText.includes('⏸');
      rawSegments.push({
        text: matchedText,
        highlight: isPause
          ? isAr
            ? 'توقف صامت'
            : 'Silent pause'
          : isAr
          ? 'بحث عن كلمة / تردد'
          : 'Word search / hesitation',
        kind: isPause ? 'pause' : 'hesitation',
      });
      lastIdx = match.index + matchedText.length;
    }
    if (lastIdx < part.length) {
      rawSegments.push({ text: part.slice(lastIdx) });
    }
  });

  return rawSegments.filter((seg) => seg.text && seg.text.length > 0);
}

/**
 * Generates comprehensive speech breakdown, clarity metrics, highlighted segments,
 * and plain-language explanation of what was spoken and how fluent the delivery is.
 */
export function analyzeSpeechDetails({
  transcript = '',
  segments = null,
  durationSec = 0,
  pauseEvents = [],
  confidencePct = null,
  speechLang = 'ar-EG',
  prompt = '',
  isAr = true,
}) {
  const safeDuration = Math.max(1, Math.round(Number(durationSec) || 1));
  const rawFromSegments = Array.isArray(segments)
    ? segments.map((s) => s.text || '').join('')
    : '';
  const sourceText = normalizeTranscriptText(transcript || rawFromSegments);
  const stripped = sourceText.replace(/[«»"""]/g, '').replace(/⏸\s*\d+(?:\.\d+)?\s*(?:ث|s)/g, '').trim();

  const words = stripped ? stripped.split(/\s+/).filter(Boolean) : [];
  const normalizedWords = words
    .map((w) => w.replace(/[،,.!؟?«»"]/g, '').toLowerCase())
    .filter((w) => w.length > 1 && !STOPWORDS.has(w));

  const uniqueWordCount = new Set(normalizedWords).size;
  const contentWordCount = Math.max(1, normalizedWords.length);
  const wordCount = words.length;

  const lexicalRichnessPct =
    wordCount === 0 ? 0 : Math.min(100, Math.round((uniqueWordCount / contentWordCount) * 100));

  const sentenceCount = stripped
    ? Math.max(1, stripped.split(/[.!؟?،]+/).filter((s) => s.trim().length > 2).length)
    : 0;

  const mins = safeDuration / 60;
  const wpm = wordCount > 0 ? Math.round(wordCount / mins) : 0;

  const annotatedSegments =
    Array.isArray(segments) && segments.length > 0 && !transcript
      ? segments
      : buildAnnotatedSegments({ transcript: sourceText, pauseEvents, isAr });

  let hesitationCount = 0;
  let repetitionCount = 0;
  let embeddedPauseCount = 0;

  annotatedSegments.forEach((seg) => {
    if (!seg.highlight) return;
    const h = String(seg.highlight);
    if (h.includes('توقف') || h.toLowerCase().includes('pause')) {
      embeddedPauseCount += 1;
    } else if (h.includes('تكرار') || h.toLowerCase().includes('repeat') || h.toLowerCase().includes('repetition')) {
      repetitionCount += 1;
    } else {
      hesitationCount += 1;
    }
  });

  const pauseCount = Math.max(embeddedPauseCount, Array.isArray(pauseEvents) ? pauseEvents.length : 0);
  const avgPauseSec =
    Array.isArray(pauseEvents) && pauseEvents.length > 0
      ? Number(
          (
            pauseEvents.reduce((acc, p) => acc + (Number(p.durationSec) || 0), 0) /
            pauseEvents.length
          ).toFixed(1)
        )
      : embeddedPauseCount > 0
      ? 2.2
      : 0;

  const resolvedConfidence =
    typeof confidencePct === 'number' && confidencePct > 0
      ? Math.round(confidencePct)
      : wordCount > 0
      ? 88
      : 0;

  // Fluency composite score (0-100)
  let fluencyScore = 88;
  if (wordCount === 0) {
    fluencyScore = 76;
  } else {
    if (wpm > 0 && wpm < 70) fluencyScore -= 12;
    else if (wpm >= 85 && wpm <= 155) fluencyScore += 4;
    fluencyScore -= Math.min(20, pauseCount * 6 + hesitationCount * 5 + repetitionCount * 5);
    if (lexicalRichnessPct >= 75) fluencyScore += 4;
    fluencyScore = Math.max(42, Math.min(98, fluencyScore));
  }

  const notable = hesitationCount + repetitionCount + pauseCount >= 2 || (wpm > 0 && wpm < 65);

  const clarityLabel =
    fluencyScore >= 85
      ? isAr
        ? 'طلاقة واضحة ومستقرة'
        : 'Clear & Steady Fluency'
      : fluencyScore >= 70
      ? isAr
        ? 'جيد مع تردد بسيط'
        : 'Good with Mild Hesitation'
      : isAr
      ? 'تردد ملحوظ يحتاج متابعة'
      : 'Notable Hesitation · Monitor';

  // Build key topic preview words (longest meaningful keywords)
  const keywords = Array.from(
    new Set(
      words
        .map((w) => w.replace(/[،,.!؟?«»"]/g, ''))
        .filter((w) => w.length >= 4 && !STOPWORDS.has(w.toLowerCase()))
    )
  ).slice(0, 4);

  let explanation;
  if (wordCount === 0) {
    explanation = isAr
      ? `تسجيل صوتي بمدة ${formatTimeClock(safeDuration)}${prompt ? ` استجابةً لسؤال «${prompt}»` : ''}. لم يتم التقاط نص تلقائي واضح؛ يمكنك سماع المقطع أو كتابة ما قيل لتفعيل التحليل اللغوي الكامل.`
      : `Voice recording of ${formatTimeClock(safeDuration)}${prompt ? ` answering "${prompt}"` : ''}. Automatic speech text was not captured; listen to the audio or type a summary to generate full linguistic metrics.`;
  } else if (isAr) {
    const topicPart = prompt
      ? `استجاب المتحدث لسؤال «${prompt}» في ${sentenceCount} ${sentenceCount > 1 ? 'عبارات' : 'عبارة'} بإجمالي ${wordCount} كلمة وبمعدل ${wpm} كلمة/دقيقة.`
      : `تحدّث المريض في ${sentenceCount} ${sentenceCount > 1 ? 'عبارات' : 'عبارة'} بإجمالي ${wordCount} كلمة وبمعدل ${wpm} كلمة/دقيقة.`;
    const keywordsPart =
      keywords.length > 0 ? ` أبرز الكلمات والعناصر المذكورة: (${keywords.join('، ')}).` : '';
    const fluencyPart =
      pauseCount + hesitationCount + repetitionCount === 0
        ? ` السرد مترابط وسلس بنسبة ثراء مفردات ${lexicalRichnessPct}% دون توقفات طويلة أو بحث متكرر عن الكلمات.`
        : ` رُصدت مؤشرات بسيطة (${[
            pauseCount > 0 ? `${pauseCount} توقف صامت` : null,
            hesitationCount > 0 ? `${hesitationCount} بحث عن كلمة` : null,
            repetitionCount > 0 ? `${repetitionCount} تكرار لفظي` : null,
          ]
            .filter(Boolean)
            .join(' و')})، مع ثراء مفردات ${lexicalRichnessPct}% ودرجة وضوح ${fluencyScore}%.`;
    explanation = `${topicPart}${keywordsPart}${fluencyPart}`;
  } else {
    const topicPart = prompt
      ? `The speaker responded to "${prompt}" across ${sentenceCount} ${sentenceCount > 1 ? 'phrases' : 'phrase'} (${wordCount} words at ${wpm} wpm).`
      : `Spoken sample of ${wordCount} words across ${sentenceCount} ${sentenceCount > 1 ? 'phrases' : 'phrase'} at ${wpm} wpm.`;
    const keywordsPart =
      keywords.length > 0 ? ` Key recalled words: ${keywords.join(', ')}.` : '';
    const fluencyPart =
      pauseCount + hesitationCount + repetitionCount === 0
        ? ` Delivery flows smoothly with ${lexicalRichnessPct}% vocabulary richness and no notable pauses or word-finding delays.`
        : ` Detected subtle cues (${[
            pauseCount > 0 ? `${pauseCount} silent pause(s)` : null,
            hesitationCount > 0 ? `${hesitationCount} word-search cue(s)` : null,
            repetitionCount > 0 ? `${repetitionCount} repetition(s)` : null,
          ]
            .filter(Boolean)
            .join(', ')}) alongside ${lexicalRichnessPct}% lexical diversity and ${fluencyScore}% fluency score.`;
    explanation = `${topicPart}${keywordsPart}${fluencyPart}`;
  }

  let tags;
  if (wordCount === 0) {
    tags = [
      { label: isAr ? 'تسجيل صوتي مكتمل' : 'Voice Check-in Complete', tone: 'ok' },
      { label: isAr ? `المدة ${formatTimeClock(safeDuration)}` : `Duration ${formatTimeClock(safeDuration)}`, tone: 'ok' },
    ];
  } else {
    tags = [
      {
        label:
          wpm >= 75 && wpm <= 165
            ? isAr
              ? `طلاقة طبيعية (${wpm} ك/د)`
              : `Natural Fluency (${wpm} wpm)`
            : wpm < 75
            ? isAr
              ? `إيقاع هادئ (${wpm} ك/د)`
              : `Measured Pace (${wpm} wpm)`
            : isAr
            ? `تدفق سريع (${wpm} ك/د)`
            : `Brisk Pace (${wpm} wpm)`,
        tone: wpm < 65 ? 'warn' : 'ok',
      },
      {
        label:
          hesitationCount + pauseCount > 0
            ? isAr
              ? `توقفات/تردد × ${hesitationCount + pauseCount}`
              : `Pauses/Hesitation × ${hesitationCount + pauseCount}`
            : isAr
            ? `ترابط جيد (${wordCount} كلمة)`
            : `Good Coherence (${wordCount} words)`,
        tone: hesitationCount + pauseCount >= 2 ? 'warn' : 'ok',
      },
    ];
  }

  const dialectLabel =
    speechLang === 'ar-SA'
      ? isAr
        ? 'العربية الفصحى'
        : 'Modern Standard Arabic'
      : speechLang === 'en-US'
      ? 'English'
      : isAr
      ? 'العربية المصرية'
      : 'Egyptian Arabic';

  return {
    cleanTranscript: sourceText,
    annotatedSegments,
    wordCount,
    uniqueWordCount,
    lexicalRichnessPct,
    sentenceCount,
    wpm,
    hesitationCount,
    repetitionCount,
    pauseCount,
    avgPauseSec,
    confidencePct: resolvedConfidence,
    fluencyScore,
    clarityLabel,
    dialectLabel,
    explanation,
    tags,
    notable,
  };
}
