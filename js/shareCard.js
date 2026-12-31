/**
 * Archivo Veredicto — Generador de tarjetas compartibles en PNG (1200x630)
 * Permite exportar cualquier expediente como pieza visual para X / Reddit / Telegram.
 */

import { STATUS_META } from '../data/dossiers.js';
import { computeEvidenceScore, computeCommunityScore, computeGap, formatDeadlineInfo } from './scoring.js';

const STAMP_COLORS = {
  confirmada: { fg: '#1a6642', bg: '#e4f1ea' },
  parcial: { fg: '#965712', bg: '#f9eedc' },
  abierto: { fg: '#295578', bg: '#e6eff6' },
  en_curso: { fg: '#b34227', bg: '#f9e9e4' },
  desmentida: { fg: '#8f262a', bg: '#f6e4e5' }
};

function wrapText(ctx, text, maxWidth, maxLines) {
  const words = text.split(/\s+/);
  const lines = [];
  let current = '';

  for (const word of words) {
    const test = current ? `${current} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && current) {
      lines.push(current);
      current = word;
      if (lines.length === maxLines - 1) break;
    } else {
      current = test;
    }
  }
  if (current) {
    let finalLine = current;
    if (lines.length === maxLines - 1 && words.join(' ').length > [...lines, current].join(' ').length) {
      finalLine = finalLine.replace(/[.,;:\s]*$/, '') + '…';
    }
    lines.push(finalLine);
  }
  return lines;
}

export function drawShareCard(canvas, dossier, userVote) {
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

  // Archival paper base
  ctx.fillStyle = '#f5f1e8';
  ctx.fillRect(0, 0, W, H);

  // Inner card panel
  ctx.fillStyle = '#fbf9f4';
  ctx.fillRect(34, 34, W - 68, H - 68);

  // Double archival border
  ctx.strokeStyle = 'rgba(24, 22, 19, 0.25)';
  ctx.lineWidth = 2;
  ctx.strokeRect(34, 34, W - 68, H - 68);
  ctx.strokeStyle = 'rgba(24, 22, 19, 0.1)';
  ctx.lineWidth = 1;
  ctx.strokeRect(42, 42, W - 84, H - 84);

  // Header strip
  ctx.fillStyle = '#6f685e';
  ctx.font = '600 18px "IBM Plex Mono", monospace';
  ctx.fillText(`ARCHIVO VEREDICTO  ·  ${dossier.id}  ·  ${dossier.category.toUpperCase()}`, 72, 92);

  // Status Stamp (top right)
  ctx.font = '700 18px "IBM Plex Mono", monospace';
  const stampText = status.label.toUpperCase();
  const stampW = ctx.measureText(stampText).width + 34;
  const stampX = W - 72 - stampW;
  ctx.fillStyle = stamp.bg;
  ctx.fillRect(stampX, 64, stampW, 40);
  ctx.strokeStyle = stamp.fg;
  ctx.lineWidth = 2;
  ctx.strokeRect(stampX, 64, stampW, 40);
  ctx.fillStyle = stamp.fg;
  ctx.fillText(stampText, stampX + 17, 90);

  // Divider
  ctx.strokeStyle = 'rgba(24, 22, 19, 0.14)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(72, 120);
  ctx.lineTo(W - 72, 120);
  ctx.stroke();

  // Dossier Title
  ctx.fillStyle = '#181613';
  ctx.font = '700 44px Georgia, serif';
  const titleLines = wrapText(ctx, dossier.title, W - 144, 2);
  let y = 182;
  for (const line of titleLines) {
    ctx.fillText(line, 72, y);
    y += 54;
  }

  // Subtitle
  ctx.fillStyle = '#4a453e';
  ctx.font = '400 22px -apple-system, BlinkMacSystemFont, sans-serif';
  const subLines = wrapText(ctx, dossier.subtitle, W - 144, 2);
  y += 6;
  for (const line of subLines) {
    ctx.fillText(line, 72, y);
    y += 32;
  }

  // Dual Score Block
  const boxY = 352;
  const boxH = 166;
  const boxW = (W - 144 - 28) / 2;

  // Box 1: Evidence Index
  ctx.fillStyle = '#f2ede3';
  ctx.fillRect(72, boxY, boxW, boxH);
  ctx.strokeStyle = 'rgba(24, 22, 19, 0.12)';
  ctx.strokeRect(72, boxY, boxW, boxH);

  ctx.fillStyle = '#6f685e';
  ctx.font = '600 16px "IBM Plex Mono", monospace';
  ctx.fillText('ÍNDICE DE EVIDENCIA DOCUMENTAL', 98, boxY + 38);

  ctx.fillStyle = '#1f4f46';
  ctx.font = '700 60px "IBM Plex Mono", monospace';
  ctx.fillText(`${ev}%`, 98, boxY + 108);

  // Bar 1
  ctx.fillStyle = 'rgba(24, 22, 19, 0.1)';
  ctx.fillRect(98, boxY + 130, boxW - 52, 12);
  ctx.fillStyle = '#1f4f46';
  ctx.fillRect(98, boxY + 130, ((boxW - 52) * ev) / 100, 12);

  // Box 2: Community Thermometer
  const box2X = 72 + boxW + 28;
  ctx.fillStyle = '#f2ede3';
  ctx.fillRect(box2X, boxY, boxW, boxH);
  ctx.strokeStyle = 'rgba(24, 22, 19, 0.12)';
  ctx.strokeRect(box2X, boxY, boxW, boxH);

  ctx.fillStyle = '#6f685e';
  ctx.font = '600 16px "IBM Plex Mono", monospace';
  ctx.fillText(`TERMÓMETRO COMUNITARIO (${comm.total} VOTOS)`, box2X + 26, boxY + 38);

  ctx.fillStyle = '#b86620';
  ctx.font = '700 60px "IBM Plex Mono", monospace';
  ctx.fillText(`${comm.percent}%`, box2X + 26, boxY + 108);

  // Bar 2
  ctx.fillStyle = 'rgba(24, 22, 19, 0.1)';
  ctx.fillRect(box2X + 26, boxY + 130, boxW - 52, 12);
  ctx.fillStyle = '#b86620';
  ctx.fillRect(box2X + 26, boxY + 130, ((boxW - 52) * comm.percent) / 100, 12);

  // Footer Metadata
  ctx.fillStyle = '#6f685e';
  ctx.font = '500 17px "IBM Plex Mono", monospace';
  const gapStr = gap > 0 ? `+${gap} pts de brecha hype` : `${gap} pts de brecha`;
  const rightMeta = deadline ? deadline.shortLabel : `Origen: ${dossier.originYear}`;
  ctx.fillText(`${gapStr}  ·  ${rightMeta}`, 72, 562);

  ctx.fillStyle = '#181613';
  ctx.font = '600 17px "IBM Plex Mono", monospace';
  const brandFoot = 'archivoveredicto · directorio público de expedientes';
  const bw = ctx.measureText(brandFoot).width;
  ctx.fillText(brandFoot, W - 72 - bw, 562);
}

export function downloadShareCard(canvas, dossierId) {
  const link = document.createElement('a');
  link.download = `${dossierId.toLowerCase()}-archivo-veredicto.png`;
  link.href = canvas.toDataURL('image/png');
  link.click();
}
