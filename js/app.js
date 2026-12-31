/**
 * Archivo Veredicto — Controlador principal (v3.2 Preview Terminal Ámbar estilo CryptoPanic
 * + 30 logos ASCII turbios + Supabase completo, SEO /expediente/:id, reto diario y /admin).
 */

import { DOSSIERS, STATUS_META, CATEGORIES } from '../data/dossiers.js?v=3.2';
import { SOURCES, getSourceById, computeSourceAccuracy } from '../data/sources.js?v=3.2';
import { getAsciiArtForDossier } from '../data/asciiArt.js?v=3.2';
import {
  CRITERIA_META,
  computeEvidenceScore,
  computeCommunityScore,
  computeGap,
  formatDeadlineInfo,
  getQuadrantLabel
} from './scoring.js?v=3.2';
import {
  getVotes,
  setVote,
  getCustomNotes,
  addCommunityNote,
  getNoteVotes,
  setNoteVote,
  getCustomDossiers,
  saveCustomDossier,
  getSavedTheme,
  saveTheme,
  getSubscribedEmail,
  saveSubscribedEmail
} from './storage.js?v=3.2';
import { renderMatrixChart } from './matrix.js?v=3.2';
import {
  drawShareCard,
  drawSourceCard,
  downloadShareCard,
  buildSocialShareLinks,
  getDossierShareUrl
} from './shareCard.js?v=3.2';
import { createQuizController } from './quiz.js?v=3.2';
import {
  fetchBackendHealth,
  fetchRemoteVoteCounts,
  pushVoteToBackend,
  fetchRemoteNotes,
  submitNoteToBackend,
  voteCommunityNote,
  runLiveVerification,
  fetchPublicSubmissions,
  submitNewDossier,
  subscribeNewsletter
} from './api.js?v=3.2';
import {
  renderEngineBadges,
  renderVerificationReportMarkup,
  bindReportInteractiveActions,
  initVerifierPanel
} from './verifier.js?v=3.2';

const SPOTLIGHT_IDS = ['EXP-013', 'EXP-014', 'EXP-015', 'EXP-027', 'EXP-028'];
const THEME_CYCLE = ['terminal', 'light', 'dark'];

const state = {
  theme: 'terminal',
  view: 'directorio',
  search: '',
  status: 'all',
  category: 'all',
  sort: 'featured',
  votes: getVotes(),
  remoteVoteDeltas: {},
  remotePersistedVotes: false,
  customNotes: getCustomNotes(),
  noteVotes: getNoteVotes(),
  remoteNotesByDossier: {},
  customDossiers: getCustomDossiers(),
  remoteApprovedDossiers: [],
  dossierOverrides: {},
  selectedDossierId: 'EXP-013',
  activeDossierId: null,
  shareFormat: 'landscape',
  spotlightIdx: 0,
  backendHealth: null,
  pendingPrefillCriteria: null
};

const els = {
  wireTrack: document.getElementById('wire-track'),
  ledgerTotal: document.getElementById('ledger-total'),
  ledgerConfirmed: document.getElementById('ledger-confirmed'),
  ledgerPending: document.getElementById('ledger-pending'),
  spotlightCard: document.getElementById('spotlight-card'),
  heroQuizBtn: document.getElementById('hero-quiz-btn'),
  heroRandomBtn: document.getElementById('hero-random-btn'),
  termRandomBtn: document.getElementById('term-random-btn'),
  searchInput: document.getElementById('search-input'),
  categorySelect: document.getElementById('category-select'),
  sortSelect: document.getElementById('sort-select'),
  statusPills: document.getElementById('status-pills'),
  resultsCount: document.getElementById('results-count'),
  resetFiltersBtn: document.getElementById('reset-filters-btn'),
  dossierGrid: document.getElementById('dossier-grid'),
  termInspector: document.getElementById('term-inspector'),
  termRadar: document.getElementById('term-radar'),
  quizContainer: document.getElementById('quiz-container'),
  engineStatusStrip: document.getElementById('engine-status-strip'),
  verifyForm: document.getElementById('verify-form'),
  verifyPresets: document.getElementById('verify-presets'),
  verifyResult: document.getElementById('verify-result'),
  verifyRecentFeed: document.getElementById('verify-recent-feed'),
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
let inspectorCountdownTimer = null;

function isTerminalTheme() {
  return state.theme === 'terminal';
}

function isTerminalSplitDesktop() {
  return isTerminalTheme() && window.innerWidth > 960;
}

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
  }, 3200);
}

function applyEditorialOverride(dossier) {
  const ov = state.dossierOverrides[dossier.id];
  if (!ov) return dossier;
  return {
    ...dossier,
    status: ov.status || dossier.status,
    criteria: ov.criteria || dossier.criteria,
    editorialNote: ov.editorialNote || null
  };
}

function getAllDossiers() {
  const seen = new Set();
  const merged = [];
  for (const d of [...state.remoteApprovedDossiers, ...state.customDossiers, ...DOSSIERS]) {
    if (!seen.has(d.id)) {
      seen.add(d.id);
      merged.push(applyEditorialOverride(d));
    }
  }
  return merged;
}

