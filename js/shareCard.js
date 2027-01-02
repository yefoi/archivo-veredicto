/**
 * TinfoilRadar | Generador de tarjetas PNG (1200x630 Horizontal y 1080x1920 Stories/TikTok)
 * Incluye expedientes, diploma del reto diario, verificaciones y fichas de fuentes.
 */

import { computeSourceAccuracy } from '../data/sources.js?v=6.0';
import { computeEvidenceScore, computeCommunityScore, getEffectiveHypeMetric, computeGap, formatDeadlineInfo, computeBrierScore } from './scoring.js?v=6.0';
import { t, getStatusText, getCategoryLabel, getDateLocale, getLang } from './i18n.js?v=6.0';

const STAMP_COLORS = {
  confirmada: { fg: '#0f7a4a', bg: '#dff4e9' },
  parcial: { fg: '#b45309', bg: '#fef0d6' },
  abierto: { fg: '#1d5d8c', bg: '#e0eef9' },
  en_curso: { fg: '#d9381e', bg: '#fde7e3' },
  desmentida: { fg: '#991b1b', bg: '#fce2e2' }
};

function wrapText(ctx, text, maxWidth, maxLines) {
  const words = String(text || '').split(/\s+/);
  const lines = [];
  let current = '';

  for (let i = 0; i < words.length; i++) {
    const word = words[i];
    const test = current ? `${current} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && current) {
      lines.push(current);
      current = word;
      if (lines.length === maxLines - 1) {
        const rest = words.slice(i).join(' ');
        let trimmed = rest;
        while (ctx.measureText(trimmed + '…').width > maxWidth && trimmed.length > 4) {
          trimmed = trimmed.slice(0, -1);
        }
        lines.push(trimmed === rest ? trimmed : trimmed.replace(/[.,;:\s]*$/, '') + '…');
        return lines;
      }
    } else {
      current = test;
    }
  }
  if (current) lines.push(current);
  return lines;
}

export function drawShareCard(canvas, dossier, userVote, format = 'landscape', communityOverride = null) {
  if (format === 'story') {
    drawStoryCard(canvas, dossier, userVote, communityOverride);
    return;
  }
  drawLandscapeCard(canvas, dossier, userVote, communityOverride);
}

function drawLandscapeCard(canvas, dossier, userVote, communityOverride) {
  const ctx = canvas.getContext('2d');
  const W = 1200;
  const H = 630;
  canvas.width = W;
  canvas.height = H;

  const ev = computeEvidenceScore(dossier.criteria);
  const comm = communityOverride || computeCommunityScore(dossier, userVote);
  const hype = getEffectiveHypeMetric(dossier, comm);
  const gap = computeGap(ev, hype.value);
  const stamp = STAMP_COLORS[dossier.status] || STAMP_COLORS.abierto;
  const deadline = formatDeadlineInfo(dossier.deadline, { locale: getDateLocale(), t });

  ctx.fillStyle = '#f3eee2';
  ctx.fillRect(0, 0, W, H);

  ctx.fillStyle = '#121110';
  ctx.fillRect(42, 42, W - 72, H - 72);
  ctx.fillStyle = '#faf7f0';
  ctx.fillRect(32, 32, W - 72, H - 72);
  ctx.strokeStyle = '#121110';
  ctx.lineWidth = 3;
  ctx.strokeRect(32, 32, W - 72, H - 72);

  ctx.fillStyle = '#121110';
  ctx.fillRect(32, 32, W - 72, 54);
  ctx.fillStyle = '#d9381e';
  ctx.fillRect(32, 32, 204, 54);

  ctx.fillStyle = '#ffffff';
  ctx.font = '700 18px "IBM Plex Mono", monospace';
  ctx.fillText('TINFOILRADAR', 54, 66);

  ctx.fillStyle = '#f4efe4';
  ctx.font = '600 17px "IBM Plex Mono", monospace';
  ctx.fillText(`${dossier.id}  ·  ${getCategoryLabel(dossier.category).toUpperCase()}`, 258, 66);

  ctx.save();
  ctx.font = '700 17px "IBM Plex Mono", monospace';
  const stampText = getStatusText(dossier.status, false).toUpperCase();
  const stampW = ctx.measureText(stampText).width + 32;
  ctx.translate(W - 68 - stampW / 2, 134);
  ctx.rotate(-0.04);
  ctx.fillStyle = stamp.bg;
  ctx.fillRect(-stampW / 2, -20, stampW, 40);
  ctx.strokeStyle = stamp.fg;
  ctx.lineWidth = 2.5;
  ctx.strokeRect(-stampW / 2, -20, stampW, 40);
  ctx.fillStyle = stamp.fg;
  ctx.textAlign = 'center';
  ctx.fillText(stampText, 0, 6);
  ctx.restore();
  ctx.textAlign = 'left';

  ctx.fillStyle = '#121110';
  ctx.font = '700 44px Georgia, serif';
  const titleLines = wrapText(ctx, dossier.title, W - 410, 2);
  let y = 148;
  for (const line of titleLines) {
    ctx.fillText(line, 68, y);
    y += 52;
  }

  ctx.fillStyle = '#3f3b35';
  ctx.font = '400 22px -apple-system, BlinkMacSystemFont, sans-serif';
  const subLines = wrapText(ctx, dossier.subtitle, W - 140, 2);
  y = Math.max(y + 4, 240);
  for (const line of subLines) {
    ctx.fillText(line, 68, y);
    y += 30;
  }

  const boxY = 330;
  const boxH = 180;
  const boxW = (W - 136 - 24) / 2;

  ctx.fillStyle = '#ffffff';
  ctx.fillRect(68, boxY, boxW, boxH);
  ctx.strokeStyle = '#121110';
  ctx.lineWidth = 2;
  ctx.strokeRect(68, boxY, boxW, boxH);

  ctx.fillStyle = '#696257';
  ctx.font = '700 16px "IBM Plex Mono", monospace';
  ctx.fillText(t('evMeterTitle'), 92, boxY + 38);

  ctx.fillStyle = '#0f7a4a';
  ctx.font = '700 68px "IBM Plex Mono", monospace';
  ctx.fillText(`${ev}/100`, 92, boxY + 116);

  ctx.fillStyle = '#e8e1d2';
  ctx.fillRect(92, boxY + 140, boxW - 48, 14);
  ctx.fillStyle = '#0f7a4a';
  ctx.fillRect(92, boxY + 140, ((boxW - 48) * ev) / 100, 14);

  const box2X = 68 + boxW + 24;
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(box2X, boxY, boxW, boxH);
  ctx.strokeStyle = '#121110';
  ctx.lineWidth = 2;
  ctx.strokeRect(box2X, boxY, boxW, boxH);

  const hasComm = comm.hasQuorum && comm.percent !== null;
  ctx.fillStyle = '#696257';
  ctx.font = '700 16px "IBM Plex Mono", monospace';
  ctx.fillText(hasComm ? t('commMeterTitle', { n: comm.total }) : `${t('buzzMeterTitle')} (${comm.total}/${comm.quorumMin || 10})`, box2X + 24, boxY + 38);

  ctx.fillStyle = '#d95b16';
  ctx.font = '700 68px "IBM Plex Mono", monospace';
  ctx.fillText(hasComm ? `${comm.percent}%` : `${hype.value}`, box2X + 24, boxY + 116);

  ctx.fillStyle = '#e8e1d2';
  ctx.fillRect(box2X + 24, boxY + 140, boxW - 48, 14);
  ctx.fillStyle = '#d95b16';
  ctx.fillRect(box2X + 24, boxY + 140, ((boxW - 48) * hype.value) / 100, 14);

  ctx.fillStyle = '#d9381e';
  ctx.font = '700 18px "IBM Plex Mono", monospace';
  const gapStr = gap > 0 ? `BRECHA HYPE: +${gap} PTS` : `BRECHA: ${gap} PTS`;
  const rightMeta = deadline ? deadline.shortLabel.toUpperCase() : `ORIGEN ${dossier.originYear}`;
  ctx.fillText(`${gapStr}  ·  ${rightMeta}`, 68, 558);

  ctx.fillStyle = '#121110';
  ctx.font = '700 18px "IBM Plex Mono", monospace';
  const cta = '¿REAL O HUMO? · TINFOILRADAR';
  ctx.fillText(cta, W - 68 - ctx.measureText(cta).width, 558);
}

function drawStoryCard(canvas, dossier, userVote, communityOverride) {
  const ctx = canvas.getContext('2d');
  const W = 1080;
  const H = 1920;
  canvas.width = W;
  canvas.height = H;

  const ev = computeEvidenceScore(dossier.criteria);
  const comm = communityOverride || computeCommunityScore(dossier, userVote);
  const hype = getEffectiveHypeMetric(dossier, comm);
  const gap = computeGap(ev, hype.value);
  const stamp = STAMP_COLORS[dossier.status] || STAMP_COLORS.abierto;
  const deadline = formatDeadlineInfo(dossier.deadline, { locale: getDateLocale(), t });

  ctx.fillStyle = '#f3eee2';
  ctx.fillRect(0, 0, W, H);

  ctx.fillStyle = '#121110';
  ctx.fillRect(0, 0, W, 130);
  ctx.fillStyle = '#d9381e';
  ctx.fillRect(0, 122, W, 8);

  ctx.fillStyle = '#faf7f0';
  ctx.font = '700 32px "IBM Plex Mono", monospace';
  ctx.fillText('TINFOILRADAR', 64, 78);
  ctx.fillStyle = '#f59e0b';
  ctx.textAlign = 'right';
  ctx.fillText(dossier.id, W - 64, 78);
  ctx.textAlign = 'left';

  ctx.fillStyle = '#121110';
  ctx.fillRect(68, 198, W - 120, H - 300);
  ctx.fillStyle = '#faf7f0';
  ctx.fillRect(54, 184, W - 120, H - 300);
  ctx.strokeStyle = '#121110';
  ctx.lineWidth = 4;
  ctx.strokeRect(54, 184, W - 120, H - 300);

  ctx.fillStyle = '#696257';
  ctx.font = '700 26px "IBM Plex Mono", monospace';
  ctx.fillText(`${getCategoryLabel(dossier.category).toUpperCase()}  ·  ${dossier.originYear}`, 106, 260);

  ctx.save();
  ctx.font = '700 32px "IBM Plex Mono", monospace';
  const stText = getStatusText(dossier.status, false).toUpperCase();
  const stW = ctx.measureText(stText).width + 58;
  ctx.translate(106 + stW / 2, 344);
  ctx.rotate(-0.035);
  ctx.fillStyle = stamp.bg;
  ctx.fillRect(-stW / 2, -34, stW, 68);
  ctx.strokeStyle = stamp.fg;
  ctx.lineWidth = 4;
  ctx.strokeRect(-stW / 2, -34, stW, 68);
  ctx.fillStyle = stamp.fg;
  ctx.textAlign = 'center';
  ctx.fillText(stText, 0, 11);
  ctx.restore();
  ctx.textAlign = 'left';

  ctx.fillStyle = '#121110';
  ctx.font = '700 72px Georgia, serif';
  const tLines = wrapText(ctx, dossier.title, W - 216, 4);
  let y = 490;
  for (const l of tLines) {
    ctx.fillText(l, 106, y);
    y += 86;
  }

  ctx.fillStyle = '#3f3b35';
  ctx.font = '400 34px -apple-system, BlinkMacSystemFont, sans-serif';
  const sLines = wrapText(ctx, dossier.subtitle, W - 216, 3);
  y += 20;
  for (const l of sLines) {
    ctx.fillText(l, 106, y);
    y += 46;
  }

  const bY1 = 980;
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(106, bY1, W - 212, 260);
  ctx.strokeStyle = '#121110';
  ctx.lineWidth = 3;
  ctx.strokeRect(106, bY1, W - 212, 260);

  ctx.fillStyle = '#696257';
  ctx.font = '700 26px "IBM Plex Mono", monospace';
  ctx.fillText(t('evMeterTitle'), 146, bY1 + 58);

  ctx.fillStyle = '#0f7a4a';
  ctx.font = '700 112px "IBM Plex Mono", monospace';
  ctx.fillText(`${ev}/100`, 146, bY1 + 178);

  ctx.fillStyle = '#e8e1d2';
  ctx.fillRect(146, bY1 + 206, W - 292, 24);
  ctx.fillStyle = '#0f7a4a';
  ctx.fillRect(146, bY1 + 206, ((W - 292) * ev) / 100, 24);

  const bY2 = 1280;
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(106, bY2, W - 212, 260);
  ctx.strokeStyle = '#121110';
  ctx.lineWidth = 3;
  ctx.strokeRect(106, bY2, W - 212, 260);

  const hasCommS = comm.hasQuorum && comm.percent !== null;
  ctx.fillStyle = '#696257';
  ctx.font = '700 26px "IBM Plex Mono", monospace';
  ctx.fillText(hasCommS ? t('commMeterTitle', { n: comm.total }) : `${t('buzzMeterTitle')} (${comm.total}/${comm.quorumMin || 10})`, 146, bY2 + 58);

  ctx.fillStyle = '#d95b16';
  ctx.font = '700 112px "IBM Plex Mono", monospace';
  ctx.fillText(hasCommS ? `${comm.percent}%` : `${hype.value}`, 146, bY2 + 178);

  ctx.fillStyle = '#e8e1d2';
  ctx.fillRect(146, bY2 + 206, W - 292, 24);
  ctx.fillStyle = '#d95b16';
  ctx.fillRect(146, bY2 + 206, ((W - 292) * hype.value) / 100, 24);

  const gapStr = gap > 0 ? `+${gap} PTS DE BRECHA HYPE` : `${gap} PTS DE BRECHA`;
  ctx.fillStyle = '#121110';
  ctx.fillRect(106, 1595, W - 212, 130);
  ctx.fillStyle = '#f59e0b';
  ctx.font = '700 30px "IBM Plex Mono", monospace';
  ctx.fillText(deadline ? `${gapStr} · ${deadline.shortLabel.toUpperCase()}` : gapStr, 146, 1652);
  ctx.fillStyle = '#faf7f0';
  ctx.font = '700 28px -apple-system, BlinkMacSystemFont, sans-serif';
  ctx.fillText('¿Tú qué votas: archivo real o puro humo?', 146, 1698);

  ctx.fillStyle = '#121110';
  ctx.font = '700 26px "IBM Plex Mono", monospace';
  ctx.textAlign = 'center';
  ctx.fillText('TINFOILRADAR · RADAR PÚBLICO DE EXPEDIENTES', W / 2, 1865);
  ctx.textAlign = 'left';
}

export function drawVerifierCard(canvas, report, format = 'landscape') {
  const ctx = canvas.getContext('2d');
  const isStory = format === 'story';
  const W = isStory ? 1080 : 1200;
  const H = isStory ? 1920 : 630;
  canvas.width = W;
  canvas.height = H;

  const ev = report.evaluation;
  const src = report.evidence || {};
  const statusKey = ev.classification?.suggestedStatus || 'abierto';
  const statusLabel = getStatusText(statusKey, false);
  const stamp = STAMP_COLORS[statusKey] || STAMP_COLORS.abierto;
  const score = Number(ev.evidenceScore || 0);
  const confPct = Math.round((ev.averageConfidence || 0) * 100);
  const defPct = Math.round((ev.guardrails?.defamationRisk || 0) * 100);
  const engineTag =
    ev.engine === 'typesafe_jev' ? t('vEngineJev') : t('vEngineFallback');

  ctx.fillStyle = '#f3eee2';
  ctx.fillRect(0, 0, W, H);

  if (!isStory) {
    ctx.fillStyle = '#121110';
    ctx.fillRect(42, 42, W - 72, H - 72);
    ctx.fillStyle = '#faf7f0';
    ctx.fillRect(32, 32, W - 72, H - 72);
    ctx.strokeStyle = '#121110';
    ctx.lineWidth = 3;
    ctx.strokeRect(32, 32, W - 72, H - 72);

    ctx.fillStyle = '#121110';
    ctx.fillRect(32, 32, W - 72, 54);
    ctx.fillStyle = '#d9381e';
    ctx.fillRect(32, 32, 310, 54);
    ctx.fillStyle = '#ffffff';
    ctx.font = '700 18px "IBM Plex Mono", monospace';
    ctx.fillText('TINFOILRADAR · VERIFICADOR', 54, 66);
    ctx.fillStyle = '#f4efe4';
    ctx.font = '600 16px "IBM Plex Mono", monospace';
    ctx.fillText(`${engineTag} · ${(ev.classification?.category || '').toUpperCase()}`, 364, 66);

    ctx.save();
    ctx.font = '700 17px "IBM Plex Mono", monospace';
    const stampText = statusLabel.toUpperCase();
    const stampW = ctx.measureText(stampText).width + 32;
    ctx.translate(W - 68 - stampW / 2, 134);
    ctx.rotate(-0.04);
    ctx.fillStyle = stamp.bg;
    ctx.fillRect(-stampW / 2, -20, stampW, 40);
    ctx.strokeStyle = stamp.fg;
    ctx.lineWidth = 2.5;
    ctx.strokeRect(-stampW / 2, -20, stampW, 40);
    ctx.fillStyle = stamp.fg;
    ctx.textAlign = 'center';
    ctx.fillText(stampText, 0, 6);
    ctx.restore();
    ctx.textAlign = 'left';

    ctx.fillStyle = '#121110';
    ctx.font = '700 40px Georgia, serif';
    const lines = wrapText(ctx, report.claim, W - 430, 2);
    let y = 148;
    for (const l of lines) {
      ctx.fillText(l, 68, y);
      y += 48;
    }

    const statsY = 278;
    const cardW = (W - 136 - 36) / 3;
    const kpis = [
      { label: 'EVIDENCIA SUGERIDA', val: `${score}/100`, color: '#0f7a4a' },
      { label: 'CONFIANZA CALIBRADA', val: `${confPct}%`, color: '#1d5d8c' },
      { label: 'RIESGO DIFAMACIÓN', val: `${defPct}%`, color: defPct >= 35 ? '#991b1b' : '#0f7a4a' }
    ];
    kpis.forEach((k, i) => {
      const bx = 68 + i * (cardW + 18);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(bx, statsY, cardW, 146);
      ctx.strokeStyle = '#121110';
      ctx.lineWidth = 2;
      ctx.strokeRect(bx, statsY, cardW, 146);
      ctx.fillStyle = '#696257';
      ctx.font = '700 15px "IBM Plex Mono", monospace';
      ctx.fillText(k.label, bx + 20, statsY + 34);
      ctx.fillStyle = k.color;
      ctx.font = '700 58px "IBM Plex Mono", monospace';
      ctx.fillText(k.val, bx + 20, statsY + 108);
    });

    const sourcesSummary = [
      `Wayback: ${src.wayback?.snapshot?.available ? src.wayback.snapshot.date : 'sin captura'}`,
      `Wikipedia: ${(src.wikipedia?.items || []).length} entradas`,
      `FactCheck: ${(src.factChecks?.items || []).length}`,
      `Polymarket: ${(src.polymarket?.items || []).length}`
    ].join('  ·  ');

    ctx.fillStyle = '#3f3b35';
    ctx.font = '600 17px "IBM Plex Mono", monospace';
    ctx.fillText(sourcesSummary, 68, 476);

    ctx.fillStyle = '#121110';
    ctx.font = '700 18px "IBM Plex Mono", monospace';
    ctx.fillText('AUDITADO EN TINFOILRADAR', 68, 554);
    return;
  }

  // Formato 9:16 Stories / TikTok
  ctx.fillStyle = '#121110';
  ctx.fillRect(0, 0, W, 130);
  ctx.fillStyle = '#d9381e';
  ctx.fillRect(0, 122, W, 8);
  ctx.fillStyle = '#faf7f0';
  ctx.font = '700 32px "IBM Plex Mono", monospace';
  ctx.fillText('TINFOILRADAR · IA', 64, 78);

  ctx.fillStyle = '#121110';
  ctx.fillRect(68, 198, W - 120, H - 300);
  ctx.fillStyle = '#faf7f0';
  ctx.fillRect(54, 184, W - 120, H - 300);
  ctx.strokeStyle = '#121110';
  ctx.lineWidth = 4;
  ctx.strokeRect(54, 184, W - 120, H - 300);

  ctx.fillStyle = '#696257';
  ctx.font = '700 24px "IBM Plex Mono", monospace';
  ctx.fillText(engineTag, 106, 258);

  ctx.save();
  ctx.font = '700 30px "IBM Plex Mono", monospace';
  const stText = statusLabel.toUpperCase();
  const stW = ctx.measureText(stText).width + 52;
  ctx.translate(106 + stW / 2, 342);
  ctx.rotate(-0.03);
  ctx.fillStyle = stamp.bg;
  ctx.fillRect(-stW / 2, -32, stW, 64);
  ctx.strokeStyle = stamp.fg;
  ctx.lineWidth = 4;
  ctx.strokeRect(-stW / 2, -32, stW, 64);
  ctx.fillStyle = stamp.fg;
  ctx.textAlign = 'center';
  ctx.fillText(stText, 0, 10);
  ctx.restore();
  ctx.textAlign = 'left';

  ctx.fillStyle = '#121110';
  ctx.font = '700 66px Georgia, serif';
  const tLines = wrapText(ctx, report.claim, W - 216, 4);
  let y = 480;
  for (const l of tLines) {
    ctx.fillText(l, 106, y);
    y += 80;
  }

  ctx.fillStyle = '#ffffff';
  ctx.fillRect(106, 940, W - 212, 270);
  ctx.strokeStyle = '#121110';
  ctx.lineWidth = 3;
  ctx.strokeRect(106, 940, W - 212, 270);
  ctx.fillStyle = '#696257';
  ctx.font = '700 26px "IBM Plex Mono", monospace';
  ctx.fillText('ÍNDICE DE EVIDENCIA AUDITADO', 146, 998);
  ctx.fillStyle = '#0f7a4a';
  ctx.font = '700 116px "IBM Plex Mono", monospace';
  ctx.fillText(`${score}/100`, 146, 1126);
  ctx.fillStyle = '#e8e1d2';
  ctx.fillRect(146, 1158, W - 292, 24);
  ctx.fillStyle = '#0f7a4a';
  ctx.fillRect(146, 1158, ((W - 292) * score) / 100, 24);

  ctx.fillStyle = '#ffffff';
  ctx.fillRect(106, 1255, W - 212, 240);
  ctx.strokeStyle = '#121110';
  ctx.lineWidth = 3;
  ctx.strokeRect(106, 1255, W - 212, 240);
  ctx.fillStyle = '#121110';
  ctx.font = '700 26px "IBM Plex Mono", monospace';
  ctx.fillText(`CONFIANZA CALIBRADA: ${confPct}%`, 146, 1320);
  ctx.fillText(`RIESGO DIFAMACIÓN: ${defPct}%`, 146, 1378);
  ctx.fillText(`WIKIPEDIA: ${(src.wikipedia?.items || []).length} · FACT CHECK: ${(src.factChecks?.items || []).length}`, 146, 1436);

  ctx.fillStyle = '#121110';
  ctx.font = '700 26px "IBM Plex Mono", monospace';
  ctx.textAlign = 'center';
  ctx.fillText('VERIFICA TUS HILOS EN TINFOILRADAR', W / 2, 1865);
  ctx.textAlign = 'left';
}

export function drawSourceCard(canvas, source) {
  const ctx = canvas.getContext('2d');
  const W = 1200;
  const H = 630;
  canvas.width = W;
  canvas.height = H;

  const acc = computeSourceAccuracy(source);
  const accentColor = acc === null ? '#d97706' : acc >= 75 ? '#0f7a4a' : acc >= 30 ? '#b45309' : '#991b1b';

  ctx.fillStyle = '#f3eee2';
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = '#121110';
  ctx.fillRect(42, 42, W - 72, H - 72);
  ctx.fillStyle = '#faf7f0';
  ctx.fillRect(32, 32, W - 72, H - 72);
  ctx.strokeStyle = '#121110';
  ctx.lineWidth = 3;
  ctx.strokeRect(32, 32, W - 72, H - 72);

  ctx.fillStyle = '#121110';
  ctx.fillRect(32, 32, W - 72, 54);
  ctx.fillStyle = '#d9381e';
  ctx.fillRect(32, 32, 300, 54);
  ctx.fillStyle = '#ffffff';
  ctx.font = '700 18px "IBM Plex Mono", monospace';
  ctx.fillText('TRACK RECORD · FUENTES', 54, 66);
  ctx.fillStyle = '#f4efe4';
  ctx.font = '600 16px "IBM Plex Mono", monospace';
  ctx.fillText(`${source.type.toUpperCase()} · ${source.origin.toUpperCase()}`, 356, 66);

  ctx.fillStyle = '#121110';
  ctx.font = '700 42px Georgia, serif';
  const nameLines = wrapText(ctx, source.name, W - 380, 2);
  let y = 148;
  for (const l of nameLines) {
    ctx.fillText(l, 68, y);
    y += 50;
  }

  ctx.fillStyle = accentColor;
  ctx.font = acc === null ? '700 46px "IBM Plex Mono", monospace' : '700 92px "IBM Plex Mono", monospace';
  ctx.textAlign = 'right';
  ctx.fillText(acc === null ? 'EN CURSO' : `${acc}%`, W - 68, 188);
  ctx.fillStyle = '#696257';
  ctx.font = '700 15px "IBM Plex Mono", monospace';
  ctx.fillText('TASA DE ACIERTO VERIFICADA', W - 68, 218);
  ctx.textAlign = 'left';

  ctx.fillStyle = '#3f3b35';
  ctx.font = 'italic 23px Georgia, serif';
  const noteLines = wrapText(ctx, `«${source.reliabilityNote}»`, W - 140, 2);
  y = 280;
  for (const l of noteLines) {
    ctx.fillText(l, 68, y);
    y += 32;
  }

  const cells = [
    { label: 'ACIERTOS', val: source.verifiedHits, color: '#0f7a4a' },
    { label: 'PARCIALES', val: source.partialHits, color: '#b45309' },
    { label: 'FALLOS', val: source.misses, color: '#991b1b' },
    { label: 'EN CURSO', val: source.pending, color: '#1d5d8c' }
  ];
  const cellW = (W - 136 - 48) / 4;
  cells.forEach((cell, i) => {
    const cx = 68 + i * (cellW + 16);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(cx, 382, cellW, 126);
    ctx.strokeStyle = '#121110';
    ctx.lineWidth = 2;
    ctx.strokeRect(cx, 382, cellW, 126);
    ctx.fillStyle = cell.color;
    ctx.font = '700 50px "IBM Plex Mono", monospace';
    ctx.fillText(String(cell.val), cx + 22, 446);
    ctx.fillStyle = '#696257';
    ctx.font = '700 15px "IBM Plex Mono", monospace';
    ctx.fillText(cell.label, cx + 22, 486);
  });

  ctx.fillStyle = '#121110';
  ctx.font = '700 18px "IBM Plex Mono", monospace';
  ctx.fillText('HISTORIAL DE FUENTES (TRACK RECORD) · TINFOILRADAR', 68, 558);
}

export function drawQuizDiploma(canvas, { score, total, rankTitle, rankDesc, emojiStrip, challengeLabel = 'RETO: ¿REAL O HUMO?' }) {
  const ctx = canvas.getContext('2d');
  const W = 1200;
  const H = 630;
  canvas.width = W;
  canvas.height = H;

  ctx.fillStyle = '#f3eee2';
  ctx.fillRect(0, 0, W, H);

  ctx.fillStyle = '#121110';
  ctx.fillRect(42, 42, W - 72, H - 72);
  ctx.fillStyle = '#faf7f0';
  ctx.fillRect(32, 32, W - 72, H - 72);
  ctx.strokeStyle = '#121110';
  ctx.lineWidth = 3;
  ctx.strokeRect(32, 32, W - 72, H - 72);

  ctx.fillStyle = '#121110';
  ctx.fillRect(32, 32, W - 72, 62);
  ctx.fillStyle = '#d9381e';
  ctx.fillRect(32, 32, 340, 62);

  ctx.fillStyle = '#ffffff';
  ctx.font = '700 19px "IBM Plex Mono", monospace';
  ctx.fillText(challengeLabel.toUpperCase().slice(0, 24), 54, 70);

  ctx.fillStyle = '#f4efe4';
  ctx.font = '600 18px "IBM Plex Mono", monospace';
  ctx.fillText('TINFOILRADAR · CERTIFICADO DE DETECTIVE DE BULOS', 392, 70);

  ctx.fillStyle = '#0f7a4a';
  ctx.font = '700 104px "IBM Plex Mono", monospace';
  ctx.fillText(`${score}/${total}`, 72, 232);

  ctx.fillStyle = '#696257';
  ctx.font = '700 18px "IBM Plex Mono", monospace';
  ctx.fillText('RANGO OBTENIDO', 350, 165);

  ctx.fillStyle = '#121110';
  ctx.font = '700 44px Georgia, serif';
  ctx.fillText(rankTitle, 350, 222);

  ctx.fillStyle = '#3f3b35';
  ctx.font = '400 23px -apple-system, BlinkMacSystemFont, sans-serif';
  const descLines = wrapText(ctx, rankDesc, 750, 2);
  let y = 278;
  for (const line of descLines) {
    ctx.fillText(line, 350, y);
    y += 34;
  }

  const pipStartX = 72;
  const pipY = 396;
  const results = Array.from(emojiStrip);
  results.forEach((ch, idx) => {
    const isHit = ch === '🟩';
    ctx.fillStyle = isHit ? '#0f7a4a' : '#991b1b';
    ctx.fillRect(pipStartX + idx * 82, pipY, 66, 66);
    ctx.strokeStyle = '#121110';
    ctx.lineWidth = 2.5;
    ctx.strokeRect(pipStartX + idx * 82, pipY, 66, 66);
    ctx.fillStyle = '#ffffff';
    ctx.font = '700 32px "IBM Plex Mono", monospace';
    ctx.textAlign = 'center';
    ctx.fillText(isHit ? '✓' : '✕', pipStartX + idx * 82 + 33, pipY + 44);
  });
  ctx.textAlign = 'left';

  ctx.fillStyle = '#121110';
  ctx.font = '700 20px "IBM Plex Mono", monospace';
  ctx.fillText('¿CONSIGUES SUPERAR MI MARCA? · TINFOILRADAR', 72, 548);
}

export function downloadShareCard(canvas, filenameBase) {
  const link = document.createElement('a');
  link.download = `${filenameBase}.png`;
  link.href = canvas.toDataURL('image/png');
  link.click();
}

export function drawAsciiPosterCard(canvas, dossier, asciiObj, communityOverride = null) {
  const ctx = canvas.getContext('2d');
  const W = 1200;
  const H = 630;
  canvas.width = W;
  canvas.height = H;

  const ev = computeEvidenceScore(dossier.criteria);
  const comm = communityOverride || computeCommunityScore(dossier, null);
  const hypeA = getEffectiveHypeMetric(dossier, comm);
  const gap = computeGap(ev, hypeA.value);
  const statusLabel = getStatusText(dossier.status, false);

  // Corporate Radar Navy base (#061320)
  ctx.fillStyle = '#061320';
  ctx.fillRect(0, 0, W, H);

  // Subtle radar horizontal scanlines
  ctx.fillStyle = 'rgba(254, 167, 54, 0.035)';
  for (let sy = 0; sy < H; sy += 4) {
    ctx.fillRect(0, sy, W, 1);
  }

  // Crisp corporate amber outer frame
  ctx.strokeStyle = '#fea736';
  ctx.lineWidth = 2.5;
  ctx.strokeRect(24, 24, W - 48, H - 48);

  // Header strip
  ctx.fillStyle = '#0a1a2b';
  ctx.fillRect(26, 26, W - 52, 48);
  ctx.fillStyle = '#fea736';
  ctx.fillRect(26, 26, 212, 48);
  ctx.fillStyle = '#061320';
  ctx.font = '700 18px "IBM Plex Mono", monospace';
  ctx.fillText('TINFOILRADAR', 48, 56);

  ctx.fillStyle = '#fea736';
  ctx.font = '700 16px "IBM Plex Mono", monospace';
  ctx.fillText(`SIGIL // ${asciiObj?.code || dossier.id}  ·  ${dossier.originYear}`, 258, 56);

  ctx.fillStyle = '#ff6b2b';
  ctx.textAlign = 'right';
  ctx.fillText(`[${statusLabel.toUpperCase()}]`, W - 46, 56);
  ctx.textAlign = 'left';

  // Left ASCII Console Box
  ctx.fillStyle = '#040d16';
  ctx.fillRect(48, 98, 560, 354);
  ctx.strokeStyle = 'rgba(254, 167, 54, 0.55)';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(48, 98, 560, 354);

  ctx.fillStyle = '#fea736';
  ctx.font = '600 19px "IBM Plex Mono", monospace';
  const asciiLines = String(asciiObj?.art || '').split('\n');
  let ay = 160;
  for (const line of asciiLines) {
    ctx.fillText(line, 74, ay);
    ay += 34;
  }

  // Right Editorial Dossier Column
  const rx = 640;
  const rw = W - rx - 48;

  ctx.fillStyle = '#6f879f';
  ctx.font = '700 15px "IBM Plex Mono", monospace';
  ctx.fillText(`${dossier.id} · ${getCategoryLabel(dossier.category).toUpperCase()}`, rx, 126);

  ctx.fillStyle = '#fea736';
  ctx.font = '700 32px "IBM Plex Mono", monospace';
  const tLines = wrapText(ctx, dossier.title, rw, 3);
  let ty = 172;
  for (const l of tLines) {
    ctx.fillText(l, rx, ty);
    ty += 40;
  }

  ctx.fillStyle = '#b6c7d8';
  ctx.font = '400 17px "IBM Plex Mono", monospace';
  const sLines = wrapText(ctx, dossier.subtitle, rw, 3);
  ty += 10;
  for (const l of sLines) {
    ctx.fillText(l, rx, ty);
    ty += 24;
  }

  // Segmented Terminal Duel Bars
  const barY = 358;
  ctx.fillStyle = '#839bb2';
  ctx.font = '700 14px "IBM Plex Mono", monospace';
  ctx.fillText(`${t('evMeterTitle')}: ${ev}/100`, rx, barY);
  ctx.fillStyle = '#152d46';
  ctx.fillRect(rx, barY + 10, rw, 16);
  ctx.fillStyle = '#fea736';
  ctx.fillRect(rx, barY + 10, Math.round((rw * ev) / 100), 16);

  const hasCommA = comm.hasQuorum && comm.percent !== null;
  ctx.fillStyle = '#839bb2';
  ctx.fillText(
    hasCommA ? `${t('commMeterTitle', { n: comm.total })}: ${comm.percent}%` : `${t('buzzMeterTitle')}: ${hypeA.value}/100 (${comm.total}/${comm.quorumMin || 10}v)`,
    rx,
    barY + 56
  );
  ctx.fillStyle = '#152d46';
  ctx.fillRect(rx, barY + 66, rw, 16);
  ctx.fillStyle = '#ff6b2b';
  ctx.fillRect(rx, barY + 66, Math.round((rw * hypeA.value) / 100), 16);

  // Footer strip
  ctx.fillStyle = '#0a1a2b';
  ctx.fillRect(26, H - 76, W - 52, 50);
  ctx.fillStyle = '#ff6b2b';
  ctx.font = '700 16px "IBM Plex Mono", monospace';
  const gapStr = gap > 0 ? `BRECHA HYPE: +${gap} PTS` : `BRECHA: ${gap} PTS`;
  ctx.fillText(`${gapStr}  ·  ${dossier.originPlace.toUpperCase().slice(0, 32)}`, 48, H - 45);

  ctx.fillStyle = '#eaf1f8';
  ctx.textAlign = 'right';
  ctx.fillText(`TINFOILRADAR · /EXPEDIENTE/${dossier.id}`, W - 48, H - 45);
  ctx.textAlign = 'left';
}

export function buildAsciiShareText(dossier, asciiObj, communityOverride = null) {
  const ev = computeEvidenceScore(dossier.criteria);
  const comm = communityOverride || computeCommunityScore(dossier, null);
  const hype = getEffectiveHypeMetric(dossier, comm);
  const statusLabel = getStatusText(dossier.status, false);
  const pageUrl = getDossierShareUrl(dossier.id);
  const commText = comm.hasQuorum && comm.percent !== null
    ? `${t('hpLabelShort')}: ${comm.percent}% (${comm.total})`
    : `${t('buzzLabelShort')}: ${hype.value}/100`;
  return [
    '```',
    `[TINFOILRADAR // ${dossier.id} // ${asciiObj?.code || 'FILE'}]`,
    asciiObj?.art || '',
    '```',
    `${dossier.title} | ${statusLabel}`,
    `${t('evLabelShort')}: ${ev}/100 | ${commText}`,
    pageUrl
  ].join('\n');
}

export function getDossierShareUrl(dossierId) {
  const origin = window.location.origin;
  const lang = getLang();
  const langQs = lang && lang !== 'es' ? `?lang=${encodeURIComponent(lang)}` : '';
  if (origin.startsWith('http://') || origin.startsWith('https://')) {
    return `${origin}/expediente/${encodeURIComponent(dossierId)}${langQs}`;
  }
  return `${origin}${window.location.pathname}#${dossierId}`;
}

export function buildSocialShareLinks(dossier, userVote, communityOverride = null) {
  const ev = computeEvidenceScore(dossier.criteria);
  const comm = communityOverride || computeCommunityScore(dossier, userVote);
  const hype = getEffectiveHypeMetric(dossier, comm);
  const hasComm = comm.hasQuorum && comm.percent !== null;
  const gap = computeGap(ev, hype.value);
  const pageUrl = getDossierShareUrl(dossier.id);
  const commLine = hasComm
    ? `${t('evLabelShort')}: ${ev}/100 | ${t('hpLabelShort')}: ${comm.percent}% (${gap > 0 ? '+' + gap : gap} pts)`
    : `${t('evLabelShort')}: ${ev}/100 | ${t('buzzLabelShort')}: ${hype.value}/100 (${gap > 0 ? '+' + gap : gap} pts)`;
  const text = `${dossier.id} · ${dossier.title}\n${commLine}\nTinfoilRadar | ${t('navQuiz')}`;
  return {
    pageUrl,
    xUrl: `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(pageUrl)}`,
    waUrl: `https://wa.me/?text=${encodeURIComponent(`${text}\n${pageUrl}`)}`,
    copyText: `${text}\n${pageUrl}`
  };
}

export function drawCompareCard(canvas, dossierA, dossierB) {
  const ctx = canvas.getContext('2d');
  const W = 1200;
  const H = 630;
  canvas.width = W;
  canvas.height = H;

  const evA = computeEvidenceScore(dossierA.criteria);
  const evB = computeEvidenceScore(dossierB.criteria);
  const stA = getStatusText(dossierA.status, true).toUpperCase();
  const stB = getStatusText(dossierB.status, true).toUpperCase();

  ctx.fillStyle = '#061320';
  ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = '#fea736';
  ctx.lineWidth = 2.5;
  ctx.strokeRect(24, 24, W - 48, H - 48);

  // Header
  ctx.fillStyle = '#0a1a2b';
  ctx.fillRect(26, 26, W - 52, 52);
  ctx.fillStyle = '#fea736';
  ctx.fillRect(26, 26, 224, 52);
  ctx.fillStyle = '#061320';
  ctx.font = '700 18px "IBM Plex Mono", monospace';
  ctx.fillText('TINFOILRADAR', 48, 58);

  ctx.fillStyle = '#eaf1f8';
  ctx.font = '700 16px "IBM Plex Mono", monospace';
  ctx.fillText(`HEAD-TO-HEAD // ${dossierA.id} VS ${dossierB.id}`, 272, 58);

  const drawSide = (d, ev, st, x, w, isHigher) => {
    ctx.fillStyle = '#0a1a2b';
    ctx.fillRect(x, 102, w, 434);
    ctx.strokeStyle = isHigher ? '#fea736' : '#1e3852';
    ctx.lineWidth = isHigher ? 2 : 1.5;
    ctx.strokeRect(x, 102, w, 434);

    ctx.fillStyle = '#fea736';
    ctx.font = '700 15px "IBM Plex Mono", monospace';
    ctx.fillText(`${d.id} · ${d.originYear} · ${st}`, x + 24, 138);

    ctx.fillStyle = '#ffffff';
    ctx.font = '700 28px "Plus Jakarta Sans", -apple-system, sans-serif';
    const lines = wrapText(ctx, d.title, w - 48, 3);
    let ty = 180;
    for (const line of lines) {
      ctx.fillText(line, x + 24, ty);
      ty += 34;
    }

    ctx.fillStyle = isHigher ? '#22c55e' : '#fea736';
    ctx.font = '700 84px "IBM Plex Mono", monospace';
    ctx.fillText(`${ev}/100`, x + 24, 378);

    ctx.fillStyle = '#6f879f';
    ctx.font = '700 13px "IBM Plex Mono", monospace';
    ctx.fillText(t('evMeterTitle'), x + 24, 408);

    ctx.fillStyle = '#152d46';
    ctx.fillRect(x + 24, 424, w - 48, 16);
    ctx.fillStyle = isHigher ? '#22c55e' : '#fea736';
    ctx.fillRect(x + 24, 424, Math.round(((w - 48) * ev) / 100), 16);

    const c = d.criteria || {};
    ctx.fillStyle = '#a8bacd';
    ctx.font = '600 13px "IBM Plex Mono", monospace';
    ctx.fillText(
      `DOC:${c.primaryDocs ?? 0}  COR:${c.independentCorroboration ?? 0}  SPC:${c.falsifiability ?? 0}  EMP:${c.empiricalConsistency ?? 0}  SRC:${c.sourceTrackRecord ?? 0}`,
      x + 24,
      482
    );
    ctx.fillStyle = '#6f879f';
    ctx.fillText(getCategoryLabel(d.category).toUpperCase(), x + 24, 512);
  };

  const sideW = 500;
  drawSide(dossierA, evA, stA, 48, sideW, evA >= evB);
  drawSide(dossierB, evB, stB, W - 48 - sideW, sideW, evB > evA);

  // Center VS badge
  ctx.fillStyle = '#fea736';
  ctx.beginPath();
  ctx.arc(W / 2, 318, 36, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#061320';
  ctx.font = '800 24px "IBM Plex Mono", monospace';
  ctx.textAlign = 'center';
  ctx.fillText('VS', W / 2, 326);
  ctx.textAlign = 'left';

  // Footer
  ctx.fillStyle = '#0a1a2b';
  ctx.fillRect(26, H - 72, W - 52, 46);
  ctx.fillStyle = '#fea736';
  ctx.font = '700 15px "IBM Plex Mono", monospace';
  const delta = Math.abs(evA - evB);
  ctx.fillText(`DELTA: ${delta} PTS  ·  TINFOILRADAR.VERCEL.APP`, 48, H - 43);
}

export function getVoteStanceLabel(dossier, stance) {
  if (stance === 'yes') {
    return (dossier?.status === 'en_curso' ? t('voteRealShort') : t('voteRealConfirmed')).toUpperCase();
  }
  return t('voteSmoke').toUpperCase();
}

export function formatVoteDateShort(iso) {
  const dt = iso ? new Date(iso) : new Date();
  if (Number.isNaN(dt.getTime())) return new Date().toISOString().slice(0, 10);
  return dt.toLocaleDateString(getDateLocale(), {
    day: 'numeric',
    month: 'short',
    year: 'numeric'
  });
}

export function buildVoteSharePayload(dossier, stance, votedAtIso = null, communityOverride = null) {
  const ev = computeEvidenceScore(dossier.criteria);
  const comm = communityOverride || computeCommunityScore(dossier, stance);
  const stanceLabel = getVoteStanceLabel(dossier, stance);
  const dateStr = formatVoteDateShort(votedAtIso);
  const pageUrl = getDossierShareUrl(dossier.id);
  const isForecast = dossier.status === 'en_curso' && Boolean(dossier.deadline);
  const dl = isForecast ? formatDeadlineInfo(dossier.deadline, { locale: getDateLocale(), t }) : null;
  const dlPart = dl ? ` · ${dl.shortLabel}` : '';
  const text = isForecast
    ? t('voteShareTextForecast', { date: dateStr, stance: stanceLabel, id: dossier.id, title: dossier.title, ev, dlPart })
    : t('voteShareTextArchive', { stance: stanceLabel, id: dossier.id, title: dossier.title, ev });

  return {
    stanceLabel,
    dateStr,
    pageUrl,
    text,
    xUrl: `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(pageUrl)}`,
    waUrl: `https://wa.me/?text=${encodeURIComponent(`${text}\n${pageUrl}`)}`,
    copyText: `${text}\n${pageUrl}`,
    comm
  };
}

export function drawVoteReceiptCard(canvas, dossier, stance, votedAtIso = null, communityOverride = null) {
  const ctx = canvas.getContext('2d');
  const W = 1200;
  const H = 630;
  canvas.width = W;
  canvas.height = H;

  const ev = computeEvidenceScore(dossier.criteria);
  const comm = communityOverride || computeCommunityScore(dossier, stance);
  const hype = getEffectiveHypeMetric(dossier, comm);
  const stanceLabel = getVoteStanceLabel(dossier, stance);
  const isYes = stance === 'yes';
  const dt = votedAtIso ? new Date(votedAtIso) : new Date();
  const safeDt = Number.isNaN(dt.getTime()) ? new Date() : dt;
  const dateStr = formatVoteDateShort(safeDt.toISOString());
  const utcTime = safeDt.toISOString().slice(11, 16);
  const statusShort = getStatusText(dossier.status, true).toUpperCase();
  const dl = dossier.deadline && dossier.status === 'en_curso'
    ? formatDeadlineInfo(dossier.deadline, { locale: getDateLocale(), t })
    : null;

  // Deep Radar Navy background + corporate amber border
  ctx.fillStyle = '#061320';
  ctx.fillRect(0, 0, W, H);

  ctx.fillStyle = 'rgba(254, 167, 54, 0.03)';
  for (let sy = 0; sy < H; sy += 4) {
    ctx.fillRect(0, sy, W, 1);
  }

  ctx.strokeStyle = '#fea736';
  ctx.lineWidth = 2.5;
  ctx.strokeRect(24, 24, W - 48, H - 48);

  // Header strip
  ctx.fillStyle = '#0a1a2b';
  ctx.fillRect(26, 26, W - 52, 54);
  ctx.fillStyle = '#fea736';
  ctx.fillRect(26, 26, 218, 54);
  ctx.fillStyle = '#061320';
  ctx.font = '700 18px "IBM Plex Mono", monospace';
  ctx.fillText('TINFOILRADAR', 48, 59);

  ctx.fillStyle = '#fea736';
  ctx.font = '700 16px "IBM Plex Mono", monospace';
  ctx.fillText(`${t('receiptHeaderTag')} // ${dossier.id} · ${statusShort}`, 266, 59);

  ctx.fillStyle = '#a8bacd';
  ctx.textAlign = 'right';
  ctx.fillText(`${dateStr.toUpperCase()} · ${utcTime} UTC`, W - 48, 59);
  ctx.textAlign = 'left';

  // Dossier title & subtitle
  ctx.fillStyle = '#ffffff';
  ctx.font = '700 38px "Plus Jakarta Sans", -apple-system, sans-serif';
  const titleLines = wrapText(ctx, dossier.title, W - 116, 2);
  let y = 136;
  for (const line of titleLines) {
    ctx.fillText(line, 58, y);
    y += 46;
  }

  ctx.fillStyle = '#a8bacd';
  ctx.font = '400 20px "Plus Jakarta Sans", -apple-system, sans-serif';
  const subLines = wrapText(ctx, dossier.subtitle, W - 116, 2);
  y = Math.max(y + 4, 218);
  for (const line of subLines) {
    ctx.fillText(line, 58, y);
    y += 28;
  }

  // Two side-by-side receipt cards
  const boxY = 304;
  const boxH = 212;
  const boxW = (W - 116 - 24) / 2;

  // Left card: Logged Stance Stamp
  const stanceColor = isYes ? '#22c55e' : '#ff6b2b';
  const stanceBg = isYes ? 'rgba(34, 197, 94, 0.14)' : 'rgba(255, 107, 43, 0.14)';
  ctx.fillStyle = '#0a1a2b';
  ctx.fillRect(58, boxY, boxW, boxH);
  ctx.strokeStyle = stanceColor;
  ctx.lineWidth = 2;
  ctx.strokeRect(58, boxY, boxW, boxH);

  ctx.fillStyle = '#839bb2';
  ctx.font = '700 15px "IBM Plex Mono", monospace';
  ctx.fillText(t('receiptMyVoteLabel'), 82, boxY + 36);

  // Stamped call box
  ctx.fillStyle = stanceBg;
  ctx.fillRect(82, boxY + 56, boxW - 48, 86);
  ctx.strokeStyle = stanceColor;
  ctx.lineWidth = 2;
  ctx.strokeRect(82, boxY + 56, boxW - 48, 86);

  ctx.fillStyle = stanceColor;
  ctx.font = '800 44px "IBM Plex Mono", monospace';
  const stampLabel = `${isYes ? '✓' : '✕'} ${stanceLabel}`;
  ctx.fillText(stampLabel.slice(0, 18), 104, boxY + 114);

  ctx.fillStyle = '#b6c7d8';
  ctx.font = '600 15px "IBM Plex Mono", monospace';
  const voteMeta = comm.hasQuorum && comm.percent !== null
    ? `${t('hpLabelShort')}: ${comm.percent}% (${comm.total})`
    : `${comm.total}/${comm.quorumMin || 10} · ${t('quorumPending').toUpperCase()}`;
  ctx.fillText(voteMeta, 82, boxY + 182);

  // Right card: Documentary Evidence Index
  const box2X = 58 + boxW + 24;
  ctx.fillStyle = '#0a1a2b';
  ctx.fillRect(box2X, boxY, boxW, boxH);
  ctx.strokeStyle = '#1e3852';
  ctx.lineWidth = 2;
  ctx.strokeRect(box2X, boxY, boxW, boxH);

  ctx.fillStyle = '#839bb2';
  ctx.font = '700 15px "IBM Plex Mono", monospace';
  ctx.fillText(t('evMeterTitle'), box2X + 24, boxY + 36);

  ctx.fillStyle = '#fea736';
  ctx.font = '800 72px "IBM Plex Mono", monospace';
  ctx.fillText(`${ev}/100`, box2X + 24, boxY + 118);

  ctx.fillStyle = '#152d46';
  ctx.fillRect(box2X + 24, boxY + 140, boxW - 48, 14);
  ctx.fillStyle = '#fea736';
  ctx.fillRect(box2X + 24, boxY + 140, Math.round(((boxW - 48) * ev) / 100), 14);

  ctx.fillStyle = '#b6c7d8';
  ctx.font = '600 15px "IBM Plex Mono", monospace';
  const rightMeta = dl
    ? `${dl.shortLabel.toUpperCase()} · ${t('buzzLabelShort')} ${hype.buzz}/100`
    : `${t('buzzLabelShort')} ${hype.buzz}/100 · ${dossier.originYear}`;
  ctx.fillText(rightMeta, box2X + 24, boxY + 182);

  // Bottom bar
  ctx.fillStyle = '#0a1a2b';
  ctx.fillRect(26, H - 76, W - 52, 50);
  ctx.fillStyle = '#fea736';
  ctx.font = '700 16px "IBM Plex Mono", monospace';
  ctx.fillText(`@TINFOILRADAR  ·  /EXPEDIENTE/${dossier.id}`, 48, H - 45);

  ctx.fillStyle = '#eaf1f8';
  ctx.textAlign = 'right';
  ctx.fillText(t('receiptCta'), W - 48, H - 45);
  ctx.textAlign = 'left';
}

export function buildVerdictSharePayload(dossier, comm, userForecast = null) {
  const ev = computeEvidenceScore(dossier.criteria);
  const statusLabel = getStatusText(dossier.status, false).toUpperCase();
  const isConfirmed = dossier.status === 'confirmada';
  const hits = isConfirmed ? comm.yes : comm.no;
  const hitPct = comm.total > 0 ? Math.round((hits / comm.total) * 100) : null;
  const pageUrl = getDossierShareUrl(dossier.id);
  const commPart = hitPct !== null ? ` · ${t('verdictCommHit', { pct: hitPct, hits, total: comm.total })}` : '';
  const text = t('verdictShareText', { id: dossier.id, title: dossier.title, status: statusLabel, ev, commPart });

  let personalScore = null;
  let personalHit = null;
  if (userForecast && typeof userForecast.prob === 'number') {
    const outcome = isConfirmed ? 1 : 0;
    const brier = computeBrierScore(userForecast.prob, outcome);
    personalScore = Math.round((1 - brier) * 100);
    personalHit = (userForecast.prob >= 50 && outcome === 1) || (userForecast.prob < 50 && outcome === 0);
  }

  return {
    ev,
    statusLabel,
    isConfirmed,
    hits,
    hitPct,
    personalScore,
    personalHit,
    pageUrl,
    text,
    xUrl: `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(pageUrl)}`,
    waUrl: `https://wa.me/?text=${encodeURIComponent(`${text}\n${pageUrl}`)}`,
    copyText: `${text}\n${pageUrl}`
  };
}

export function drawVerdictDayCard(canvas, dossier, comm, userForecast = null) {
  const ctx = canvas.getContext('2d');
  const W = 1200;
  const H = 630;
  canvas.width = W;
  canvas.height = H;

  const vp = buildVerdictSharePayload(dossier, comm, userForecast);
  const accent = vp.isConfirmed ? '#22c55e' : '#ef4444';
  const accentBg = vp.isConfirmed ? 'rgba(34, 197, 94, 0.16)' : 'rgba(239, 68, 68, 0.16)';
  const closeDate = String(dossier.updatedAt || dossier.deadline || '2027-01-01').slice(0, 10);

  ctx.fillStyle = '#061320';
  ctx.fillRect(0, 0, W, H);

  ctx.strokeStyle = accent;
  ctx.lineWidth = 3;
  ctx.strokeRect(24, 24, W - 48, H - 48);

  // Header
  ctx.fillStyle = '#0a1a2b';
  ctx.fillRect(26, 26, W - 52, 54);
  ctx.fillStyle = '#fea736';
  ctx.fillRect(26, 26, 218, 54);
  ctx.fillStyle = '#061320';
  ctx.font = '700 18px "IBM Plex Mono", monospace';
  ctx.fillText('TINFOILRADAR', 48, 59);

  ctx.fillStyle = accent;
  ctx.font = '700 16px "IBM Plex Mono", monospace';
  ctx.fillText(`${t('verdictDayBanner')} // ${dossier.id}`, 266, 59);

  ctx.fillStyle = '#a8bacd';
  ctx.textAlign = 'right';
  ctx.fillText(closeDate, W - 48, 59);
  ctx.textAlign = 'left';

  // Big Verdict Stamp
  ctx.fillStyle = accentBg;
  ctx.fillRect(58, 106, W - 116, 62);
  ctx.strokeStyle = accent;
  ctx.lineWidth = 2;
  ctx.strokeRect(58, 106, W - 116, 62);
  ctx.fillStyle = accent;
  ctx.font = '800 30px "IBM Plex Mono", monospace';
  ctx.fillText(`${vp.isConfirmed ? '✓' : '✕'} ${vp.statusLabel}`, 82, 148);
  ctx.textAlign = 'right';
  ctx.fillStyle = '#fea736';
  ctx.fillText(`EV ${vp.ev}/100`, W - 82, 148);
  ctx.textAlign = 'left';

  // Title & Subtitle
  ctx.fillStyle = '#ffffff';
  ctx.font = '700 38px "Plus Jakarta Sans", -apple-system, sans-serif';
  const titleLines = wrapText(ctx, dossier.title, W - 116, 2);
  let y = 224;
  for (const line of titleLines) {
    ctx.fillText(line, 58, y);
    y += 46;
  }

  // Two outcome cards
  const boxY = 336;
  const boxH = 182;
  const boxW = (W - 116 - 24) / 2;

  ctx.fillStyle = '#0a1a2b';
  ctx.fillRect(58, boxY, boxW, boxH);
  ctx.strokeStyle = '#1e3852';
  ctx.lineWidth = 2;
  ctx.strokeRect(58, boxY, boxW, boxH);

  ctx.fillStyle = '#839bb2';
  ctx.font = '700 15px "IBM Plex Mono", monospace';
  ctx.fillText(t('commMeterTitle', { n: comm.total }), 82, boxY + 36);
  ctx.fillStyle = '#fea736';
  ctx.font = '800 60px "IBM Plex Mono", monospace';
  ctx.fillText(vp.hitPct !== null ? `${vp.hitPct}%` : `${vp.ev}/100`, 82, boxY + 114);
  ctx.fillStyle = '#b6c7d8';
  ctx.font = '600 15px "IBM Plex Mono", monospace';
  const commLine = vp.hitPct !== null
    ? `${vp.hits}/${comm.total} VOTES RIGHT`
    : 'ARCHIVAL PRIMARY RESOLUTION';
  ctx.fillText(commLine, 82, boxY + 154);

  const box2X = 58 + boxW + 24;
  ctx.fillStyle = '#0a1a2b';
  ctx.fillRect(box2X, boxY, boxW, boxH);
  ctx.strokeStyle = vp.personalHit === true ? '#22c55e' : vp.personalHit === false ? '#ef4444' : '#1e3852';
  ctx.lineWidth = 2;
  ctx.strokeRect(box2X, boxY, boxW, boxH);

  ctx.fillStyle = '#839bb2';
  ctx.font = '700 15px "IBM Plex Mono", monospace';
  ctx.fillText(t('eyeScoreLabel'), box2X + 24, boxY + 36);
  if (userForecast && vp.personalScore !== null) {
    ctx.fillStyle = vp.personalHit ? '#22c55e' : '#ef4444';
    ctx.font = '800 54px "IBM Plex Mono", monospace';
    ctx.fillText(`${vp.personalHit ? '✓' : '✕'} ${vp.personalScore}/100`, box2X + 24, boxY + 112);
    ctx.fillStyle = '#b6c7d8';
    ctx.font = '600 15px "IBM Plex Mono", monospace';
    ctx.fillText(`CALL: ${userForecast.prob}%`, box2X + 24, boxY + 154);
  } else {
    ctx.fillStyle = '#fea736';
    ctx.font = '800 44px "IBM Plex Mono", monospace';
    ctx.fillText('VERDICT LOGGED', box2X + 24, boxY + 112);
    ctx.fillStyle = '#b6c7d8';
    ctx.font = '600 15px "IBM Plex Mono", monospace';
    ctx.fillText(`DEADLINE: ${dossier.deadline || closeDate}`, box2X + 24, boxY + 154);
  }

  // Bottom bar
  ctx.fillStyle = '#0a1a2b';
  ctx.fillRect(26, H - 76, W - 52, 50);
  ctx.fillStyle = '#fea736';
  ctx.font = '700 16px "IBM Plex Mono", monospace';
  ctx.fillText(`@TINFOILRADAR  ·  /EXPEDIENTE/${dossier.id}`, 48, H - 45);
  ctx.fillStyle = '#eaf1f8';
  ctx.textAlign = 'right';
  ctx.fillText('TINFOILRADAR.VERCEL.APP', W - 48, H - 45);
  ctx.textAlign = 'left';
}
