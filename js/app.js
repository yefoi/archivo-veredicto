/**
 * Archivo Veredicto — Controlador principal de la aplicación
 */

import { DOSSIERS, STATUS_META, CATEGORIES } from '../data/dossiers.js';
import { SOURCES, getSourceById, computeSourceAccuracy } from '../data/sources.js';
import {
  CRITERIA_META,
  computeEvidenceScore,
  computeCommunityScore,
  computeGap,
  formatDeadlineInfo,
  getQuadrantLabel
} from './scoring.js';
import {
  getVotes,
  setVote,
  getCustomNotes,
  addCommunityNote,
  getCustomDossiers,
  saveCustomDossier,
  getSavedTheme,
  saveTheme,
  getSubscribedEmail,
  saveSubscribedEmail
} from './storage.js';
import { renderMatrixChart } from './matrix.js';
import { drawShareCard, downloadShareCard } from './shareCard.js';

const state = {
  view: 'directorio', // directorio | matriz | fuentes | metodologia
  search: '',
  status: 'all',
  category: 'all',
  sort: 'featured',
  votes: getVotes(),
  customNotes: getCustomNotes(),
  customDossiers: getCustomDossiers(),
  activeDossierId: null
};

const els = {
  ledgerTotal: document.getElementById('ledger-total'),
  ledgerConfirmed: document.getElementById('ledger-confirmed'),
  ledgerPending: document.getElementById('ledger-pending'),
  searchInput: document.getElementById('search-input'),
  categorySelect: document.getElementById('category-select'),
  sortSelect: document.getElementById('sort-select'),
  statusPills: document.getElementById('status-pills'),
  resultsCount: document.getElementById('results-count'),
  resetFiltersBtn: document.getElementById('reset-filters-btn'),
  dossierGrid: document.getElementById('dossier-grid'),
  matrixContainer: document.getElementById('matrix-container'),
  gapsHighlights: document.getElementById('gaps-highlights'),
  sourcesList: document.getElementById('sources-list'),
  navTabs: document.querySelectorAll('.nav-tab'),
  views: {
    directorio: document.getElementById('view-directorio'),
    matriz: document.getElementById('view-matriz'),
    fuentes: document.getElementById('view-fuentes'),
    metodologia: document.getElementById('view-metodologia')
  },
  themeToggle: document.getElementById('theme-toggle'),
  openProposeBtn: document.getElementById('open-propose-btn'),
  drawerBackdrop: document.getElementById('drawer-backdrop'),
  drawerContent: document.getElementById('drawer-content'),
  proposeBackdrop: document.getElementById('propose-backdrop'),
  proposeForm: document.getElementById('propose-form'),
  closeProposeBtn: document.getElementById('close-propose-btn'),
  newsletterForm: document.getElementById('newsletter-form'),
  newsletterEmail: document.getElementById('newsletter-email'),
  newsletterFeedback: document.getElementById('newsletter-feedback'),
  toast: document.getElementById('toast'),
  calcSliders: document.getElementById('calc-sliders'),
  calcTotal: document.getElementById('calc-total'),
  calcVerdict: document.getElementById('calc-verdict')
};

function escapeHtml(str) {
  return String(str ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function safeUrl(url) {
  try {
    const parsed = new URL(url);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return parsed.href;
    }
    return null;
  } catch {
    return null;
  }
}

let toastTimer = null;
function showToast(message) {
  if (!els.toast) return;
  els.toast.textContent = message;
  els.toast.classList.add('is-visible');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    els.toast.classList.remove('is-visible');
  }, 2600);
}

function getAllDossiers() {
  return [...state.customDossiers, ...DOSSIERS];
}

function getDossierById(id) {
  return getAllDossiers().find((d) => d.id === id) || null;
}

/* --------------------------------------------------------------------------
   Theme Handling
   -------------------------------------------------------------------------- */

function applyTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme);
  if (els.themeToggle) {
    els.themeToggle.textContent = theme === 'dark' ? 'Modo Papel' : 'Modo Microfilm';
    els.themeToggle.setAttribute(
      'aria-label',
      theme === 'dark' ? 'Cambiar a tema claro de papel' : 'Cambiar a tema oscuro de microfilm'
    );
  }
}

function initTheme() {
  const saved = getSavedTheme();
  const initial = saved || 'light';
  applyTheme(initial);
}

/* --------------------------------------------------------------------------
   Ledger & Filter Controls
   -------------------------------------------------------------------------- */

function renderLedger() {
  const all = getAllDossiers();
  const confirmed = all.filter((d) => d.status === 'confirmada').length;
  const pending = all.filter((d) => d.status === 'en_curso').length;

  els.ledgerTotal.textContent = all.length;
  els.ledgerConfirmed.textContent = confirmed;
  els.ledgerPending.textContent = pending;
}

