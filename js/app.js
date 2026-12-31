/**
 * Archivo Veredicto — Controlador principal (versión dinámica, viral + backend Vercel/Jev/Supabase)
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
import { drawShareCard, downloadShareCard, buildSocialShareLinks } from './shareCard.js';
import { createQuizController } from './quiz.js';
import {
  fetchBackendHealth,
  fetchRemoteVoteCounts,
  pushVoteToBackend,
  fetchRemoteNotes,
  submitNoteToBackend,
  runLiveVerification
} from './api.js';
import {
  renderEngineBadges,
  renderVerificationReportMarkup,
  initVerifierPanel
} from './verifier.js';

const SPOTLIGHT_IDS = ['EXP-013', 'EXP-014', 'EXP-015'];

const state = {
  view: 'directorio', // directorio | reto | verificador | matriz | fuentes | metodologia
  search: '',
  status: 'all',
  category: 'all',
  sort: 'featured',
  votes: getVotes(),
  remoteVoteDeltas: {}, // { [dossierId]: { yes, no } } when Supabase is live
  remotePersistedVotes: false,
  customNotes: getCustomNotes(),
  remoteNotesByDossier: {},
  customDossiers: getCustomDossiers(),
  activeDossierId: null,
  shareFormat: 'landscape',
  spotlightIdx: 0,
  backendHealth: null
};

const els = {
  wireTrack: document.getElementById('wire-track'),
  ledgerTotal: document.getElementById('ledger-total'),
  ledgerConfirmed: document.getElementById('ledger-confirmed'),
  ledgerPending: document.getElementById('ledger-pending'),
  spotlightCard: document.getElementById('spotlight-card'),
  heroQuizBtn: document.getElementById('hero-quiz-btn'),
  heroRandomBtn: document.getElementById('hero-random-btn'),
  searchInput: document.getElementById('search-input'),
  categorySelect: document.getElementById('category-select'),
  sortSelect: document.getElementById('sort-select'),
  statusPills: document.getElementById('status-pills'),
  resultsCount: document.getElementById('results-count'),
  resetFiltersBtn: document.getElementById('reset-filters-btn'),
  dossierGrid: document.getElementById('dossier-grid'),
  quizContainer: document.getElementById('quiz-container'),
  engineStatusStrip: document.getElementById('engine-status-strip'),
  verifyForm: document.getElementById('verify-form'),
  verifyPresets: document.getElementById('verify-presets'),
  verifyResult: document.getElementById('verify-result'),
  matrixContainer: document.getElementById('matrix-container'),
  gapsHighlights: document.getElementById('gaps-highlights'),
  sourcesList: document.getElementById('sources-list'),
  navTabs: document.querySelectorAll('.nav-tab'),
  views: {
    directorio: document.getElementById('view-directorio'),
    reto: document.getElementById('view-reto'),
    verificador: document.getElementById('view-verificador'),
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
  backendStatusFoot: document.getElementById('backend-status-foot'),
  toast: document.getElementById('toast'),
  calcSliders: document.getElementById('calc-sliders'),
  calcTotal: document.getElementById('calc-total'),
  calcVerdict: document.getElementById('calc-verdict')
};

let quizController = null;
let countdownTimer = null;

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
  }, 2800);
}

function getAllDossiers() {
  return [...state.customDossiers, ...DOSSIERS];
}

function getDossierById(id) {
  return getAllDossiers().find((d) => d.id === id) || null;
}

function getCommunityStats(dossier) {
  if (state.remotePersistedVotes) {
    const delta = state.remoteVoteDeltas[dossier.id] || { yes: 0, no: 0 };
    const yes = (dossier.communityYes || 0) + delta.yes;
    const no = (dossier.communityNo || 0) + delta.no;
    const total = yes + no;
    return {
      percent: total === 0 ? 50 : Math.round((yes / total) * 100),
      total,
      yes,
      no
    };
  }
  return computeCommunityScore(dossier, state.votes[dossier.id]);
}

/* --------------------------------------------------------------------------
   Backend Sync (Vercel /api/health + Supabase Votes)
   -------------------------------------------------------------------------- */