function getDossierById(id) {
  const target = String(id || '').trim().toUpperCase();
  return getAllDossiers().find((d) => d.id.toUpperCase() === target) || null;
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
   Backend Sync (Health + Supabase Votes + Approved Submissions + Overrides)
   -------------------------------------------------------------------------- */

async function hydrateBackend() {
  const [health, remoteVotes, publicSubs] = await Promise.all([
    fetchBackendHealth(),
    fetchRemoteVoteCounts(),
    fetchPublicSubmissions()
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

  let needsRerender = false;

  if (publicSubs?.ok && publicSubs.data?.persisted) {
    state.remoteApprovedDossiers = publicSubs.data.dossiers || [];
    state.dossierOverrides = publicSubs.data.overrides || {};
    needsRerender = true;
  }

  if (remoteVotes?.ok && remoteVotes.data?.persisted) {
    state.remotePersistedVotes = true;
    state.remoteVoteDeltas = remoteVotes.data.counts || {};
    needsRerender = true;
  }

  if (needsRerender) {
    renderLedger();
    renderStatusPills();
    renderSpotlight();
    renderDirectory();
    renderTermRadar();
    renderWireTicker();
    if (isTerminalSplitDesktop()) {
      const sel = getDossierById(state.selectedDossierId) || getAllDossiers()[0];
      if (sel) renderTerminalInspector(sel);
    }
    if (state.view === 'matriz') renderMatrixView();
    if (state.activeDossierId) {
      const active = getDossierById(state.activeDossierId);
      if (active) renderDossierDetailInto(els.drawerContent, active, { isInline: false });
    }
  }

  const pendingInitial = detectInitialDossierId();
  if (pendingInitial && !state.activeDossierId) {
    const found = getDossierById(pendingInitial);
    if (found) openDossier(found.id);
  }
}

/* --------------------------------------------------------------------------
   Theme Handling (Terminal Ámbar <-> Papel <-> Microfilm)
   -------------------------------------------------------------------------- */

function applyTheme(theme) {
  const valid = THEME_CYCLE.includes(theme) ? theme : 'terminal';
  state.theme = valid;
  document.documentElement.setAttribute('data-theme', valid);

  if (els.themeToggle) {
    const nextLabel =
      valid === 'terminal' ? 'Modo Papel' : valid === 'light' ? 'Microfilm' : 'Terminal';
    els.themeToggle.textContent = nextLabel;
    els.themeToggle.setAttribute('aria-label', `Cambiar tema a ${nextLabel}`);
  }

  renderDirectory();
  renderTermRadar();
  if (isTerminalSplitDesktop()) {
    if (state.activeDossierId) closeDossierDrawer();
    const sel = getDossierById(state.selectedDossierId) || getAllDossiers()[0];
    if (sel) renderTerminalInspector(sel);
  }
}

function initTheme() {
  const saved = getSavedTheme();
  applyTheme(saved && THEME_CYCLE.includes(saved) ? saved : 'terminal');
}

/* --------------------------------------------------------------------------
   Kinetic Classified Wire Ticker
   -------------------------------------------------------------------------- */

function renderWireTicker() {
  if (!els.wireTrack) return;
  const featured = getAllDossiers().slice(0, 12);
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
    btn.addEventListener('click', () => {
      if (state.view !== 'directorio' && isTerminalSplitDesktop()) switchView('directorio');
      openDossier(btn.dataset.wireId);
    });
  });
}

/* --------------------------------------------------------------------------
   Viral Spotlight Card + Live Ticking Countdown in Hero (Papel / Microfilm)
   -------------------------------------------------------------------------- */

function updateCountdownInside(rootEl, deadlineIso) {
  if (!rootEl || !deadlineIso) return;
  const numD = rootEl.querySelector('[data-cd="days"]');
  const numH = rootEl.querySelector('[data-cd="hours"]');
  const numM = rootEl.querySelector('[data-cd="mins"]');
  const numS = rootEl.querySelector('[data-cd="secs"]');
  if (!numD) return;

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
  const social = buildSocialShareLinks(d, userVote, comm);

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
        <div class="countdown__unit"><span class="countdown__num" data-cd="days">--</span><span class="countdown__lbl">Días</span></div>
        <div class="countdown__unit"><span class="countdown__num" data-cd="hours">--</span><span class="countdown__lbl">Horas</span></div>
        <div class="countdown__unit"><span class="countdown__num" data-cd="mins">--</span><span class="countdown__lbl">Min</span></div>
        <div class="countdown__unit"><span class="countdown__num" data-cd="secs">--</span><span class="countdown__lbl">Seg</span></div>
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
    updateCountdownInside(els.spotlightCard, d.deadline);
    countdownTimer = setInterval(() => updateCountdownInside(els.spotlightCard, d.deadline), 1000);
  }

  document.getElementById('spot-next-btn').addEventListener('click', () => {
    state.spotlightIdx = (state.spotlightIdx + 1) % SPOTLIGHT_IDS.length;
    renderSpotlight();
  });

  document.getElementById('spot-open-btn').addEventListener('click', () => openDossier(d.id));

  els.spotlightCard.querySelectorAll('[data-spot-vote]').forEach((btn) => {
    btn.addEventListener('click', () => castVote(d.id, btn.dataset.spotVote));
  });
}

function rerenderVoteDependentViews(dossierId) {
  renderSpotlight();
  renderDirectory();
  renderTermRadar();
  renderWireTicker();
  if (state.view === 'matriz') renderMatrixView();
  if (isTerminalSplitDesktop() && state.selectedDossierId === dossierId) {
    const sel = getDossierById(dossierId);
    if (sel) renderTerminalInspector(sel);
  }
  if (state.activeDossierId === dossierId) {
    const d = getDossierById(dossierId);
    if (d) renderDossierDetailInto(els.drawerContent, d, { isInline: false });
  }
}

