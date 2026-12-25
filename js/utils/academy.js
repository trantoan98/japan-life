// Pure helpers for Japan Academy: 3-section JLPT/JFT scoring (基準点), safe video embeds & PNG certificates

export const EXAM_SECTIONS = [
  { id: 'vocab', labelVi: 'Từ vựng – Chữ Hán (文字・語彙)', labelEn: 'Vocabulary & Kanji (文字・語彙)', minPct: 33 },
  { id: 'grammar_reading', labelVi: 'Ngữ pháp – Đọc hiểu (文法・読解)', labelEn: 'Grammar & Reading (文法・読解)', minPct: 33 },
  { id: 'listening', labelVi: 'Nghe hiểu (聴解)', labelEn: 'Listening (聴解)', minPct: 33 },
];

export function inferQuestionSection(q, idx, total) {
  const raw = String(q?.section || '').toLowerCase();
  if (raw === 'vocab' || raw === 'grammar_reading' || raw === 'listening') return raw;
  if (q?.audioUrl || q?.audioScript || raw.includes('listen') || raw.includes('choukai')) return 'listening';
  if (raw.includes('gram') || raw.includes('read') || raw.includes('dokkai')) return 'grammar_reading';
  if (raw.includes('voc') || raw.includes('kanji')) return 'vocab';

  // Evenly bucket legacy exams without explicit section tags into the 3 official sections
  const n = Math.max(1, Number(total) || 1);
  const ratio = idx / n;
  if (ratio < 0.4) return 'vocab';
  if (ratio < 0.8) return 'grammar_reading';
  return 'listening';
}

/**
 * Evaluates an exam using real JLPT/JFT-Basic sectional passing rules (基準点).
 * A student must pass BOTH the overall threshold AND each populated section's minimum (>=33%).
 */
export function evaluateExamSections(questions, answers = {}, examType = 'JLPT') {
  const qs = Array.isArray(questions) ? questions : [];
  const total = qs.length;
  const buckets = {
    vocab: { score: 0, total: 0 },
    grammar_reading: { score: 0, total: 0 },
    listening: { score: 0, total: 0 },
  };

  let score = 0;
  qs.forEach((q, i) => {
    const sec = inferQuestionSection(q, i, total);
    buckets[sec].total += 1;
    if (answers[i] === q.ans) {
      score += 1;
      buckets[sec].score += 1;
    }
  });

  const sections = EXAM_SECTIONS.map((meta) => {
    const b = buckets[meta.id];
    const pct = b.total > 0 ? Math.round((b.score / b.total) * 100) : null;
    const passed = b.total === 0 ? true : pct >= meta.minPct;
    return {
      id: meta.id,
      labelVi: meta.labelVi,
      labelEn: meta.labelEn,
      score: b.score,
      total: b.total,
      pct,
      minPct: meta.minPct,
      passed,
    };
  });

  const overallPct = total > 0 ? Math.round((score / total) * 100) : 0;
  const scaled = examType === 'JFT-Basic' ? Math.round(overallPct * 2.5) : null;
  const overallPassed = scaled !== null ? scaled >= 200 : overallPct >= 60;
  const failedSection = sections.some((s) => s.total > 0 && !s.passed);
  const passed = total > 0 && overallPassed && !failedSection;

  return {
    score,
    total,
    pct: overallPct,
    scaled,
    overallPassed,
    failedSection,
    passed,
    sections,
  };
}

/**
 * Converts YouTube Unlisted / Cloudflare Stream / Bunny Stream URLs into safe embed URLs.
 */