async function hydrateBackend() {
  const [health, remoteVotes] = await Promise.all([
    fetchBackendHealth(),
    fetchRemoteVoteCounts()
  ]);

  state.backendHealth = health;
  renderEngineBadges(els.engineStatusStrip, health);

  if (els.backendStatusFoot) {
    const eng = health?.data?.engines;
    if (!eng) {
      els.backendStatusFoot.textContent =
        'Modo estático local · despliega en Vercel para activar /api/verify, Jev y Supabase.';
    } else {
      const active = ['Wayback', 'Wikipedia', 'Polymarket'];
      if (eng.googleFactCheck) active.push('FactCheck');
      if (eng.jev) active.push('Jev');
      if (eng.supabase) active.push('Supabase');
      els.backendStatusFoot.textContent = `● Motores activos: ${active.join(' · ')}`;
    }
  }

  if (remoteVotes?.ok && remoteVotes.data?.persisted) {
    state.remotePersistedVotes = true;
    state.remoteVoteDeltas = remoteVotes.data.counts || {};
    renderSpotlight();
    renderDirectory();
    renderWireTicker();
    if (state.view === 'matriz') renderMatrixView();
  }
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
  applyTheme(getSavedTheme() || 'light');
}

/* --------------------------------------------------------------------------
   Kinetic Classified Wire Ticker
   -------------------------------------------------------------------------- */

function renderWireTicker() {
  if (!els.wireTrack) return;
  const featured = getAllDossiers().slice(0, 10);
  const buildChunk = () =>
    featured
      .map((d) => {
        const ev = computeEvidenceScore(d.criteria);
        const comm = getCommunityStats(d).percent;
        const st = STATUS_META[d.status].shortLabel.toUpperCase();
        return `
          <button type="button" class="wire-item" data-wire-id="${escapeHtml(d.id)}">
            <span class="wire-item__code">${escapeHtml(d.id)}</span>
            <span>${escapeHtml(d.title)}</span>
            <span>[${st} · EV ${ev}% / HYPE ${comm}%]</span>
            <span class="wire-item__sep">///</span>
          </button>
        `;
      })
      .join('');

  els.wireTrack.innerHTML = buildChunk() + buildChunk();
  els.wireTrack.querySelectorAll('[data-wire-id]').forEach((btn) => {
    btn.addEventListener('click', () => openDossierDrawer(btn.dataset.wireId));
  });
}

/* --------------------------------------------------------------------------
   Viral Spotlight Card + Live Ticking Countdown in Hero
   -------------------------------------------------------------------------- */

function updateCountdownParts(deadlineIso) {
  const numD = document.getElementById('cd-days');
  const numH = document.getElementById('cd-hours');
  const numM = document.getElementById('cd-mins');
  const numS = document.getElementById('cd-secs');
  if (!numD || !deadlineIso) return;

  const target = new Date(`${deadlineIso}T23:59:59Z`).getTime();
  const diff = Math.max(0, target - Date.now());
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const mins = Math.floor((diff / (1000 * 60)) % 60);
  const secs = Math.floor((diff / 1000) % 60);

  numD.textContent = String(days).padStart(2, '0');
  numH.textContent = String(hours).padStart(2, '0');
  numM.textContent = String(mins).padStart(2, '0');
  numS.textContent = String(secs).padStart(2, '0');
}