function populateCategoryFilter() {
  const options = ['<option value="all">Todas las categorías</option>'];
  for (const cat of CATEGORIES) {
    options.push(`<option value="${escapeHtml(cat)}">${escapeHtml(cat)}</option>`);
  }
  els.categorySelect.innerHTML = options.join('');
}

function renderStatusPills() {
  const all = getAllDossiers();
  const counts = { all: all.length };
  for (const key of Object.keys(STATUS_META)) {
    counts[key] = all.filter((d) => d.status === key).length;
  }

  const items = [
    { id: 'all', label: 'Todos' },
    ...Object.values(STATUS_META).map((m) => ({ id: m.id, label: m.shortLabel }))
  ];

  els.statusPills.innerHTML = items
    .map(
      (item) => `
      <button
        type="button"
        class="status-pill"
        data-status="${item.id}"
        aria-pressed="${state.status === item.id}"
      >
        <span>${escapeHtml(item.label)}</span>
        <span class="status-pill__count">${counts[item.id] ?? 0}</span>
      </button>
    `
    )
    .join('');

  els.statusPills.querySelectorAll('.status-pill').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.status = btn.dataset.status;
      renderStatusPills();
      renderDirectory();
    });
  });
}

function getFilteredDossiers() {
  const query = state.search.trim().toLowerCase();
  const filtered = getAllDossiers().filter((d) => {
    if (state.status !== 'all' && d.status !== state.status) return false;
    if (state.category !== 'all' && d.category !== state.category) return false;
    if (query) {
      const hay = `${d.id} ${d.title} ${d.subtitle} ${d.summary} ${d.category} ${d.originPlace}`.toLowerCase();
      if (!hay.includes(query)) return false;
    }
    return true;
  });

  filtered.sort((a, b) => {
    const evA = computeEvidenceScore(a.criteria);
    const evB = computeEvidenceScore(b.criteria);
    const commA = computeCommunityScore(a, state.votes[a.id]).percent;
    const commB = computeCommunityScore(b, state.votes[b.id]).percent;

    switch (state.sort) {
      case 'evidence_desc':
        return evB - evA;
      case 'evidence_asc':
        return evA - evB;
      case 'hype_gap':
        return computeGap(evB, commB) - computeGap(evA, commA);
      case 'deadline': {
        const da = a.deadline ? new Date(a.deadline).getTime() : Number.MAX_SAFE_INTEGER;
        const db = b.deadline ? new Date(b.deadline).getTime() : Number.MAX_SAFE_INTEGER;
        return da - db;
      }
      case 'newest':
        return (b.originYear || 0) - (a.originYear || 0);
      case 'featured':
      default:
        return (b.featured ? 1 : 0) - (a.featured ? 1 : 0) || b.originYear - a.originYear;
    }
  });

  return filtered;
}

/* --------------------------------------------------------------------------
   View 1: Directory Cards
   -------------------------------------------------------------------------- */

