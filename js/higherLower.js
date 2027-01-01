/**
 * TinfoilRadar | Minijuego infinito «¿Cuál tiene más pruebas?» (Higher or Lower documental)
 * Compara Expediente A (puntuación visible) frente a Expediente B (puntuación oculta).
 * Guarda récord personal en localStorage (`av_hol_best_v1`).
 */

import { computeEvidenceScore } from './scoring.js?v=4.3';
import { t, getStatusText, getCategoryLabel } from './i18n.js?v=4.3';

const BEST_STORAGE_KEY = 'av_hol_best_v1';

function escapeHtml(str) {
  return String(str ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function getBestStreak() {
  try {
    return Math.max(0, Number(localStorage.getItem(BEST_STORAGE_KEY) || 0) || 0);
  } catch {
    return 0;
  }
}

function saveBestStreak(n) {
  try {
    const cur = getBestStreak();
    if (n > cur) localStorage.setItem(BEST_STORAGE_KEY, String(n));
  } catch {
    // ignore
  }
}

export function createHigherLowerController(container, { getDossiers, onOpenDossier, onToast }) {
  let leftId = null;
  let rightId = null;
  let usedIds = new Set();
  let streak = 0;
  let best = getBestStreak();
  let phase = 'playing'; // 'playing' | 'revealed' | 'gameover'
  let lastCorrect = false;
  let history = [];

  function pickNextOpponent(baseId, all) {
    const base = all.find((d) => d.id === baseId);
    const baseEv = base ? computeEvidenceScore(base.criteria) : -1;

    let candidates = all.filter(
      (d) => d.id !== baseId && !usedIds.has(d.id) && computeEvidenceScore(d.criteria) !== baseEv
    );
    if (candidates.length === 0) {
      usedIds = new Set([baseId]);
      candidates = all.filter((d) => d.id !== baseId && computeEvidenceScore(d.criteria) !== baseEv);
    }
    return candidates[Math.floor(Math.random() * candidates.length)] || all[0];
  }

  function startNewGame() {
    const all = getDossiers();
    if (all.length < 2) return;
    streak = 0;
    history = [];
    phase = 'playing';
    lastCorrect = false;
    const first = all[Math.floor(Math.random() * all.length)];
    usedIds = new Set([first.id]);
    const second = pickNextOpponent(first.id, all);
    usedIds.add(second.id);
    leftId = first.id;
    rightId = second.id;
    render();
  }

  function render() {
    if (!container) return;
    const all = getDossiers();
    if (all.length < 2) return;

    if (!leftId || !rightId) {
      startNewGame();
      return;
    }

    const dLeft = all.find((d) => d.id === leftId) || all[0];
    const dRight = all.find((d) => d.id === rightId) || all[1];
    const evLeft = computeEvidenceScore(dLeft.criteria);
    const evRight = computeEvidenceScore(dRight.criteria);

    if (phase === 'gameover') {
      const strip = history.map((ok) => (ok ? '🟩' : '🟥')).join('');
      const shareText = `TinfoilRadar · ${t('holModeTab')}\n${t('holStreakLabel')}: ${streak} (${t('holBestLabel')}: ${best})\n${strip}\n${window.location.origin}/`;

      container.innerHTML = `
        <div class="hol-shell">
          <article class="quiz-card">
            <div class="quiz-card__kicker">${escapeHtml(t('holGameOverKicker'))}</div>
            <div style="display:flex; justify-content:space-between; align-items:baseline; gap:14px; flex-wrap:wrap;">
              <div>
                <h3 class="quiz-card__prompt">${escapeHtml(t('holFinalTitle', { n: streak }))}</h3>
                <p class="quiz-card__clue">${escapeHtml(dRight.id)}: ${escapeHtml(dRight.title)} (${evRight}% ${escapeHtml(t('evLabelShort'))}) vs. ${escapeHtml(dLeft.id)} (${evLeft}%)</p>
              </div>
              <div class="quiz-score-big" style="color:var(--accent);">${streak}</div>
            </div>
            <div class="hol-best-row">
              <span>${escapeHtml(t('holBestLabel'))}: <strong>${best}</strong></span>
              <span class="dossier-code">${strip}</span>
            </div>
            <div class="share-actions-row">
              <button type="button" class="btn btn--accent" id="hol-restart-btn">${escapeHtml(t('holPlayAgain'))}</button>
              <button type="button" class="btn btn--primary" id="hol-copy-btn">${escapeHtml(t('holCopyStreak'))}</button>
              <button type="button" class="btn btn--subtle" id="hol-open-last">${escapeHtml(t('spotlightOpen'))} (${escapeHtml(dRight.id)})</button>
            </div>
          </article>
        </div>
      `;

      container.querySelector('#hol-restart-btn')?.addEventListener('click', startNewGame);
      container.querySelector('#hol-open-last')?.addEventListener('click', () => onOpenDossier && onOpenDossier(dRight.id));
      container.querySelector('#hol-copy-btn')?.addEventListener('click', async () => {
        try {
          await navigator.clipboard.writeText(shareText);
          if (onToast) onToast(t('holCopiedToast'));
        } catch {
          if (onToast) onToast(t('holCopiedToast'));
        }
      });
      return;
    }

    container.innerHTML = `
      <div class="hol-shell">
        <div class="quiz-header">
          <span>${escapeHtml(t('holPrompt'))}</span>
          <div class="hol-counters">
            <span>${escapeHtml(t('holStreakLabel'))}: <strong>${streak}</strong></span>
            <span>·</span>
            <span>${escapeHtml(t('holBestLabel'))}: <strong>${best}</strong></span>
          </div>
        </div>

        <div class="hol-stage">
          <article class="hol-card hol-card--known">
            <div class="hol-card__top">
              <span class="dossier-code">${escapeHtml(dLeft.id)} · ${escapeHtml(String(dLeft.originYear))}</span>
              <span class="stamp stamp--${escapeHtml(dLeft.status)}">${escapeHtml(getStatusText(dLeft.status, true))}</span>
            </div>
            <h3 class="hol-card__title">${escapeHtml(dLeft.title)}</h3>
            <p class="hol-card__sub">${escapeHtml(dLeft.subtitle)}</p>
            <div class="hol-card__cat">${escapeHtml(getCategoryLabel(dLeft.category))}</div>
            <div class="hol-score-reveal">
              <span class="hol-score-label">${escapeHtml(t('evMeterTitle'))}</span>
              <strong class="hol-score-num">${evLeft}%</strong>
            </div>
          </article>

          <div class="hol-vs">VS</div>

          <article class="hol-card ${phase === 'revealed' ? (lastCorrect ? 'hol-card--hit' : 'hol-card--miss') : 'hol-card--mystery'}">
            <div class="hol-card__top">
              <span class="dossier-code">${escapeHtml(dRight.id)} · ${escapeHtml(String(dRight.originYear))}</span>
              ${
                phase === 'revealed'
                  ? `<span class="stamp stamp--${escapeHtml(dRight.status)} stamp--slam">${escapeHtml(getStatusText(dRight.status, true))}</span>`
                  : `<span class="dossier-code">??? %</span>`
              }
            </div>
            <h3 class="hol-card__title">${escapeHtml(dRight.title)}</h3>
            <p class="hol-card__sub">${escapeHtml(dRight.subtitle)}</p>
            <div class="hol-card__cat">${escapeHtml(getCategoryLabel(dRight.category))}</div>

            ${
              phase === 'playing'
                ? `
              <div class="hol-actions">
                <button type="button" class="quiz-choice quiz-choice--real" data-hol-guess="higher">▲ ${escapeHtml(t('holHigherBtn'))}</button>
                <button type="button" class="quiz-choice quiz-choice--humo" data-hol-guess="lower">▼ ${escapeHtml(t('holLowerBtn'))}</button>
              </div>
            `
                : `
              <div class="hol-score-reveal">
                <span class="hol-score-label">${escapeHtml(t('quizHit'))} · ${escapeHtml(t('evMeterTitle'))}</span>
                <strong class="hol-score-num" style="color:var(--status-confirmada);">${evRight}%</strong>
              </div>
              <div class="hol-next-row">
                <button type="button" class="btn btn--accent" id="hol-next-btn">${escapeHtml(t('holNextBtn'))}</button>
                <button type="button" class="btn btn--subtle btn--sm" id="hol-inspect-btn">${escapeHtml(t('spotlightOpen'))}</button>
              </div>
            `
            }
          </article>
        </div>
      </div>
    `;

    if (phase === 'playing') {
      container.querySelectorAll('[data-hol-guess]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const guessHigher = btn.dataset.holGuess === 'higher';
          const isHigher = evRight > evLeft;
          const correct = guessHigher === isHigher;
          lastCorrect = correct;
          history.push(correct);
          if (correct) {
            streak += 1;
            if (streak > best) {
              best = streak;
              saveBestStreak(best);
            }
            phase = 'revealed';
          } else {
            phase = 'gameover';
          }
          render();
        });
      });
    } else if (phase === 'revealed') {
      container.querySelector('#hol-next-btn')?.addEventListener('click', () => {
        leftId = dRight.id;
        const next = pickNextOpponent(leftId, all);
        usedIds.add(next.id);
        rightId = next.id;
        phase = 'playing';
        render();
      });
      container.querySelector('#hol-inspect-btn')?.addEventListener('click', () => {
        if (onOpenDossier) onOpenDossier(dRight.id);
      });
    }
  }

  return { render, restart: startNewGame };
}