function renderSpotlight() {
  if (!els.spotlightCard) return;
  const spotId = SPOTLIGHT_IDS[state.spotlightIdx % SPOTLIGHT_IDS.length];
  const d = getDossierById(spotId) || getAllDossiers()[0];
  if (!d) return;

  const ev = computeEvidenceScore(d.criteria);
  const userVote = state.votes[d.id] || null;
  const comm = getCommunityStats(d);
  const gap = computeGap(ev, comm.percent);
  const status = STATUS_META[d.status];
  const social = buildSocialShareLinks(d, userVote);

  els.spotlightCard.innerHTML = `
    <div class="spotlight__top">
      <span class="spotlight__kicker">EXPEDIENTE VIRAL EN SEGUIMIENTO · ${escapeHtml(d.id)}</span>
      <div style="display: flex; align-items: center; gap: 8px;">
        <span class="stamp stamp--${escapeHtml(d.status)}">${escapeHtml(status.shortLabel)}</span>
        <button type="button" class="btn btn--subtle btn--sm" id="spot-next-btn" title="Ver otra predicción activa">
          Otro ↻
        </button>
      </div>
    </div>

    <div>
      <h2 class="spotlight__title">${escapeHtml(d.title)}</h2>
      <p class="spotlight__sub">${escapeHtml(d.subtitle)}</p>
    </div>

    ${
      d.deadline
        ? `
      <div class="countdown" aria-label="Cuenta atrás hasta fecha de revisión">
        <div class="countdown__unit">
          <span class="countdown__num" id="cd-days">--</span>
          <span class="countdown__lbl">Días</span>
        </div>
        <div class="countdown__unit">
          <span class="countdown__num" id="cd-hours">--</span>
          <span class="countdown__lbl">Horas</span>
        </div>
        <div class="countdown__unit">
          <span class="countdown__num" id="cd-mins">--</span>
          <span class="countdown__lbl">Min</span>
        </div>
        <div class="countdown__unit">
          <span class="countdown__num" id="cd-secs">--</span>
          <span class="countdown__lbl">Seg</span>
        </div>
      </div>
    `
        : ''
    }

    <div class="duel-strip">
      <div>
        <div class="duel-side__label">Evidencia real</div>
        <div class="duel-side__val duel-side__val--ev">${ev}%</div>
      </div>
      <span class="duel-vs">${gap > 0 ? `+${gap} HYPE` : `${gap} PTS`}</span>
      <div style="text-align: right;">
        <div class="duel-side__label">Comunidad (${comm.total})</div>
        <div class="duel-side__val duel-side__val--hype">${comm.percent}%</div>
      </div>
    </div>

    <div class="spotlight__actions">
      <button type="button" class="qv-btn ${userVote === 'yes' ? 'is-voted-yes' : ''}" data-spot-vote="yes" style="flex: 1;">
        ✓ Ocurrirá (${comm.yes})
      </button>
      <button type="button" class="qv-btn ${userVote === 'no' ? 'is-voted-no' : ''}" data-spot-vote="no" style="flex: 1;">
        ✕ Humo (${comm.no})
      </button>
      <button type="button" class="btn btn--primary btn--sm" id="spot-open-btn">
        Abrir ficha →
      </button>
      <a class="btn btn--sm" href="${social.xUrl}" target="_blank" rel="noopener noreferrer" style="text-decoration: none;" title="Compartir en X">
        X ↗
      </a>
    </div>
  `;

  clearInterval(countdownTimer);
  if (d.deadline) {
    updateCountdownParts(d.deadline);
    countdownTimer = setInterval(() => updateCountdownParts(d.deadline), 1000);
  }

  document.getElementById('spot-next-btn').addEventListener('click', () => {
    state.spotlightIdx = (state.spotlightIdx + 1) % SPOTLIGHT_IDS.length;
    renderSpotlight();
  });

  document.getElementById('spot-open-btn').addEventListener('click', () => openDossierDrawer(d.id));

  els.spotlightCard.querySelectorAll('[data-spot-vote]').forEach((btn) => {
    btn.addEventListener('click', () => castVote(d.id, btn.dataset.spotVote));
  });
}

