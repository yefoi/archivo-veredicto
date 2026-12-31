/**
 * Archivo Veredicto — Generador de tarjetas virales PNG (1200x630 Horizontal y 1080x1920 Stories/TikTok)
 * + Tarjeta Diploma para el reto «¿Real o Humo?» + enlaces directos a X / WhatsApp.
 */

import { STATUS_META } from '../data/dossiers.js';
import { computeEvidenceScore, computeCommunityScore, computeGap, formatDeadlineInfo } from './scoring.js';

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

export function drawShareCard(canvas, dossier, userVote, format = 'landscape') {
  if (format === 'story') {
    drawStoryCard(canvas, dossier, userVote);
    return;
  }
  drawLandscapeCard(canvas, dossier, userVote);
}

function drawLandscapeCard(canvas, dossier, userVote) {
  const ctx = canvas.getContext('2d');
  const W = 1200;
  const H = 630;
  canvas.width = W;
  canvas.height = H;

  const ev = computeEvidenceScore(dossier.criteria);
  const comm = computeCommunityScore(dossier, userVote);
  const gap = computeGap(ev, comm.percent);
  const status = STATUS_META[dossier.status] || STATUS_META.abierto;
  const stamp = STAMP_COLORS[dossier.status] || STAMP_COLORS.abierto;
  const deadline = formatDeadlineInfo(dossier.deadline);

  // Archival paper background
  ctx.fillStyle = '#f3eee2';
  ctx.fillRect(0, 0, W, H);

  // Bold ink shadow + main poster card
  ctx.fillStyle = '#121110';
  ctx.fillRect(42, 42, W - 72, H - 72);
  ctx.fillStyle = '#faf7f0';
  ctx.fillRect(32, 32, W - 72, H - 72);
  ctx.strokeStyle = '#121110';
  ctx.lineWidth = 3;
  ctx.strokeRect(32, 32, W - 72, H - 72);

  // Top black wire strip inside card
  ctx.fillStyle = '#121110';
  ctx.fillRect(32, 32, W - 72, 54);
  ctx.fillStyle = '#d9381e';
  ctx.fillRect(32, 32, 240, 54);

  ctx.fillStyle = '#ffffff';
  ctx.font = '700 18px "IBM Plex Mono", monospace';
  ctx.fillText('ARCHIVO VEREDICTO', 54, 66);

  ctx.fillStyle = '#f4efe4';
  ctx.font = '600 17px "IBM Plex Mono", monospace';
  ctx.fillText(`${dossier.id}  ·  ${dossier.category.toUpperCase()}`, 294, 66);

  // Status Stamp (angled print stamp)
  ctx.save();
  ctx.font = '700 17px "IBM Plex Mono", monospace';
  const stampText = status.label.toUpperCase();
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

  // Headline
  ctx.fillStyle = '#121110';
  ctx.font = '700 44px Georgia, serif';
  const titleLines = wrapText(ctx, dossier.title, W - 410, 2);
  let y = 148;
  for (const line of titleLines) {
    ctx.fillText(line, 68, y);
    y += 52;
  }

  // Subtitle
  ctx.fillStyle = '#3f3b35';
  ctx.font = '400 22px -apple-system, BlinkMacSystemFont, sans-serif';
  const subLines = wrapText(ctx, dossier.subtitle, W - 140, 2);
  y = Math.max(y + 4, 240);
  for (const line of subLines) {
    ctx.fillText(line, 68, y);
    y += 30;
  }

  // Dual Duel Boxes
  const boxY = 330;
  const boxH = 180;
  const boxW = (W - 136 - 24) / 2;

  // Box 1: Evidence
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(68, boxY, boxW, boxH);
  ctx.strokeStyle = '#121110';
  ctx.lineWidth = 2;
  ctx.strokeRect(68, boxY, boxW, boxH);

  ctx.fillStyle = '#696257';
  ctx.font = '700 16px "IBM Plex Mono", monospace';
  ctx.fillText('ÍNDICE DE EVIDENCIA DOCUMENTAL', 92, boxY + 38);

  ctx.fillStyle = '#0f7a4a';
  ctx.font = '700 68px "IBM Plex Mono", monospace';
  ctx.fillText(`${ev}%`, 92, boxY + 116);

  ctx.fillStyle = '#e8e1d2';
  ctx.fillRect(92, boxY + 140, boxW - 48, 14);
  ctx.fillStyle = '#0f7a4a';
  ctx.fillRect(92, boxY + 140, ((boxW - 48) * ev) / 100, 14);

  // Box 2: Community
  const box2X = 68 + boxW + 24;
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(box2X, boxY, boxW, boxH);
  ctx.strokeStyle = '#121110';
  ctx.lineWidth = 2;
  ctx.strokeRect(box2X, boxY, boxW, boxH);

  ctx.fillStyle = '#696257';
  ctx.font = '700 16px "IBM Plex Mono", monospace';
  ctx.fillText(`TERMÓMETRO COMUNITARIO (${comm.total})`, box2X + 24, boxY + 38);

  ctx.fillStyle = '#d95b16';
  ctx.font = '700 68px "IBM Plex Mono", monospace';
  ctx.fillText(`${comm.percent}%`, box2X + 24, boxY + 116);

  ctx.fillStyle = '#e8e1d2';
  ctx.fillRect(box2X + 24, boxY + 140, boxW - 48, 14);
  ctx.fillStyle = '#d95b16';
  ctx.fillRect(box2X + 24, boxY + 140, ((boxW - 48) * comm.percent) / 100, 14);

  // Footer strip
  ctx.fillStyle = '#d9381e';
  ctx.font = '700 18px "IBM Plex Mono", monospace';
  const gapStr = gap > 0 ? `BRECHA HYPE: +${gap} PTS` : `BRECHA: ${gap} PTS`;
  const rightMeta = deadline ? deadline.shortLabel.toUpperCase() : `ORIGEN ${dossier.originYear}`;
  ctx.fillText(`${gapStr}  ·  ${rightMeta}`, 68, 558);

  ctx.fillStyle = '#121110';
  ctx.font = '700 18px "IBM Plex Mono", monospace';
  const cta = '¿REAL O HUMO? · ARCHIVOVEREDICTO';
  ctx.fillText(cta, W - 68 - ctx.measureText(cta).width, 558);
}

