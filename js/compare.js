/**
 * TinfoilRadar | Comparador cara a cara (A vs. B) con exportación PNG 1200x630
 * Permite enfrentar dos expedientes criterio a criterio y descargar tarjeta duel PNG.
 */

import { CRITERIA_META, computeEvidenceScore } from './scoring.js?v=5.3';
import { drawCompareCard, downloadShareCard } from './shareCard.js?v=5.3';
import { t, getStatusText, getCategoryLabel, getCriteriaText } from './i18n.js?v=5.3';

const COMPARE_PRESETS = [
  { idA: 'EXP-001', idB: 'EXP-013', label: 'MKUltra vs. Trantaloids' },
  { idA: 'EXP-011', idB: 'EXP-025', label: 'USS Nimitz vs. Wow!' },
  { idA: 'EXP-002', idB: 'EXP-024', label: 'PRISM vs. Dead Internet' },
  { idA: 'EXP-003', idB: 'EXP-017', label: 'Northwoods vs. Blue Beam' }
];

function escapeHtml(str) {
  return String(str ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

export function createCompareController(container, { getDossiers, onOpenDossier, onToast }) {
  let idA = 'EXP-001';
  let idB = 'EXP-013';

  function render() {
    if (!container) return;
    const all = getDossiers();
    if (all.length < 2) return;

    const dA = all.find((d) => d.id === idA) || all[0];
    let dB = all.find((d) => d.id === idB) || all[1];
    if (dB.id === dA.id) dB = all.find((d) => d.id !== dA.id) || all[0];
    idA = dA.id;
    idB = dB.id;

    const evA = computeEvidenceScore(dA.criteria);
    const evB = computeEvidenceScore(dB.criteria);
    const diff = evA - evB;
    const optionsHtml = (selectedId) =>
      all
        .map(
          (d) =>
            `<option value="${escapeHtml(d.id)}" ${d.id === selectedId ? 'selected' : ''}>${escapeHtml(d.id)} · ${escapeHtml(d.title.slice(0, 56))}</option>`
        )
        .join('');

    container.innerHTML = `
      <div class="compare-shell">
        <div class="compare-presets">
          <span class="compare-presets__label">${escapeHtml(t('cmpPresetsLabel'))}</span>
          ${COMPARE_PRESETS.map(
            (p) =>
              `<button type="button" class="btn btn--subtle btn--sm" data-cmp-a="${p.idA}" data-cmp-b="${p.idB}">${escapeHtml(p.label)}</button>`
          ).join('')}
        </div>

        <div class="compare-pickers">
          <label class="field-label">
            <span>${escapeHtml(t('cmpSelectA'))}</span>
            <select class="field-select" id="cmp-select-a">${optionsHtml(idA)}</select>
          </label>
          <button type="button" class="btn btn--subtle btn--sm compare-swap-btn" id="cmp-swap-btn" title="A ⇄ B">⇄</button>
          <label class="field-label">
            <span>${escapeHtml(t('cmpSelectB'))}</span>
            <select class="field-select" id="cmp-select-b">${optionsHtml(idB)}</select>
          </label>
        </div>

        <div class="compare-duel-grid">
          <article class="compare-side-card">
            <div class="compare-side-card__top">
              <span class="dossier-code">${escapeHtml(dA.id)} · ${escapeHtml(String(dA.originYear))}</span>
              <span class="stamp stamp--${escapeHtml(dA.status)}">${escapeHtml(getStatusText(dA.status, true))}</span>
            </div>
            <h3>${escapeHtml(dA.title)}</h3>
            <p class="compare-side-card__sub">${escapeHtml(dA.subtitle)}</p>
            <div class="compare-big-score ${evA >= evB ? 'is-higher' : ''}">${evA}%</div>
            <div class="meter__track"><div class="meter__fill meter__fill--evidence" style="width:${evA}%"></div></div>
            <div class="compare-side-card__meta">
              <span>${escapeHtml(getCategoryLabel(dA.category))}</span>
              <button type="button" class="btn btn--subtle btn--sm" data-cmp-open="${escapeHtml(dA.id)}">${escapeHtml(t('spotlightOpen'))}</button>
            </div>
          </article>

          <div class="compare-vs-badge">
            <span>VS</span>
            <strong>${diff === 0 ? '0 PTS' : `${diff > 0 ? '+' : ''}${diff} PTS`}</strong>
          </div>

          <article class="compare-side-card">
            <div class="compare-side-card__top">
              <span class="dossier-code">${escapeHtml(dB.id)} · ${escapeHtml(String(dB.originYear))}</span>
              <span class="stamp stamp--${escapeHtml(dB.status)}">${escapeHtml(getStatusText(dB.status, true))}</span>
            </div>
            <h3>${escapeHtml(dB.title)}</h3>
            <p class="compare-side-card__sub">${escapeHtml(dB.subtitle)}</p>
            <div class="compare-big-score ${evB >= evA ? 'is-higher' : ''}">${evB}%</div>
            <div class="meter__track"><div class="meter__fill meter__fill--evidence" style="width:${evB}%"></div></div>
            <div class="compare-side-card__meta">
              <span>${escapeHtml(getCategoryLabel(dB.category))}</span>
              <button type="button" class="btn btn--subtle btn--sm" data-cmp-open="${escapeHtml(dB.id)}">${escapeHtml(t('spotlightOpen'))}</button>
            </div>
          </article>
        </div>

        <div class="compare-table-box">
          <h4 class="detail-block__title">${escapeHtml(t('cmpCriteriaTitle'))}</h4>
          <div class="compare-rows">
            ${CRITERIA_META.map((c) => {
              const pA = dA.criteria?.[c.key] ?? 0;
              const pB = dB.criteria?.[c.key] ?? 0;
              const cText = getCriteriaText(c.key);
              return `
                <div class="compare-crit-row">
                  <div class="compare-crit-val ${pA > pB ? 'is-win' : ''}">${pA}/${c.max}</div>
                  <div class="compare-crit-bars">
                    <div class="compare-crit-label">${escapeHtml(cText.label)}</div>
                    <div class="compare-crit-split">
                      <div class="compare-bar-left"><span style="width:${Math.round((pA / c.max) * 100)}%"></span></div>
                      <div class="compare-bar-right"><span style="width:${Math.round((pB / c.max) * 100)}%"></span></div>
                    </div>
                  </div>
                  <div class="compare-crit-val compare-crit-val--right ${pB > pA ? 'is-win' : ''}">${pB}/${c.max}</div>
                </div>
              `;
            }).join('')}
          </div>
        </div>

        <div class="compare-export-box">
          <div class="compare-export-head">
            <h4 class="detail-block__title" style="margin:0;">${escapeHtml(t('cmpExportTitle'))}</h4>
            <button type="button" class="btn btn--accent btn--sm" id="cmp-download-png">${escapeHtml(t('cmpDownloadPng'))}</button>
          </div>
          <canvas id="cmp-share-canvas" class="share-canvas-preview" style="max-height:280px;" aria-label="A vs B comparison PNG"></canvas>
        </div>
      </div>
    `;

    const canvas = container.querySelector('#cmp-share-canvas');
    if (canvas) {
      drawCompareCard(canvas, dA, dB);
    }

    container.querySelector('#cmp-select-a')?.addEventListener('change', (e) => {
      idA = e.target.value;
      render();
    });
    container.querySelector('#cmp-select-b')?.addEventListener('change', (e) => {
      idB = e.target.value;
      render();
    });
    container.querySelector('#cmp-swap-btn')?.addEventListener('click', () => {
      [idA, idB] = [idB, idA];
      render();
    });
    container.querySelectorAll('[data-cmp-a]').forEach((btn) => {
      btn.addEventListener('click', () => {
        idA = btn.dataset.cmpA;
        idB = btn.dataset.cmpB;
        render();
      });
    });
    container.querySelectorAll('[data-cmp-open]').forEach((btn) => {
      btn.addEventListener('click', () => onOpenDossier && onOpenDossier(btn.dataset.cmpOpen));
    });
    container.querySelector('#cmp-download-png')?.addEventListener('click', () => {
      if (canvas) {
        downloadShareCard(canvas, `duelo-${dA.id.toLowerCase()}-vs-${dB.id.toLowerCase()}-tinfoilradar`);
        if (onToast) onToast(`PNG ${dA.id} vs. ${dB.id}`);
      }
    });
  }

  return { render };
}