function renderDirectory() {
  const list = getFilteredDossiers();
  const total = getAllDossiers().length;
  els.resultsCount.textContent = `Mostrando ${list.length} de ${total} expedientes`;
  els.resetFiltersBtn.hidden =
    state.status === 'all' && state.category === 'all' && !state.search.trim();

  if (list.length === 0) {
    els.dossierGrid.innerHTML = `
      <div class="empty-state" style="grid-column: 1 / -1;">
        <h3>Ningún expediente coincide con el filtro</h3>
        <p>Prueba a limpiar la búsqueda o explorar todas las categorías del archivo.</p>
        <button type="button" class="btn btn--primary" id="empty-reset-btn">Ver todos los expedientes</button>
      </div>
    `;
    const emptyBtn = document.getElementById('empty-reset-btn');
    if (emptyBtn) emptyBtn.addEventListener('click', resetFilters);
    return;
  }

  els.dossierGrid.innerHTML = list
    .map((d) => {
      const ev = computeEvidenceScore(d.criteria);
      const comm = computeCommunityScore(d, state.votes[d.id]);
      const gap = computeGap(ev, comm.percent);
      const status = STATUS_META[d.status] || STATUS_META.abierto;
      const deadline = formatDeadlineInfo(d.deadline);
      const gapClass = gap >= 25 ? 'gap-tag gap-tag--high' : 'gap-tag';
      const gapLabel = gap > 0 ? `+${gap} pts hype` : `${gap} pts brecha`;

      return `
        <article
          class="dossier-card"
          data-id="${escapeHtml(d.id)}"
          tabindex="0"
          role="button"
          aria-label="Abrir expediente ${escapeHtml(d.id)}: ${escapeHtml(d.title)}"
        >
          <div class="dossier-card__top">
            <span class="dossier-code">${escapeHtml(d.id)} · ${escapeHtml(String(d.originYear))}</span>
            <span class="stamp stamp--${escapeHtml(d.status)}">${escapeHtml(status.shortLabel)}</span>
          </div>

          <div>
            <h2 class="dossier-card__title">${escapeHtml(d.title)}</h2>
            <p class="dossier-card__subtitle">${escapeHtml(d.subtitle)}</p>
          </div>

          <div class="meters">
            <div>
              <div class="meter__row">
                <span class="meter__label">Índice de evidencia</span>
                <span class="meter__value">${ev}%</span>
              </div>
              <div class="meter__track">
                <div class="meter__fill meter__fill--evidence" style="width: ${ev}%"></div>
              </div>
            </div>

            <div>
              <div class="meter__row">
                <span class="meter__label">Termómetro comunidad (${comm.total})</span>
                <span class="meter__value">${comm.percent}%</span>
              </div>
              <div class="meter__track">
                <div class="meter__fill meter__fill--community" style="width: ${comm.percent}%"></div>
              </div>
            </div>
          </div>

          <div class="dossier-card__footer">
            <span>${escapeHtml(d.category)}</span>
            ${
              deadline && d.status === 'en_curso'
                ? `<span class="deadline-tag">${escapeHtml(deadline.shortLabel)}</span>`
                : `<span class="${gapClass}">${escapeHtml(gapLabel)}</span>`
            }
          </div>
        </article>
      `;
    })
    .join('');

  els.dossierGrid.querySelectorAll('.dossier-card').forEach((card) => {
    const id = card.dataset.id;
    card.addEventListener('click', () => openDossierDrawer(id));
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openDossierDrawer(id);
      }
    });
  });
}

function resetFilters() {
  state.search = '';
  state.status = 'all';
  state.category = 'all';
  state.sort = 'featured';
  els.searchInput.value = '';
  els.categorySelect.value = 'all';
  els.sortSelect.value = 'featured';
  renderStatusPills();
  renderDirectory();
}

/* --------------------------------------------------------------------------
   View 2: Evidence vs Hype Matrix
   -------------------------------------------------------------------------- */

function renderMatrixView() {
  const all = getAllDossiers();
  renderMatrixChart(els.matrixContainer, all, state.votes, (id) => openDossierDrawer(id));

  const enriched = all.map((d) => {
    const ev = computeEvidenceScore(d.criteria);
    const comm = computeCommunityScore(d, state.votes[d.id]).percent;
    return { d, ev, comm, gap: computeGap(ev, comm) };
  });

  const highestHype = [...enriched].sort((a, b) => b.gap - a.gap).slice(0, 4);
  const mostProven = [...enriched].sort((a, b) => b.ev - a.ev).slice(0, 4);

  els.gapsHighlights.innerHTML = `
    <div class="gap-highlight">
      <div class="gap-highlight__kicker">Mayor brecha de hype (Comunidad &gt;&gt; Evidencia)</div>
      <ul class="gap-highlight__list">
        ${highestHype
          .map(
            (x) => `
          <li class="gap-highlight__item" data-open-id="${escapeHtml(x.d.id)}">
            <span class="gap-highlight__name">${escapeHtml(x.d.title)}</span>
            <span class="gap-highlight__delta" style="color: var(--status-en-curso);">+${x.gap} pts</span>
          </li>
        `
          )
          .join('')}
      </ul>
    </div>

    <div class="gap-highlight">
      <div class="gap-highlight__kicker">Mayor respaldo documental verificado</div>
      <ul class="gap-highlight__list">
        ${mostProven
          .map(
            (x) => `
          <li class="gap-highlight__item" data-open-id="${escapeHtml(x.d.id)}">
            <span class="gap-highlight__name">${escapeHtml(x.d.title)}</span>
            <span class="gap-highlight__delta" style="color: var(--status-confirmada);">${x.ev}% evidencia</span>
          </li>
        `
          )
          .join('')}
      </ul>
    </div>
  `;

  els.gapsHighlights.querySelectorAll('[data-open-id]').forEach((item) => {
    item.addEventListener('click', () => openDossierDrawer(item.dataset.openId));
  });
}

/* --------------------------------------------------------------------------
   View 3: Sources Track Record
   -------------------------------------------------------------------------- */