async function castVote(dossierId, stance) {
  state.votes = setVote(dossierId, stance);
  const nextStance = state.votes[dossierId] || 'clear';

  // Optimistic local refresh immediately
  renderSpotlight();
  renderDirectory();
  renderWireTicker();
  if (state.view === 'matriz') renderMatrixView();
  if (state.activeDossierId === dossierId) {
    const d = getDossierById(dossierId);
    if (d) renderDrawerContent(d);
  }
  showToast(state.votes[dossierId] ? 'Voto registrado en el termómetro comunitario' : 'Voto retirado');

  // Best-effort sync to Supabase via Vercel Function
  const res = await pushVoteToBackend(dossierId, nextStance);
  if (res?.ok && res.data?.persisted) {
    state.remotePersistedVotes = true;
    state.remoteVoteDeltas[dossierId] = { yes: res.data.yes, no: res.data.no };
    renderSpotlight();
    renderDirectory();
    renderWireTicker();
    if (state.view === 'matriz') renderMatrixView();
    if (state.activeDossierId === dossierId) {
      const d = getDossierById(dossierId);
      if (d) renderDrawerContent(d);
    }
  }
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
    const commA = getCommunityStats(a).percent;
    const commB = getCommunityStats(b).percent;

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
   View 1: Directory Cards with 1-Click Quick Vote & Share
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
    .map((d, idx) => {
      const ev = computeEvidenceScore(d.criteria);
      const userVote = state.votes[d.id] || null;
      const comm = getCommunityStats(d);
      const gap = computeGap(ev, comm.percent);
      const status = STATUS_META[d.status] || STATUS_META.abierto;
      const deadline = formatDeadlineInfo(d.deadline);
      const gapClass = gap >= 25 ? 'gap-tag gap-tag--high' : 'gap-tag';
      const gapLabel = gap > 0 ? `+${gap} pts hype` : `${gap} pts brecha`;
      const delay = Math.min(idx * 25, 240);

      return `
        <article
          class="dossier-card"
          data-id="${escapeHtml(d.id)}"
          style="animation-delay: ${delay}ms;"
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
                <span class="meter__value" style="color: var(--meter-evidence);">${ev}%</span>
              </div>
              <div class="meter__track">
                <div class="meter__fill meter__fill--evidence" style="width: ${ev}%"></div>
              </div>
            </div>

            <div>
              <div class="meter__row">
                <span class="meter__label">Termómetro comunidad (${comm.total})</span>
                <span class="meter__value" style="color: var(--meter-community);">${comm.percent}%</span>
              </div>
              <div class="meter__track">
                <div class="meter__fill meter__fill--community" style="width: ${comm.percent}%"></div>
              </div>
            </div>
          </div>

          <div class="quick-vote">
            <button
              type="button"
              class="qv-btn ${userVote === 'yes' ? 'is-voted-yes' : ''}"
              data-qv-id="${escapeHtml(d.id)}"
              data-qv-stance="yes"
            >
              ✓ ${d.status === 'en_curso' ? 'Ocurrirá' : 'Creo'} (${comm.yes})
            </button>
            <button
              type="button"
              class="qv-btn ${userVote === 'no' ? 'is-voted-no' : ''}"
              data-qv-id="${escapeHtml(d.id)}"
              data-qv-stance="no"
            >
              ✕ Humo (${comm.no})
            </button>
            <button
              type="button"
              class="qv-share"
              data-qs-id="${escapeHtml(d.id)}"
              title="Abrir tarjeta viral para compartir"
            >
              Tarjeta ↗
            </button>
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
      if (e.target === card && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        openDossierDrawer(id);
      }
    });
  });

  els.dossierGrid.querySelectorAll('[data-qv-id]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      castVote(btn.dataset.qvId, btn.dataset.qvStance);
    });
  });

  els.dossierGrid.querySelectorAll('[data-qs-id]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      openDossierDrawer(btn.dataset.qsId, { scrollToShare: true });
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
   View 3: Evidence vs Hype Matrix
   -------------------------------------------------------------------------- */

function renderMatrixView() {
  const all = getAllDossiers();
  renderMatrixChart(els.matrixContainer, all, state.votes, (id) => openDossierDrawer(id));

  const enriched = all.map((d) => {
    const ev = computeEvidenceScore(d.criteria);
    const comm = getCommunityStats(d).percent;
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
   View 4: Sources Track Record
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
   View 5: Methodology & Live Evidence Calculator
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
        <input type="range" min="0" max="${c.max}" value="${values[c.key]}" data-criteria="${c.key}" />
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
   Dossier Detail Drawer + In-Drawer Live Verification + Jev-Screened Notes
   -------------------------------------------------------------------------- */

async function openDossierDrawer(dossierId, opts = {}) {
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

  if (opts.scrollToShare) {
    requestAnimationFrame(() => {
      const shareSection = document.getElementById('drawer-share-section');
      if (shareSection) shareSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  } else {
    els.drawerContent.scrollTop = 0;
  }

  // Hydrate shared Supabase notes for this dossier if available
  const notesRes = await fetchRemoteNotes(dossierId);
  if (notesRes?.ok && notesRes.data?.persisted && state.activeDossierId === dossierId) {
    state.remoteNotesByDossier[dossierId] = notesRes.data.notes || [];
    renderDrawerContent(dossier);
  }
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
  const comm = getCommunityStats(dossier);
  const status = STATUS_META[dossier.status] || STATUS_META.abierto;
  const sourceObj = getSourceById(dossier.originSourceId);
  const deadline = formatDeadlineInfo(dossier.deadline);
  const quadrant = getQuadrantLabel(ev, comm.percent);
  const remoteNotes = state.remoteNotesByDossier[dossier.id] || [];
  const localNotes = state.customNotes[dossier.id] || [];
  const allNotes = [...remoteNotes, ...localNotes, ...(dossier.communityNotes || [])];
  const social = buildSocialShareLinks(dossier, userVote);

  els.drawerContent.innerHTML = `
    <div class="drawer__header">
      <div style="display: flex; align-items: center; gap: 10px;">
        <span class="dossier-code">${escapeHtml(dossier.id)}</span>
        <span class="stamp stamp--${escapeHtml(dossier.status)} stamp--slam">${escapeHtml(status.label)}</span>
      </div>
      <div style="display: flex; gap: 8px;">
        <button type="button" class="btn btn--subtle btn--sm" id="copy-link-btn">Copiar enlace</button>
        <button type="button" class="btn btn--sm" id="close-drawer-btn" aria-label="Cerrar expediente">Cerrar ✕</button>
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
        <p style="margin: 0; font-size: 0.94rem;">${escapeHtml(dossier.summary)}</p>
      </div>

      <!-- Live Audit Trigger right inside Drawer -->
      <div class="detail-block">
        <div style="display:flex; justify-content:space-between; align-items:center; gap:10px; flex-wrap:wrap; margin-bottom:10px;">
          <h3 class="detail-block__title" style="margin:0;">Auditoría en vivo (Fact Check · Wayback · Polymarket · Jev)</h3>
          <button type="button" class="btn btn--sm" id="drawer-live-audit-btn">Auditar fuentes ahora ↻</button>
        </div>
        <div id="drawer-live-audit-result"></div>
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

      <!-- Viral Share Kit -->
      <div class="detail-block" id="drawer-share-section">
        <h3 class="detail-block__title">Kit viral para compartir (X, Reddit, TikTok &amp; Stories)</h3>
        <div class="share-format-tabs">
          <button
            type="button"
            class="status-pill"
            data-share-fmt="landscape"
            aria-pressed="${state.shareFormat === 'landscape'}"
          >
            Horizontal 16:9 (X / Reddit)
          </button>
          <button
            type="button"
            class="status-pill"
            data-share-fmt="story"
            aria-pressed="${state.shareFormat === 'story'}"
          >
            Vertical 9:16 (Stories / TikTok / Reels)
          </button>
        </div>

        <div class="share-canvas-wrap">
          <canvas id="share-card-canvas" class="share-canvas-preview" aria-label="Vista previa de tarjeta viral"></canvas>
        </div>

        <div class="share-actions-row">
          <button type="button" class="btn btn--accent" id="download-card-btn">Descargar PNG</button>
          <a class="btn" href="${social.xUrl}" target="_blank" rel="noopener noreferrer" style="text-decoration: none;">
            Publicar en X ↗
          </a>
          <a class="btn" href="${social.waUrl}" target="_blank" rel="noopener noreferrer" style="text-decoration: none;">
            WhatsApp ↗
          </a>
          <button type="button" class="btn btn--subtle" id="copy-summary-btn">Copiar texto viral</button>
        </div>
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

      <!-- Structured Community Notes -->
      <div class="detail-block">
        <h3 class="detail-block__title">Notas de la Comunidad con fuente (${allNotes.length})</h3>
        <p style="font-size: 0.82rem; color: var(--ink-muted); margin: 0 0 12px;">
          Cada nota exige URL verificable y pasa por el guardrail de <strong>TypeSafe Jev</strong> contra difamación y spam.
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
                      <span>${escapeHtml(n.author)} · ${escapeHtml(String(n.stance || 'contexto').toUpperCase())}</span>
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
            <textarea class="field-textarea" name="text" required minlength="10" maxlength="360" placeholder="Resume qué aporta esta fuente sin acusaciones difamatorias..."></textarea>
          </label>
          <label class="field-label">
            Enlace a fuente verificable (https://...)
            <input class="field-input" name="sourceUrl" type="url" required placeholder="https://es.wikipedia.org/..." />
          </label>
          <div>
            <button type="submit" class="btn">Enviar nota (con guardrail Jev)</button>
          </div>
        </form>
      </div>
    </div>
  `;

  const canvas = document.getElementById('share-card-canvas');
  if (canvas) {
    drawShareCard(canvas, dossier, userVote, state.shareFormat);
  }

  document.getElementById('close-drawer-btn').addEventListener('click', closeDossierDrawer);

  document.getElementById('drawer-live-audit-btn').addEventListener('click', async () => {
    const btn = document.getElementById('drawer-live-audit-btn');
    const out = document.getElementById('drawer-live-audit-result');
    btn.disabled = true;
    btn.textContent = 'Consultando...';
    out.innerHTML = '<div class="verify-loading">Auditando fuentes y pasando guardrail Jev...</div>';

    const firstUrl = dossier.sources?.[0]?.url || '';
    const res = await runLiveVerification({
      claim: dossier.title,
      sourceUrl: firstUrl,
      dossierId: dossier.id
    });

    btn.disabled = false;
    btn.textContent = 'Auditar fuentes ahora ↻';

    if (res.unavailable) {
      out.innerHTML =
        '<div class="verify-alert verify-alert--warn">API <code>/api/verify</code> no disponible en modo estático; despliega en Vercel para auditar en tiempo real.</div>';
      return;
    }
    if (!res.ok || !res.data?.ok) {
      out.innerHTML = `<div class="verify-alert verify-alert--danger">${escapeHtml(res.data?.error || 'Error al auditar.')}</div>`;
      return;
    }
    out.innerHTML = renderVerificationReportMarkup(res.data, { showCreateButton: false });
  });

  document.getElementById('copy-link-btn').addEventListener('click', async () => {
    const url = `${window.location.origin}${window.location.pathname}#${dossier.id}`;
    try {
      await navigator.clipboard.writeText(url);
      showToast(`Enlace copiado: #${dossier.id}`);
    } catch {
      showToast(`Referencia: #${dossier.id}`);
    }
  });

  document.getElementById('copy-summary-btn').addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(social.copyText);
      showToast('Texto viral copiado al portapapeles');
    } catch {
      showToast('Copiado listo');
    }
  });

  els.drawerContent.querySelectorAll('[data-share-fmt]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.shareFormat = btn.dataset.shareFmt;
      els.drawerContent.querySelectorAll('[data-share-fmt]').forEach((b) => {
        b.setAttribute('aria-pressed', String(b.dataset.shareFmt === state.shareFormat));
      });
      if (canvas) drawShareCard(canvas, dossier, userVote, state.shareFormat);
    });
  });

  document.getElementById('download-card-btn').addEventListener('click', () => {
    if (canvas) {
      downloadShareCard(canvas, `${dossier.id.toLowerCase()}-${state.shareFormat}-archivo-veredicto`);
      showToast(`Tarjeta ${state.shareFormat === 'story' ? '9:16' : '16:9'} descargada`);
    }
  });

  els.drawerContent.querySelectorAll('[data-vote]').forEach((btn) => {
    btn.addEventListener('click', () => castVote(dossier.id, btn.dataset.vote));
  });

  const noteForm = document.getElementById('note-form');
  noteForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const fd = new FormData(noteForm);
    const url = safeUrl(fd.get('sourceUrl'));
    if (!url) {
      showToast('Introduce una URL válida que empiece por http:// o https://');
      return;
    }

    const payload = {
      dossierId: dossier.id,
      author: String(fd.get('author')).trim() || 'Anónimo',
      stance: String(fd.get('stance')),
      text: String(fd.get('text')).trim(),
      sourceUrl: url
    };

    const submitBtn = noteForm.querySelector('button[type="submit"]');
    submitBtn.disabled = true;
    submitBtn.textContent = 'Validando con Jev...';

    const apiRes = await submitNoteToBackend(payload);

    submitBtn.disabled = false;
    submitBtn.textContent = 'Enviar nota (con guardrail Jev)';

    if (!apiRes.unavailable && !apiRes.ok) {
      showToast(apiRes.data?.error || 'Nota bloqueada por política editorial');
      return;
    }

    if (apiRes.ok && apiRes.data?.persisted && apiRes.data?.note) {
      state.remoteNotesByDossier[dossier.id] = [
        apiRes.data.note,
        ...(state.remoteNotesByDossier[dossier.id] || [])
      ];
      renderDrawerContent(dossier);
      showToast('Nota aprobada y guardada en Supabase');
      return;
    }

    const note = {
      id: `cn-local-${Date.now()}`,
      author: payload.author,
      stance: payload.stance,
      text: payload.text,
      sourceUrl: url,
      date: new Date().toISOString().slice(0, 10)
    };
    state.customNotes = addCommunityNote(dossier.id, note);
    renderDrawerContent(dossier);
    showToast('Nota validada y guardada en local');
  });
}

