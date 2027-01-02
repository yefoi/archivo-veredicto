/**
 * TinfoilRadar | Matriz interactiva Evidencia vs. Hype (SVG)
 * Incluye detección de colisiones para etiquetas y colocación limpia de cuadrantes.
 */

import { computeEvidenceScore, computeCommunityScore, getEffectiveHypeMetric, computeGap } from './scoring.js?v=6.4';
import { t, getStatusText } from './i18n.js?v=6.4';

const STATUS_COLORS = {
  confirmada: 'var(--status-confirmada)',
  parcial: 'var(--status-parcial)',
  abierto: 'var(--status-abierto)',
  en_curso: 'var(--status-en-curso)',
  desmentida: 'var(--status-desmentida)'
};

function boxesOverlap(a, b, margin = 3) {
  return !(
    a.x2 + margin < b.x1 ||
    a.x1 - margin > b.x2 ||
    a.y2 + margin < b.y1 ||
    a.y1 - margin > b.y2
  );
}

export function renderMatrixChart(container, dossiers, votes, onSelectDossier, getStatsFn = null) {
  if (!container) return;

  const width = 880;
  const height = 510;
  const pad = { top: 48, right: 42, bottom: 58, left: 68 };
  const plotW = width - pad.left - pad.right;
  const plotH = height - pad.top - pad.bottom;

  const xScale = (val) => pad.left + (val / 100) * plotW;
  const yScale = (val) => pad.top + plotH - (val / 100) * plotH;

  const points = dossiers.map((d) => {
    const ev = computeEvidenceScore(d.criteria);
    const stats = typeof getStatsFn === 'function' ? getStatsFn(d) : computeCommunityScore(d, votes[d.id]);
    const hype = getEffectiveHypeMetric(d, stats);
    const gap = computeGap(ev, hype.value);
    return {
      dossier: d,
      ev,
      comm: hype.value,
      hasQuorum: hype.hasQuorum,
      hypeSource: hype.source,
      totalVotes: stats.total || 0,
      quorumMin: stats.quorumMin || 10,
      gap
    };
  });

  // Sort high-to-low y so top clusters spread cleanly
  points.sort((a, b) => b.comm - a.comm || a.ev - b.ev);

  // Reserved static label bounding boxes (quadrant headers + diagonal label)
  const reservedBoxes = [
    // Top-left quadrant label
    { x1: pad.left + 8, y1: pad.top + 6, x2: pad.left + 215, y2: pad.top + 28 },
    // Top-right quadrant label (placed near center-right so top-right 95% cluster stays clear)
    { x1: xScale(50) + 10, y1: pad.top + 6, x2: xScale(50) + 175, y2: pad.top + 28 },
    // Bottom-left quadrant label (placed just below 50% line so 0%/6% corner stays clear)
    { x1: pad.left + 8, y1: yScale(50) + 8, x2: pad.left + 195, y2: yScale(50) + 30 },
    // Bottom-right quadrant label (placed just below 50% line)
    { x1: xScale(50) + 10, y1: yScale(50) + 8, x2: xScale(50) + 190, y2: yScale(50) + 30 }
  ];

  // 1. Place dots with gentle separation if almost identical
  const placed = [];
  for (const pt of points) {
    let cx = xScale(pt.ev);
    let cy = yScale(pt.comm);
    for (let iter = 0; iter < 6; iter++) {
      let moved = false;
      for (const prev of placed) {
        const dx = cx - prev.cx;
        const dy = cy - prev.cy;
        const dist = Math.hypot(dx, dy);
        if (dist < 15) {
          const angle = dist > 0.1 ? Math.atan2(dy, dx) : (placed.length * 1.1);
          const push = (15 - dist) * 0.65;
          cx += Math.cos(angle) * push;
          cy += Math.sin(angle) * push;
          moved = true;
        }
      }
      if (!moved) break;
    }
    cx = Math.max(pad.left + 10, Math.min(pad.left + plotW - 10, cx));
    cy = Math.max(pad.top + 10, Math.min(pad.top + plotH - 10, cy));
    placed.push({ ...pt, cx, cy });
  }

  // 2. Place text labels greedily with collision avoidance against dots & other labels
  const labelW = 62;
  const labelH = 16;
  const occupied = [
    ...reservedBoxes,
    ...placed.map((p) => ({ x1: p.cx - 10, y1: p.cy - 10, x2: p.cx + 10, y2: p.cy + 10 }))
  ];

  for (const p of placed) {
    const preferLeft = p.ev > 68;
    const candidates = preferLeft
      ? [
          { dx: -14, dy: 4, anchor: 'end' },
          { dx: -14, dy: -14, anchor: 'end' },
          { dx: -14, dy: 20, anchor: 'end' },
          { dx: -36, dy: -22, anchor: 'end' },
          { dx: -36, dy: 28, anchor: 'end' },
          { dx: -36, dy: 4, anchor: 'end' },
          { dx: -82, dy: -18, anchor: 'end' },
          { dx: -82, dy: 4, anchor: 'end' },
          { dx: -82, dy: 24, anchor: 'end' },
          { dx: -82, dy: 42, anchor: 'end' },
          { dx: -18, dy: 40, anchor: 'end' },
          { dx: -18, dy: -32, anchor: 'end' },
          { dx: 14, dy: 4, anchor: 'start' }
        ]
      : [
          { dx: 14, dy: 4, anchor: 'start' },
          { dx: 14, dy: -14, anchor: 'start' },
          { dx: 14, dy: 20, anchor: 'start' },
          { dx: -14, dy: 4, anchor: 'end' },
          { dx: 14, dy: -28, anchor: 'start' },
          { dx: 14, dy: 34, anchor: 'start' },
          { dx: -14, dy: -16, anchor: 'end' },
          { dx: -14, dy: 22, anchor: 'end' }
        ];

    let chosen = null;
    for (const c of candidates) {
      const lx = p.cx + c.dx;
      const ly = p.cy + c.dy;
      const x1 = c.anchor === 'end' ? lx - labelW : lx;
      const x2 = c.anchor === 'end' ? lx : lx + labelW;
      const y1 = ly - labelH + 3;
      const y2 = ly + 3;

      if (x1 < pad.left + 4 || x2 > pad.left + plotW - 4 || y1 < pad.top + 4 || y2 > pad.top + plotH - 4) {
        continue;
      }

      const box = { x1, y1, x2, y2 };
      const collides = occupied.some((occ) => boxesOverlap(box, occ, 4));
      if (!collides) {
        chosen = { lx, ly, anchor: c.anchor, box };
        break;
      }
    }

    if (!chosen) {
      const anchor = preferLeft ? 'end' : 'start';
      const lx = Math.max(pad.left + 56, Math.min(pad.left + plotW - 56, p.cx + (preferLeft ? -12 : 12)));
      const ly = Math.max(pad.top + 18, Math.min(pad.top + plotH - 8, p.cy + 4));
      chosen = {
        lx,
        ly,
        anchor,
        box: {
          x1: anchor === 'end' ? lx - labelW : lx,
          y1: ly - labelH + 2,
          x2: anchor === 'end' ? lx : lx + labelW,
          y2: ly + 2
        }
      };
    }

    occupied.push(chosen.box);
    p.lx = chosen.lx;
    p.ly = chosen.ly;
    p.anchor = chosen.anchor;
    p.needsLeader = Math.hypot(chosen.lx - p.cx, chosen.ly - 4 - p.cy) > 18;
  }

  const ticks = [0, 25, 50, 75, 100];
  const diagAngleDeg = -(Math.atan2(plotH, plotW) * 180) / Math.PI;
  const diagLabelX = xScale(48);
  const diagLabelY = yScale(48) - 8;

  const svgMarkup = `
    <div class="matrix-stage">
      <svg
        class="matrix-svg"
        viewBox="0 0 ${width} ${height}"
        role="img"
        aria-label="Gráfico de dispersión comparando Índice de Evidencia frente a Termómetro Comunitario"
      >
        <!-- Quadrant subtle shading -->
        <rect x="${pad.left}" y="${pad.top}" width="${plotW / 2}" height="${plotH / 2}" class="matrix-quad matrix-quad--hype" />
        <rect x="${pad.left + plotW / 2}" y="${pad.top}" width="${plotW / 2}" height="${plotH / 2}" class="matrix-quad matrix-quad--truth" />
        <rect x="${pad.left}" y="${pad.top + plotH / 2}" width="${plotW / 2}" height="${plotH / 2}" class="matrix-quad matrix-quad--noise" />
        <rect x="${pad.left + plotW / 2}" y="${pad.top + plotH / 2}" width="${plotW / 2}" height="${plotH / 2}" class="matrix-quad matrix-quad--under" />

        <!-- Reference diagonal: Evidencia == Comunidad -->
        <line
          x1="${xScale(0)}" y1="${yScale(0)}"
          x2="${xScale(100)}" y2="${yScale(100)}"
          class="matrix-diagonal"
        />
        <text
          x="${diagLabelX}"
          y="${diagLabelY}"
          class="matrix-diag-label"
          text-anchor="middle"
          transform="rotate(${diagAngleDeg.toFixed(1)}, ${diagLabelX}, ${diagLabelY})"
        >
          ${t('matrixDiagLabel')}
        </text>

        <!-- Median crosshairs -->
        <line x1="${xScale(50)}" y1="${pad.top}" x2="${xScale(50)}" y2="${pad.top + plotH}" class="matrix-median" />
        <line x1="${pad.left}" y1="${yScale(50)}" x2="${pad.left + plotW}" y2="${yScale(50)}" class="matrix-median" />

        <!-- Outer plot border -->
        <rect x="${pad.left}" y="${pad.top}" width="${plotW}" height="${plotH}" class="matrix-frame" />

        <!-- Quadrant Labels (positioned clear of corner data clusters) -->
        <text x="${pad.left + 12}" y="${pad.top + 20}" class="matrix-quad-title">${t('matrixQuadTL')}</text>
        <text x="${xScale(50) + 12}" y="${pad.top + 20}" class="matrix-quad-title">${t('matrixQuadTR')}</text>
        <text x="${pad.left + 12}" y="${yScale(50) + 20}" class="matrix-quad-title">${t('matrixQuadBL')}</text>
        <text x="${xScale(50) + 12}" y="${yScale(50) + 20}" class="matrix-quad-title">${t('matrixQuadBR')}</text>

        <!-- Ticks X -->
        ${ticks
          .map(
            (t) => `
          <g transform="translate(${xScale(t)}, ${pad.top + plotH})">
            <line y2="6" class="matrix-tick" />
            <text y="22" text-anchor="middle" class="matrix-axis-tick">${t}%</text>
          </g>
        `
          )
          .join('')}

        <!-- Ticks Y -->
        ${ticks
          .map(
            (t) => `
          <g transform="translate(${pad.left}, ${yScale(t)})">
            <line x2="-6" class="matrix-tick" />
            <text x="-12" dy="4" text-anchor="end" class="matrix-axis-tick">${t}%</text>
          </g>
        `
          )
          .join('')}

        <!-- Axis Titles -->
        <text x="${pad.left + plotW / 2}" y="${height - 12}" text-anchor="middle" class="matrix-axis-label">
          ${t('matrixXAxis')}
        </text>
        <text
          x="18"
          y="${pad.top + plotH / 2}"
          text-anchor="middle"
          transform="rotate(-90, 18, ${pad.top + plotH / 2})"
          class="matrix-axis-label"
        >
          ${t('matrixYAxis')}
        </text>

        <!-- Data points -->
        ${placed
          .map((p) => {
            const color = STATUS_COLORS[p.dossier.status] || 'var(--ink-primary)';
            const isHighlighted = p.dossier.id === 'EXP-013' || p.dossier.id === 'EXP-014' || p.dossier.id === 'EXP-001';
            const leaderEndX = p.anchor === 'end' ? p.lx + 3 : p.lx - 3;
            const leaderEndY = p.ly - 3;
            return `
              <g
                class="matrix-point"
                data-dossier-id="${p.dossier.id}"
                tabindex="0"
                role="button"
                aria-label="${p.dossier.id} ${p.dossier.title}: Evidencia ${p.ev} por ciento, Comunidad ${p.comm} por ciento"
              >
                ${
                  p.needsLeader
                    ? `<line x1="${p.cx}" y1="${p.cy}" x2="${leaderEndX}" y2="${leaderEndY}" stroke="var(--rule-strong)" stroke-width="0.9" />`
                    : ''
                }
                <circle cx="${p.cx}" cy="${p.cy}" r="${isHighlighted ? 8.5 : 7}" fill="${color}" class="matrix-dot" />
                <text x="${p.lx}" y="${p.ly}" text-anchor="${p.anchor}" class="matrix-dot-code">
                  ${p.dossier.id}
                </text>
              </g>
            `;
          })
          .join('')}
      </svg>

      <div class="matrix-tooltip" id="matrix-tooltip" hidden aria-live="polite"></div>
    </div>
  `;

  container.innerHTML = svgMarkup;

  const tooltip = container.querySelector('#matrix-tooltip');
  const stage = container.querySelector('.matrix-stage');
  const pointEls = container.querySelectorAll('.matrix-point');

  const byId = new Map(placed.map((p) => [p.dossier.id, p]));

  function showTooltip(pt, event) {
    const statusShort = getStatusText(pt.dossier.status, true);
    const gapSign = pt.gap > 0 ? `+${pt.gap}` : `${pt.gap}`;
    const yLabel = pt.hasQuorum
      ? `${t('hpLabelShort')}: <strong>${pt.comm}% (${pt.totalVotes})</strong>`
      : `${t('buzzLabelShort')}: <strong>${pt.comm}/100</strong> (${pt.totalVotes}/${pt.quorumMin}v)`;

    tooltip.innerHTML = `
      <div class="matrix-tooltip__meta">
        <span>${pt.dossier.id}</span>
        <span>${statusShort}</span>
      </div>
      <div class="matrix-tooltip__title">${pt.dossier.title}</div>
      <div class="matrix-tooltip__scores">
        <span>${t('evLabelShort')}: <strong>${pt.ev}/100</strong></span>
        <span>${yLabel}</span>
      </div>
      <div class="matrix-tooltip__gap">Δ ${gapSign} pts · ${pt.hasQuorum ? t('matrixSourceCommunity') : t('matrixSourceBuzz')}</div>
    `;
    tooltip.hidden = false;

    const rect = stage.getBoundingClientRect();
    let left = 20;
    let top = 20;
    if (event && event.clientX) {
      left = event.clientX - rect.left + 16;
      top = event.clientY - rect.top - 12;
      if (left + 260 > rect.width) left = Math.max(12, event.clientX - rect.left - 275);
      if (top + 140 > rect.height) top = Math.max(12, rect.height - 150);
    }
    tooltip.style.left = `${left}px`;
    tooltip.style.top = `${top}px`;
  }

  function hideTooltip() {
    tooltip.hidden = true;
  }

  pointEls.forEach((el) => {
    const id = el.dataset.dossierId;
    const pt = byId.get(id);
    if (!pt) return;

    el.addEventListener('mouseenter', (e) => showTooltip(pt, e));
    el.addEventListener('mousemove', (e) => showTooltip(pt, e));
    el.addEventListener('mouseleave', hideTooltip);
    el.addEventListener('focus', (e) => showTooltip(pt, e));
    el.addEventListener('blur', hideTooltip);
    el.addEventListener('click', () => onSelectDossier(id));
    el.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        onSelectDossier(id);
      }
    });
  });
}