function renderSourcesView() {
  const sorted = [...SOURCES].sort((a, b) => computeSourceAccuracy(b) - computeSourceAccuracy(a));

  els.sourcesList.innerHTML = sorted
    .map((src) => {
      const acc = computeSourceAccuracy(src);
      const rateColor =
        acc >= 75
          ? 'var(--status-confirmada)'
          : acc >= 30
          ? 'var(--status-parcial)'
          : 'var(--status-desmentida)';

      return `
        <article class="source-row">
          <div>
            <div class="source-row__type">${escapeHtml(src.type)} · ${escapeHtml(src.origin)}</div>
            <h3 class="source-row__name">${escapeHtml(src.name)}</h3>
            <p class="source-row__desc">${escapeHtml(src.description)}</p>
            <p class="source-row__note">«${escapeHtml(src.reliabilityNote)}»</p>
          </div>

          <div class="source-stats">
            <div class="source-stats__rate">
              <span class="meter__label">Tasa verificada de acierto</span>
              <span class="source-stats__pct" style="color: ${rateColor};">${acc}%</span>
            </div>
            <div class="meter__track">
              <div class="meter__fill" style="width: ${acc}%; background: ${rateColor};"></div>
            </div>
            <div class="source-stats__breakdown">
              <div class="source-stats__cell">
                <strong>${src.verifiedHits}</strong>
                Aciertos
              </div>
              <div class="source-stats__cell">
                <strong>${src.partialHits}</strong>
                Parciales
              </div>
              <div class="source-stats__cell">
                <strong>${src.misses}</strong>
                Fallos
              </div>
              <div class="source-stats__cell">
                <strong>${src.pending}</strong>
                En curso
              </div>
            </div>
          </div>
        </article>
      `;
    })
    .join('');
}

/* --------------------------------------------------------------------------
   View 4: Methodology & Live Evidence Calculator
   -------------------------------------------------------------------------- */

function initMethodologyCalculator() {
  if (!els.calcSliders) return;
  const values = {
    primaryDocs: 10,
    independentCorroboration: 8,
    falsifiability: 10,
    empiricalConsistency: 8,
    sourceTrackRecord: 6
  };

  function updateCalc() {
    const score = computeEvidenceScore(values);
    els.calcTotal.textContent = `${score}%`;

    let label = 'Desmentida / Sin base documental';
    let badgeClass = 'stamp--desmentida';
    if (score >= 85) {
      label = 'Confirmada documentalmente';
      badgeClass = 'stamp--confirmada';
    } else if (score >= 55) {
      label = 'Parcialmente cierta / Base verificable';
      badgeClass = 'stamp--parcial';
    } else if (score >= 25) {
      label = 'Expediente abierto / Indicios insuficientes';
      badgeClass = 'stamp--abierto';
    }

    els.calcVerdict.className = `stamp ${badgeClass}`;
    els.calcVerdict.textContent = label;
  }

  els.calcSliders.innerHTML = CRITERIA_META.map(
    (c) => `
      <label class="field-label">
        <div class="criteria-item__head">
          <span>${escapeHtml(c.label)}</span>
          <span class="criteria-item__pts" id="calc-val-${c.key}">${values[c.key]} / ${c.max}</span>
        </div>
        <input
          type="range"
          min="0"
          max="${c.max}"
          value="${values[c.key]}"
          data-criteria="${c.key}"
        />
        <span style="font-weight: 400; font-size: 0.78rem; color: var(--ink-muted);">${escapeHtml(c.help)}</span>
      </label>
    `
  ).join('');

  els.calcSliders.querySelectorAll('input[type="range"]').forEach((input) => {
    input.addEventListener('input', () => {
      const key = input.dataset.criteria;
      values[key] = Number(input.value);
      const valEl = document.getElementById(`calc-val-${key}`);
      if (valEl) valEl.textContent = `${values[key]} / 20`;
      updateCalc();
    });
  });

  updateCalc();
}

/* --------------------------------------------------------------------------
   Dossier Detail Drawer + Voting + Notes + Share Card Export
   -------------------------------------------------------------------------- */

function openDossierDrawer(dossierId) {
  const dossier = getDossierById(dossierId);
  if (!dossier) return;
  state.activeDossierId = dossierId;

  if (window.location.hash !== `#${dossierId}`) {
    history.replaceState(null, '', `#${dossierId}`);
  }

  renderDrawerContent(dossier);
  els.drawerBackdrop.classList.add('is-open');
  els.drawerBackdrop.setAttribute('aria-hidden', 'false');
  document.body.style.overflow = 'hidden';
}

function closeDossierDrawer() {
  state.activeDossierId = null;
  els.drawerBackdrop.classList.remove('is-open');
  els.drawerBackdrop.setAttribute('aria-hidden', 'true');
  document.body.style.overflow = '';
  if (window.location.hash) {
    history.replaceState(null, '', window.location.pathname + window.location.search);
  }
}