function drawStoryCard(canvas, dossier, userVote) {
  const ctx = canvas.getContext('2d');
  const W = 1080;
  const H = 1920;
  canvas.width = W;
  canvas.height = H;

  const ev = computeEvidenceScore(dossier.criteria);
  const comm = computeCommunityScore(dossier, userVote);
  const gap = computeGap(ev, comm.percent);
  const status = STATUS_META[dossier.status] || STATUS_META.abierto;
  const stamp = STAMP_COLORS[dossier.status] || STAMP_COLORS.abierto;
  const deadline = formatDeadlineInfo(dossier.deadline);

  // Warm paper canvas
  ctx.fillStyle = '#f3eee2';
  ctx.fillRect(0, 0, W, H);

  // Top classified wire banner
  ctx.fillStyle = '#121110';
  ctx.fillRect(0, 0, W, 130);
  ctx.fillStyle = '#d9381e';
  ctx.fillRect(0, 122, W, 8);

  ctx.fillStyle = '#faf7f0';
  ctx.font = '700 32px "IBM Plex Mono", monospace';
  ctx.fillText('ARCHIVO VEREDICTO', 64, 78);
  ctx.fillStyle = '#f59e0b';
  ctx.textAlign = 'right';
  ctx.fillText(dossier.id, W - 64, 78);
  ctx.textAlign = 'left';

  // Inner editorial frame
  ctx.fillStyle = '#121110';
  ctx.fillRect(68, 198, W - 120, H - 300);
  ctx.fillStyle = '#faf7f0';
  ctx.fillRect(54, 184, W - 120, H - 300);
  ctx.strokeStyle = '#121110';
  ctx.lineWidth = 4;
  ctx.strokeRect(54, 184, W - 120, H - 300);

  // Category & year
  ctx.fillStyle = '#696257';
  ctx.font = '700 26px "IBM Plex Mono", monospace';
  ctx.fillText(`${dossier.category.toUpperCase()}  ·  ${dossier.originYear}`, 106, 260);

  // Large slanted stamp
  ctx.save();
  ctx.font = '700 32px "IBM Plex Mono", monospace';
  const stText = status.label.toUpperCase();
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

  // Giant serif title
  ctx.fillStyle = '#121110';
  ctx.font = '700 72px Georgia, serif';
  const tLines = wrapText(ctx, dossier.title, W - 216, 4);
  let y = 490;
  for (const l of tLines) {
    ctx.fillText(l, 106, y);
    y += 86;
  }

  // Subtitle
  ctx.fillStyle = '#3f3b35';
  ctx.font = '400 34px -apple-system, BlinkMacSystemFont, sans-serif';
  const sLines = wrapText(ctx, dossier.subtitle, W - 216, 3);
  y += 20;
  for (const l of sLines) {
    ctx.fillText(l, 106, y);
    y += 46;
  }

  // Big Evidence Box
  const bY1 = 980;
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(106, bY1, W - 212, 260);
  ctx.strokeStyle = '#121110';
  ctx.lineWidth = 3;
  ctx.strokeRect(106, bY1, W - 212, 260);

  ctx.fillStyle = '#696257';
  ctx.font = '700 26px "IBM Plex Mono", monospace';
  ctx.fillText('ÍNDICE DE EVIDENCIA DOCUMENTAL', 146, bY1 + 58);

  ctx.fillStyle = '#0f7a4a';
  ctx.font = '700 112px "IBM Plex Mono", monospace';
  ctx.fillText(`${ev}%`, 146, bY1 + 178);

  ctx.fillStyle = '#e8e1d2';
  ctx.fillRect(146, bY1 + 206, W - 292, 24);
  ctx.fillStyle = '#0f7a4a';
  ctx.fillRect(146, bY1 + 206, ((W - 292) * ev) / 100, 24);

  // Big Community Box
  const bY2 = 1280;
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(106, bY2, W - 212, 260);
  ctx.strokeStyle = '#121110';
  ctx.lineWidth = 3;
  ctx.strokeRect(106, bY2, W - 212, 260);

  ctx.fillStyle = '#696257';
  ctx.font = '700 26px "IBM Plex Mono", monospace';
  ctx.fillText(`TERMÓMETRO COMUNITARIO (${comm.total} VOTOS)`, 146, bY2 + 58);

  ctx.fillStyle = '#d95b16';
  ctx.font = '700 112px "IBM Plex Mono", monospace';
  ctx.fillText(`${comm.percent}%`, 146, bY2 + 178);

  ctx.fillStyle = '#e8e1d2';
  ctx.fillRect(146, bY2 + 206, W - 292, 24);
  ctx.fillStyle = '#d95b16';
  ctx.fillRect(146, bY2 + 206, ((W - 292) * comm.percent) / 100, 24);

  // Viral callout pill at bottom of poster
  const gapStr = gap > 0 ? `+${gap} PTS DE BRECHA HYPE` : `${gap} PTS DE BRECHA`;
  ctx.fillStyle = '#121110';
  ctx.fillRect(106, 1595, W - 212, 130);
  ctx.fillStyle = '#f59e0b';
  ctx.font = '700 30px "IBM Plex Mono", monospace';
  ctx.fillText(deadline ? `${gapStr} · ${deadline.shortLabel.toUpperCase()}` : gapStr, 146, 1652);
  ctx.fillStyle = '#faf7f0';
  ctx.font = '700 28px -apple-system, BlinkMacSystemFont, sans-serif';
  ctx.fillText('¿Tú qué votas: archivo real o puro humo?', 146, 1698);

  // Bottom bar
  ctx.fillStyle = '#121110';
  ctx.font = '700 26px "IBM Plex Mono", monospace';
  ctx.textAlign = 'center';
  ctx.fillText('ARCHIVO VEREDICTO · DIRECTORIO PÚBLICO DE EXPEDIENTES', W / 2, 1865);
  ctx.textAlign = 'left';
}