async function castVote(dossierId, stance) {
  const prevVote = state.votes[dossierId] || null;
  const prevDeltaSnapshot = state.remoteVoteDeltas[dossierId]
    ? { ...state.remoteVoteDeltas[dossierId] }
    : null;

  state.votes = setVote(dossierId, stance);
  const nextStance = state.votes[dossierId] || 'clear';

  if (state.remotePersistedVotes) {
    const cur = state.remoteVoteDeltas[dossierId] || { yes: 0, no: 0 };
    const next = { ...cur };
    if (prevVote === 'yes') next.yes = Math.max(0, next.yes - 1);
    if (prevVote === 'no') next.no = Math.max(0, next.no - 1);
    if (nextStance === 'yes') next.yes += 1;
    if (nextStance === 'no') next.no += 1;
    state.remoteVoteDeltas[dossierId] = next;
  }

  rerenderVoteDependentViews(dossierId);
  showToast(state.votes[dossierId] ? 'Voto registrado en el termómetro comunitario' : 'Voto retirado');

  const res = await pushVoteToBackend(dossierId, nextStance);
  if (res?.ok && res.data?.persisted) {
    state.remotePersistedVotes = true;
    state.remoteVoteDeltas[dossierId] = { yes: res.data.yes, no: res.data.no };
    rerenderVoteDependentViews(dossierId);
  } else if (!res.unavailable && !res.ok) {
    state.votes = setVote(dossierId, prevVote || nextStance);
    if (prevDeltaSnapshot) state.remoteVoteDeltas[dossierId] = prevDeltaSnapshot;
    rerenderVoteDependentViews(dossierId);
    showToast(res.data?.error || 'No se pudo sincronizar el voto');
  }
}

/* --------------------------------------------------------------------------
   Ledger, Filters & Far-Right Radar Watchlist (CryptoPanic Style)
   -------------------------------------------------------------------------- */

function renderLedger() {
  const all = getAllDossiers();
  const confirmed = all.filter((d) => d.status === 'confirmada').length;
  const pending = all.filter((d) => d.status === 'en_curso').length;

  els.ledgerTotal.textContent = all.length;
  els.ledgerConfirmed.textContent = confirmed;
  els.ledgerPending.textContent = pending;
}