function renderDrawerContent(dossier) {
  const ev = computeEvidenceScore(dossier.criteria);
  const userVote = state.votes[dossier.id] || null;
  const comm = computeCommunityScore(dossier, userVote);
  const status = STATUS_META[dossier.status] || STATUS_META.abierto;
  const sourceObj = getSourceById(dossier.originSourceId);
  const deadline = formatDeadlineInfo(dossier.deadline);
  const quadrant = getQuadrantLabel(ev, comm.percent);
  const allNotes = [...(state.customNotes[dossier.id] || []), ...(dossier.communityNotes || [])];

  els.drawerContent.innerHTML = `
    <div class="drawer__header">
      <div style="display: flex; align-items: center; gap: 10px;">
        <span class="dossier-code">${escapeHtml(dossier.id)}</span>
        <span class="stamp stamp--${escapeHtml(dossier.status)}">${escapeHtml(status.label)}</span>
      </div>
      <div style="display: flex; gap: 8px;">
        <button type="button" class="btn btn--subtle" id="copy-link-btn">Copiar enlace</button>
        <button type="button" class="btn" id="close-drawer-btn" aria-label="Cerrar expediente">Cerrar ✕</button>
      </div>
    </div>

    <div class="drawer__body">
      <div>
        <h2 class="drawer__title">${escapeHtml(dossier.title)}</h2>
        <p class="drawer__subtitle">${escapeHtml(dossier.subtitle)}</p>
        <div class="drawer__meta-line">
          <span>Categoría: ${escapeHtml(dossier.category)}</span>
          <span>Origen: ${escapeHtml(String(dossier.originYear))} (${escapeHtml(dossier.originPlace)})</span>
          <span>Cuadrante: ${escapeHtml(quadrant)}</span>
          ${deadline ? `<span class="deadline-tag">${escapeHtml(deadline.label)}</span>` : ''}
        </div>
      </div>

      <!-- Dual Verdict Panel -->
      <div class="verdict-panel">
        <div class="score-box">
          <div class="score-box__label">Índice de evidencia documental</div>
          <div class="score-box__num score-box__num--ev">${ev}%</div>
          <div class="meter__track">
            <div class="meter__fill meter__fill--evidence" style="width: ${ev}%"></div>
          </div>
          <p style="font-size: 0.78rem; color: var(--ink-muted); margin: 10px 0 0;">
            ${escapeHtml(status.description)}
          </p>
        </div>

        <div class="score-box">
          <div class="score-box__label">Termómetro comunitario (${comm.total} votos)</div>
          <div class="score-box__num score-box__num--comm">${comm.percent}%</div>
          <div class="meter__track">
            <div class="meter__fill meter__fill--community" style="width: ${comm.percent}%"></div>
          </div>
          <div class="vote-actions">
            <button
              type="button"
              class="vote-btn ${userVote === 'yes' ? 'is-active-yes' : ''}"
              data-vote="yes"
            >
              ${dossier.status === 'en_curso' ? 'Creo que ocurrirá' : 'Creo que es real'} (${comm.yes})
            </button>
            <button
              type="button"
              class="vote-btn ${userVote === 'no' ? 'is-active-no' : ''}"
              data-vote="no"
            >
              ${dossier.status === 'en_curso' ? 'No ocurrirá' : 'Es humo / mito'} (${comm.no})
            </button>
          </div>
        </div>
      </div>

      <!-- Summary -->
      <div class="detail-block">
        <h3 class="detail-block__title">Resumen del expediente</h3>
        <p style="margin: 0; font-size: 0.94rem; color: var(--ink-primary);">${escapeHtml(dossier.summary)}</p>
      </div>

      <!-- What was true vs false -->
      <div class="detail-block">
        <h3 class="detail-block__title">Qué tiene base real frente a qué es mito</h3>
        <div class="split-compare">
          <div class="compare-col compare-col--true">
            <h4>Base documentada / Cierto</h4>
            <ul>
              ${dossier.whatWasTrue.map((item) => `<li>${escapeHtml(item)}</li>`).join('')}
            </ul>
          </div>
          <div class="compare-col compare-col--false">
            <h4>Exageración / Sin pruebas / Falso</h4>
            <ul>
              ${dossier.whatWasFalse.map((item) => `<li>${escapeHtml(item)}</li>`).join('')}
            </ul>
          </div>
        </div>
      </div>

      <!-- Auditable 5-criteria Breakdown -->
      <div class="detail-block">
        <h3 class="detail-block__title">Desglose auditable del Índice de Evidencia (${ev} / 100)</h3>
        <div class="criteria-list">
          ${CRITERIA_META.map((c) => {
            const pts = dossier.criteria[c.key] ?? 0;
            const pct = Math.round((pts / c.max) * 100);
            return `
              <div>
                <div class="criteria-item__head">
                  <span>${escapeHtml(c.label)}</span>
                  <span class="criteria-item__pts">${pts} / ${c.max}</span>
                </div>
                <div class="meter__track">
                  <div class="meter__fill meter__fill--evidence" style="width: ${pct}%"></div>
                </div>
              </div>
            `;
          }).join('')}
        </div>
      </div>

      <!-- Origin Source Track Record -->
      ${
        sourceObj
          ? `
        <div class="detail-block">
          <h3 class="detail-block__title">Historial de la fuente principal</h3>
          <div class="book-item">
            <strong>${escapeHtml(sourceObj.name)} — Tasa verificada de acierto: ${computeSourceAccuracy(sourceObj)}%</strong>
            <span>${escapeHtml(sourceObj.reliabilityNote)}</span>
          </div>
        </div>
      `
          : ''
      }

      <!-- Timeline -->
      <div class="detail-block">
        <h3 class="detail-block__title">Línea temporal</h3>
        <ol class="timeline">
          ${dossier.timeline
            .map(
              (evItem) => `
            <li class="timeline__item">
              <div class="timeline__year">${escapeHtml(evItem.year)}</div>
              <p class="timeline__label">${escapeHtml(evItem.label)}</p>
            </li>
          `
            )
            .join('')}
        </ol>
      </div>

      <!-- Primary Sources & Books -->
      <div class="detail-block">
        <h3 class="detail-block__title">Fuentes y lecturas de referencia</h3>
        <ul class="ref-list">
          ${dossier.sources
            .map((s) => {
              const href = safeUrl(s.url);
              return href
                ? `<li><a href="${escapeHtml(href)}" target="_blank" rel="noopener noreferrer">${escapeHtml(s.label)} ↗</a></li>`
                : `<li>${escapeHtml(s.label)}</li>`;
            })
            .join('')}
        </ul>
        ${
          dossier.books && dossier.books.length > 0
            ? `
          <div style="margin-top: 12px; display: flex; flex-direction: column; gap: 8px;">
            ${dossier.books
              .map(
                (b) => `
              <div class="book-item">
                <strong>Lectura recomendada: ${escapeHtml(b.title)}</strong> — ${escapeHtml(b.author)}
                <span>${escapeHtml(b.note)}</span>
              </div>
            `
              )
              .join('')}
          </div>
        `
            : ''
        }
      </div>

      <!-- Shareable Verdict Card -->
      <div class="detail-block">
        <h3 class="detail-block__title">Tarjeta compartible (formato redes 1200×630)</h3>
        <canvas id="share-card-canvas" class="share-canvas-preview" aria-label="Vista previa de tarjeta compartible"></canvas>
        <button type="button" class="btn btn--primary" id="download-card-btn">Descargar tarjeta PNG</button>
      </div>

      <!-- Structured Community Notes -->
      <div class="detail-block">
        <h3 class="detail-block__title">Notas de la Comunidad con fuente (${allNotes.length})</h3>
        <p style="font-size: 0.82rem; color: var(--ink-muted); margin: 0 0 12px;">
          Sin comentarios anónimos tóxicos: para añadir una nota debes aportar contexto claro y una URL verificable.
        </p>

        <div class="notes-list">
          ${
            allNotes.length === 0
              ? '<div class="note-card"><p style="color: var(--ink-muted); margin: 0;">Todavía no hay notas comunitarias en este expediente. Aporta la primera con una fuente contrastable.</p></div>'
              : allNotes
                  .map((n) => {
                    const href = safeUrl(n.sourceUrl);
                    return `
                  <div class="note-card">
                    <div class="note-card__meta">
                      <span>${escapeHtml(n.author)} · ${escapeHtml(n.stance.toUpperCase())}</span>
                      <span>${escapeHtml(n.date)}</span>
                    </div>
                    <p>${escapeHtml(n.text)}</p>
                    ${
                      href
                        ? `<a href="${escapeHtml(href)}" target="_blank" rel="noopener noreferrer" style="font-size: 0.78rem;">Fuente citada ↗</a>`
                        : ''
                    }
                  </div>
                `;
                  })
                  .join('')
          }
        </div>

        <form id="note-form" class="form-stack">
          <div class="form-row-2">
            <label class="field-label">
              Alias
              <input class="field-input" name="author" required maxlength="32" placeholder="Ej. Lector_99" />
            </label>
            <label class="field-label">
              Tipo de nota
              <select class="field-select" name="stance">
                <option value="contexto">Contexto histórico</option>
                <option value="evidencia">Nueva evidencia</option>
                <option value="refutacion">Desmentido / corrección</option>
              </select>
            </label>
          </div>
          <label class="field-label">
            Aportación contrastable
            <textarea class="field-textarea" name="text" required maxlength="360" placeholder="Resume qué aporta esta fuente sin acusaciones difamatorias..."></textarea>
          </label>
          <label class="field-label">
            Enlace a fuente verificable (https://...)
            <input class="field-input" name="sourceUrl" type="url" required placeholder="https://es.wikipedia.org/..." />
          </label>
          <div>
            <button type="submit" class="btn">Publicar nota en local</button>
          </div>
        </form>
      </div>
    </div>
  `;

  // Render canvas card
  const canvas = document.getElementById('share-card-canvas');
  if (canvas) {
    drawShareCard(canvas, dossier, userVote);
  }

  // Bind actions
  document.getElementById('close-drawer-btn').addEventListener('click', closeDossierDrawer);

  document.getElementById('copy-link-btn').addEventListener('click', async () => {
    const url = `${window.location.origin}${window.location.pathname}#${dossier.id}`;
    try {
      await navigator.clipboard.writeText(url);
      showToast(`Enlace copiado: #${dossier.id}`);
    } catch {
      showToast(`Referencia: #${dossier.id}`);
    }
  });

  document.getElementById('download-card-btn').addEventListener('click', () => {
    if (canvas) {
      downloadShareCard(canvas, dossier.id);
      showToast(`Tarjeta ${dossier.id} descargada`);
    }
  });

  els.drawerContent.querySelectorAll('[data-vote]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const stance = btn.dataset.vote;
      state.votes = setVote(dossier.id, stance);
      renderDrawerContent(dossier);
      renderDirectory();
      if (state.view === 'matriz') renderMatrixView();
      showToast(state.votes[dossier.id] ? 'Tu voto quedó registrado en el termómetro' : 'Voto retirado');
    });
  });

  const noteForm = document.getElementById('note-form');
  noteForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const fd = new FormData(noteForm);
    const url = safeUrl(fd.get('sourceUrl'));
    if (!url) {
      showToast('Introduce una URL válida que empiece por http:// o https://');
      return;
    }
    const note = {
      id: `cn-local-${Date.now()}`,
      author: String(fd.get('author')).trim() || 'Anónimo',
      stance: String(fd.get('stance')),
      text: String(fd.get('text')).trim(),
      sourceUrl: url,
      date: new Date().toISOString().slice(0, 10)
    };
    state.customNotes = addCommunityNote(dossier.id, note);
    renderDrawerContent(dossier);
    showToast('Nota comunitaria añadida al expediente');
  });
}