export function drawQuizDiploma(canvas, { score, total, rankTitle, rankDesc, emojiStrip }) {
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
  ctx.fillRect(32, 32, 300, 62);

  ctx.fillStyle = '#ffffff';
  ctx.font = '700 20px "IBM Plex Mono", monospace';
  ctx.fillText('RETO: ¿REAL O HUMO?', 58, 70);

  ctx.fillStyle = '#f4efe4';
  ctx.font = '600 18px "IBM Plex Mono", monospace';
  ctx.fillText('ARCHIVO VEREDICTO · CERTIFICADO DE DETECTIVE DE BULOS', 360, 70);

  // Score block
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

  // Visual pips instead of relying on system emoji rendering on canvas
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
  ctx.fillText('¿CONSIGUES SUPERAR MI MARCA? · ARCHIVO VEREDICTO', 72, 548);
}

export function downloadShareCard(canvas, filenameBase) {
  const link = document.createElement('a');
  link.download = `${filenameBase}.png`;
  link.href = canvas.toDataURL('image/png');
  link.click();
}

export function buildSocialShareLinks(dossier, userVote) {
  const ev = computeEvidenceScore(dossier.criteria);
  const comm = computeCommunityScore(dossier, userVote);
  const gap = computeGap(ev, comm.percent);
  const pageUrl = `${window.location.origin}${window.location.pathname}#${dossier.id}`;
  const text = `${dossier.id} · ${dossier.title}\nEvidencia documental: ${ev}% | Comunidad: ${comm.percent}% (${gap > 0 ? '+' + gap : gap} pts brecha).\n¿Tú qué votas: real o humo?`;
  return {
    xUrl: `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(pageUrl)}`,
    waUrl: `https://wa.me/?text=${encodeURIComponent(`${text}\n${pageUrl}`)}`,
    copyText: `${text}\n${pageUrl}`
  };
}