function renderTermRadar() {
  if (!els.termRadar) return;
  const all = getAllDossiers();
  const confirmed = all.filter((d) => d.status === 'confirmada').length;
  const pending = all.filter((d) => d.status === 'en_curso').length;

  const ranked = all
    .map((d) => {
      const ev = computeEvidenceScore(d.criteria);
      const comm = getCommunityStats(d);
      const gap = computeGap(ev, comm.percent);
      const priority = d.status === 'en_curso' ? 1000 + gap : gap;
      return { d, ev, comm, gap, priority };
    })
    .sort((a, b) => b.priority - a.priority)
    .slice(0, 14);

  els.termRadar.innerHTML = `
    <div class="term-radar__head">RADAR · HYPE</div>
    <div class="term-radar__kpis">
      <div class="term-radar__kpi"><strong>${all.length}</strong><span>EXP</span></div>
      <div class="term-radar__kpi"><strong style="color:var(--status-confirmada);">${confirmed}</strong><span>REAL</span></div>
      <div class="term-radar__kpi"><strong style="color:var(--status-en-curso);">${pending}</strong><span>LIVE</span></div>
    </div>
    ${ranked
      .map(({ d, ev, gap }) => {
        const isSel = d.id === state.selectedDossierId;
        const gapTxt = gap > 0 ? `+${gap}` : `${gap}`;
        const gapCls = gap >= 20 ? 'term-radar__gap' : 'term-radar__gap term-radar__gap--ok';
        const ascii = getAsciiArtForDossier(d.id);
        return `
          <button type="button" class="term-radar__item ${isSel ? 'is-selected' : ''}" data-radar-id="${escapeHtml(d.id)}">
            <div class="term-radar__top">
              <span>${escapeHtml(d.id)}</span>
              <span class="${gapCls}">${gapTxt}</span>
            </div>
            <div class="term-radar__sub">${escapeHtml(ascii.glyph)} EV ${ev}% · ${escapeHtml(d.title)}</div>
          </button>
        `;
      })
      .join('')}
  `;

  els.termRadar.querySelectorAll('[data-radar-id]').forEach((btn) => {
    btn.addEventListener('click', () => openDossier(btn.dataset.radarId));
  });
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
   View 1: Directory (Dense Terminal Feed in CryptoPanic mode | Cards in Papel/Microfilm)
   -------------------------------------------------------------------------- */

function renderDirectory() {
  const list = getFilteredDossiers();
  const total = getAllDossiers().length;
  els.resultsCount.textContent = isTerminalTheme()
    ? `DIR /EXPEDIENTES · ${list.length}/${total} REGISTROS · HAZ CLIC PARA INSPECCIONAR SIGILO ASCII`
    : `Mostrando ${list.length} de ${total} expedientes`;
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

  if (isTerminalTheme()) {
    els.dossierGrid.innerHTML = list
      .map((d) => {
        const ev = computeEvidenceScore(d.criteria);
        const userVote = state.votes[d.id] || null;
        const comm = getCommunityStats(d);
        const status = STATUS_META[d.status] || STATUS_META.abierto;
        const deadline = formatDeadlineInfo(d.deadline);
        const ascii = getAsciiArtForDossier(d.id);
        const isSel = d.id === state.selectedDossierId;

        return `
          <article
            class="term-row ${isSel ? 'is-selected' : ''}"
            data-id="${escapeHtml(d.id)}"
            tabindex="0"
            role="button"
            aria-label="Abrir expediente ${escapeHtml(d.id)}: ${escapeHtml(d.title)}"
          >
            <div class="term-row__id">
              <span class="term-row__code">${escapeHtml(d.id)}</span>
              <span class="term-row__glyph">${escapeHtml(ascii.glyph)}</span>
              <span>${escapeHtml(String(d.originYear))}</span>
            </div>

            <div class="term-row__main">
              <h2 class="term-row__title">${escapeHtml(d.title)}</h2>
              <div class="term-row__meta">
                <span class="term-row__source">↳ ${escapeHtml(d.originPlace)}</span>
                <span class="term-row__votes">
                  <button
                    type="button"
                    class="term-vote-mini ${userVote === 'yes' ? 'is-voted-yes' : ''}"
                    data-qv-id="${escapeHtml(d.id)}"
                    data-qv-stance="yes"
                  >▲${comm.yes}</button>
                  <button
                    type="button"
                    class="term-vote-mini ${userVote === 'no' ? 'is-voted-no' : ''}"
                    data-qv-id="${escapeHtml(d.id)}"
                    data-qv-stance="no"
                  >▼${comm.no}</button>
                </span>
                ${deadline && d.status === 'en_curso' ? `<span class="deadline-tag">${escapeHtml(deadline.shortLabel)}</span>` : ''}
              </div>
            </div>

            <div class="term-row__right">
              <div class="term-row__nums">
                <span class="term-num-ev">EV ${ev}%</span>
                <span class="term-num-hype">HP ${comm.percent}%</span>
              </div>
              <span class="term-tag term-tag--${escapeHtml(d.status)}">${escapeHtml(status.shortLabel)}</span>
            </div>
          </article>
        `;
      })
      .join('');
  } else {
    els.dossierGrid.innerHTML = list
      .map((d, idx) => {
        const ev = computeEvidenceScore(d.criteria);
        const userVote = state.votes[d.id] || null;
        const comm = getCommunityStats(d);
        const gap = computeGap(ev, comm.percent);
        const status = STATUS_META[d.status] || STATUS_META.abierto;
        const deadline = formatDeadlineInfo(d.deadline);
        const ascii = getAsciiArtForDossier(d.id);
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

            <div class="ascii-panel">
              <div class="ascii-panel__bar">
                <span>${escapeHtml(ascii.code)}</span>
                <span>${escapeHtml(ascii.glyph)}</span>
              </div>
              <pre class="ascii-sigil ascii-sigil--card">${escapeHtml(ascii.art)}</pre>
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
  }

  els.dossierGrid.querySelectorAll('[data-id]').forEach((card) => {
    const id = card.dataset.id;
    card.addEventListener('click', () => openDossier(id));
    card.addEventListener('keydown', (e) => {
      if (e.target === card && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        openDossier(id);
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
      openDossier(btn.dataset.qsId, { scrollToShare: true });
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
  renderMatrixChart(
    els.matrixContainer,
    all,
    state.votes,
    (id) => openDossier(id, { forceModal: true }),
    (d) => getCommunityStats(d)
  );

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
    item.addEventListener('click', () => openDossier(item.dataset.openId, { forceModal: true }));
  });
}

/* --------------------------------------------------------------------------
   View 4: Sources Track Record + Exportable PNG Cards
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
            <div style="margin-top: 10px;">
              <button type="button" class="btn btn--subtle btn--sm" data-export-source="${escapeHtml(src.id)}">
                Descargar ficha PNG ↗
              </button>
            </div>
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
              <div class="source-stats__cell"><strong>${src.verifiedHits}</strong>Aciertos</div>
              <div class="source-stats__cell"><strong>${src.partialHits}</strong>Parciales</div>
              <div class="source-stats__cell"><strong>${src.misses}</strong>Fallos</div>
              <div class="source-stats__cell"><strong>${src.pending}</strong>En curso</div>
            </div>
          </div>
        </article>
      `;
    })
    .join('');

  els.sourcesList.querySelectorAll('[data-export-source]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const src = getSourceById(btn.dataset.exportSource);
      if (!src) return;
      const offscreen = document.createElement('canvas');
      drawSourceCard(offscreen, src);
      downloadShareCard(offscreen, `track-record-${src.id}-archivo-veredicto`);
      showToast(`Tarjeta PNG de «${src.name.slice(0, 28)}» descargada`);
    });
  });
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
   Unified Dossier Renderer (Right-Pane Terminal Inspector + Modal Drawer)
   -------------------------------------------------------------------------- */

function updateBrowserUrlForDossier(dossierId) {
  if (!window.location.origin.startsWith('http')) {
    if (dossierId) history.replaceState(null, '', `#${dossierId}`);
    else history.replaceState(null, '', window.location.pathname + window.location.search);
    return;
  }
  if (dossierId) {
    const targetPath = `/expediente/${encodeURIComponent(dossierId)}`;
    if (window.location.pathname !== targetPath) {
      history.replaceState(null, '', targetPath);
    }
  } else if (window.location.pathname.startsWith('/expediente/') || window.location.hash) {
    history.replaceState(null, '', '/');
  }
}

async function openDossier(dossierId, opts = {}) {
  const dossier = getDossierById(dossierId);
  if (!dossier) return;
  state.selectedDossierId = dossier.id;
  updateBrowserUrlForDossier(dossier.id);

  if (isTerminalSplitDesktop() && state.view === 'directorio' && !opts.forceModal) {
    renderDirectory();
    renderTermRadar();
    renderTerminalInspector(dossier, opts);
    const notesRes = await fetchRemoteNotes(dossier.id);
    if (notesRes?.ok && notesRes.data?.persisted && state.selectedDossierId === dossier.id) {
      state.remoteNotesByDossier[dossier.id] = notesRes.data.notes || [];
      renderTerminalInspector(dossier);
    }
    return;
  }

  state.activeDossierId = dossier.id;
  renderDossierDetailInto(els.drawerContent, dossier, { isInline: false });
  els.drawerBackdrop.classList.add('is-open');
  els.drawerBackdrop.setAttribute('aria-hidden', 'false');
  document.body.style.overflow = 'hidden';

  if (opts.scrollToShare) {
    requestAnimationFrame(() => {
      const shareSection = els.drawerContent.querySelector('[data-share-section]');
      if (shareSection) shareSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  } else {
    els.drawerContent.scrollTop = 0;
  }

  const notesRes = await fetchRemoteNotes(dossier.id);
  if (notesRes?.ok && notesRes.data?.persisted && state.activeDossierId === dossier.id) {
    state.remoteNotesByDossier[dossier.id] = notesRes.data.notes || [];
    renderDossierDetailInto(els.drawerContent, dossier, { isInline: false });
  }
}

function renderTerminalInspector(dossier, opts = {}) {
  if (!els.termInspector || !dossier) return;
  renderDossierDetailInto(els.termInspector, dossier, { isInline: true });
  if (opts.scrollToShare) {
    requestAnimationFrame(() => {
      const shareSection = els.termInspector.querySelector('[data-share-section]');
      if (shareSection) shareSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  } else {
    els.termInspector.scrollTop = 0;
  }
}

function closeDossierDrawer() {
  state.activeDossierId = null;
  els.drawerBackdrop.classList.remove('is-open');
  els.drawerBackdrop.setAttribute('aria-hidden', 'true');
  document.body.style.overflow = '';
  if (!isTerminalSplitDesktop()) {
    updateBrowserUrlForDossier(null);
  }
}

function isUuid(id) {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(String(id || ''));
}

function renderDossierDetailInto(container, dossier, { isInline = false } = {}) {
  if (!container || !dossier) return;
  const ev = computeEvidenceScore(dossier.criteria);
  const userVote = state.votes[dossier.id] || null;
  const comm = getCommunityStats(dossier);
  const status = STATUS_META[dossier.status] || STATUS_META.abierto;
  const sourceObj = getSourceById(dossier.originSourceId);
  const deadline = formatDeadlineInfo(dossier.deadline);
  const quadrant = getQuadrantLabel(ev, comm.percent);
  const ascii = getAsciiArtForDossier(dossier.id);
  const remoteNotes = state.remoteNotesByDossier[dossier.id] || [];
  const localNotes = state.customNotes[dossier.id] || [];
  const allNotes = [...remoteNotes, ...localNotes, ...(dossier.communityNotes || [])].sort(
    (a, b) =>
      ((b.helpfulYes || 0) - (b.helpfulNo || 0)) - ((a.helpfulYes || 0) - (a.helpfulNo || 0))
  );
  const social = buildSocialShareLinks(dossier, userVote, comm);

  container.innerHTML = `
    <div class="drawer__header">
      <div style="display: flex; align-items: center; gap: 10px; flex-wrap: wrap;">
        <span class="dossier-code">${escapeHtml(dossier.id)}</span>
        <span class="stamp stamp--${escapeHtml(dossier.status)} stamp--slam">${escapeHtml(status.label)}</span>
      </div>
      <div style="display: flex; gap: 6px;">
        <button type="button" class="btn btn--subtle btn--sm" data-act="copy-link">Copiar URL</button>
        ${
          isInline
            ? `<button type="button" class="btn btn--subtle btn--sm" data-act="open-modal">Expandir ↗</button>`
            : `<button type="button" class="btn btn--sm" data-act="close" aria-label="Cerrar expediente">Cerrar ✕</button>`
        }
      </div>
    </div>

    <div class="drawer__body">
      <!-- Creepy Bespoke ASCII Sigil Console -->
      <div class="ascii-panel">
        <div class="ascii-panel__bar">
          <span>SIGIL // ${escapeHtml(ascii.code)}</span>
          <span>${escapeHtml(dossier.id)} · ${escapeHtml(String(dossier.originYear))}</span>
        </div>
        <pre class="ascii-sigil">${escapeHtml(ascii.art)}</pre>
      </div>

      <div>
        <h2 class="drawer__title">${escapeHtml(dossier.title)}</h2>
        <p class="drawer__subtitle">${escapeHtml(dossier.subtitle)}</p>
        <div class="drawer__meta-line">
          <span>Categoría: ${escapeHtml(dossier.category)}</span>
          <span>Origen: ${escapeHtml(String(dossier.originYear))} (${escapeHtml(dossier.originPlace)})</span>
          <span>Cuadrante: ${escapeHtml(quadrant)}</span>
          ${deadline ? `<span class="deadline-tag">${escapeHtml(deadline.label)}</span>` : ''}
        </div>
        ${
          dossier.editorialNote
            ? `<div class="verify-alert verify-alert--ok" style="margin-top:10px;"><strong>Actualización editorial:</strong> ${escapeHtml(dossier.editorialNote)}</div>`
            : ''
        }
      </div>

      ${
        dossier.deadline && dossier.status === 'en_curso'
          ? `
        <div class="countdown" aria-label="Cuenta atrás hasta fecha de revisión">
          <div class="countdown__unit"><span class="countdown__num" data-cd="days">--</span><span class="countdown__lbl">Días</span></div>
          <div class="countdown__unit"><span class="countdown__num" data-cd="hours">--</span><span class="countdown__lbl">Horas</span></div>
          <div class="countdown__unit"><span class="countdown__num" data-cd="mins">--</span><span class="countdown__lbl">Min</span></div>
          <div class="countdown__unit"><span class="countdown__num" data-cd="secs">--</span><span class="countdown__lbl">Seg</span></div>
        </div>
      `
          : ''
      }

      <!-- Dual Verdict Panel -->
      <div class="verdict-panel">
        <div class="score-box">
          <div class="score-box__label">Índice de evidencia documental</div>
          <div class="score-box__num score-box__num--ev">${ev}%</div>
          <div class="meter__track">
            <div class="meter__fill meter__fill--evidence" style="width: ${ev}%"></div>
          </div>
          <p style="font-size: 0.76rem; color: var(--ink-muted); margin: 8px 0 0;">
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
            <button type="button" class="vote-btn ${userVote === 'yes' ? 'is-active-yes' : ''}" data-vote="yes">
              ${dossier.status === 'en_curso' ? 'Ocurrirá' : 'Es real'} (${comm.yes})
            </button>
            <button type="button" class="vote-btn ${userVote === 'no' ? 'is-active-no' : ''}" data-vote="no">
              ${dossier.status === 'en_curso' ? 'Humo' : 'Es humo'} (${comm.no})
            </button>
          </div>
        </div>
      </div>

      <!-- Summary -->
      <div class="detail-block">
        <h3 class="detail-block__title">Resumen del expediente</h3>
        <p style="margin: 0; font-size: 0.88rem;">${escapeHtml(dossier.summary)}</p>
      </div>

      <!-- Live Audit Trigger -->
      <div class="detail-block">
        <div style="display:flex; justify-content:space-between; align-items:center; gap:10px; flex-wrap:wrap; margin-bottom:10px;">
          <h3 class="detail-block__title" style="margin:0;">Auditoría en vivo (Fact Check · Wayback · Polymarket · Jev)</h3>
          <button type="button" class="btn btn--sm" data-act="live-audit">Auditar fuentes ahora ↻</button>
        </div>
        <div data-slot="live-audit-out"></div>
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
      <div class="detail-block" data-share-section="1">
        <h3 class="detail-block__title">Kit viral para compartir (X, Reddit, TikTok &amp; Stories)</h3>
        <div class="share-format-tabs">
          <button type="button" class="status-pill" data-share-fmt="landscape" aria-pressed="${state.shareFormat === 'landscape'}">
            Horizontal 16:9 (X / Reddit)
          </button>
          <button type="button" class="status-pill" data-share-fmt="story" aria-pressed="${state.shareFormat === 'story'}">
            Vertical 9:16 (Stories / TikTok)
          </button>
        </div>

        <div class="share-canvas-wrap">
          <canvas data-slot="share-canvas" class="share-canvas-preview" aria-label="Vista previa de tarjeta viral"></canvas>
        </div>

        <div class="share-actions-row">
          <button type="button" class="btn btn--accent" data-act="download-card">Descargar PNG</button>
          <a class="btn" href="${social.xUrl}" target="_blank" rel="noopener noreferrer" style="text-decoration: none;">Publicar en X ↗</a>
          <a class="btn" href="${social.waUrl}" target="_blank" rel="noopener noreferrer" style="text-decoration: none;">WhatsApp ↗</a>
          <button type="button" class="btn btn--subtle" data-act="copy-summary">Copiar texto</button>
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

      <!-- Structured Community Notes + Helpfulness Voting -->
      <div class="detail-block">
        <h3 class="detail-block__title">Notas de la Comunidad con fuente (${allNotes.length})</h3>
        <p style="font-size: 0.78rem; color: var(--ink-muted); margin: 0 0 12px;">
          Cada nota exige URL verificable, pasa el guardrail de <strong>TypeSafe Jev</strong> y la comunidad vota si aporta contexto útil.
        </p>

        <div class="notes-list">
          ${
            allNotes.length === 0
              ? '<div class="note-card"><p style="color: var(--ink-muted); margin: 0;">Todavía no hay notas comunitarias en este expediente.</p></div>'
              : allNotes
                  .map((n, idx) => {
                    const href = safeUrl(n.sourceUrl);
                    const score = (n.helpfulYes || 0) - (n.helpfulNo || 0);
                    const isFeatured = idx === 0 && score >= 1;
                    const myVote = state.noteVotes[n.id];
                    const canRemoteVote = isUuid(n.id);
                    return `
                  <div class="note-card ${isFeatured ? 'note-card--featured' : ''}">
                    <div class="note-card__meta">
                      <span>
                        ${isFeatured ? '<span class="note-featured-tag">★ NOTA DESTACADA</span> ' : ''}
                        ${escapeHtml(n.author)} · ${escapeHtml(String(n.stance || 'contexto').toUpperCase())}
                      </span>
                      <span>${escapeHtml(n.date)}</span>
                    </div>
                    <p>${escapeHtml(n.text)}</p>
                    <div class="note-card__foot">
                      ${
                        href
                          ? `<a href="${escapeHtml(href)}" target="_blank" rel="noopener noreferrer" style="font-size: 0.76rem;">Fuente citada ↗</a>`
                          : '<span></span>'
                      }
                      ${
                        canRemoteVote
                          ? `<div class="note-helpful-bar">
                               <span>¿Útil?</span>
                               <button type="button" class="note-vote-btn ${myVote === true ? 'is-yes' : ''}" data-note-vote="${escapeHtml(n.id)}" data-helpful="true">
                                 Útil (${n.helpfulYes || 0})
                               </button>
                               <button type="button" class="note-vote-btn ${myVote === false ? 'is-no' : ''}" data-note-vote="${escapeHtml(n.id)}" data-helpful="false">
                                 No útil (${n.helpfulNo || 0})
                               </button>
                             </div>`
                          : ''
                      }
                    </div>
                  </div>
                `;
                  })
                  .join('')
          }
        </div>

        <form data-slot="note-form" class="form-stack">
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

  if (isInline) {
    clearInterval(inspectorCountdownTimer);
    if (dossier.deadline && dossier.status === 'en_curso') {
      updateCountdownInside(container, dossier.deadline);
      inspectorCountdownTimer = setInterval(() => updateCountdownInside(container, dossier.deadline), 1000);
    }
  } else if (dossier.deadline && dossier.status === 'en_curso') {
    updateCountdownInside(container, dossier.deadline);
  }

  const canvas = container.querySelector('[data-slot="share-canvas"]');
  if (canvas) {
    drawShareCard(canvas, dossier, userVote, state.shareFormat, comm);
  }

  const closeBtn = container.querySelector('[data-act="close"]');
  if (closeBtn) closeBtn.addEventListener('click', closeDossierDrawer);

  const expandBtn = container.querySelector('[data-act="open-modal"]');
  if (expandBtn) expandBtn.addEventListener('click', () => openDossier(dossier.id, { forceModal: true }));

  const auditBtn = container.querySelector('[data-act="live-audit"]');
  const auditOut = container.querySelector('[data-slot="live-audit-out"]');
  if (auditBtn && auditOut) {
    auditBtn.addEventListener('click', () => {
      async function runAudit(forceRefresh = false) {
        auditBtn.disabled = true;
        auditBtn.textContent = 'Consultando...';
        auditOut.innerHTML = '<div class="verify-loading">Auditando fuentes y pasando guardrail Jev...</div>';
        const firstUrl = dossier.sources?.[0]?.url || '';
        const res = await runLiveVerification({
          claim: dossier.title,
          sourceUrl: firstUrl,
          dossierId: dossier.id,
          forceRefresh
        });
        auditBtn.disabled = false;
        auditBtn.textContent = 'Auditar fuentes ahora ↻';
        if (res.unavailable) {
          auditOut.innerHTML =
            '<div class="verify-alert verify-alert--warn">API <code>/api/verify</code> no disponible en modo estático.</div>';
          return;
        }
        if (!res.ok || !res.data?.ok) {
          auditOut.innerHTML = `<div class="verify-alert verify-alert--danger">${escapeHtml(res.data?.error || 'Error al auditar.')}</div>`;
          return;
        }
        auditOut.innerHTML = renderVerificationReportMarkup(res.data, { showCreateButton: false, showShareKit: false });
        bindReportInteractiveActions(auditOut, res.data, {
          onRefresh: () => runAudit(true),
          onToast: showToast
        });
      }
      runAudit(false);
    });
  }

  const copyLinkBtn = container.querySelector('[data-act="copy-link"]');
  if (copyLinkBtn) {
    copyLinkBtn.addEventListener('click', async () => {
      const url = getDossierShareUrl(dossier.id);
      try {
        await navigator.clipboard.writeText(url);
        showToast(`Enlace SEO copiado: /expediente/${dossier.id}`);
      } catch {
        showToast(url);
      }
    });
  }

  const copySummaryBtn = container.querySelector('[data-act="copy-summary"]');
  if (copySummaryBtn) {
    copySummaryBtn.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(social.copyText);
        showToast('Texto viral copiado al portapapeles');
      } catch {
        showToast('Copiado listo');
      }
    });
  }

  container.querySelectorAll('[data-share-fmt]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.shareFormat = btn.dataset.shareFmt;
      container.querySelectorAll('[data-share-fmt]').forEach((b) => {
        b.setAttribute('aria-pressed', String(b.dataset.shareFmt === state.shareFormat));
      });
      if (canvas) drawShareCard(canvas, dossier, userVote, state.shareFormat, comm);
    });
  });

  const dlBtn = container.querySelector('[data-act="download-card"]');
  if (dlBtn) {
    dlBtn.addEventListener('click', () => {
      if (canvas) {
        downloadShareCard(canvas, `${dossier.id.toLowerCase()}-${state.shareFormat}-archivo-veredicto`);
        showToast(`Tarjeta ${state.shareFormat === 'story' ? '9:16' : '16:9'} descargada`);
      }
    });
  }

  container.querySelectorAll('[data-vote]').forEach((btn) => {
    btn.addEventListener('click', () => castVote(dossier.id, btn.dataset.vote));
  });

  container.querySelectorAll('[data-note-vote]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const noteId = btn.dataset.noteVote;
      const helpful = btn.dataset.helpful === 'true';
      state.noteVotes = setNoteVote(noteId, helpful);
      const res = await voteCommunityNote({ noteId, helpful });
      if (res?.ok && res.data?.persisted) {
        const list = state.remoteNotesByDossier[dossier.id] || [];
        const target = list.find((item) => item.id === noteId);
        if (target) {
          target.helpfulYes = res.data.helpfulYes;
          target.helpfulNo = res.data.helpfulNo;
        }
        renderDossierDetailInto(container, dossier, { isInline });
        showToast(helpful ? 'Valorada como nota útil' : 'Valoración registrada');
      } else if (!res.unavailable && !res.ok) {
        showToast(res.data?.error || 'No se pudo valorar la nota');
      }
    });
  });

  const noteForm = container.querySelector('[data-slot="note-form"]');
  if (noteForm) {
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
        renderDossierDetailInto(container, dossier, { isInline });
        showToast('Nota aprobada y guardada en Supabase');
        return;
      }

      const note = {
        id: `cn-local-${Date.now()}`,
        author: payload.author,
        stance: payload.stance,
        text: payload.text,
        sourceUrl: url,
        helpfulYes: 0,
        helpfulNo: 0,
        date: new Date().toISOString().slice(0, 10)
      };
      state.customNotes = addCommunityNote(dossier.id, note);
      renderDossierDetailInto(container, dossier, { isInline });
      showToast('Nota validada y guardada en local');
    });
  }
}

/* --------------------------------------------------------------------------
   Propose New Dossier Modal
   -------------------------------------------------------------------------- */

function openProposeModal(prefill = null) {
  state.pendingPrefillCriteria = null;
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
    if (prefill.detectedDeadline) {
      const deadlineInput = f.querySelector('[name="deadline"]');
      if (deadlineInput) deadlineInput.value = prefill.detectedDeadline;
    }
    if (prefill.evaluation?.criteria) {
      state.pendingPrefillCriteria = prefill.evaluation.criteria;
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

async function handleProposeSubmit(e) {
  e.preventDefault();
  const fd = new FormData(els.proposeForm);
  const sourceLink = safeUrl(fd.get('sourceUrl'));
  if (!sourceLink) {
    showToast('Incluye un enlace de fuente válido (https://...)');
    return;
  }

  const submitBtn = els.proposeForm.querySelector('button[type="submit"]');
  const payload = {
    title: String(fd.get('title')).trim(),
    subtitle: String(fd.get('subtitle')).trim(),
    status: String(fd.get('status')),
    category: String(fd.get('category')),
    originYear: Number(fd.get('originYear')) || new Date().getFullYear(),
    originSourceId: String(fd.get('originSourceId') || '4chan-x-pol'),
    originPlace: String(fd.get('originPlace')).trim() || 'Internet / Comunidad',
    deadline: fd.get('deadline') ? String(fd.get('deadline')) : null,
    summary: String(fd.get('summary')).trim(),
    sourceUrl: sourceLink,
    criteria: state.pendingPrefillCriteria || undefined
  };

  submitBtn.disabled = true;
  submitBtn.textContent = 'Validando con Jev...';

  const res = await submitNewDossier(payload);

  submitBtn.disabled = false;
  submitBtn.textContent = 'Registrar expediente';

  if (!res.unavailable && !res.ok) {
    showToast(res.data?.error || 'Propuesta rechazada por política editorial');
    return;
  }

  if (res.ok && res.data?.persisted) {
    els.proposeForm.reset();
    state.pendingPrefillCriteria = null;
    closeProposeModal();
    showToast(res.data.message || 'Propuesta enviada a la cola editorial de Supabase');
    return;
  }

  const nextNum = getAllDossiers().length + 1;
  const id = `EXP-${String(nextNum).padStart(3, '0')}`;
  const newDossier = {
    id,
    ...payload,
    featured: true,
    criteria: payload.criteria || {
      primaryDocs: 5,
      independentCorroboration: 6,
      falsifiability: 6,
      empiricalConsistency: 6,
      sourceTrackRecord: 5
    },
    communityYes: 1,
    communityNo: 0,
    whatWasTrue: ['Propuesta comunitaria pendiente de auditoría editorial.'],
    whatWasFalse: ['Nivel de evidencia provisional en espera de fuentes adicionales.'],
    timeline: [
      { year: String(payload.originYear), label: 'Expediente registrado en archivo local.', type: 'origen' }
    ],
    sources: [{ label: 'Fuente aportada', url: sourceLink }],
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
  renderTermRadar();
  if (state.view === 'matriz') renderMatrixView();
  showToast(`Expediente ${id} añadido a tu archivo local`);
  openDossier(id);
}

/* --------------------------------------------------------------------------
   Navigation, Newsletter & Initialization
   -------------------------------------------------------------------------- */

function switchView(viewName) {
  state.view = viewName;
  els.navTabs.forEach((tab) => {
    tab.setAttribute('aria-selected', String(tab.dataset.view === viewName));
  });
  Object.entries(els.views).forEach(([key, section]) => {
    if (section) section.hidden = key !== viewName;
  });

  if (viewName === 'directorio' && isTerminalSplitDesktop()) {
    const sel = getDossierById(state.selectedDossierId) || getAllDossiers()[0];
    if (sel) renderTerminalInspector(sel);
  }
  if (viewName === 'matriz') renderMatrixView();
  if (viewName === 'fuentes') renderSourcesView();
  if (viewName === 'reto' && quizController) quizController.render();
}

function openRandomDossier() {
  const all = getAllDossiers();
  const currentId = isTerminalSplitDesktop() ? state.selectedDossierId : state.activeDossierId;
  const pool = all.filter((d) => d.id !== currentId);
  const pick = pool[Math.floor(Math.random() * pool.length)] || all[0];
  if (pick) openDossier(pick.id);
}

function initNewsletter() {
  const existing = getSubscribedEmail();
  if (existing && els.newsletterFeedback) {
    els.newsletterFeedback.textContent = `Suscripción activa registrada para ${existing}.`;
  }

  els.newsletterForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const email = els.newsletterEmail.value.trim();
    if (!email || !email.includes('@')) return;

    const btn = els.newsletterForm.querySelector('button[type="submit"]');
    btn.disabled = true;
    btn.textContent = 'Guardando...';

    const res = await subscribeNewsletter(email, 'web_footer');

    btn.disabled = false;
    btn.textContent = 'Suscribirme';

    if (!res.unavailable && !res.ok) {
      els.newsletterFeedback.textContent = res.data?.error || 'No se pudo completar la suscripción.';
      showToast(res.data?.error || 'Error al suscribirse');
      return;
    }

    saveSubscribedEmail(email);
    els.newsletterEmail.value = '';
    if (res.ok && res.data?.persisted) {
      els.newsletterFeedback.textContent =
        res.data.message || `¡Suscripción confirmada en Supabase para ${email}!`;
      showToast('Suscripción guardada en El Parte Semanal');
    } else {
      els.newsletterFeedback.textContent = `Suscripción local guardada para ${email}.`;
      showToast('Suscripción registrada en local');
    }
  });
}

function detectInitialDossierId() {
  if (window.__INITIAL_DOSSIER_ID__) return String(window.__INITIAL_DOSSIER_ID__).trim();
  const pathMatch = window.location.pathname.match(/^\/expediente\/([^/?#]+)/i);
  if (pathMatch) return decodeURIComponent(pathMatch[1]).trim();
  const hashId = window.location.hash.replace('#', '').trim();
  return hashId || null;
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

  if (els.termRandomBtn) {
    els.termRandomBtn.addEventListener('click', openRandomDossier);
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
    const idx = THEME_CYCLE.indexOf(state.theme);
    const next = THEME_CYCLE[(idx + 1) % THEME_CYCLE.length];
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
  renderTermRadar();
  renderSourcesView();
  initMethodologyCalculator();
  initNewsletter();
  initVerifierPanel({
    formEl: els.verifyForm,
    resultEl: els.verifyResult,
    presetsEl: els.verifyPresets,
    recentEl: els.verifyRecentFeed,
    onPrefillProposal: (data) => openProposeModal(data),
    onToast: showToast
  });
  quizController = createQuizController(els.quizContainer, {
    onOpenDossier: (id) => openDossier(id, { forceModal: true }),
    onToast: showToast
  });
  bindEvents();
  hydrateBackend();

  const initialId = detectInitialDossierId();
  if (initialId && getDossierById(initialId)) {
    openDossier(initialId);
  } else if (isTerminalSplitDesktop()) {
    const first = getDossierById(state.selectedDossierId) || getAllDossiers()[0];
    if (first) {
      renderTerminalInspector(first);
      fetchRemoteNotes(first.id).then((notesRes) => {
        if (notesRes?.ok && notesRes.data?.persisted && state.selectedDossierId === first.id) {
          state.remoteNotesByDossier[first.id] = notesRes.data.notes || [];
          renderTerminalInspector(first);
        }
      });
    }
  }
}

init();