/* --------------------------------------------------------------------------
   Propose New Dossier Modal (+ Pre-fill from Live Verifier)
   -------------------------------------------------------------------------- */

function openProposeModal(prefill = null) {
  if (prefill && els.proposeForm) {
    const f = els.proposeForm;
    if (prefill.claim) f.querySelector('[name="title"]').value = prefill.claim.slice(0, 90);
    if (prefill.evaluation?.classification?.category) {
      f.querySelector('[name="category"]').value = prefill.evaluation.classification.category;
    }
    if (prefill.evaluation?.classification?.suggestedStatus) {
      f.querySelector('[name="status"]').value = prefill.evaluation.classification.suggestedStatus;
    }
    if (prefill.sourceUrl) {
      f.querySelector('[name="sourceUrl"]').value = prefill.sourceUrl;
    }
  }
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
  renderWireTicker();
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
    if (section) section.hidden = key !== viewName;
  });

  if (viewName === 'matriz') renderMatrixView();
  if (viewName === 'fuentes') renderSourcesView();
  if (viewName === 'reto' && quizController) quizController.render();
}

function openRandomDossier() {
  const all = getAllDossiers();
  const pool = all.filter((d) => d.id !== state.activeDossierId);
  const pick = pool[Math.floor(Math.random() * pool.length)] || all[0];
  if (pick) openDossierDrawer(pick.id);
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

  if (els.heroQuizBtn) {
    els.heroQuizBtn.addEventListener('click', () => {
      switchView('reto');
      document.getElementById('view-reto').scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  }

  if (els.heroRandomBtn) {
    els.heroRandomBtn.addEventListener('click', openRandomDossier);
  }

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

  els.openProposeBtn.addEventListener('click', () => openProposeModal());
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
  renderWireTicker();
  renderSpotlight();
  renderStatusPills();
  renderDirectory();
  renderSourcesView();
  initMethodologyCalculator();
  initNewsletter();
  initVerifierPanel({
    formEl: els.verifyForm,
    resultEl: els.verifyResult,
    presetsEl: els.verifyPresets,
    onPrefillProposal: (data) => openProposeModal(data),
    onToast: showToast
  });
  quizController = createQuizController(els.quizContainer, {
    onOpenDossier: (id) => openDossierDrawer(id),
    onToast: showToast
  });
  bindEvents();
  hydrateBackend();

  const hashId = window.location.hash.replace('#', '').trim();
  if (hashId && getDossierById(hashId)) {
    openDossierDrawer(hashId);
  }
}

init();