export function sanitizeVideoEmbedUrl(rawUrl) {
  const str = String(rawUrl || '').trim();
  if (!str) return null;
  try {
    const u = new URL(str);
    if (u.protocol !== 'https:') return null;
    const host = u.hostname.toLowerCase();

    if (host === 'youtu.be') {
      const id = u.pathname.slice(1).split('/')[0];
      return /^[A-Za-z0-9_-]{6,20}$/.test(id) ? `https://www.youtube-nocookie.com/embed/${id}?rel=0` : null;
    }
    if (host === 'www.youtube.com' || host === 'youtube.com' || host === 'www.youtube-nocookie.com') {
      if (u.pathname.startsWith('/embed/')) return u.toString();
      const id = u.searchParams.get('v');
      return id && /^[A-Za-z0-9_-]{6,20}$/.test(id) ? `https://www.youtube-nocookie.com/embed/${id}?rel=0` : null;
    }
    if (host === 'iframe.videodelivery.net' || host === 'iframe.mediadelivery.net') {
      return u.toString();
    }
    return null;
  } catch {
    return null;
  }
}

/**
 * Generates and downloads a crisp 1200x850 course completion certificate PNG via Canvas.
 */
export function downloadCertificatePng({ studentName, courseTitle, dateISO }) {
  if (typeof document === 'undefined') return false;
  const canvas = document.createElement('canvas');
  canvas.width = 1200;
  canvas.height = 850;
  const ctx = canvas.getContext('2d');
  if (!ctx) return false;

  // Background
  ctx.fillStyle = '#FAF8F5';
  ctx.fillRect(0, 0, 1200, 850);

  // Decorative border
  ctx.strokeStyle = '#1F3B5C';
  ctx.lineWidth = 10;
  ctx.strokeRect(36, 36, 1128, 778);
  ctx.strokeStyle = '#C43A2B';
  ctx.lineWidth = 3;
  ctx.strokeRect(54, 54, 1092, 742);

  // Stamp seal
  ctx.fillStyle = '#C43A2B';
  ctx.beginPath();
  ctx.roundRect(558, 96, 84, 84, 16);
  ctx.fill();
  ctx.fillStyle = '#FFFFFF';
  ctx.font = 'bold 48px "Noto Serif JP", serif';
  ctx.textAlign = 'center';
  ctx.fillText('日', 600, 154);

  // Headings
  ctx.fillStyle = '#1F3B5C';
  ctx.font = '700 22px sans-serif';
  ctx.fillText('JAPAN LIFE · JAPAN ACADEMY', 600, 224);

  ctx.fillStyle = '#1C1A17';
  ctx.font = '700 50px serif';
  ctx.fillText('CERTIFICATE OF COMPLETION', 600, 294);
  ctx.fillStyle = '#676056';
  ctx.font = '600 22px "Noto Serif JP", serif';
  ctx.fillText('修了証書', 600, 336);

  // Recipient
  ctx.fillStyle = '#676056';
  ctx.font = '400 20px sans-serif';
  ctx.fillText('This certifies that', 600, 404);

  ctx.fillStyle = '#C43A2B';
  ctx.font = '700 46px sans-serif';
  ctx.fillText(String(studentName || 'Học viên JAPAN LIFE').slice(0, 40), 600, 466);

  ctx.strokeStyle = '#D7CFC3';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(320, 488);
  ctx.lineTo(880, 488);
  ctx.stroke();

  // Course
  ctx.fillStyle = '#676056';
  ctx.font = '400 20px sans-serif';
  ctx.fillText('has successfully completed the course', 600, 540);

  ctx.fillStyle = '#1F3B5C';
  ctx.font = '700 32px sans-serif';
  ctx.fillText(String(courseTitle || 'Japan Academy Course').slice(0, 52), 600, 594);

  // Footer
  ctx.fillStyle = '#676056';
  ctx.font = '500 18px monospace';
  ctx.fillText(`Issued on ${dateISO || new Date().toISOString().slice(0, 10)} · JAPAN LIFE Offline Academy`, 600, 710);

  const link = document.createElement('a');
  link.download = `certificate-${String(courseTitle || 'japan-life').toLowerCase().replace(/[^a-z0-9]+/g, '-')}.png`;
  link.href = canvas.toDataURL('image/png');
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  return true;
}