/* --------------------------------------------------------------------------
   Propose New Dossier Modal
   -------------------------------------------------------------------------- */

function openProposeModal() {
  els.proposeBackdrop.classList.add('is-open');
  els.proposeBackdrop.setAttribute('aria-hidden', 'false');
  document.body.style.overflow = 'hidden';
}

function closeProposeModal() {
  els.proposeBackdrop.classList.remove('is-open');
  els.proposeBackdrop.setAttribute('aria-hidden', 'true');
  document.body.style.overflow = '';
}

function handleProposeSubmit(e) {
  e.preventDefault();
  const fd = new FormData(els.proposeForm);
  const sourceLink = safeUrl(fd.get('sourceUrl'));
  if (!sourceLink) {
    showToast('Incluye un enlace de fuente válido (https://...)');
    return;
  }

  const nextNum = getAllDossiers().length + 1;
  const id = `EXP-${String(nextNum).padStart(3, '0')}`;
  const status = String(fd.get('status'));
  const defaultScore =
    status === 'confirmada'
      ? { primaryDocs: 18, independentCorroboration: 18, falsifiability: 17, empiricalConsistency: 17, sourceTrackRecord: 16 }
      : status === 'parcial'
      ? { primaryDocs: 12, independentCorroboration: 12, falsifiability: 11, empiricalConsistency: 11, sourceTrackRecord: 10 }
      : status === 'en_curso'
      ? { primaryDocs: 2, independentCorroboration: 3, falsifiability: 6, empiricalConsistency: 4, sourceTrackRecord: 3 }
      : status === 'desmentida'
      ? { primaryDocs: 0, independentCorroboration: 0, falsifiability: 2, empiricalConsistency: 0, sourceTrackRecord: 2 }
      : { primaryDocs: 5, independentCorroboration: 6, falsifiability: 6, empiricalConsistency: 6, sourceTrackRecord: 5 };

  const newDossier = {
    id,
    title: String(fd.get('title')).trim(),
    subtitle: String(fd.get('subtitle')).trim(),
    status,
    category: String(fd.get('category')),
    originYear: Number(fd.get('originYear')) || new Date().getFullYear(),
    originSourceId: '4chan-x-pol',
    originPlace: String(fd.get('originPlace')).trim() || 'Internet / Comunidad',
    deadline: fd.get('deadline') ? String(fd.get('deadline')) : null,
    featured: true,
    criteria: defaultScore,
    communityYes: 1,
    communityNo: 0,
    summary: String(fd.get('summary')).trim(),
    whatWasTrue: ['Propuesta comunitaria pendiente de auditoría editorial con fuentes primarias adicionales.'],
    whatWasFalse: ['Nivel de evidencia provisional calculado a la espera de verificación independiente.'],
    timeline: [
      {
        year: String(fd.get('originYear') || new Date().getFullYear()),
        label: 'Expediente registrado por un lector para seguimiento en el directorio.',
        type: 'origen'
      }
    ],
    sources: [{ label: 'Fuente inicial aportada por el proponente', url: sourceLink }],
    books: [],
    communityNotes: []
  };

  state.customDossiers = saveCustomDossier(newDossier);
  els.proposeForm.reset();
  closeProposeModal();
  renderLedger();
  renderStatusPills();
  renderDirectory();
  if (state.view === 'matriz') renderMatrixView();
  showToast(`Expediente ${id} añadido a tu archivo local`);
  openDossierDrawer(id);
}

/* --------------------------------------------------------------------------
   Navigation & Initialization
   -------------------------------------------------------------------------- */

function switchView(viewName) {
  state.view = viewName;
  els.navTabs.forEach((tab) => {
    tab.setAttribute('aria-selected', String(tab.dataset.view === viewName));
  });
  Object.entries(els.views).forEach(([key, section]) => {
    section.hidden = key !== viewName;
  });

  if (viewName === 'matriz') renderMatrixView();
  if (viewName === 'fuentes') renderSourcesView();
}

function initNewsletter() {
  const existing = getSubscribedEmail();
  if (existing && els.newsletterFeedback) {
    els.newsletterFeedback.textContent = `Suscripción local guardada para ${existing}.`;
  }

  els.newsletterForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const email = els.newsletterEmail.value.trim();
    if (!email || !email.includes('@')) return;
    saveSubscribedEmail(email);
    els.newsletterEmail.value = '';
    els.newsletterFeedback.textContent = `¡Listo! Guardamos ${email} en la demo local del boletín semanal.`;
    showToast('Suscripción registrada en modo demo');
  });
}

function bindEvents() {
  els.navTabs.forEach((tab) => {
    tab.addEventListener('click', () => switchView(tab.dataset.view));
  });

  els.searchInput.addEventListener('input', (e) => {
    state.search = e.target.value;
    renderDirectory();
  });

  els.categorySelect.addEventListener('change', (e) => {
    state.category = e.target.value;
    renderDirectory();
  });

  els.sortSelect.addEventListener('change', (e) => {
    state.sort = e.target.value;
    renderDirectory();
  });

  els.resetFiltersBtn.addEventListener('click', resetFilters);

  els.themeToggle.addEventListener('click', () => {
    const current = document.documentElement.getAttribute('data-theme') || 'light';
    const next = current === 'dark' ? 'light' : 'dark';
    saveTheme(next);
    applyTheme(next);
  });

  els.openProposeBtn.addEventListener('click', openProposeModal);
  els.closeProposeBtn.addEventListener('click', closeProposeModal);
  els.proposeForm.addEventListener('submit', handleProposeSubmit);

  els.drawerBackdrop.addEventListener('click', (e) => {
    if (e.target === els.drawerBackdrop) closeDossierDrawer();
  });

  els.proposeBackdrop.addEventListener('click', (e) => {
    if (e.target === els.proposeBackdrop) closeProposeModal();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (state.activeDossierId) closeDossierDrawer();
      if (els.proposeBackdrop.classList.contains('is-open')) closeProposeModal();
    }
  });
}

function init() {
  initTheme();
  populateCategoryFilter();
  renderLedger();
  renderStatusPills();
  renderDirectory();
  renderSourcesView();
  initMethodologyCalculator();
  initNewsletter();
  bindEvents();

  // Support direct hash navigation (#EXP-013)
  const hashId = window.location.hash.replace('#', '').trim();
  if (hashId && getDossierById(hashId)) {
    openDossierDrawer(hashId);
  }
}

init();
