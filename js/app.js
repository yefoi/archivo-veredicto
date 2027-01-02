/**
 * TinfoilRadar | Controlador principal (v3.9)
 * Terminal-Directorio + Modo Papel + Modo Microfilm, teclado J/K, atajos ?,
 * arte ASCII, radar 3 modos, Watchlist, URL bidireccional y 5 idiomas.
 */

import { DOSSIERS, STATUS_META, CATEGORIES } from '../data/dossiers.js?v=7.4';
import { SOURCES, getSourceById, computeSourceAccuracy } from '../data/sources.js?v=7.4';
import { getAsciiArtForDossier } from '../data/asciiArt.js?v=7.4';
import { getBooksForDossier, buildBookLinks } from '../data/books.js?v=7.4';
import { getExcerptForDossier } from '../data/excerpts.js?v=7.4';
import {
  ARCHIVE_LAST_REVIEWED,
  MIN_COMMUNITY_VOTES,
  DOSSIER_TYPES,
  SCORE_BANDS,
  CRITERIA_META,
  getDossierType,
  getViralBuzzScore,
  buildCommunityStatsFromCounts,
  getEffectiveHypeMetric,
  computeEvidenceScore,
  computeCommunityScore,
  computeGap,
  formatDeadlineInfo,
  getQuadrantLabel,
  isDossierResolved,
  computeCriticalEyeStats,
  getEvidenceHistory,
  getRecentMovements
} from './scoring.js?v=7.4';
import {
  getVotes,
  getVoteMeta,
  setVote,
  getForecasts,
  saveForecast,
  getBlindModePref,
  getCustomNotes,
  addCommunityNote,
  getNoteVotes,
  setNoteVote,
  getCustomDossiers,
  saveCustomDossier,
  getSavedTheme,
  saveTheme,
  getSubscribedEmail,
  saveSubscribedEmail,
  getWatchlist,
  toggleWatchlistItem,
  getVisitedDossiers,
  markDossierVisited,
  recordSiteVisit,
  getTerminalPrefs,
  saveTerminalPrefs
} from './storage.js?v=7.4';
import { renderMatrixChart } from './matrix.js?v=7.4';
import {
  drawShareCard,
  drawSourceCard,
  drawAsciiPosterCard,
  drawVoteReceiptCard,
  drawVerdictDayCard,
  buildAsciiShareText,
  buildVoteSharePayload,
  buildVerdictSharePayload,
  formatVoteDateShort,
  downloadShareCard,
  buildSocialShareLinks,
  getDossierShareUrl
} from './shareCard.js?v=7.4';
import { createQuizController } from './quiz.js?v=7.4';
import { createCompareController } from './compare.js?v=7.4';
import { createHigherLowerController } from './higherLower.js?v=7.4';
import {
  fetchBackendHealth,
  fetchLiveSignals,
  sendVisitorHeartbeat,
  fetchRemoteVoteCounts,
  pushVoteToBackend,
  fetchRemoteNotes,
  submitNoteToBackend,
  voteCommunityNote,
  runLiveVerification,
  fetchPublicSubmissions,
  submitNewDossier,
  subscribeNewsletter
} from './api.js?v=7.4';
import {
  renderEngineBadges,
  renderVerificationReportMarkup,
  bindReportInteractiveActions,
  initVerifierPanel
} from './verifier.js?v=7.4';
import {
  SUPPORTED_LANGS,
  getLang,
  setLang,
  hasExplicitUrlLang,
  hasManualLangChoice,
  loadLocaleData,
  t,
  getStatusText,
  getCategoryLabel,
  getCriteriaText,
  getDateLocale,
  localizeDossier,
  localizeSource,
  applyStaticTranslations
} from './i18n.js?v=7.4';
import { renderHowItWorksView } from './guide.js?v=7.4';

const SPOTLIGHT_IDS = ['EXP-071', 'EXP-073', 'EXP-072', 'EXP-013', 'EXP-014', 'EXP-015', 'EXP-027', 'EXP-028', 'EXP-044', 'EXP-045', 'EXP-046', 'EXP-065', 'EXP-066', 'EXP-067'];
const THEME_CYCLE = ['terminal', 'light', 'dark'];
const VIEW_ORDER = ['directorio', 'reto', 'verificador', 'matriz', 'fuentes', 'metodologia', 'guia'];
const VALID_SORTS = new Set([
  'featured',
  'id_asc',
  'id_desc',
  'hype_gap',
  'evidence_desc',
  'evidence_asc',
  'deadline',
  'newest',
  'alpha'
]);

function extractDossierNum(id) {
  const m = String(id || '').match(/\d+/);
  return m ? Number(m[0]) : 0;
}

const initialPrefs = getTerminalPrefs();
const siteVisitCount = recordSiteVisit();
const initialHideEntryGaps =
  initialPrefs.hideEntryGaps === true || initialPrefs.hideEntryGaps === false
    ? initialPrefs.hideEntryGaps
    : siteVisitCount >= 2;

const state = {
  theme: 'terminal',
  view: 'directorio',
  search: '',
  dossierType: 'all', // 'all' | 'historia' | 'teoria' | 'prediccion'
  status: 'all',
  category: 'all',
  sort: 'featured',
  filtersOpen: false,
  hideEntryGaps: initialHideEntryGaps,
  highHypeOnly: Boolean(initialPrefs.highHypeOnly),
  watchlistOnly: Boolean(initialPrefs.watchlistOnly),
  compactFeed: Boolean(initialPrefs.compact),
  crtEnabled: initialPrefs.crt !== false,
  radarMode: initialPrefs.radarMode || 'hype', // 'hoy' | 'hype' | 'reloj' | 'real'
  quizMode: 'daily', // 'daily' | 'hol'
  matrixMode: 'matrix', // 'matrix' | 'compare'
  activeCollection: null,
  trendingDossiers: [],
  recentVotes: [],
  watchlist: getWatchlist(),
  visited: getVisitedDossiers(),
  votes: getVotes(),
  voteMeta: getVoteMeta(),
  forecasts: getForecasts(),
  revealedDossiers: new Set(),
  remoteVoteDeltas: {},
  remotePersistedVotes: false,
  customNotes: getCustomNotes(),
  noteVotes: getNoteVotes(),
  remoteNotesByDossier: {},
  customDossiers: getCustomDossiers(),
  remoteApprovedDossiers: [],
  dossierOverrides: {},
  selectedDossierId: 'EXP-013',
  lastAnimatedAsciiId: null,
  activeDossierId: null,
  shareFormat: 'landscape',
  spotlightIdx: 0,
  backendHealth: null,
  liveSignals: {},
  liveSignalsUpdatedAt: null,
  visitors: { persisted: false, onlineNow: 1, last24h: 1, total: 1 },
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
  gapsEntryStrip: document.getElementById('gaps-entry-strip'),
  typeTabs: document.getElementById('type-tabs'),
  filtersToggleBtn: document.getElementById('filters-toggle-btn'),
  filtersActiveBadge: document.getElementById('filters-active-badge'),
  toolbarAdvanced: document.getElementById('toolbar-advanced'),
  entryReopenBtn: document.getElementById('entry-reopen-btn'),
  categorySelect: document.getElementById('category-select'),
  sortSelect: document.getElementById('sort-select'),
  statusPills: document.getElementById('status-pills'),
  hypeOnlyToggle: document.getElementById('hype-only-toggle'),
  watchlistOnlyBtn: document.getElementById('watchlist-only-btn'),
  watchlistCount: document.getElementById('watchlist-count'),
  densityToggleBtn: document.getElementById('density-toggle-btn'),
  crtToggleBtn: document.getElementById('crt-toggle-btn'),
  shortcutsBtn: document.getElementById('shortcuts-btn'),
  shortcutsBackdrop: document.getElementById('shortcuts-backdrop'),
  closeShortcutsBtn: document.getElementById('close-shortcuts-btn'),
  eyeOpenBtn: document.getElementById('eye-open-btn'),
  eyeCountBadge: document.getElementById('eye-count-badge'),
  eyeBackdrop: document.getElementById('eye-backdrop'),
  closeEyeBtn: document.getElementById('close-eye-btn'),
  eyeModalBody: document.getElementById('eye-modal-body'),
  installAppBtn: document.getElementById('install-app-btn'),
  installBackdrop: document.getElementById('install-backdrop'),
  closeInstallBtn: document.getElementById('close-install-btn'),
  installModalBody: document.getElementById('install-modal-body'),
  openNewsletterBtn: document.getElementById('open-newsletter-btn'),
  newsletterModalBackdrop: document.getElementById('newsletter-modal-backdrop'),
  closeNewsletterModalBtn: document.getElementById('close-newsletter-modal-btn'),
  newsletterModalForm: document.getElementById('newsletter-modal-form'),
  newsletterModalEmail: document.getElementById('newsletter-modal-email'),
  newsletterModalSubmit: document.getElementById('newsletter-modal-submit'),
  newsletterModalFeedback: document.getElementById('newsletter-modal-feedback'),
  termTelemetry: document.getElementById('term-telemetry'),
  liveCounterBar: document.getElementById('live-counter-bar'),
  guideContainer: document.getElementById('guide-container'),
  resultsCount: document.getElementById('results-count'),
  resetFiltersBtn: document.getElementById('reset-filters-btn'),
  dossierGrid: document.getElementById('dossier-grid'),
  termInspector: document.getElementById('term-inspector'),
  termRadar: document.getElementById('term-radar'),
  collectionBanner: document.getElementById('collection-banner'),
  quizContainer: document.getElementById('quiz-container'),
  holContainer: document.getElementById('hol-container'),
  engineStatusStrip: document.getElementById('engine-status-strip'),
  verifyForm: document.getElementById('verify-form'),
  verifyPresets: document.getElementById('verify-presets'),
  verifyResult: document.getElementById('verify-result'),
  verifyRecentFeed: document.getElementById('verify-recent-feed'),
  matrixModePanel: document.getElementById('matrix-mode-panel'),
  matrixContainer: document.getElementById('matrix-container'),
  compareContainer: document.getElementById('compare-container'),
  gapsHighlights: document.getElementById('gaps-highlights'),
  sourcesList: document.getElementById('sources-list'),
  navTabs: document.querySelectorAll('.nav-tab'),
  views: {
    directorio: document.getElementById('view-directorio'),
    reto: document.getElementById('view-reto'),
    verificador: document.getElementById('view-verificador'),
    matriz: document.getElementById('view-matriz'),
    fuentes: document.getElementById('view-fuentes'),
    metodologia: document.getElementById('view-metodologia'),
    guia: document.getElementById('view-guia')
  },
  themeToggle: document.getElementById('theme-toggle'),
  langSelect: document.getElementById('lang-select'),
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
  calcVerdict: document.getElementById('calc-verdict'),
  methodologyRubric: document.getElementById('methodology-rubric')
};

let quizController = null;
let holController = null;
let compareController = null;
let countdownTimer = null;
let inspectorCountdownTimer = null;
let asciiDecryptTimer = null;
let deferredInstallPrompt = null;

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

function highlightMatch(text, query) {
  const safe = escapeHtml(text);
  const q = String(query || '').trim();
  if (q.length < 2) return safe;
  const escapedRe = q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return safe.replace(new RegExp(`(${escapedRe})`, 'gi'), '<mark class="term-hl">$1</mark>');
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
let toastHoverBound = false;

function hideToast() {
  if (!els.toast) return;
  clearTimeout(toastTimer);
  els.toast.classList.remove('is-visible', 'is-interactive');
}

function scheduleToastHide(ms) {
  clearTimeout(toastTimer);
  toastTimer = setTimeout(hideToast, ms);
}

function showToast(message) {
  if (!els.toast) return;
  els.toast.classList.remove('is-interactive');
  els.toast.textContent = message;
  els.toast.classList.add('is-visible');
  scheduleToastHide(3200);
}

function downloadVoteReceiptPng(dossier, stance, votedAtIso, comm) {
  if (!dossier || !stance) return;
  const offscreen = document.createElement('canvas');
  drawVoteReceiptCard(offscreen, dossier, stance, votedAtIso, comm);
  downloadShareCard(offscreen, `${dossier.id.toLowerCase()}-voto-${stance}-tinfoilradar`);
  showToast(t('voteReceiptPngSaved', { id: dossier.id }));
}

async function copyVoteReceiptText(payload) {
  if (!payload) return;
  try {
    await navigator.clipboard.writeText(payload.copyText);
    showToast(t('voteReceiptCopied'));
  } catch {
    showToast(payload.pageUrl);
  }
}

function showVoteShareToast(dossier, stance, votedAtIso, comm) {
  if (!els.toast || !dossier || !stance) return;
  const payload = buildVoteSharePayload(dossier, stance, votedAtIso, comm);
  const subText = !comm.hasQuorum
    ? t('voteQuorumNudge', { need: comm.votesNeeded })
    : t('voteShareInvite');

  els.toast.classList.add('is-interactive');
  els.toast.innerHTML = `
    <div class="toast-vote__head">
      <div>
        <div class="toast-vote__title">✓ ${escapeHtml(t('voteRecordedTitle', { stance: payload.stanceLabel, id: dossier.id }))} · ${escapeHtml(payload.dateStr)}</div>
        <div class="toast-vote__sub">${escapeHtml(subText)}</div>
      </div>
      <button type="button" class="toast-vote__close" data-toast-act="close" aria-label="Close">✕</button>
    </div>
    <div class="toast-vote__actions">
      <a class="vote-share-pill vote-share-pill--x" href="${escapeHtml(payload.xUrl)}" target="_blank" rel="noopener noreferrer">X ↗</a>
      <a class="vote-share-pill" href="${escapeHtml(payload.waUrl)}" target="_blank" rel="noopener noreferrer">WhatsApp ↗</a>
      <button type="button" class="vote-share-pill" data-toast-act="copy">${escapeHtml(t('voteShareCopy'))}</button>
      <button type="button" class="vote-share-pill" data-toast-act="png">${escapeHtml(t('voteSharePng'))}</button>
    </div>
  `;

  els.toast.querySelector('[data-toast-act="close"]')?.addEventListener('click', hideToast);
  els.toast.querySelector('[data-toast-act="copy"]')?.addEventListener('click', () => copyVoteReceiptText(payload));
  els.toast.querySelector('[data-toast-act="png"]')?.addEventListener('click', () => {
    downloadVoteReceiptPng(dossier, stance, votedAtIso, comm);
  });

  if (!toastHoverBound) {
    toastHoverBound = true;
    els.toast.addEventListener('mouseenter', () => {
      if (els.toast.classList.contains('is-interactive')) clearTimeout(toastTimer);
    });
    els.toast.addEventListener('mouseleave', () => {
      if (els.toast.classList.contains('is-interactive') && els.toast.classList.contains('is-visible')) {
        scheduleToastHide(3500);
      }
    });
  }

  els.toast.classList.add('is-visible');
  scheduleToastHide(7500);
}

function showWatchAlertToast(dossierId) {
  if (!els.toast) return;
  els.toast.classList.add('is-interactive');
  els.toast.innerHTML = `
    <div class="toast-vote__head">
      <div>
        <div class="toast-vote__title">★ ${escapeHtml(dossierId)}</div>
        <div class="toast-vote__sub">${escapeHtml(t('watchAlertAsk', { id: dossierId }))}</div>
      </div>
      <button type="button" class="toast-vote__close" data-toast-act="close" aria-label="Close">✕</button>
    </div>
    <form class="toast-watch-form" data-toast-watch-form>
      <input type="email" name="email" required placeholder="${escapeHtml(t('newsPlaceholder'))}" aria-label="Email" />
      <button type="submit" class="vote-share-pill vote-share-pill--x">${escapeHtml(t('watchAlertBtn'))}</button>
    </form>
  `;

  els.toast.querySelector('[data-toast-act="close"]')?.addEventListener('click', hideToast);
  els.toast.querySelector('[data-toast-watch-form]')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const inp = e.target.querySelector('input[name="email"]');
    const email = String(inp?.value || '').trim();
    if (!email || !email.includes('@')) return;
    const btn = e.target.querySelector('button[type="submit"]');
    if (btn) {
      btn.disabled = true;
      btn.textContent = '...';
    }
    const res = await subscribeNewsletter(email, `watch_${dossierId}`, {
      lang: getLang(),
      watchedDossierId: dossierId
    });
    if (!res.unavailable && !res.ok) {
      showToast(res.data?.error || 'Error');
      return;
    }
    saveSubscribedEmail(email);
    syncNewsletterCtaState();
    renderEntryGaps();
    showToast(t('watchAlertSynced', { id: dossierId }));
  });

  if (!toastHoverBound) {
    toastHoverBound = true;
    els.toast.addEventListener('mouseenter', () => {
      if (els.toast.classList.contains('is-interactive')) clearTimeout(toastTimer);
    });
    els.toast.addEventListener('mouseleave', () => {
      if (els.toast.classList.contains('is-interactive') && els.toast.classList.contains('is-visible')) {
        scheduleToastHide(3500);
      }
    });
  }

  els.toast.classList.add('is-visible');
  scheduleToastHide(9000);
}

function renderEvolutionSparklineMarkup(dossier) {
  const hist = getEvidenceHistory(dossier);
  if (!hist || hist.length < 2) return '';
  const W = 250;
  const H = 44;
  const padX = 10;
  const padY = 8;
  const usableW = W - padX * 2;
  const usableH = H - padY * 2;
  const coords = hist.map((pt, i) => {
    const x = padX + (hist.length === 1 ? usableW / 2 : (i / (hist.length - 1)) * usableW);
    const y = padY + usableH - (Math.max(0, Math.min(100, pt.score)) / 100) * usableH;
    return { ...pt, x: Number(x.toFixed(1)), y: Number(y.toFixed(1)) };
  });
  const lineD = coords.map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x},${p.y}`).join(' ');
  const areaD = `${lineD} L${coords[coords.length - 1].x},${H - padY} L${coords[0].x},${H - padY} Z`;
  const first = coords[0];
  const last = coords[coords.length - 1];
  const delta = last.score - first.score;
  const deltaStr = delta > 0 ? `+${delta} pts` : `${delta} pts`;
  const deltaCls = delta > 0 ? 'evo-delta--up' : delta < 0 ? 'evo-delta--down' : '';

  return `
    <div class="evo-spark-box">
      <div class="evo-spark-box__head">
        <span>${escapeHtml(t('evoTitle'))}</span>
        <span class="evo-spark-box__delta ${deltaCls}">${escapeHtml(first.label)}: ${first.score}/100 → ${escapeHtml(last.label)}: ${last.score}/100 (${escapeHtml(deltaStr)})</span>
      </div>
      <svg class="evo-spark-svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" role="img" aria-label="${escapeHtml(t('evoTitle'))}">
        <path d="${areaD}" class="evo-spark-area"></path>
        <path d="${lineD}" class="evo-spark-line"></path>
        ${coords
          .map(
            (p, idx) => `
          <circle cx="${p.x}" cy="${p.y}" r="${idx === coords.length - 1 ? 3.4 : 2.3}" class="evo-spark-dot ${idx === coords.length - 1 ? 'is-last' : ''}">
            <title>${escapeHtml(p.label)}: ${p.score}/100 (${escapeHtml(p.note || '')})</title>
          </circle>
        `
          )
          .join('')}
      </svg>
    </div>
  `;
}

function syncEyeBadge() {
  const stats = computeCriticalEyeStats(state.forecasts, getAllDossiers());
  if (els.eyeCountBadge) {
    els.eyeCountBadge.textContent = String(stats.total);
    els.eyeCountBadge.hidden = stats.total === 0;
  }
  return stats;
}

function renderEyeModal() {
  if (!els.eyeModalBody) return;
  const stats = syncEyeBadge();
  const scoreDisplay = stats.eyeScore !== null ? `${stats.eyeScore}/100` : '--';

  els.eyeModalBody.innerHTML = `
    <p style="font-size: 0.82rem; color: var(--ink-secondary); margin: 0 0 14px;">${escapeHtml(t('eyeModalDesc'))}</p>
    <div class="eye-kpis">
      <div class="eye-kpi"><span>${escapeHtml(t('eyeScoreLabel'))}</span><strong>${escapeHtml(scoreDisplay)}</strong><em>${escapeHtml(t(stats.rankKey))}</em></div>
      <div class="eye-kpi"><span>${escapeHtml(t('eyePendingLabel'))}</span><strong>${stats.pending}</strong></div>
      <div class="eye-kpi"><span>${escapeHtml(t('eyeResolvedLabel'))}</span><strong>${stats.resolved}</strong></div>
      <div class="eye-kpi"><span>${escapeHtml(t('eyeHitsLabel'))}</span><strong>${stats.hits}/${stats.resolved}</strong></div>
    </div>
    ${
      stats.total === 0
        ? `
      <div class="eye-empty">
        <strong>${escapeHtml(t('eyeEmptyTitle'))}</strong>
        <p>${escapeHtml(t('eyeEmptyDesc'))}</p>
      </div>
    `
        : `
      <div class="eye-list">
        ${stats.items
          .map((it) => {
            const ev = computeEvidenceScore(it.dossier.criteria);
            const dl = fmtDeadline(it.dossier.deadline);
            const badge = it.resolved
              ? it.hit
                ? `<span class="eye-badge eye-badge--hit">✓ ${it.itemScore}/100</span>`
                : `<span class="eye-badge eye-badge--miss">✕ ${it.itemScore}/100</span>`
              : `<span class="eye-badge eye-badge--pending">${escapeHtml(dl ? dl.shortLabel : getStatusText(it.dossier.status, true))}</span>`;
            return `
              <button type="button" class="eye-row" data-eye-dossier="${escapeHtml(it.id)}">
                <div class="eye-row__top">
                  <span class="dossier-code">${escapeHtml(it.id)}</span>
                  <span>${escapeHtml(it.dossier.title)}</span>
                </div>
                <div class="eye-row__foot">
                  <span>◎ <strong>${it.prob}%</strong></span>
                  <span>${escapeHtml(t('evLabelShort'))} ${ev}/100</span>
                  ${badge}
                </div>
              </button>
            `;
          })
          .join('')}
      </div>
      <div style="display:flex; justify-content:flex-end; margin-top:12px;">
        <button type="button" class="btn btn--primary btn--sm" id="eye-copy-summary-btn">${escapeHtml(t('eyeCopyBtn'))}</button>
      </div>
    `
    }
  `;

  els.eyeModalBody.querySelectorAll('[data-eye-dossier]').forEach((btn) => {
    btn.addEventListener('click', () => {
      closeEyeModal();
      if (state.view !== 'directorio') switchView('directorio');
      openDossier(btn.dataset.eyeDossier);
    });
  });

  els.eyeModalBody.querySelector('#eye-copy-summary-btn')?.addEventListener('click', async () => {
    const lines = [
      `TinfoilRadar | ${t('eyeBtnLabel')}: ${scoreDisplay} (${t(stats.rankKey)})`,
      `${t('eyePendingLabel')}: ${stats.pending} · ${t('eyeResolvedLabel')}: ${stats.resolved} · ${t('eyeHitsLabel')}: ${stats.hits}/${stats.resolved}`,
      ...stats.items.slice(0, 6).map((it) => `- ${it.id}: ${it.prob}% (${it.dossier.title.slice(0, 48)})`),
      'https://tinfoilradar.vercel.app/'
    ];
    try {
      await navigator.clipboard.writeText(lines.join('\n'));
      showToast(t('eyeCopiedToast'));
    } catch {
      showToast(t('eyeCopiedToast'));
    }
  });
}

function openEyeModal() {
  if (!els.eyeBackdrop) return;
  renderEyeModal();
  els.eyeBackdrop.classList.add('is-open');
  els.eyeBackdrop.setAttribute('aria-hidden', 'false');
}

function closeEyeModal() {
  if (!els.eyeBackdrop) return;
  els.eyeBackdrop.classList.remove('is-open');
  els.eyeBackdrop.setAttribute('aria-hidden', 'true');
}

function isStandalonePwa() {
  try {
    return (
      window.matchMedia?.('(display-mode: standalone)')?.matches ||
      window.matchMedia?.('(display-mode: window-controls-overlay)')?.matches ||
      window.navigator.standalone === true
    );
  } catch {
    return false;
  }
}

function isIosSafariDevice() {
  const ua = navigator.userAgent || '';
  return /iphone|ipad|ipod/i.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
}

function syncInstallButtonState() {
  if (!els.installAppBtn) return;
  if (isStandalonePwa()) {
    els.installAppBtn.hidden = true;
    return;
  }
  els.installAppBtn.hidden = false;
  els.installAppBtn.classList.toggle('is-ready', Boolean(deferredInstallPrompt));
}

function renderInstallModal() {
  if (!els.installModalBody) return;
  const isIos = isIosSafariDevice();
  const hasNative = Boolean(deferredInstallPrompt);
  const stepsHtml = isIos
    ? `<div>${escapeHtml(t('installIosStep1'))}</div><div>${escapeHtml(t('installIosStep2'))}</div>`
    : `<div>${escapeHtml(t('installDesktopStep1'))}</div><div>${escapeHtml(t('installDesktopStep2'))}</div>`;

  els.installModalBody.innerHTML = `
    <div class="install-modal__head-preview">
      <img src="/assets/icon-192.png" alt="TinfoilRadar" width="44" height="44" />
      <div>
        <strong>TinfoilRadar</strong>
        <span>tinfoilradar.vercel.app · PWA</span>
      </div>
    </div>
    <p class="install-modal__lead">${escapeHtml(t('installModalLead'))}</p>
    ${
      hasNative
        ? `<button type="button" class="btn btn--primary" id="install-native-trigger" style="width:100%; margin-bottom:10px;">↓ ${escapeHtml(t('installNativeBtn'))}</button>`
        : ''
    }
    <div class="install-steps">${stepsHtml}</div>
  `;

  els.installModalBody.querySelector('#install-native-trigger')?.addEventListener('click', () => {
    triggerNativeInstallPrompt();
  });
}

function openInstallModal() {
  if (!els.installBackdrop) return;
  renderInstallModal();
  els.installBackdrop.classList.add('is-open');
  els.installBackdrop.setAttribute('aria-hidden', 'false');
}

function closeInstallModal() {
  if (!els.installBackdrop) return;
  els.installBackdrop.classList.remove('is-open');
  els.installBackdrop.setAttribute('aria-hidden', 'true');
}

function openNewsletterModal() {
  if (!els.newsletterModalBackdrop) return;
  const existing = getSubscribedEmail();
  if (els.newsletterModalFeedback) {
    els.newsletterModalFeedback.textContent = existing ? `✓ ${existing}` : '';
  }
  els.newsletterModalBackdrop.classList.add('is-open');
  els.newsletterModalBackdrop.setAttribute('aria-hidden', 'false');
  setTimeout(() => els.newsletterModalEmail?.focus(), 60);
}

function closeNewsletterModal() {
  if (!els.newsletterModalBackdrop) return;
  els.newsletterModalBackdrop.classList.remove('is-open');
  els.newsletterModalBackdrop.setAttribute('aria-hidden', 'true');
}

function syncNewsletterCtaState() {
  const isSub = Boolean(getSubscribedEmail());
  if (els.openNewsletterBtn) {
    els.openNewsletterBtn.classList.toggle('is-subscribed', isSub);
  }
}

async function triggerNativeInstallPrompt() {
  if (!deferredInstallPrompt) {
    openInstallModal();
    return;
  }
  const promptEvt = deferredInstallPrompt;
  deferredInstallPrompt = null;
  syncInstallButtonState();
  try {
    await promptEvt.prompt();
    const choice = await promptEvt.userChoice;
    if (choice?.outcome === 'accepted') {
      closeInstallModal();
      showToast(t('installSuccessToast'));
    }
  } catch {
    openInstallModal();
  }
}

function initPwaInstall() {
  syncInstallButtonState();

  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredInstallPrompt = e;
    syncInstallButtonState();
  });

  window.addEventListener('appinstalled', () => {
    deferredInstallPrompt = null;
    syncInstallButtonState();
    closeInstallModal();
    showToast(t('installSuccessToast'));
  });

  if (
    'serviceWorker' in navigator &&
    (window.location.protocol === 'https:' || window.location.hostname === 'localhost')
  ) {
    navigator.serviceWorker.register('/sw.js', { scope: '/' }).catch(() => {});
  }
}

function applyEditorialOverride(dossier) {
  const ov = state.dossierOverrides[dossier.id];
  if (!ov) return dossier;
  return {
    ...dossier,
    status: ov.status || dossier.status,
    criteria: ov.criteria || dossier.criteria,
    editorialNote: ov.editorialNote || null,
    updatedAt: ov.updatedAt || null
  };
}

function getAllDossiers() {
  const seen = new Set();
  const merged = [];
  for (const d of [...state.remoteApprovedDossiers, ...state.customDossiers, ...DOSSIERS]) {
    if (!seen.has(d.id)) {
      seen.add(d.id);
      const overridden = applyEditorialOverride(d);
      const localized = localizeDossier(overridden);
      merged.push({ ...localized, _rawTitle: overridden.title });
    }
  }
  return merged;
}

function fmtDeadline(deadlineIso) {
  return formatDeadlineInfo(deadlineIso, { locale: getDateLocale(), t });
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
    return buildCommunityStatsFromCounts(yes, no);
  }
  return computeCommunityScore(dossier, state.votes[dossier.id]);
}

function getDossierTypeTag(typeKey) {
  if (typeKey === 'historia') return t('typeTagHistoria');
  if (typeKey === 'prediccion') return t('typeTagPrediccion');
  return t('typeTagTeoria');
}

function getDossierTypeShort(typeKey) {
  if (typeKey === 'historia') return t('typeHistoria');
  if (typeKey === 'prediccion') return t('typePrediccion');
  return t('typeTeoria');
}

function getDossierTypeNote(typeKey) {
  if (typeKey === 'historia') return t('typeNoteHistoria');
  if (typeKey === 'prediccion') return t('typeNotePrediccion');
  return t('typeNoteTeoria');
}

function getShortCritLabel(key) {
  const map = {
    primaryDocs: 'critShortDocs',
    independentCorroboration: 'critShortCorrob',
    falsifiability: 'critShortChecks',
    empiricalConsistency: 'critShortConsist',
    sourceTrackRecord: 'critShortSource'
  };
  return t(map[key] || key);
}

function buildEvidenceTooltip(dossier, ev) {
  const parts = CRITERIA_META.map((c) => `${getShortCritLabel(c.key)} ${dossier.criteria?.[c.key] ?? 0}/${c.max}`);
  return `${t('evMeterTitle')} (${ev}/100): ${parts.join(' · ')}`;
}

function getRelatedDossiers(dossier) {
  const all = getAllDossiers().filter((d) => d.id !== dossier.id);
  return all
    .map((d) => {
      let score = 0;
      if (d.category === dossier.category) score += 3;
      if (d.originSourceId === dossier.originSourceId) score += 2;
      if (d.status === dossier.status) score += 1;
      return { d, score };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, 3)
    .map((x) => x.d);
}

/* --------------------------------------------------------------------------
   Teletype / Glitch Decrypt Animation for Creepy ASCII Sigils
   -------------------------------------------------------------------------- */

function animateAsciiDecrypt(preEl, targetArt, dossierId) {
  if (!preEl || !targetArt) return;
  const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduced || state.lastAnimatedAsciiId === dossierId) {
    preEl.textContent = targetArt;
    return;
  }

  state.lastAnimatedAsciiId = dossierId;
  clearInterval(asciiDecryptTimer);

  const noiseChars = '░▒▓#@%+=:./\\';
  const chars = Array.from(targetArt);
  const totalFrames = 7;
  let frame = 0;

  asciiDecryptTimer = setInterval(() => {
    frame += 1;
    const threshold = frame / totalFrames;
    if (frame >= totalFrames) {
      clearInterval(asciiDecryptTimer);
      preEl.textContent = targetArt;
      return;
    }
    const out = chars
      .map((ch, i) => {
        if (ch === '\n' || ch === ' ') return ch;
        const revealPoint = ((i * 17) % 100) / 100;
        if (revealPoint <= threshold) return ch;
        return noiseChars[(i + frame * 3) % noiseChars.length];
      })
      .join('');
    preEl.textContent = out;
  }, 34);
}

/* --------------------------------------------------------------------------
   Live UTC System Telemetry Clock
   -------------------------------------------------------------------------- */

function renderVisitorCounters() {
  const v = state.visitors || { onlineNow: 1, last24h: 1, total: 1 };
  const on = Math.max(1, Number(v.onlineNow || 0));
  const d24 = Math.max(on, Number(v.last24h || 0));
  const tot = Math.max(d24, Number(v.total || 0));
  const fmt = (n) => n.toLocaleString(getDateLocale());

  if (els.liveCounterBar) {
    els.liveCounterBar.innerHTML = `
      <span class="live-dot" aria-hidden="true"></span>
      <span>${escapeHtml(t('liveOnline'))} <strong>${fmt(on)}</strong></span>
      <span class="live-sep">·</span>
      <span>${escapeHtml(t('live24h'))} <strong>${fmt(d24)}</strong></span>
      <span class="live-sep">·</span>
      <span>${escapeHtml(t('liveTotal'))} <strong>${fmt(tot)}</strong></span>
    `;
  }

  if (els.termTelemetry) {
    const utc = new Date().toISOString().slice(11, 19);
    els.termTelemetry.innerHTML = `<span style="color:#22c55e;">●</span> ON:${fmt(on)} · 24H:${fmt(d24)}<br />TOT:${fmt(tot)} · ${utc}`;
  }
}

function startTelemetryClock() {
  renderVisitorCounters();
  setInterval(renderVisitorCounters, 1000);

  async function ping() {
    if (document.visibilityState === 'hidden') return;
    const res = await sendVisitorHeartbeat(getLang());
    if (res?.ok && res.data?.visitors) {
      state.visitors = res.data.visitors;
      renderVisitorCounters();
    }
  }
  ping();
  setInterval(ping, 60000);
}

/* --------------------------------------------------------------------------
   Backend Sync
   -------------------------------------------------------------------------- */

async function hydrateBackend() {
  // Cargar señales externas en paralelo sin bloquear la hidratación principal
  fetchLiveSignals()
    .then((sigRes) => {
      if (sigRes?.ok && sigRes.data?.signals && typeof sigRes.data.signals === 'object') {
        state.liveSignals = sigRes.data.signals;
        state.liveSignalsUpdatedAt = sigRes.data.updatedAt || null;
        if (isTerminalSplitDesktop() && state.selectedDossierId && state.liveSignals[state.selectedDossierId]) {
          const sel = getDossierById(state.selectedDossierId);
          if (sel) renderTerminalInspector(sel, { skipScrollTop: true });
        }
        if (state.activeDossierId && state.liveSignals[state.activeDossierId]) {
          const active = getDossierById(state.activeDossierId);
          if (active) renderDossierDetailInto(els.drawerContent, active, { isInline: false });
        }
      }
    })
    .catch(() => {});

  const [health, remoteVotes, publicSubs] = await Promise.all([
    fetchBackendHealth(),
    fetchRemoteVoteCounts(),
    fetchPublicSubmissions()
  ]);

  state.backendHealth = health;
  if (health?.ok && health.data?.visitors) {
    state.visitors = health.data.visitors;
    renderVisitorCounters();
  }
  // Autodetección de idioma por ubicación (x-vercel-ip-country) si el usuario no fijó idioma manual ni ?lang=
  if (health?.ok && health.data?.geo?.recommendedLang) {
    const { country, recommendedLang } = health.data.geo;
    if (els.langSelect && country) {
      els.langSelect.title = `Auto (${country})`;
    }
    if (!hasExplicitUrlLang() && !hasManualLangChoice() && !window.__INITIAL_LANG__ && recommendedLang !== getLang()) {
      await handleLanguageChange(recommendedLang, false, { manual: false });
    }
  }
  renderEngineBadges(els.engineStatusStrip, health);

  if (els.backendStatusFoot) {
    const eng = health?.data?.engines;
    if (!eng) {
      els.backendStatusFoot.textContent = t('backendPartial', { n: 0 });
    } else {
      const allActive = eng.supabase && eng.jev && eng.googleFactCheck;
      if (allActive) {
        els.backendStatusFoot.textContent = `● ${t('backendReady')}`;
      } else {
        const count =
          9 + (eng.googleFactCheck ? 1 : 0);
        els.backendStatusFoot.textContent = `● ${t('backendPartial', { n: count })}`;
      }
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
    state.trendingDossiers = Array.isArray(remoteVotes.data.trending) ? remoteVotes.data.trending : [];
    state.recentVotes = Array.isArray(remoteVotes.data.recentVotes) ? remoteVotes.data.recentVotes : [];
    needsRerender = true;
  }

  if (needsRerender) {
    renderLedger();
    renderEntryGaps();
    renderTypeTabs();
    renderStatusPills();
    renderSpotlight();
    renderDirectory();
    renderTermRadar();
    renderWireTicker();
    if (isTerminalSplitDesktop()) {
      const sel = getDossierById(state.selectedDossierId) || getAllDossiers()[0];
      if (sel) renderTerminalInspector(sel, { skipScrollTop: true });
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
    if (found) openDossier(found.id, { pushHistory: false });
  }
}

/* --------------------------------------------------------------------------
   Theme, CRT & Terminal Command Controls
   -------------------------------------------------------------------------- */

function applyCrtState() {
  document.documentElement.setAttribute('data-crt', state.crtEnabled ? 'on' : 'off');
  if (els.crtToggleBtn) {
    els.crtToggleBtn.setAttribute('aria-pressed', String(state.crtEnabled));
  }
}

function applyDensityState() {
  if (els.dossierGrid) {
    els.dossierGrid.classList.toggle('term-feed--compact', state.compactFeed);
  }
  if (els.densityToggleBtn) {
    els.densityToggleBtn.setAttribute('aria-pressed', String(state.compactFeed));
    els.densityToggleBtn.textContent = t('btnCompact');
  }
}

function syncAdvancedFiltersUI() {
  const activeCount =
    (state.status !== 'all' ? 1 : 0) +
    (state.category !== 'all' ? 1 : 0) +
    (state.highHypeOnly ? 1 : 0) +
    (state.watchlistOnly ? 1 : 0);

  if (els.toolbarAdvanced) {
    els.toolbarAdvanced.hidden = !state.filtersOpen;
  }
  if (els.filtersToggleBtn) {
    els.filtersToggleBtn.setAttribute('aria-expanded', String(state.filtersOpen));
    els.filtersToggleBtn.classList.toggle('is-active', state.filtersOpen || activeCount > 0);
  }
  if (els.filtersActiveBadge) {
    els.filtersActiveBadge.textContent = String(activeCount);
    els.filtersActiveBadge.hidden = activeCount === 0;
  }
  if (els.entryReopenBtn) {
    els.entryReopenBtn.hidden = true;
  }
}

function syncToolbarControls() {
  if (els.sortSelect) els.sortSelect.value = state.sort;
  if (els.hypeOnlyToggle) els.hypeOnlyToggle.checked = state.highHypeOnly;
  if (els.watchlistOnlyBtn) {
    els.watchlistOnlyBtn.setAttribute('aria-pressed', String(state.watchlistOnly));
  }
  if (els.watchlistCount) {
    els.watchlistCount.textContent = String(state.watchlist.length);
  }
  applyDensityState();
  applyCrtState();
  syncAdvancedFiltersUI();
}

function applyTheme(theme) {
  const valid = THEME_CYCLE.includes(theme) ? theme : 'terminal';
  state.theme = valid;
  document.documentElement.setAttribute('data-theme', valid);

  if (els.themeToggle) {
    const nextLabel =
      valid === 'terminal' ? t('btnThemePaper') : valid === 'light' ? t('btnThemeMicrofilm') : t('btnThemeTerminal');
    els.themeToggle.textContent = nextLabel;
    els.themeToggle.setAttribute('aria-label', nextLabel);
  }

  syncToolbarControls();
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
        const commObj = getCommunityStats(d);
        const hype = getEffectiveHypeMetric(d, commObj);
        const st = getStatusText(d.status, true).toUpperCase();
        const commLabel = commObj.hasQuorum && commObj.percent !== null
          ? `${t('hpLabelShort')} ${commObj.percent}%`
          : `${t('buzzLabelShort')} ${hype.value}`;
        return `
          <button type="button" class="wire-item" data-wire-id="${escapeHtml(d.id)}">
            <span class="wire-item__code">${escapeHtml(d.id)}</span>
            <span>${escapeHtml(d.title)}</span>
            <span>[${st} · ${t('evLabelShort')} ${ev}/100 / ${commLabel}]</span>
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
   Countdown Utility & Hero Spotlight (Papel / Microfilm)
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
  const hype = getEffectiveHypeMetric(d, comm);
  const gap = computeGap(ev, hype.value);
  const statusShort = getStatusText(d.status, true);
  const social = buildSocialShareLinks(d, userVote, comm);

  els.spotlightCard.innerHTML = `
    <div class="spotlight__top">
      <span class="spotlight__kicker">${escapeHtml(t('spotlightKicker'))} · ${escapeHtml(d.id)}</span>
      <div style="display: flex; align-items: center; gap: 8px;">
        <span class="stamp stamp--${escapeHtml(d.status)}">${escapeHtml(statusShort)}</span>
        <button type="button" class="btn btn--subtle btn--sm" id="spot-next-btn" title="${escapeHtml(t('spotlightNext'))}">
          ↻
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
      <div class="countdown" aria-label="Countdown">
        <div class="countdown__unit"><span class="countdown__num" data-cd="days">--</span><span class="countdown__lbl">${escapeHtml(t('daysUnit'))}</span></div>
        <div class="countdown__unit"><span class="countdown__num" data-cd="hours">--</span><span class="countdown__lbl">${escapeHtml(t('hoursUnit'))}</span></div>
        <div class="countdown__unit"><span class="countdown__num" data-cd="mins">--</span><span class="countdown__lbl">${escapeHtml(t('minUnit'))}</span></div>
        <div class="countdown__unit"><span class="countdown__num" data-cd="secs">--</span><span class="countdown__lbl">${escapeHtml(t('secUnit'))}</span></div>
      </div>
    `
        : ''
    }

    <div class="duel-strip">
      <div>
        <div class="duel-side__label">${escapeHtml(t('evLabelShort'))}</div>
        <div class="duel-side__val duel-side__val--ev">${ev}/100</div>
      </div>
      <span class="duel-vs">${gap > 0 ? `+${gap} HYPE` : `${gap} PTS`}</span>
      <div style="text-align: right;">
        <div class="duel-side__label">${escapeHtml(comm.hasQuorum ? `${t('hpLabelShort')} (${comm.total})` : `${t('buzzLabelShort')} (${comm.total}/${comm.quorumMin})`)}</div>
        <div class="duel-side__val duel-side__val--hype">${comm.hasQuorum && comm.percent !== null ? `${comm.percent}%` : `${hype.value}`}</div>
      </div>
    </div>

    <div class="spotlight__actions">
      <button type="button" class="qv-btn ${userVote === 'yes' ? 'is-voted-yes' : ''}" data-spot-vote="yes" style="flex: 1;">
        ✓ ${escapeHtml(t('voteRealShort'))} (${comm.yes})
      </button>
      <button type="button" class="qv-btn ${userVote === 'no' ? 'is-voted-no' : ''}" data-spot-vote="no" style="flex: 1;">
        ✕ ${escapeHtml(t('voteSmoke'))} (${comm.no})
      </button>
      <button type="button" class="btn btn--primary btn--sm" id="spot-open-btn">${escapeHtml(t('spotlightOpen'))}</button>
      <a class="btn btn--sm" href="${social.xUrl}" target="_blank" rel="noopener noreferrer" style="text-decoration: none;" title="X">X ↗</a>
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
  renderEntryGaps();
  renderDirectory();
  renderTermRadar();
  renderWireTicker();
  if (state.view === 'matriz') renderMatrixView();
  if (isTerminalSplitDesktop() && state.selectedDossierId === dossierId) {
    const sel = getDossierById(dossierId);
    if (sel) renderTerminalInspector(sel, { skipScrollTop: true });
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
  state.voteMeta = getVoteMeta();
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

  if (nextStance === 'yes' || nextStance === 'no') {
    const entry = { dossierId, stance: nextStance, votedAt: new Date().toISOString() };
    state.recentVotes = [entry, ...(state.recentVotes || []).filter((v, idx) => !(idx === 0 && v.dossierId === dossierId))].slice(0, 8);
  }

  rerenderVoteDependentViews(dossierId);
  if (state.votes[dossierId]) {
    const votedDossier = getDossierById(dossierId);
    const meta = state.voteMeta[dossierId];
    if (votedDossier) {
      showVoteShareToast(votedDossier, nextStance, meta?.votedAt || null, getCommunityStats(votedDossier));
    } else {
      showToast(t('toastVoteSaved', { id: dossierId }));
    }
  } else {
    showToast(t('voteRemovedToast'));
  }

  const res = await pushVoteToBackend(dossierId, nextStance);
  if (res?.ok && res.data?.persisted) {
    state.remotePersistedVotes = true;
    state.remoteVoteDeltas[dossierId] = { yes: res.data.yes, no: res.data.no };
    if (nextStance === 'yes' || nextStance === 'no') {
    const entry = { dossierId, stance: nextStance, votedAt: new Date().toISOString() };
    state.recentVotes = [entry, ...(state.recentVotes || []).filter((v, idx) => !(idx === 0 && v.dossierId === dossierId))].slice(0, 8);
  }

  rerenderVoteDependentViews(dossierId);
  } else if (!res.unavailable && !res.ok) {
    state.votes = setVote(dossierId, prevVote || nextStance);
    state.voteMeta = getVoteMeta();
    if (prevDeltaSnapshot) state.remoteVoteDeltas[dossierId] = prevDeltaSnapshot;
    if (nextStance === 'yes' || nextStance === 'no') {
    const entry = { dossierId, stance: nextStance, votedAt: new Date().toISOString() };
    state.recentVotes = [entry, ...(state.recentVotes || []).filter((v, idx) => !(idx === 0 && v.dossierId === dossierId))].slice(0, 8);
  }

  rerenderVoteDependentViews(dossierId);
    showToast(res.data?.error || 'No se pudo sincronizar el voto');
  }
}

async function handleToggleWatchlist(dossierId) {
  state.watchlist = toggleWatchlistItem(dossierId);
  const isNow = state.watchlist.includes(dossierId);
  syncToolbarControls();
  renderDirectory();
  renderTermRadar();
  if (isTerminalSplitDesktop() && state.selectedDossierId === dossierId) {
    const d = getDossierById(dossierId);
    if (d) renderTerminalInspector(d, { skipScrollTop: true });
  }
  if (state.activeDossierId === dossierId) {
    const d = getDossierById(dossierId);
    if (d) renderDossierDetailInto(els.drawerContent, d, { isInline: false });
  }
  if (!isNow) {
    showToast(t('toastWatchRemoved', { id: dossierId }));
    return;
  }
  const existingEmail = getSubscribedEmail();
  if (existingEmail) {
    subscribeNewsletter(existingEmail, `watch_${dossierId}`, {
      lang: getLang(),
      watchedDossierId: dossierId,
      silentUpdate: true
    }).catch(() => {});
    showToast(t('watchAlertSynced', { id: dossierId }));
  } else {
    showWatchAlertToast(dossierId);
  }
}

/* --------------------------------------------------------------------------
   Ledger, Filters & Far-Right Radar Watchlist (3 Modes: HYPE | RELOJ | REAL)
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

  let ranked = all.map((d) => {
    const ev = computeEvidenceScore(d.criteria);
    const comm = getCommunityStats(d);
    const hype = getEffectiveHypeMetric(d, comm);
    const gap = computeGap(ev, hype.value);
    const dl = fmtDeadline(d.deadline);
    return { d, ev, comm, hype, gap, dl };
  });

  const trendById = new Map((state.trendingDossiers || []).map((x) => [x.id, x]));

  if (state.radarMode === 'hoy') {
    ranked = ranked
      .map((x) => {
        const tr = trendById.get(x.d.id);
        const liveScore = tr ? tr.score : (x.comm.total > 0 ? x.comm.total * 2 : 0) + (x.d.status === 'en_curso' ? 1 : 0);
        return { ...x, trend: tr || null, liveScore };
      })
      .sort((a, b) => b.liveScore - a.liveScore || b.comm.total - a.comm.total || (b.d.featured ? 1 : 0) - (a.d.featured ? 1 : 0));
  } else if (state.radarMode === 'reloj') {
    ranked = ranked
      .filter((x) => x.d.deadline)
      .sort((a, b) => {
        const aLive = a.d.status === 'en_curso' ? 0 : 1;
        const bLive = b.d.status === 'en_curso' ? 0 : 1;
        if (aLive !== bLive) return aLive - bLive;
        return new Date(a.d.deadline).getTime() - new Date(b.d.deadline).getTime();
      });
  } else if (state.radarMode === 'real') {
    ranked = ranked.sort((a, b) => b.ev - a.ev);
  } else {
    ranked = ranked.sort((a, b) => b.gap - a.gap || a.ev - b.ev);
  }

  ranked = ranked.slice(0, 14);
  const modeLabel =
    state.radarMode === 'hoy'
      ? t('radarTabHot')
      : state.radarMode === 'reloj'
      ? t('radarTabClock')
      : state.radarMode === 'real'
      ? t('radarTabReal')
      : t('radarTabHype');

  els.termRadar.innerHTML = `
    <div class="term-radar__head">${escapeHtml(t('radarTitle'))} · ${escapeHtml(modeLabel)}</div>
    <div class="term-radar__tabs" role="group" aria-label="Radar mode">
      <button type="button" class="term-radar__tab" data-radar-mode="hoy" aria-pressed="${state.radarMode === 'hoy'}">${escapeHtml(t('radarTabHot'))}</button>
      <button type="button" class="term-radar__tab" data-radar-mode="hype" aria-pressed="${state.radarMode === 'hype'}">${escapeHtml(t('radarTabHype'))}</button>
      <button type="button" class="term-radar__tab" data-radar-mode="reloj" aria-pressed="${state.radarMode === 'reloj'}">${escapeHtml(t('radarTabClock'))}</button>
      <button type="button" class="term-radar__tab" data-radar-mode="real" aria-pressed="${state.radarMode === 'real'}">${escapeHtml(t('radarTabReal'))}</button>
    </div>
    <div class="term-radar__kpis">
      <div class="term-radar__kpi"><strong>${all.length}</strong><span>${escapeHtml(t('radarExp'))}</span></div>
      <div class="term-radar__kpi"><strong style="color:var(--status-confirmada);">${confirmed}</strong><span>${escapeHtml(t('radarReal'))}</span></div>
      <div class="term-radar__kpi"><strong style="color:var(--status-en-curso);">${pending}</strong><span>${escapeHtml(t('radarLive'))}</span></div>
    </div>
    ${ranked
      .map(({ d, ev, comm, gap, dl, trend }) => {
        const isSel = d.id === state.selectedDossierId;
        const ascii = getAsciiArtForDossier(d.id);
        let rightMetric = gap > 0 ? `+${gap}` : `${gap}`;
        let metricCls = gap >= 25 ? 'term-radar__gap' : 'term-radar__gap term-radar__gap--ok';
        if (state.radarMode === 'hoy') {
          if (trend && (trend.recentVotes > 0 || trend.recentChecks > 0)) {
            rightMetric = trend.recentVotes > 0 ? `${trend.recentVotes}v` : `${trend.recentChecks}chk`;
            metricCls = 'term-radar__gap';
          } else {
            rightMetric = comm.total > 0 ? `${comm.total}v` : dl && d.status === 'en_curso' ? `${dl.days}d` : `${ev}/100`;
            metricCls = 'term-radar__gap term-radar__gap--ok';
          }
        } else if (state.radarMode === 'reloj' && dl) {
          if (d.status === 'desmentida') {
            rightMetric = t('radarResolvedDebunked');
            metricCls = 'term-radar__gap';
          } else if (d.status === 'confirmada') {
            rightMetric = t('radarResolvedConfirmed');
            metricCls = 'term-radar__gap term-radar__gap--ok';
          } else {
            rightMetric = dl.expired ? 'VENC.' : `${dl.days}d`;
            metricCls = 'term-radar__gap';
          }
        } else if (state.radarMode === 'real') {
          rightMetric = `${ev}/100`;
          metricCls = 'term-radar__gap term-radar__gap--ok';
        }
        return `
          <button type="button" class="term-radar__item ${isSel ? 'is-selected' : ''}" data-radar-id="${escapeHtml(d.id)}">
            <div class="term-radar__top">
              <span>${state.watchlist.includes(d.id) ? '★ ' : ''}${escapeHtml(d.id)}</span>
              <span class="${metricCls}">${escapeHtml(rightMetric)}</span>
            </div>
            <div class="term-radar__sub">${escapeHtml(ascii.glyph)} ${escapeHtml(d.title)}</div>
          </button>
        `;
      })
      .join('')}
  `;

  els.termRadar.querySelectorAll('[data-radar-mode]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.radarMode = btn.dataset.radarMode;
      saveTerminalPrefs({ radarMode: state.radarMode });
      renderTermRadar();
    });
  });

  els.termRadar.querySelectorAll('[data-radar-id]').forEach((btn) => {
    btn.addEventListener('click', () => openDossier(btn.dataset.radarId));
  });
}

function formatRelativeVoteTime(iso) {
  if (!iso) return '';
  const ts = Date.parse(iso);
  if (!Number.isFinite(ts)) return '';
  const diffSec = Math.max(0, Math.floor((Date.now() - ts) / 1000));
  if (diffSec < 60) return t('recentVotesJustNow');
  const mins = Math.floor(diffSec / 60);
  if (mins < 60) return t('recentVotesMinAgo', { n: mins });
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return t('recentVotesHourAgo', { n: hrs });
  const days = Math.floor(hrs / 24);
  return t('recentVotesDayAgo', { n: days });
}

function buildRecentVotesBarMarkup() {
  const recent = (state.recentVotes || []).slice(0, 4);
  if (recent.length === 0) return '';
  const itemsHtml = recent
    .map((v) => {
      const d = getDossierById(v.dossierId);
      const isYes = v.stance === 'yes';
      const isForecast = d?.status === 'en_curso';
      const stanceText = isYes
        ? `▲ ${isForecast ? t('recentVotesYesWill') : t('recentVotesYesReal')}`
        : `▼ ${t('voteSmoke')}`;
      const shortTitle = d ? (d.title.length > 20 ? `${d.title.slice(0, 19).trim()}…` : d.title) : '';
      const relTime = formatRelativeVoteTime(v.votedAt);
      const tooltip = d ? `${d.id} · ${d.title}` : v.dossierId;
      return `
        <button type="button" class="entry-vote-chip" data-entry-id="${escapeHtml(v.dossierId)}" title="${escapeHtml(tooltip)}">
          <strong>${escapeHtml(v.dossierId)}</strong>
          ${shortTitle ? `<span class="entry-vote-chip__title">${escapeHtml(shortTitle)}</span>` : ''}
          <span class="entry-vote-chip__stance entry-vote-chip__stance--${isYes ? 'yes' : 'no'}">${escapeHtml(stanceText)}</span>
          ${relTime ? `<span class="entry-vote-chip__time">${escapeHtml(relTime)}</span>` : ''}
        </button>
      `;
    })
    .join('');

  return `
    <div class="entry-votes-bar" aria-label="${escapeHtml(t('recentVotesLabel'))}">
      <span class="entry-votes-bar__label"><span class="live-signal-dot" aria-hidden="true"></span> ${escapeHtml(t('recentVotesLabel'))}</span>
      <div class="entry-votes-bar__list">${itemsHtml}</div>
    </div>
  `;
}

function renderEntryGaps() {
  syncEyeBadge();
  if (!els.gapsEntryStrip) return;
  if (state.activeCollection) {
    els.gapsEntryStrip.hidden = true;
    els.gapsEntryStrip.innerHTML = '';
    syncAdvancedFiltersUI();
    return;
  }

  const moves = getRecentMovements(getAllDossiers());
  const eyeStats = syncEyeBadge();
  const isCollapsed = Boolean(state.hideEntryGaps);
  els.gapsEntryStrip.classList.toggle('is-collapsed', isCollapsed);

  const movesBarHtml = `
    <div class="entry-moves-bar">
      <div class="entry-moves-bar__list">
        <span class="entry-moves-bar__label">${escapeHtml(t('movesLabel'))}</span>
        ${moves
          .map((m) => {
            const dl = fmtDeadline(m.dossier.deadline);
            const tag =
              m.kind === 'flash'
                ? `${t('flashTag')} · ${dl ? dl.shortLabel : m.label}`
                : m.delta !== 0
                ? `${m.delta > 0 ? '+' : ''}${m.delta} pts · ${m.label}`
                : m.label;
            return `<button type="button" class="entry-move-chip" data-entry-id="${escapeHtml(m.dossier.id)}"><strong>${escapeHtml(m.dossier.id)}</strong> <span>${escapeHtml(tag)}</span></button>`;
          })
          .join('')}
      </div>
      <div class="entry-moves-bar__ctas">
        <button type="button" class="entry-cta-chip entry-cta-chip--news" id="entry-newsletter-btn">${escapeHtml(getSubscribedEmail() ? t('entryNewsletterDone') : `✉ ${t('entryNewsletterCta')}`)}</button>
        <button type="button" class="entry-cta-chip" id="entry-eye-btn">◎ ${escapeHtml(t('eyeBtnLabel'))}${eyeStats.total > 0 ? ` (${eyeStats.total})` : ''}</button>
        <button type="button" class="entry-cta-chip entry-cta-chip--quiz" id="entry-quiz-btn">🟩 ${escapeHtml(t('entryQuizCta'))} →</button>
        ${
          isCollapsed
            ? `<button type="button" class="entry-cta-chip" id="entry-show-btn">${escapeHtml(t('entryShowBtn'))} ▾</button>`
            : ''
        }
      </div>
    </div>
  `;

  const recentVotesBarHtml = buildRecentVotesBarMarkup();

  if (isCollapsed) {
    els.gapsEntryStrip.hidden = false;
    els.gapsEntryStrip.innerHTML = `${movesBarHtml}${recentVotesBarHtml}`;
    els.gapsEntryStrip.querySelector('#entry-show-btn')?.addEventListener('click', () => {
      state.hideEntryGaps = false;
      saveTerminalPrefs({ hideEntryGaps: false });
      renderEntryGaps();
    });
    els.gapsEntryStrip.querySelector('#entry-newsletter-btn')?.addEventListener('click', openNewsletterModal);
  els.gapsEntryStrip.querySelector('#entry-eye-btn')?.addEventListener('click', openEyeModal);
    els.gapsEntryStrip.querySelector('#entry-quiz-btn')?.addEventListener('click', () => switchView('reto'));
    els.gapsEntryStrip.querySelectorAll('[data-entry-id]').forEach((btn) => {
      btn.addEventListener('click', () => openDossier(btn.dataset.entryId));
    });
    syncAdvancedFiltersUI();
    return;
  }

  const all = getAllDossiers().map((d) => {
    const ev = computeEvidenceScore(d.criteria);
    const comm = getCommunityStats(d);
    const hype = getEffectiveHypeMetric(d, comm);
    const gap = computeGap(ev, hype.value);
    const type = getDossierType(d);
    const dl = fmtDeadline(d.deadline);
    return { d, ev, comm, hype, gap, type, dl };
  });

  // 1) Top hype-vs-evidence gap in theories/myths
  const topHypeCard =
    [...all].filter((x) => x.type === 'teoria').sort((a, b) => b.gap - a.gap)[0] ||
    [...all].sort((a, b) => b.gap - a.gap)[0];

  // 2) Top underrated declassified historical fact (prefer featured, high EV, low buzz)
  const topRealCard =
    [...all]
      .filter((x) => x.type === 'historia' && x.ev >= 85 && x.d.id !== topHypeCard?.d.id)
      .sort((a, b) => (b.d.featured ? 1 : 0) - (a.d.featured ? 1 : 0) || a.hype.value - b.hype.value || b.ev - a.ev)[0] ||
    [...all].filter((x) => x.d.id !== topHypeCard?.d.id).sort((a, b) => b.ev - a.ev)[0];

  // 3) Top viral live prediction countdown
  const topLiveCard =
    [...all]
      .filter((x) => x.type === 'prediccion' && x.d.id !== topHypeCard?.d.id && x.d.id !== topRealCard?.d.id)
      .sort((a, b) => b.gap - a.gap)[0] ||
    [...all].find((x) => x.d.id !== topHypeCard?.d.id && x.d.id !== topRealCard?.d.id);

  const cards = [
    topHypeCard && { ...topHypeCard, tag: t('entryCardHypeTag'), tone: 'hype' },
    topRealCard && { ...topRealCard, tag: t('entryCardRealTag'), tone: 'real' },
    topLiveCard && { ...topLiveCard, tag: t('entryCardLiveTag'), tone: 'live' }
  ].filter(Boolean);

  els.gapsEntryStrip.hidden = false;
  els.gapsEntryStrip.innerHTML = `
    <div class="entry-gaps__head">
      <div class="entry-gaps__copy">
        <strong class="entry-gaps__title">${escapeHtml(t('entryHeadline'))}</strong>
        <span class="entry-gaps__sub">${escapeHtml(t('entrySub'))}</span>
      </div>
      <button type="button" class="btn btn--subtle btn--sm" id="entry-hide-btn">${escapeHtml(t('entryHideBtn'))} ▴</button>
    </div>
    <div class="entry-gaps__grid">
      ${cards
        .map((c) => {
          const hypeLabel = c.hype.hasQuorum ? `${t('hpLabelShort')} ${c.hype.value}%` : `${t('buzzLabelShort')} ${c.hype.value}/100`;
          const deltaStr = c.gap > 0 ? `+${c.gap} pts` : `${c.gap} pts`;
          return `
            <button type="button" class="entry-gap-card entry-gap-card--${c.tone}" data-entry-id="${escapeHtml(c.d.id)}">
              <div class="entry-gap-card__top">
                <span class="entry-gap-card__tag">${escapeHtml(c.tag)}</span>
                <span class="entry-gap-card__delta">${escapeHtml(c.tone === 'live' && c.dl ? c.dl.shortLabel : deltaStr)}</span>
              </div>
              <div class="entry-gap-card__name">${escapeHtml(c.d.id)} · ${escapeHtml(c.d.title)}</div>
              <div class="entry-gap-card__foot">
                <span class="entry-gap-card__ev">${escapeHtml(t('evLabelShort'))} <strong>${c.ev}/100</strong></span>
                <span class="entry-gap-card__vs">vs</span>
                <span class="entry-gap-card__hp">${escapeHtml(hypeLabel)}</span>
                <span class="entry-gap-card__cta">${escapeHtml(t('entryOpenDossier'))} →</span>
              </div>
            </button>
          `;
        })
        .join('')}
    </div>
    ${movesBarHtml}
    ${recentVotesBarHtml}
  `;

  els.gapsEntryStrip.querySelector('#entry-hide-btn')?.addEventListener('click', () => {
    state.hideEntryGaps = true;
    saveTerminalPrefs({ hideEntryGaps: true });
    renderEntryGaps();
  });

  els.gapsEntryStrip.querySelector('#entry-newsletter-btn')?.addEventListener('click', openNewsletterModal);
  els.gapsEntryStrip.querySelector('#entry-eye-btn')?.addEventListener('click', openEyeModal);
  els.gapsEntryStrip.querySelector('#entry-quiz-btn')?.addEventListener('click', () => switchView('reto'));

  els.gapsEntryStrip.querySelectorAll('[data-entry-id]').forEach((btn) => {
    btn.addEventListener('click', () => openDossier(btn.dataset.entryId));
  });

  syncAdvancedFiltersUI();
}

function renderTypeTabs() {
  if (!els.typeTabs) return;
  const all = getAllDossiers();
  const counts = { all: all.length, historia: 0, teoria: 0, prediccion: 0 };
  for (const d of all) {
    const tp = getDossierType(d);
    if (counts[tp] !== undefined) counts[tp] += 1;
  }

  const tabs = [
    { id: 'all', label: t('typeAll') },
    { id: 'historia', label: t('typeHistoria') },
    { id: 'teoria', label: t('typeTeoria') },
    { id: 'prediccion', label: t('typePrediccion') }
  ];

  els.typeTabs.innerHTML = tabs
    .map(
      (tab) => `
      <button
        type="button"
        class="type-tab"
        role="tab"
        data-type="${tab.id}"
        aria-selected="${state.dossierType === tab.id}"
      >
        <span>${escapeHtml(tab.label)}</span>
        <span class="type-tab__count">${counts[tab.id]}</span>
      </button>
    `
    )
    .join('');

  els.typeTabs.querySelectorAll('[data-type]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.dossierType = btn.dataset.type;
      renderTypeTabs();
      renderDirectory();
      syncFilterParamsToUrl();
    });
  });
}

function populateCategoryFilter() {
  const options = [`<option value="all">${escapeHtml(t('allCategories'))}</option>`];
  for (const cat of CATEGORIES) {
    options.push(`<option value="${escapeHtml(cat)}">${escapeHtml(getCategoryLabel(cat))}</option>`);
  }
  els.categorySelect.innerHTML = options.join('');
  els.categorySelect.value = state.category || 'all';
}

function renderStatusPills() {
  const all = getAllDossiers();
  const counts = { all: all.length };
  for (const key of Object.keys(STATUS_META)) {
    counts[key] = all.filter((d) => d.status === key).length;
  }

  const items = [
    { id: 'all', label: t('filterAll') },
    ...Object.values(STATUS_META).map((m) => ({ id: m.id, label: getStatusText(m.id, true) }))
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
      syncFilterParamsToUrl();
    });
  });
}

function getFilteredDossiers() {
  const query = state.search.trim().toLowerCase();
  const filtered = getAllDossiers().filter((d) => {
    if (state.dossierType !== 'all' && getDossierType(d) !== state.dossierType) return false;
    if (state.status !== 'all' && d.status !== state.status) return false;
    if (state.category !== 'all' && d.category !== state.category) return false;
    if (state.watchlistOnly && !state.watchlist.includes(d.id)) return false;
    if (state.highHypeOnly) {
      const ev = computeEvidenceScore(d.criteria);
      const hype = getEffectiveHypeMetric(d, getCommunityStats(d));
      if (computeGap(ev, hype.value) < 25) return false;
    }
    if (query) {
      const hay = `${d.id} ${d.title} ${d._rawTitle || ''} ${d.subtitle} ${d.summary} ${d.category} ${getCategoryLabel(d.category)} ${d.originPlace}`.toLowerCase();
      if (!hay.includes(query)) return false;
    }
    return true;
  });

  filtered.sort((a, b) => {
    const evA = computeEvidenceScore(a.criteria);
    const evB = computeEvidenceScore(b.criteria);
    const hypeA = getEffectiveHypeMetric(a, getCommunityStats(a)).value;
    const hypeB = getEffectiveHypeMetric(b, getCommunityStats(b)).value;

    switch (state.sort) {
      case 'id_asc':
        return extractDossierNum(a.id) - extractDossierNum(b.id);
      case 'id_desc':
        return extractDossierNum(b.id) - extractDossierNum(a.id);
      case 'evidence_desc':
        return evB - evA;
      case 'evidence_asc':
        return evA - evB;
      case 'hype_gap':
        return computeGap(evB, hypeB) - computeGap(evA, hypeA);
      case 'deadline': {
        const aLive = a.status === 'en_curso' && a.deadline ? 0 : a.deadline ? 1 : 2;
        const bLive = b.status === 'en_curso' && b.deadline ? 0 : b.deadline ? 1 : 2;
        if (aLive !== bLive) return aLive - bLive;
        const da = a.deadline ? new Date(a.deadline).getTime() : Number.MAX_SAFE_INTEGER;
        const db = b.deadline ? new Date(b.deadline).getTime() : Number.MAX_SAFE_INTEGER;
        return da - db;
      }
      case 'newest':
        return (b.originYear || 0) - (a.originYear || 0);
      case 'alpha':
        return String(a.title || '').localeCompare(String(b.title || ''), getLang(), { sensitivity: 'base' });
      case 'featured':
      default:
        return (b.featured ? 1 : 0) - (a.featured ? 1 : 0) || b.originYear - a.originYear;
    }
  });

  return filtered;
}

/* --------------------------------------------------------------------------
   View 1: Directory (CryptoPanic Dense Feed + Sparkbars + Highlight + Star)
   -------------------------------------------------------------------------- */

function renderDirectory() {
  const list = getFilteredDossiers();
  const total = getAllDossiers().length;
  const visitedCount = state.visited.filter((id) => Boolean(getDossierById(id))).length;
  const avgGap = list.length
    ? Math.round(
        list.reduce((acc, d) => {
          const ev = computeEvidenceScore(d.criteria);
          const hype = getEffectiveHypeMetric(d, getCommunityStats(d));
          return acc + computeGap(ev, hype.value);
        }, 0) / list.length
      )
    : 0;

  const gapStr = avgGap > 0 ? `+${avgGap}` : String(avgGap);
  els.resultsCount.textContent = isTerminalTheme()
    ? t('dirStatusLine', { shown: list.length, total, read: visitedCount, gap: gapStr })
    : t('dirSimpleCount', { shown: list.length, total, gap: gapStr });
  els.resetFiltersBtn.hidden =
    state.dossierType === 'all' &&
    state.status === 'all' &&
    state.category === 'all' &&
    state.sort === 'featured' &&
    !state.search.trim() &&
    !state.highHypeOnly &&
    !state.watchlistOnly;

  syncAdvancedFiltersUI();
  applyDensityState();

  if (list.length === 0) {
    els.dossierGrid.innerHTML = `
      <div class="empty-state" style="grid-column: 1 / -1; margin: 16px;">
        <h3>${escapeHtml(t('emptyTitle'))}</h3>
        <p>${escapeHtml(t('emptyDesc'))}</p>
        <button type="button" class="btn btn--primary" id="empty-reset-btn">${escapeHtml(t('emptyReset'))}</button>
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
        const hype = getEffectiveHypeMetric(d, comm);
        const dType = getDossierType(d);
        const statusShort = getStatusText(d.status, true);
        const deadline = fmtDeadline(d.deadline);
        const ascii = getAsciiArtForDossier(d.id);
        const isSel = d.id === state.selectedDossierId;
        const isStar = state.watchlist.includes(d.id);
        const isVis = state.visited.includes(d.id);
        const evTip = buildEvidenceTooltip(d, ev);
        const hpLabel = comm.hasQuorum && comm.percent !== null
          ? `${t('hpLabelShort')} ${comm.percent}%`
          : `${t('buzzLabelShort')} ${hype.value}`;
        const hpTip = comm.hasQuorum
          ? `${t('matrixSourceCommunity')}: ${comm.percent}% (${comm.total})`
          : t('buzzRefNote', { buzz: hype.buzz });

        return `
          <article
            class="term-row ${isSel ? 'is-selected' : ''} ${isVis ? 'is-visited' : ''}"
            data-id="${escapeHtml(d.id)}"
            tabindex="0"
            role="button"
            aria-label="${escapeHtml(d.id)}: ${escapeHtml(d.title)}"
          >
            <div class="term-row__id">
              <div style="display:flex; align-items:center; gap:3px;">
                <button type="button" class="term-star ${isStar ? 'is-starred' : ''}" data-star-id="${escapeHtml(d.id)}" title="★ Watchlist">${isStar ? '★' : '☆'}</button>
                <span class="term-row__code">${escapeHtml(d.id)}</span>
              </div>
              <span class="term-row__glyph">${escapeHtml(ascii.glyph)}</span>
              <span>${escapeHtml(String(d.originYear))}</span>
            </div>

            <div class="term-row__main">
              <h2 class="term-row__title">${highlightMatch(d.title, state.search)}</h2>
              <div class="term-row__meta">
                <span class="term-type-pill term-type-pill--${escapeHtml(dType)}">${escapeHtml(getDossierTypeShort(dType))}</span>
                ${d.shortTerm && d.status === 'en_curso' ? `<span class="term-flash-pill">${escapeHtml(t('flashTag'))}</span>` : ''}
                ${state.forecasts[d.id] ? `<span class="term-bet-pill">◎ ${state.forecasts[d.id].prob}%</span>` : ''}
                <span class="term-row__source">↳ ${highlightMatch(d.originPlace, state.search)}</span>
                <span class="term-row__votes">
                  <button type="button" class="term-vote-mini ${userVote === 'yes' ? 'is-voted-yes' : ''}" data-qv-id="${escapeHtml(d.id)}" data-qv-stance="yes">▲${comm.yes}</button>
                  <button type="button" class="term-vote-mini ${userVote === 'no' ? 'is-voted-no' : ''}" data-qv-id="${escapeHtml(d.id)}" data-qv-stance="no">▼${comm.no}</button>
                </span>
                ${deadline && d.status === 'en_curso' ? `<span class="deadline-tag">${escapeHtml(deadline.shortLabel)}</span>` : ''}
              </div>
            </div>

            <div class="term-row__right">
              <div class="term-row__nums">
                <span class="term-num-ev" title="${escapeHtml(evTip)}">${escapeHtml(t('evLabelShort'))} ${ev}/100</span>
                <span class="term-num-hype" title="${escapeHtml(hpTip)}">${escapeHtml(hpLabel)}</span>
              </div>
              <div class="term-spark" title="${escapeHtml(evTip)}">
                <div class="term-spark__track"><div class="term-spark__ev" style="width:${ev}%;"></div></div>
                <div class="term-spark__track"><div class="term-spark__hp" style="width:${hype.value}%;"></div></div>
              </div>
              <span class="term-tag term-tag--${escapeHtml(d.status)}">${escapeHtml(statusShort)}</span>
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
        const hype = getEffectiveHypeMetric(d, comm);
        const dType = getDossierType(d);
        const gap = computeGap(ev, hype.value);
        const statusShort = getStatusText(d.status, true);
        const deadline = fmtDeadline(d.deadline);
        const ascii = getAsciiArtForDossier(d.id);
        const gapClass = gap >= 25 ? 'gap-tag gap-tag--high' : 'gap-tag';
        const gapLabel = gap > 0 ? `+${gap} pts hype` : `${gap} pts`;
        const delay = Math.min(idx * 25, 240);
        const evTip = buildEvidenceTooltip(d, ev);
        const secondMeterLabel = comm.hasQuorum
          ? t('commMeterTitle', { n: comm.total })
          : `${t('buzzMeterTitle')} (${comm.total}/${comm.quorumMin})`;
        const secondMeterVal = comm.hasQuorum && comm.percent !== null ? `${comm.percent}%` : `${hype.value}/100`;

        return `
          <article
            class="dossier-card"
            data-id="${escapeHtml(d.id)}"
            style="animation-delay: ${delay}ms;"
            tabindex="0"
            role="button"
            aria-label="${escapeHtml(d.id)}: ${escapeHtml(d.title)}"
          >
            <div class="dossier-card__top">
              <span class="dossier-code">${escapeHtml(d.id)} · ${escapeHtml(String(d.originYear))} · ${escapeHtml(getDossierTypeShort(dType))}</span>
              <span class="stamp stamp--${escapeHtml(d.status)}">${escapeHtml(statusShort)}</span>
            </div>

            <div class="ascii-panel">
              <div class="ascii-panel__bar">
                <span>${escapeHtml(ascii.code)}</span>
                <span>${escapeHtml(ascii.glyph)}</span>
              </div>
              <pre class="ascii-sigil ascii-sigil--card">${escapeHtml(ascii.art)}</pre>
            </div>

            <div>
              <h2 class="dossier-card__title">${highlightMatch(d.title, state.search)}</h2>
              <p class="dossier-card__subtitle">${escapeHtml(d.subtitle)}</p>
            </div>

            <div class="meters">
              <div title="${escapeHtml(evTip)}">
                <div class="meter__row">
                  <span class="meter__label">${escapeHtml(t('evMeterTitle'))}</span>
                  <span class="meter__value" style="color: var(--meter-evidence);">${ev}/100</span>
                </div>
                <div class="meter__track">
                  <div class="meter__fill meter__fill--evidence" style="width: ${ev}%"></div>
                </div>
              </div>
              <div>
                <div class="meter__row">
                  <span class="meter__label">${escapeHtml(secondMeterLabel)}</span>
                  <span class="meter__value" style="color: var(--meter-community);">${escapeHtml(secondMeterVal)}</span>
                </div>
                <div class="meter__track">
                  <div class="meter__fill meter__fill--community" style="width: ${hype.value}%"></div>
                </div>
              </div>
            </div>

            <div class="quick-vote">
              <button type="button" class="qv-btn ${userVote === 'yes' ? 'is-voted-yes' : ''}" data-qv-id="${escapeHtml(d.id)}" data-qv-stance="yes">
                ✓ ${escapeHtml(t('voteRealShort'))} (${comm.yes})
              </button>
              <button type="button" class="qv-btn ${userVote === 'no' ? 'is-voted-no' : ''}" data-qv-id="${escapeHtml(d.id)}" data-qv-stance="no">
                ✕ ${escapeHtml(t('voteSmoke'))} (${comm.no})
              </button>
              <button type="button" class="qv-share" data-qs-id="${escapeHtml(d.id)}" title="PNG">PNG ↗</button>
            </div>

            <div class="dossier-card__footer">
              <span>${escapeHtml(getCategoryLabel(d.category))}</span>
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

  els.dossierGrid.querySelectorAll('[data-star-id]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      handleToggleWatchlist(btn.dataset.starId);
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

function renderCollectionBanner() {
  if (!els.collectionBanner) return;
  const col = state.activeCollection;
  if (!col) {
    els.collectionBanner.hidden = true;
    els.collectionBanner.innerHTML = '';
    return;
  }
  els.collectionBanner.hidden = false;
  els.collectionBanner.innerHTML = `
    <div class="collection-banner__body">
      <span class="collection-banner__tag">${escapeHtml(t('collectionTag'))}</span>
      <h2>${escapeHtml(col.title)}</h2>
      <p>${escapeHtml(col.desc)}</p>
    </div>
    <button type="button" class="btn btn--subtle btn--sm" id="collection-clear-btn">${escapeHtml(t('collectionClearBtn'))}</button>
  `;
  els.collectionBanner.querySelector('#collection-clear-btn')?.addEventListener('click', () => {
    state.activeCollection = null;
    renderCollectionBanner();
    resetFilters();
    if (window.location.origin.startsWith('http')) {
      history.replaceState(null, '', '/');
    }
  });
}

function resetFilters() {
  state.activeCollection = null;
  renderCollectionBanner();
  renderEntryGaps();
  state.search = '';
  state.dossierType = 'all';
  state.status = 'all';
  state.category = 'all';
  state.sort = 'featured';
  state.highHypeOnly = false;
  state.watchlistOnly = false;
  saveTerminalPrefs({ highHypeOnly: false, watchlistOnly: false });
  els.searchInput.value = '';
  els.categorySelect.value = 'all';
  els.sortSelect.value = 'featured';
  syncToolbarControls();
  renderTypeTabs();
  renderStatusPills();
  renderDirectory();
  syncFilterParamsToUrl();
}

/* --------------------------------------------------------------------------
   Views 3, 4, 5 (Matrix, Sources, Methodology)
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
    const hype = getEffectiveHypeMetric(d, getCommunityStats(d));
    return { d, ev, comm: hype.value, gap: computeGap(ev, hype.value) };
  });

  const highestHype = [...enriched].sort((a, b) => b.gap - a.gap).slice(0, 4);
  const mostProven = [...enriched].sort((a, b) => b.ev - a.ev).slice(0, 4);

  els.gapsHighlights.innerHTML = `
    <div class="gap-highlight">
      <div class="gap-highlight__kicker">${escapeHtml(t('gapCardHype'))}</div>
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
      <div class="gap-highlight__kicker">${escapeHtml(t('quadTrue'))}</div>
      <ul class="gap-highlight__list">
        ${mostProven
          .map(
            (x) => `
          <li class="gap-highlight__item" data-open-id="${escapeHtml(x.d.id)}">
            <span class="gap-highlight__name">${escapeHtml(x.d.title)}</span>
            <span class="gap-highlight__delta" style="color: var(--status-confirmada);">${x.ev}/100 ${escapeHtml(t('evLabelShort'))}</span>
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

function renderSourcesView() {
  const sorted = [...SOURCES].map((s) => localizeSource(s)).sort((a, b) => {
    const accA = computeSourceAccuracy(a);
    const accB = computeSourceAccuracy(b);
    if (accA === null && accB === null) return (b.pending || 0) - (a.pending || 0);
    if (accA === null) return 1;
    if (accB === null) return -1;
    return accB - accA;
  });

  els.sourcesList.innerHTML = sorted
    .map((src) => {
      const acc = computeSourceAccuracy(src);
      const accDisplay = acc === null ? t('srcPending') : `${acc}%`;
      const barWidth = acc === null ? 0 : acc;
      const rateColor =
        acc === null
          ? 'var(--status-en-curso)'
          : acc >= 75
          ? 'var(--status-confirmada)'
          : acc >= 30
          ? 'var(--status-parcial)'
          : 'var(--status-desmentida)';

      return `
        <article class="source-row">
          <div>
            <div class="source-row__type">${escapeHtml(src.type)} · ${escapeHtml(src.origin)}</div>
            <h3 class="source-row__name">${escapeHtml(src.name)}</h3>
            <p class="source-row__note">${escapeHtml(src.reliabilityNote)}</p>
            <div style="margin-top: 10px;">
              <button type="button" class="btn btn--subtle btn--sm" data-export-source="${escapeHtml(src.id)}">
                ${escapeHtml(t('srcExportBtn'))} ↗
              </button>
            </div>
          </div>

          <div class="source-stats">
            <div class="source-stats__rate">
              <span class="meter__label">${escapeHtml(t('srcAccuracy'))}</span>
              <span class="source-stats__pct" style="color: ${rateColor};">${escapeHtml(accDisplay)}</span>
            </div>
            <div class="meter__track">
              <div class="meter__fill" style="width: ${barWidth}%; background: ${rateColor};"></div>
            </div>
            <div class="source-stats__breakdown">
              <div class="source-stats__cell"><strong>${src.verifiedHits}</strong>${escapeHtml(t('srcHits'))}</div>
              <div class="source-stats__cell"><strong>${src.partialHits}</strong>${escapeHtml(t('srcPartial'))}</div>
              <div class="source-stats__cell"><strong>${src.misses}</strong>${escapeHtml(t('srcMisses'))}</div>
              <div class="source-stats__cell"><strong>${src.pending}</strong>${escapeHtml(t('srcPending'))}</div>
            </div>
          </div>
        </article>
      `;
    })
    .join('');

  els.sourcesList.querySelectorAll('[data-export-source]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const rawSrc = getSourceById(btn.dataset.exportSource);
      if (!rawSrc) return;
      const src = localizeSource(rawSrc);
      const offscreen = document.createElement('canvas');
      drawSourceCard(offscreen, src);
      downloadShareCard(offscreen, `track-record-${src.id}-tinfoilradar`);
      showToast(`PNG: ${src.name.slice(0, 28)}`);
    });
  });
}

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
    els.calcTotal.textContent = `${score}/100`;

    let statusKey = 'desmentida';
    let badgeClass = 'stamp--desmentida';
    if (score >= 85) {
      statusKey = 'confirmada';
      badgeClass = 'stamp--confirmada';
    } else if (score >= 55) {
      statusKey = 'parcial';
      badgeClass = 'stamp--parcial';
    } else if (score >= 20) {
      statusKey = 'abierto';
      badgeClass = 'stamp--abierto';
    }

    els.calcVerdict.className = `stamp ${badgeClass}`;
    els.calcVerdict.textContent = getStatusText(statusKey, false);
  }

  els.calcSliders.innerHTML = CRITERIA_META.map((c) => {
    const cText = getCriteriaText(c.key);
    return `
      <label class="field-label">
        <div class="criteria-item__head">
          <span>${escapeHtml(cText.label)}</span>
          <span class="criteria-item__pts" id="calc-val-${c.key}">${values[c.key]} / ${c.max}</span>
        </div>
        <input type="range" min="0" max="${c.max}" value="${values[c.key]}" data-criteria="${c.key}" />
        <span style="font-weight: 400; font-size: 0.78rem; color: var(--ink-muted);">${escapeHtml(cText.help)}</span>
      </label>
    `;
  }).join('');

  els.calcSliders.querySelectorAll('input[type="range"]').forEach((input) => {
    input.addEventListener('input', () => {
      const key = input.dataset.criteria;
      values[key] = Number(input.value);
      const valEl = document.getElementById(`calc-val-${key}`);
      if (valEl) valEl.textContent = `${values[key]} / 20`;
      updateCalc();
    });
  });

  if (els.methodologyRubric) {
    els.methodologyRubric.innerHTML = `
      <div class="rubric-head">
        <h3>${escapeHtml(t('rubricBandsTitle'))}</h3>
        <div class="rubric-bands">
          ${SCORE_BANDS.map(
            (b) => `
            <div class="rubric-band">
              <span class="stamp stamp--${b.key}">${escapeHtml(getStatusText(b.key, false))}</span>
              <span class="dossier-code">${b.min}-${b.max}/100</span>
            </div>
          `
          ).join('')}
        </div>
        <p class="rubric-deadline-note">${escapeHtml(t('rubricDeadlineNote'))}</p>
        <div class="buzz-methodology-box">
          <strong>${escapeHtml(t('buzzMethodologyTitle'))}</strong>
          <p>${escapeHtml(t('buzzMethodologyText'))}</p>
        </div>
      </div>

      <h3 class="rubric-subhead">${escapeHtml(t('rubricTitle'))}</h3>
      <div class="rubric-grid">
        ${CRITERIA_META.map((c, idx) => {
          const cText = getCriteriaText(c.key);
          const levels = cText.levels || [];
          const refs = (c.anchors || [])
            .map((a) => {
              const firstId = a.ref.split(',')[0].trim();
              return `<button type="button" class="rubric-ref-chip" data-rubric-dossier="${escapeHtml(firstId)}">${a.pts} pts: ${escapeHtml(firstId)}</button>`;
            })
            .join('');
          return `
            <article class="rubric-card">
              <div class="rubric-card__head">
                <span class="dossier-code">C${idx + 1} · 0-${c.max} PTS</span>
                <h4>${escapeHtml(cText.label)}</h4>
              </div>
              <p class="rubric-card__help">${escapeHtml(cText.help)}</p>
              <ul class="rubric-levels">
                ${levels.map((lv) => `<li>${escapeHtml(lv)}</li>`).join('')}
              </ul>
              ${refs ? `<div class="rubric-refs">${refs}</div>` : ''}
            </article>
          `;
        }).join('')}
      </div>
    `;

    els.methodologyRubric.querySelectorAll('[data-rubric-dossier]').forEach((btn) => {
      btn.addEventListener('click', () => {
        openDossier(btn.dataset.rubricDossier, { forceModal: true });
      });
    });
  }

  updateCalc();
}

/* --------------------------------------------------------------------------
   Bidirectional URL Sync (pushState + popstate + Filter Query Params)
   -------------------------------------------------------------------------- */

function buildFilterSearchQuery() {
  const params = new URLSearchParams();
  if (state.search.trim()) params.set('q', state.search.trim());
  if (state.dossierType !== 'all') params.set('type', state.dossierType);
  if (state.status !== 'all') params.set('status', state.status);
  if (state.category !== 'all') params.set('cat', state.category);
  if (state.sort && state.sort !== 'featured') params.set('sort', state.sort);
  if (state.highHypeOnly) params.set('hype', '1');
  const qs = params.toString();
  return qs ? `?${qs}` : '';
}

function syncFilterParamsToUrl() {
  if (!window.location.origin.startsWith('http')) return;
  const basePath = window.location.pathname.startsWith('/expediente/')
    ? window.location.pathname
    : '/';
  const nextUrl = `${basePath}${buildFilterSearchQuery()}`;
  history.replaceState({ dossierId: state.selectedDossierId }, '', nextUrl);
}

function updateBrowserUrlForDossier(dossierId, { pushHistory = true } = {}) {
  if (!window.location.origin.startsWith('http')) {
    if (dossierId) history.replaceState(null, '', `#${dossierId}`);
    else history.replaceState(null, '', window.location.pathname + window.location.search);
    return;
  }
  const qs = buildFilterSearchQuery();
  const targetUrl = dossierId ? `/expediente/${encodeURIComponent(dossierId)}${qs}` : `/${qs}`;
  const currentUrl = `${window.location.pathname}${window.location.search}`;
  if (currentUrl !== targetUrl) {
    if (pushHistory) history.pushState({ dossierId }, '', targetUrl);
    else history.replaceState({ dossierId }, '', targetUrl);
  }
}

function hydrateFiltersFromUrl() {
  const params = new URLSearchParams(window.location.search);
  const q = params.get('q');
  const tp = params.get('type');
  const st = params.get('status');
  const cat = params.get('cat');
  const sort = params.get('sort');
  const hype = params.get('hype');
  if (q) {
    state.search = q;
    if (els.searchInput) els.searchInput.value = q;
  }
  if (tp && (tp === 'all' || DOSSIER_TYPES.includes(tp))) {
    state.dossierType = tp;
  }
  if (st && (st === 'all' || STATUS_META[st])) {
    state.status = st;
    if (st !== 'all') state.filtersOpen = true;
  }
  if (cat && (cat === 'all' || CATEGORIES.includes(cat))) {
    state.category = cat;
    if (els.categorySelect) els.categorySelect.value = cat;
    if (cat !== 'all') state.filtersOpen = true;
  }
  if (sort && VALID_SORTS.has(sort)) {
    state.sort = sort;
  }
  if (els.sortSelect) els.sortSelect.value = state.sort;
  if (hype === '1') {
    state.highHypeOnly = true;
    state.filtersOpen = true;
  }
}

/* --------------------------------------------------------------------------
   Unified Dossier Renderer (Inspector + Drawer + ASCII Actions + Related + Prev/Next)
   -------------------------------------------------------------------------- */

function stepRelativeDossier(delta) {
  const list = getFilteredDossiers();
  if (list.length === 0) return;
  const currentId = state.activeDossierId || state.selectedDossierId;
  const idx = list.findIndex((d) => d.id === currentId);
  const nextIdx = idx < 0 ? 0 : (idx + delta + list.length) % list.length;
  const target = list[nextIdx];
  if (!target) return;
  openDossier(target.id);
  const rowEl = els.dossierGrid?.querySelector(`[data-id="${CSS.escape(target.id)}"]`);
  if (rowEl) rowEl.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
}

async function copyActiveAscii(dossier) {
  if (!dossier) return;
  const ascii = getAsciiArtForDossier(dossier.id);
  const comm = getCommunityStats(dossier);
  const txt = buildAsciiShareText(dossier, ascii, comm);
  try {
    await navigator.clipboard.writeText(txt);
    showToast(`ASCII + veredicto de ${dossier.id} copiado (listo para X/Reddit/Discord)`);
  } catch {
    showToast(`ASCII de ${dossier.id} listo`);
  }
}

function downloadActiveAsciiPng(dossier) {
  if (!dossier) return;
  const ascii = getAsciiArtForDossier(dossier.id);
  const comm = getCommunityStats(dossier);
  const offscreen = document.createElement('canvas');
  drawAsciiPosterCard(offscreen, dossier, ascii, comm);
  downloadShareCard(offscreen, `${dossier.id.toLowerCase()}-ascii-terminal-tinfoilradar`);
  showToast(`Póster ASCII PNG de ${dossier.id} descargado`);
}

async function openDossier(dossierId, opts = {}) {
  const dossier = getDossierById(dossierId);
  if (!dossier) return;
  state.selectedDossierId = dossier.id;
  state.visited = markDossierVisited(dossier.id);
  updateBrowserUrlForDossier(dossier.id, { pushHistory: opts.pushHistory !== false });

  if (isTerminalSplitDesktop() && state.view === 'directorio' && !opts.forceModal) {
    renderDirectory();
    renderTermRadar();
    renderTerminalInspector(dossier, opts);
    const notesRes = await fetchRemoteNotes(dossier.id);
    if (notesRes?.ok && notesRes.data?.persisted && state.selectedDossierId === dossier.id) {
      state.remoteNotesByDossier[dossier.id] = notesRes.data.notes || [];
      const fresh = getDossierById(dossier.id);
      if (fresh) renderTerminalInspector(fresh, { skipScrollTop: true });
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
    const fresh = getDossierById(dossier.id);
    if (fresh) renderDossierDetailInto(els.drawerContent, fresh, { isInline: false });
  }
}

function renderTerminalInspector(dossier, opts = {}) {
  if (!els.termInspector || !dossier) return;
  const prevScroll = opts.skipScrollTop ? els.termInspector.scrollTop : 0;
  renderDossierDetailInto(els.termInspector, dossier, { isInline: true });
  if (opts.scrollToShare) {
    requestAnimationFrame(() => {
      const shareSection = els.termInspector.querySelector('[data-share-section]');
      if (shareSection) shareSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  } else {
    els.termInspector.scrollTop = prevScroll;
  }
}

function closeDossierDrawer() {
  state.activeDossierId = null;
  els.drawerBackdrop.classList.remove('is-open');
  els.drawerBackdrop.setAttribute('aria-hidden', 'true');
  document.body.style.overflow = '';
  if (!isTerminalSplitDesktop()) {
    updateBrowserUrlForDossier(null, { pushHistory: false });
  }
}

function isUuid(id) {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(String(id || ''));
}

function buildGoogleCalendarUrl(dossier) {
  if (!dossier?.deadline) return '#';
  const ymd = String(dossier.deadline).replaceAll('-', '');
  const nextDayDate = new Date(`${dossier.deadline}T00:00:00Z`);
  nextDayDate.setUTCDate(nextDayDate.getUTCDate() + 1);
  const nextYmd = nextDayDate.toISOString().slice(0, 10).replaceAll('-', '');
  const url = getDossierShareUrl(dossier.id);
  const title = `[TinfoilRadar] ${dossier.id}: ${dossier.title}`;
  const details = `${dossier.subtitle || ''}\n\n${url}`;
  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: title,
    dates: `${ymd}/${nextYmd}`,
    details
  });
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

function escapeIcsText(str) {
  return String(str ?? '')
    .replaceAll('\\', '\\\\')
    .replaceAll(';', '\\;')
    .replaceAll(',', '\\,')
    .replace(/\r?\n/g, '\\n');
}

function downloadVerdictIcs(dossier) {
  if (!dossier?.deadline) return;
  const ymd = String(dossier.deadline).replaceAll('-', '');
  const nextDayDate = new Date(`${dossier.deadline}T00:00:00Z`);
  nextDayDate.setUTCDate(nextDayDate.getUTCDate() + 1);
  const nextYmd = nextDayDate.toISOString().slice(0, 10).replaceAll('-', '');
  const stamp = `${new Date().toISOString().replace(/[-:]/g, '').slice(0, 15)}Z`;
  const url = getDossierShareUrl(dossier.id);
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//TinfoilRadar//Verdict Day Calendar//EN',
    'CALSCALE:GREGORIAN',
    'BEGIN:VEVENT',
    `UID:${dossier.id}-${ymd}@tinfoilradar.vercel.app`,
    `DTSTAMP:${stamp}`,
    `DTSTART;VALUE=DATE:${ymd}`,
    `DTEND;VALUE=DATE:${nextYmd}`,
    `SUMMARY:${escapeIcsText(`[TinfoilRadar] ${dossier.id}: ${dossier.title}`)}`,
    `DESCRIPTION:${escapeIcsText(`${dossier.subtitle || ''}\n\nVerdict dossier: ${url}`)}`,
    `URL:${url}`,
    'BEGIN:VALARM',
    'TRIGGER:-PT0M',
    'ACTION:DISPLAY',
    `DESCRIPTION:${escapeIcsText(`Verdict Day: ${dossier.id}`)}`,
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR'
  ];
  const blob = new Blob([`${lines.join('\r\n')}\r\n`], { type: 'text/calendar;charset=utf-8' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `tinfoilradar-${dossier.id.toLowerCase()}-verdict.ics`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1500);
  showToast(t('calIcsToast', { id: dossier.id }));
}

function renderLiveSignalStripMarkup(dossierId) {
  const sig = state.liveSignals?.[dossierId];
  if (!sig) return '';
  const lang = getLang();
  const reading = lang === 'es' ? sig.badgeEs : sig.badgeEn || sig.badgeEs;
  const href = safeUrl(sig.sourceUrl);
  const tsIso = sig.checkedAt || state.liveSignalsUpdatedAt || '';
  const timeUtc = tsIso ? `${String(tsIso).slice(11, 16)} UTC` : '';
  const levelCls =
    sig.level === 'verdict_suggested'
      ? 'verdict_suggested'
      : sig.level === 'attention'
      ? 'attention'
      : 'ok';

  return `
    <div class="live-signal-strip live-signal-strip--${levelCls}" data-live-signal="${escapeHtml(dossierId)}">
      <div class="live-signal-strip__head">
        <span class="live-signal-strip__pill">
          <span class="live-signal-dot" aria-hidden="true"></span>
          ${escapeHtml(t('liveSignalTag'))} · ${escapeHtml(sig.sensor || 'Live')}
        </span>
        <span class="live-signal-strip__meta">
          ${timeUtc ? `<span>${escapeHtml(timeUtc)}</span>` : ''}
          ${
            href
              ? `<a href="${escapeHtml(href)}" target="_blank" rel="noopener noreferrer">${escapeHtml(t('liveSignalSource'))} ↗</a>`
              : ''
          }
        </span>
      </div>
      <div class="live-signal-strip__reading">${escapeHtml(reading)}</div>
      <div class="live-signal-strip__foot">${escapeHtml(t('liveSignalFootnote'))}</div>
    </div>
  `;
}

function renderDossierDetailInto(container, dossier, { isInline = false } = {}) {
  if (!container || !dossier) return;
  const ev = computeEvidenceScore(dossier.criteria);
  const userVote = state.votes[dossier.id] || null;
  const comm = getCommunityStats(dossier);
  const hype = getEffectiveHypeMetric(dossier, comm);
  const dType = getDossierType(dossier);
  const statusLabel = getStatusText(dossier.status, false);
  const rawSourceObj = getSourceById(dossier.originSourceId);
  const sourceObj = rawSourceObj ? localizeSource(rawSourceObj) : null;
  const deadline = fmtDeadline(dossier.deadline);
  const quadrant = getQuadrantLabel(ev, hype.value, t);
  const ascii = getAsciiArtForDossier(dossier.id);
  const isStar = state.watchlist.includes(dossier.id);
  const related = getRelatedDossiers(dossier);
  const remoteNotes = state.remoteNotesByDossier[dossier.id] || [];
  const localNotes = state.customNotes[dossier.id] || [];
  const allNotes = [...remoteNotes, ...localNotes, ...(dossier.communityNotes || [])].sort(
    (a, b) =>
      ((b.helpfulYes || 0) - (b.helpfulNo || 0)) - ((a.helpfulYes || 0) - (a.helpfulNo || 0))
  );
  const social = buildSocialShareLinks(dossier, userVote, comm);
  const voteMetaEntry = userVote ? state.voteMeta[dossier.id] || null : null;
  const voteShare = userVote
    ? buildVoteSharePayload(dossier, userVote, voteMetaEntry?.votedAt || null, comm)
    : null;
  const userForecast = state.forecasts[dossier.id] || null;
  const isForecastLive = dossier.status === 'en_curso';
  const isResolvedCase = isDossierResolved(dossier);
  const verdictPayload = isResolvedCase ? buildVerdictSharePayload(dossier, comm, userForecast) : null;
  const isBlindActive =
    isForecastLive &&
    !userForecast &&
    !state.revealedDossiers.has(dossier.id) &&
    getBlindModePref();
  const defaultBetVal = userForecast ? userForecast.prob : 25;
  const evoSparkHtml = renderEvolutionSparklineMarkup(dossier);
  const quorumPct = Math.min(100, Math.round((comm.total / (comm.quorumMin || MIN_COMMUNITY_VOTES)) * 100));
  const keySources = (dossier.sources || [])
    .map((s) => ({ label: s.label, href: safeUrl(s.url) }))
    .filter((s) => Boolean(s.href))
    .slice(0, 2);
  const whyTrue = (dossier.whatWasTrue || [])[0] || '';
  const whyFalse = (dossier.whatWasFalse || [])[0] || '';

  container.innerHTML = `
    <div class="drawer__header">
      <div style="display: flex; align-items: center; gap: 8px; flex-wrap: wrap;">
        <button type="button" class="btn btn--subtle btn--sm" data-act="prev-dossier" title="↑/K">←</button>
        <button type="button" class="btn btn--subtle btn--sm" data-act="next-dossier" title="↓/J">→</button>
        <span class="dossier-code">${escapeHtml(dossier.id)}</span>
        <span class="stamp stamp--${escapeHtml(dossier.status)} stamp--slam">${escapeHtml(statusLabel)}</span>
        <span class="dossier-type-badge dossier-type-badge--${escapeHtml(dType)}">${escapeHtml(getDossierTypeTag(dType))}</span>
      </div>
      <div style="display: flex; gap: 6px; align-items:center; flex-wrap:wrap;">
        <button type="button" class="btn btn--subtle btn--sm" data-act="toggle-star" title="Watchlist (S)">${escapeHtml(isStar ? t('followingBtn') : t('followBtn'))}</button>
        <button type="button" class="btn btn--subtle btn--sm" data-act="copy-link">${escapeHtml(t('copyUrlBtn'))}</button>
        <button type="button" class="btn btn--subtle btn--sm" data-act="copy-embed" title="iframe">${escapeHtml(t('embedBtn'))}</button>
        ${
          isInline
            ? `<button type="button" class="btn btn--subtle btn--sm" data-act="open-modal" title="${escapeHtml(t('openModalBtn'))}">↗</button>`
            : `<button type="button" class="btn btn--sm" data-act="close" aria-label="Close">✕</button>`
        }
      </div>
    </div>

    <div class="drawer__body">
      <!-- Creepy Bespoke ASCII Sigil Console with Copy & PNG Export -->
      <div class="ascii-panel">
        <div class="ascii-panel__bar">
          <span>SIGIL // ${escapeHtml(ascii.code)}</span>
          <div class="ascii-actions">
            <button type="button" class="ascii-mini-btn" data-act="copy-ascii" title="(C)">${escapeHtml(t('copyAsciiBtn'))}</button>
            <button type="button" class="ascii-mini-btn" data-act="png-ascii" title="PNG 1200x630">${escapeHtml(t('pngAsciiBtn'))}</button>
          </div>
        </div>
        <pre class="ascii-sigil" data-slot="ascii-pre">${escapeHtml(ascii.art)}</pre>
      </div>

      <div>
        <h2 class="drawer__title">${escapeHtml(dossier.title)}</h2>
        <p class="drawer__subtitle">${escapeHtml(dossier.subtitle)}</p>
        <div class="drawer__meta-line">
          <span>${escapeHtml(t('categoryLabel'))}: ${escapeHtml(getCategoryLabel(dossier.category))}</span>
          <span>${escapeHtml(t('originLabel'))}: ${escapeHtml(String(dossier.originYear))} (${escapeHtml(dossier.originPlace)})</span>
          <span>${escapeHtml(t('quadrantLabel'))}: ${escapeHtml(quadrant)}</span>
          <span>${escapeHtml(t('lastReviewedLabel'))}: ${escapeHtml(dossier.lastReviewed || ARCHIVE_LAST_REVIEWED)}</span>
          ${deadline ? `<span class="deadline-tag">${escapeHtml(deadline.label)}</span>` : ''}
          <button type="button" class="drawer__report-link" data-act="report-error">${escapeHtml(t('reportErrorBtn'))}</button>
        </div>
        ${
          dossier.editorialNote
            ? `<div class="verify-alert verify-alert--ok" style="margin-top:10px;"><strong>Update:</strong> ${escapeHtml(dossier.editorialNote)}</div>`
            : ''
        }
      </div>

      ${
        dossier.deadline && dossier.status === 'en_curso'
          ? `
        <div class="countdown" aria-label="Countdown">
          <div class="countdown__unit"><span class="countdown__num" data-cd="days">--</span><span class="countdown__lbl">${escapeHtml(t('daysUnit'))}</span></div>
          <div class="countdown__unit"><span class="countdown__num" data-cd="hours">--</span><span class="countdown__lbl">${escapeHtml(t('hoursUnit'))}</span></div>
          <div class="countdown__unit"><span class="countdown__num" data-cd="mins">--</span><span class="countdown__lbl">${escapeHtml(t('minUnit'))}</span></div>
          <div class="countdown__unit"><span class="countdown__num" data-cd="secs">--</span><span class="countdown__lbl">${escapeHtml(t('secUnit'))}</span></div>
        </div>
        <div class="countdown-cal-bar">
          <span class="countdown-cal-bar__label">📅 ${escapeHtml(t('calRemindLabel'))}</span>
          <a class="countdown-cal-btn" href="${escapeHtml(buildGoogleCalendarUrl(dossier))}" target="_blank" rel="noopener noreferrer">${escapeHtml(t('calGoogleBtn'))} ↗</a>
          <button type="button" class="countdown-cal-btn" data-act="download-ics">↓ ${escapeHtml(t('calIcsBtn'))}</button>
        </div>
        ${
          !getSubscribedEmail()
            ? `
          <div class="inline-digest-box">
            <span class="inline-digest-box__tag">${escapeHtml(t('digestBadgeTag'))}</span>
            <p>${escapeHtml(t('digestInlinePrompt'))}</p>
            <form data-slot="inline-digest-form" class="inline-digest-form">
              <input type="email" name="email" required placeholder="${escapeHtml(t('newsPlaceholder'))}" aria-label="Email" />
              <button type="submit" class="btn btn--accent btn--sm">${escapeHtml(t('newsSubmit'))}</button>
            </form>
          </div>
        `
            : ''
        }
      `
          : ''
      }

      <!-- Automated External Live Sensor Strip (NOAA, Launch Library 2, Polymarket, Manifold, AARO) -->
      ${renderLiveSignalStripMarkup(dossier.id)}

      <!-- Verdict Day Banner (Resolved Forecasts) or Expired Countdown Notice -->
      ${
        verdictPayload
          ? `
        <div class="verdict-day-card verdict-day-card--${verdictPayload.isConfirmed ? 'confirmed' : 'debunked'}">
          <div class="verdict-day-card__head">
            <span>${escapeHtml(t('verdictDayBanner'))}</span>
            <strong>${verdictPayload.isConfirmed ? '✓' : '✕'} ${escapeHtml(verdictPayload.statusLabel)}</strong>
          </div>
          <p class="verdict-day-card__line">
            ${escapeHtml(
              verdictPayload.hitPct !== null
                ? t('verdictCommHit', { pct: verdictPayload.hitPct, hits: verdictPayload.hits, total: comm.total })
                : t('verdictCommEmpty')
            )}
          </p>
          ${
            userForecast && verdictPayload.personalScore !== null
              ? `<div class="verdict-day-card__personal ${verdictPayload.personalHit ? 'is-hit' : 'is-miss'}">
                   ${escapeHtml(
                     t(verdictPayload.personalHit ? 'verdictYourHit' : 'verdictYourMiss', {
                       prob: userForecast.prob,
                       score: verdictPayload.personalScore
                     })
                   )}
                 </div>`
              : ''
          }
          <div class="verdict-day-card__actions">
            <button type="button" class="vote-share-pill vote-share-pill--x" data-act="png-verdict-day">${escapeHtml(t('verdictCardPngBtn'))}</button>
            <a class="vote-share-pill" href="${escapeHtml(verdictPayload.xUrl)}" target="_blank" rel="noopener noreferrer">X ↗</a>
            <a class="vote-share-pill" href="${escapeHtml(verdictPayload.waUrl)}" target="_blank" rel="noopener noreferrer">WhatsApp ↗</a>
          </div>
        </div>
      `
          : isForecastLive && deadline?.expired
          ? `<div class="verify-alert verify-alert--warn">${escapeHtml(t('verdictExpiredBanner'))}</div>`
          : ''
      }

      <!-- Personal Forecast Widget ("Tu apuesta 0-100%" + Blind Mode) -->
      ${
        isForecastLive
          ? `
        <div class="bet-box ${userForecast ? 'is-locked' : ''}">
          <div class="bet-box__head">
            <div>
              <strong>◎ ${escapeHtml(t('betBoxTitle'))}</strong>
              <span class="bet-box__sub">${escapeHtml(t('betBoxSub'))}</span>
            </div>
            <span class="bet-box__readout" data-slot="bet-readout">${defaultBetVal}%</span>
          </div>
          <div class="bet-box__controls">
            <input type="range" min="0" max="100" step="1" value="${defaultBetVal}" data-slot="bet-slider" aria-label="Probability 0 to 100" />
            <div class="bet-presets">
              ${[5, 25, 50, 75, 95]
                .map((v) => `<button type="button" class="bet-preset-btn ${defaultBetVal === v ? 'is-active' : ''}" data-bet-preset="${v}">${v}%</button>`)
                .join('')}
            </div>
          </div>
          <div class="bet-box__foot">
            <button type="button" class="btn btn--accent btn--sm" data-act="lock-bet">
              ${escapeHtml(userForecast ? t('betUpdateBtn') : t('betLockBtn'))}
            </button>
            ${
              isBlindActive
                ? `<button type="button" class="drawer__report-link" data-act="reveal-blind">${escapeHtml(t('blindRevealBtn'))}</button>`
                : `<button type="button" class="drawer__report-link" data-act="open-eye-modal">◎ ${escapeHtml(t('eyeBtnLabel'))} ↗</button>`
            }
          </div>
          ${
            userForecast
              ? `<div class="bet-box__logged">✓ ${escapeHtml(
                  t('betLockedMsg', {
                    date: formatVoteDateShort(userForecast.madeAt),
                    prob: userForecast.prob,
                    ev
                  })
                )}</div>`
              : ''
          }
        </div>
      `
          : ''
      }

      <!-- Dual Verdict Panel (with optional Blind Mode cover until user bets or clicks Reveal) -->
      <div class="verdict-wrap ${isBlindActive ? 'is-blind' : ''}">
        ${
          isBlindActive
            ? `
          <div class="blind-cover">
            <strong>${escapeHtml(t('blindMaskTitle'))}</strong>
            <span>${escapeHtml(t('blindMaskDesc'))}</span>
            <button type="button" class="btn btn--subtle btn--sm" data-act="reveal-blind">${escapeHtml(t('blindRevealBtn'))}</button>
          </div>
        `
            : ''
        }
      <div class="verdict-panel">
        <div class="score-box">
          <div class="score-box__label">${escapeHtml(t('evMeterTitle'))}</div>
          <div class="score-box__num score-box__num--ev">${ev}<span class="score-box__denom">/100</span></div>
          <div class="meter__track">
            <div class="meter__fill meter__fill--evidence" style="width: ${ev}%"></div>
          </div>
          <p class="score-box__note">${escapeHtml(getDossierTypeNote(dType))}</p>
        </div>

        <div class="score-box">
          <div class="score-box__label">${escapeHtml(t('commMeterTitle', { n: comm.total }))}</div>
          ${
            comm.hasQuorum && comm.percent !== null
              ? `
            <div class="score-box__num score-box__num--comm">${comm.percent}%</div>
            <div class="meter__track">
              <div class="meter__fill meter__fill--community" style="width: ${comm.percent}%"></div>
            </div>
          `
              : `
            <div class="score-box__quorum-head">
              <span class="score-box__quorum-tag">${escapeHtml(t('quorumPending'))}</span>
              <span class="score-box__quorum-count">${comm.total}/${comm.quorumMin}</span>
            </div>
            <div class="meter__track" title="${escapeHtml(t('quorumHint', { n: comm.total, min: comm.quorumMin, need: comm.votesNeeded }))}">
              <div class="meter__fill meter__fill--quorum" style="width: ${quorumPct}%"></div>
            </div>
            <p class="score-box__note">${escapeHtml(t('quorumHint', { n: comm.total, min: comm.quorumMin, need: comm.votesNeeded }))}</p>
          `
          }
          <div class="vote-actions">
            <button type="button" class="vote-btn ${userVote === 'yes' ? 'is-active-yes' : ''}" data-vote="yes">
              ${escapeHtml(dossier.status === 'en_curso' ? t('voteRealShort') : t('voteRealConfirmed'))} (${comm.yes})
            </button>
            <button type="button" class="vote-btn ${userVote === 'no' ? 'is-active-no' : ''}" data-vote="no">
              ${escapeHtml(t('voteSmoke'))} (${comm.no})
            </button>
          </div>
          ${
            voteShare
              ? `
            <div class="vote-receipt-strip">
              <div class="vote-receipt-strip__top">
                <span class="vote-receipt-strip__stance--${escapeHtml(userVote)}">✓ ${escapeHtml(t('voteYourCall', { date: voteShare.dateStr, stance: voteShare.stanceLabel }))}</span>
              </div>
              <div class="vote-receipt-strip__nudge">${escapeHtml(!comm.hasQuorum ? t('voteQuorumNudge', { need: comm.votesNeeded }) : t('voteShareInvite'))}</div>
              <div class="vote-receipt-strip__actions">
                <a class="vote-share-pill vote-share-pill--x" href="${escapeHtml(voteShare.xUrl)}" target="_blank" rel="noopener noreferrer">X ↗</a>
                <a class="vote-share-pill" href="${escapeHtml(voteShare.waUrl)}" target="_blank" rel="noopener noreferrer">WhatsApp ↗</a>
                <button type="button" class="vote-share-pill" data-act="copy-vote-receipt">${escapeHtml(t('voteShareCopy'))}</button>
                <button type="button" class="vote-share-pill" data-act="png-vote-receipt">${escapeHtml(t('voteSharePng'))}</button>
              </div>
            </div>
          `
              : ''
          }
          <details class="buzz-explain">
            <summary class="score-box__buzz-ref">
              <span>${escapeHtml(t('buzzRefNote', { buzz: hype.buzz }))}</span>
              <span class="buzz-explain__toggle">${escapeHtml(t('buzzHowMeasuredBtn'))}</span>
            </summary>
            <p class="buzz-explain__body">${escapeHtml(t('buzzMethodologyText'))}</p>
          </details>
        </div>
      </div>
      </div>

      <!-- Instant Transparent Explanation: Why this Evidence Score? -->
      <div class="why-score-card ${isBlindActive ? 'is-blind-muted' : ''}">
        <div class="why-score-card__head">
          <div>
            <strong>${escapeHtml(t('whyScoreTitle', { score: ev }))}</strong>
            <span class="why-score-card__by">${escapeHtml(t('whyScoreBy'))}</span>
          </div>
          <button type="button" class="drawer__report-link" data-act="open-rubric">${escapeHtml(t('whyScoreRubricBtn'))} ↗</button>
        </div>

        <div class="why-crit-strip">
          ${CRITERIA_META.map((c) => {
            const pts = dossier.criteria[c.key] ?? 0;
            const pct = Math.round((pts / c.max) * 100);
            const cText = getCriteriaText(c.key);
            return `
              <div class="why-crit-pill" title="${escapeHtml(cText.label)}: ${pts}/${c.max}">
                <div class="why-crit-pill__top">
                  <span>${escapeHtml(getShortCritLabel(c.key))}</span>
                  <strong>${pts}/${c.max}</strong>
                </div>
                <div class="why-crit-pill__bar"><span style="width:${pct}%"></span></div>
              </div>
            `;
          }).join('')}
        </div>

        <ul class="why-reasons">
          ${whyTrue ? `<li><span class="why-bullet why-bullet--yes">✓</span><span><strong class="why-reason-tag why-reason-tag--yes">${escapeHtml(t('whyProvenTag'))}</strong> ${escapeHtml(whyTrue)}</span></li>` : ''}
          ${whyFalse ? `<li><span class="why-bullet why-bullet--no">✕</span><span><strong class="why-reason-tag why-reason-tag--no">${escapeHtml(t('whyUnprovenTag'))}</strong> ${escapeHtml(whyFalse)}</span></li>` : ''}
        </ul>

        ${evoSparkHtml}

        ${
          keySources.length
            ? `
          <div class="why-sources">
            <span>${escapeHtml(t('whyScoreSources'))}</span>
            ${keySources
              .map((s) => `<a href="${escapeHtml(s.href)}" target="_blank" rel="noopener noreferrer" class="why-source-chip">${escapeHtml(s.label)} ↗</a>`)
              .join('')}
          </div>
        `
            : ''
        }
      </div>

      <!-- Summary -->
      <div class="detail-block">
        <h3 class="detail-block__title">${escapeHtml(dossier.id)} · ${escapeHtml(getCategoryLabel(dossier.category))}</h3>
        <p style="margin: 0; font-size: 0.88rem;">${escapeHtml(dossier.summary)}</p>
      </div>

      <!-- Primary Document Excerpt (Archival Quote) -->
      ${(() => {
        const excerpt = getExcerptForDossier(dossier.id);
        if (!excerpt) return '';
        const quote = getLang() === 'es' ? excerpt.quoteEs : excerpt.quoteEn || excerpt.quoteEs;
        const exUrl = safeUrl(excerpt.url);
        return `
        <div class="detail-block">
          <div class="primary-excerpt">
            <div class="primary-excerpt__bar">
              <span>${escapeHtml(t('excerptTitle'))}</span>
              <span>${escapeHtml(excerpt.date)}</span>
            </div>
            <blockquote class="primary-excerpt__quote">${escapeHtml(quote)}</blockquote>
            <div class="primary-excerpt__foot">
              <span>${escapeHtml(excerpt.ref)} · ${escapeHtml(excerpt.archive)}</span>
              ${exUrl ? `<a href="${escapeHtml(exUrl)}" target="_blank" rel="noopener noreferrer">${escapeHtml(t('excerptOpenArchive'))}</a>` : ''}
            </div>
          </div>
        </div>
      `;
      })()}

      <!-- Live Audit Trigger -->
      <div class="detail-block">
        <div style="display:flex; justify-content:space-between; align-items:center; gap:10px; flex-wrap:wrap; margin-bottom:10px;">
          <h3 class="detail-block__title" style="margin:0;">${escapeHtml(t('verifierTitle'))}</h3>
          <button type="button" class="btn btn--sm" data-act="live-audit">${escapeHtml(t('verifierSubmitBtn'))}</button>
        </div>
        <div data-slot="live-audit-out"></div>
      </div>

      <!-- What was true vs false -->
      <div class="detail-block">
        <div class="split-compare">
          <div class="compare-col compare-col--true">
            <h4>${escapeHtml(t('whatTrueTitle'))}</h4>
            <ul>
              ${dossier.whatWasTrue.map((item) => `<li>${escapeHtml(item)}</li>`).join('')}
            </ul>
          </div>
          <div class="compare-col compare-col--false">
            <h4>${escapeHtml(t('whatFalseTitle'))}</h4>
            <ul>
              ${dossier.whatWasFalse.map((item) => `<li>${escapeHtml(item)}</li>`).join('')}
            </ul>
          </div>
        </div>
      </div>

      ${
        !getSubscribedEmail() && !(dossier.deadline && dossier.status === 'en_curso')
          ? `
        <div class="inline-digest-box">
          <span class="inline-digest-box__tag">${escapeHtml(t('digestBadgeTag'))}</span>
          <p>${escapeHtml(t('digestArchivePrompt'))}</p>
          <form data-slot="inline-digest-form" class="inline-digest-form">
            <input type="email" name="email" required placeholder="${escapeHtml(t('newsPlaceholder'))}" aria-label="Email" />
            <button type="submit" class="btn btn--accent btn--sm">${escapeHtml(t('newsSubmit'))}</button>
          </form>
        </div>
      `
          : ''
      }

      <!-- Auditable 5-criteria Breakdown -->
      <div class="detail-block">
        <h3 class="detail-block__title">${escapeHtml(t('criteriaBreakdown', { score: ev }))}</h3>
        <div class="criteria-list">
          ${CRITERIA_META.map((c) => {
            const pts = dossier.criteria[c.key] ?? 0;
            const pct = Math.round((pts / c.max) * 100);
            const cText = getCriteriaText(c.key);
            return `
              <div>
                <div class="criteria-item__head">
                  <span>${escapeHtml(cText.label)}</span>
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
          <h3 class="detail-block__title">${escapeHtml(t('navSources'))} · ${escapeHtml(t('srcAccuracy'))}</h3>
          <div class="book-item">
            <strong>${escapeHtml(sourceObj.name)} · ${computeSourceAccuracy(sourceObj) === null ? escapeHtml(t('srcPending')) : `${computeSourceAccuracy(sourceObj)}%`}</strong>
            <span>${escapeHtml(sourceObj.reliabilityNote)}</span>
          </div>
        </div>
      `
          : ''
      }

      <!-- Timeline -->
      <div class="detail-block">
        <h3 class="detail-block__title">${escapeHtml(t('timelineTitle'))}</h3>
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
        <h3 class="detail-block__title">${escapeHtml(t('shareKitTitle'))}</h3>
        <div class="share-format-tabs">
          <button type="button" class="status-pill" data-share-fmt="landscape" aria-pressed="${state.shareFormat === 'landscape'}">${escapeHtml(t('shareLandscape'))}</button>
          <button type="button" class="status-pill" data-share-fmt="story" aria-pressed="${state.shareFormat === 'story'}">${escapeHtml(t('shareStory'))}</button>
        </div>
        <div class="share-canvas-wrap">
          <canvas data-slot="share-canvas" class="share-canvas-preview" aria-label="Share card preview"></canvas>
        </div>
        <div class="share-actions-row">
          <button type="button" class="btn btn--accent" data-act="download-card">${escapeHtml(t('downloadPng'))}</button>
          <button type="button" class="btn" data-act="png-ascii-2">${escapeHtml(t('pngAsciiBtn'))}</button>
          <a class="btn" href="${social.xUrl}" target="_blank" rel="noopener noreferrer" style="text-decoration: none;">${escapeHtml(t('shareX'))}</a>
          <a class="btn" href="${social.waUrl}" target="_blank" rel="noopener noreferrer" style="text-decoration: none;">${escapeHtml(t('shareWa'))}</a>
          <button type="button" class="btn btn--subtle" data-act="copy-summary">${escapeHtml(t('vCopySummary'))}</button>
        </div>
      </div>

      <!-- Primary Sources & Books -->
      <div class="detail-block">
        <h3 class="detail-block__title">${escapeHtml(t('sourcesRefsTitle'))}</h3>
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
        ${(() => {
          const books = getBooksForDossier(dossier);
          if (!books.length) return '';
          const activeLang = getLang();
          return `
          <div class="books-section">
            <div class="books-section__label">${escapeHtml(t('booksTitle'))}</div>
            <div class="books-list">
              ${books
                .map((b) => {
                  const links = buildBookLinks(b, activeLang);
                  const noteText = activeLang !== 'es' && b.noteEn ? b.noteEn : b.note;
                  return `
                <div class="book-item">
                  <div><strong>${escapeHtml(b.title)}</strong> <span class="book-item__author">(${escapeHtml(b.author)})</span></div>
                  <span>${escapeHtml(noteText)}</span>
                  <div class="book-item__links">
                    <a href="${escapeHtml(links.amazonUrl)}" target="_blank" rel="noopener noreferrer sponsored nofollow" class="book-link-btn">${escapeHtml(t('bookAmazonBtn'))}</a>
                    <a href="${escapeHtml(links.openLibraryUrl)}" target="_blank" rel="noopener noreferrer" class="book-link-btn book-link-btn--alt">${escapeHtml(t('bookLibraryBtn'))}</a>
                  </div>
                </div>
              `;
                })
                .join('')}
            </div>
            <p class="books-disclosure">${escapeHtml(t('bookDisclosure'))}</p>
          </div>
        `;
        })()}
      </div>

      <!-- Public Revision History (Changelog) -->
      <div class="detail-block">
        <h3 class="detail-block__title">${escapeHtml(t('revLogTitle'))}</h3>
        <ul class="revision-log">
          ${
            dossier.updatedAt || dossier.editorialNote
              ? `<li class="revision-log__item revision-log__item--update">
                   <span class="dossier-code">${escapeHtml(String(dossier.updatedAt || ARCHIVE_LAST_REVIEWED).slice(0, 10))}</span>
                   <span><strong>${escapeHtml(t('revOverrideLabel'))}</strong> (${escapeHtml(statusLabel)} · ${ev}/100)${dossier.editorialNote ? `: ${escapeHtml(dossier.editorialNote)}` : ''}</span>
                 </li>`
              : ''
          }
          ${(dossier.revisions || [])
            .map((rev) => {
              const revText = getLang() !== 'es' && rev.noteEn ? rev.noteEn : rev.note;
              return `
                <li class="revision-log__item revision-log__item--update">
                  <span class="dossier-code">${escapeHtml(rev.date)}</span>
                  <span>${escapeHtml(revText)}</span>
                </li>
              `;
            })
            .join('')}
          <li class="revision-log__item">
            <span class="dossier-code">${escapeHtml(dossier.lastReviewed || ARCHIVE_LAST_REVIEWED)}</span>
            <span>${escapeHtml(t('revInitialLabel'))} · ${ev}/100</span>
          </li>
        </ul>
      </div>

      <!-- Related Dossiers -->
      <div class="detail-block">
        <h3 class="detail-block__title">${escapeHtml(t('relatedTitle'))}</h3>
        <div class="related-grid">
          ${related
            .map((r) => {
              const rEv = computeEvidenceScore(r.criteria);
              const rAscii = getAsciiArtForDossier(r.id);
              return `
                <button type="button" class="related-chip" data-rel-id="${escapeHtml(r.id)}">
                  <span class="related-chip__top">
                    <span>${escapeHtml(r.id)} ${escapeHtml(rAscii.glyph)}</span>
                    <span>${escapeHtml(t('evLabelShort'))} ${rEv}/100</span>
                  </span>
                  <span class="related-chip__title">${escapeHtml(r.title)}</span>
                </button>
              `;
            })
            .join('')}
        </div>
      </div>

      <!-- Structured Community Notes + Helpfulness Voting -->
      <div class="detail-block">
        <h3 class="detail-block__title">${escapeHtml(t('notesTitle', { n: allNotes.length }))}</h3>

        <div class="notes-list">
          ${
            allNotes.length === 0
              ? `<div class="note-card"><p style="color: var(--ink-muted); margin: 0;">${escapeHtml(t('notesEmpty'))}</p></div>`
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
                        ${isFeatured ? `<span class="note-featured-tag">${escapeHtml(t('noteFeatured'))}</span> ` : ''}
                        ${escapeHtml(n.author)} · ${escapeHtml(String(n.stance || 'contexto').toUpperCase())}
                      </span>
                      <span>${escapeHtml(n.date)}</span>
                    </div>
                    <p>${escapeHtml(n.text)}</p>
                    <div class="note-card__foot">
                      ${
                        href
                          ? `<a href="${escapeHtml(href)}" target="_blank" rel="noopener noreferrer" style="font-size: 0.76rem;">URL ↗</a>`
                          : '<span></span>'
                      }
                      ${
                        canRemoteVote
                          ? `<div class="note-helpful-bar">
                               <button type="button" class="note-vote-btn ${myVote === true ? 'is-yes' : ''}" data-note-vote="${escapeHtml(n.id)}" data-helpful="true">${escapeHtml(t('noteHelpful'))} (${n.helpfulYes || 0})</button>
                               <button type="button" class="note-vote-btn ${myVote === false ? 'is-no' : ''}" data-note-vote="${escapeHtml(n.id)}" data-helpful="false">${escapeHtml(t('noteNotHelpful'))} (${n.helpfulNo || 0})</button>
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
              ${escapeHtml(t('noteAliasLabel'))}
              <input class="field-input" name="author" required maxlength="32" placeholder="${escapeHtml(t('noteAuthorPh'))}" />
            </label>
            <label class="field-label">
              ${escapeHtml(t('noteTypeLabel'))}
              <select class="field-select" name="stance">
                <option value="contexto">${escapeHtml(t('noteTypeContext'))}</option>
                <option value="evidencia">${escapeHtml(t('noteTypeEvidence'))}</option>
                <option value="refutacion">${escapeHtml(t('noteTypeCorrection'))}</option>
              </select>
            </label>
          </div>
          <label class="field-label">
            <textarea class="field-textarea" name="text" required minlength="10" maxlength="360" placeholder="${escapeHtml(t('noteTextPh'))}"></textarea>
          </label>
          <label class="field-label">
            <input class="field-input" name="sourceUrl" type="url" required placeholder="${escapeHtml(t('noteUrlPh'))}" />
          </label>
          <div>
            <button type="submit" class="btn">${escapeHtml(t('noteSubmit'))}</button>
          </div>
        </form>
      </div>
    </div>
  `;

  // Animación glitch teletipo al cambiar de expediente
  const asciiPre = container.querySelector('[data-slot="ascii-pre"]');
  if (asciiPre) {
    animateAsciiDecrypt(asciiPre, ascii.art, dossier.id);
  }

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

  const prevBtn = container.querySelector('[data-act="prev-dossier"]');
  if (prevBtn) prevBtn.addEventListener('click', () => stepRelativeDossier(-1));

  const nextBtn = container.querySelector('[data-act="next-dossier"]');
  if (nextBtn) nextBtn.addEventListener('click', () => stepRelativeDossier(1));

  const starBtn = container.querySelector('[data-act="toggle-star"]');
  if (starBtn) starBtn.addEventListener('click', () => handleToggleWatchlist(dossier.id));

  const copyAsciiBtn = container.querySelector('[data-act="copy-ascii"]');
  if (copyAsciiBtn) copyAsciiBtn.addEventListener('click', () => copyActiveAscii(dossier));

  const pngAsciiBtn = container.querySelector('[data-act="png-ascii"]');
  if (pngAsciiBtn) pngAsciiBtn.addEventListener('click', () => downloadActiveAsciiPng(dossier));

  const pngAsciiBtn2 = container.querySelector('[data-act="png-ascii-2"]');
  if (pngAsciiBtn2) pngAsciiBtn2.addEventListener('click', () => downloadActiveAsciiPng(dossier));

  const closeBtn = container.querySelector('[data-act="close"]');
  if (closeBtn) closeBtn.addEventListener('click', closeDossierDrawer);

  const expandBtn = container.querySelector('[data-act="open-modal"]');
  if (expandBtn) expandBtn.addEventListener('click', () => openDossier(dossier.id, { forceModal: true }));

  const icsBtn = container.querySelector('[data-act="download-ics"]');
  if (icsBtn) icsBtn.addEventListener('click', () => downloadVerdictIcs(dossier));

  container.querySelectorAll('[data-rel-id]').forEach((btn) => {
    btn.addEventListener('click', () => openDossier(btn.dataset.relId));
  });

  const reportErrBtn = container.querySelector('[data-act="report-error"]');
  if (reportErrBtn) {
    reportErrBtn.addEventListener('click', () => {
      const form = container.querySelector('[data-slot="note-form"]');
      if (!form) return;
      const stanceSel = form.querySelector('[name="stance"]');
      const txtArea = form.querySelector('[name="text"]');
      if (stanceSel) stanceSel.value = 'refutacion';
      form.scrollIntoView({ behavior: 'smooth', block: 'center' });
      if (txtArea) txtArea.focus();
    });
  }

  const openRubricBtn = container.querySelector('[data-act="open-rubric"]');
  if (openRubricBtn) {
    openRubricBtn.addEventListener('click', () => {
      if (state.activeDossierId) closeDossierDrawer();
      switchView('metodologia');
      document.getElementById('methodology-rubric')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  }

  const inlineDigestForm = container.querySelector('[data-slot="inline-digest-form"]');
  if (inlineDigestForm) {
    inlineDigestForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const input = inlineDigestForm.querySelector('input[name="email"]');
      const btn = inlineDigestForm.querySelector('button[type="submit"]');
      const email = String(input?.value || '').trim();
      if (!email || !email.includes('@')) return;
      btn.disabled = true;
      btn.textContent = '...';
      const res = await subscribeNewsletter(email, `dossier_${dossier.id}`, {
        lang: getLang(),
        watchedDossierId: dossier.id
      });
      btn.disabled = false;
      btn.textContent = t('newsSubmit');
      if (!res.unavailable && !res.ok) {
        showToast(res.data?.error || 'Error');
        return;
      }
      saveSubscribedEmail(email);
      syncNewsletterCtaState();
      renderEntryGaps();
      const box = inlineDigestForm.closest('.inline-digest-box');
      const okMsg = res.data?.message || `${t('newsTitle')}: ${email}`;
      if (box) {
        box.innerHTML = `<p style="color:var(--status-confirmada); font-weight:600; margin:0;">${escapeHtml(okMsg)}</p>`;
      }
      showToast(okMsg);
    });
  }

  const auditBtn = container.querySelector('[data-act="live-audit"]');
  const auditOut = container.querySelector('[data-slot="live-audit-out"]');
  if (auditBtn && auditOut) {
    auditBtn.addEventListener('click', () => {
      async function runAudit(forceRefresh = false) {
        auditBtn.disabled = true;
        auditBtn.textContent = '...';
        auditOut.innerHTML = `<div class="verify-loading">${escapeHtml(t('vAuditing'))}</div>`;
        const firstUrl = dossier.sources?.[0]?.url || '';
        const res = await runLiveVerification({
          claim: dossier.title,
          sourceUrl: firstUrl,
          dossierId: dossier.id,
          forceRefresh,
          lang: getLang()
        });
        auditBtn.disabled = false;
        auditBtn.textContent = t('verifierSubmitBtn');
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

  const copyEmbedBtn = container.querySelector('[data-act="copy-embed"]');
  if (copyEmbedBtn) {
    copyEmbedBtn.addEventListener('click', async () => {
      const langQs = getLang() !== 'es' ? '?lang=en' : '';
      const baseOrigin = window.location.origin.startsWith('http')
        ? window.location.origin
        : 'https://tinfoilradar.vercel.app';
      const embedUrl = `${baseOrigin}/embed/${encodeURIComponent(dossier.id)}${langQs}`;
      const snippet = `<iframe src="${embedUrl}" width="100%" height="236" style="border:0;max-width:560px;border-radius:4px;" loading="lazy" title="TinfoilRadar ${dossier.id}"></iframe>`;
      try {
        await navigator.clipboard.writeText(snippet);
        showToast(t('embedCopiedToast', { id: dossier.id }));
      } catch {
        showToast(embedUrl);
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
        downloadShareCard(canvas, `${dossier.id.toLowerCase()}-${state.shareFormat}-tinfoilradar`);
        showToast(`Tarjeta ${state.shareFormat === 'story' ? '9:16' : '16:9'} descargada`);
      }
    });
  }

  container.querySelectorAll('[data-vote]').forEach((btn) => {
    btn.addEventListener('click', () => castVote(dossier.id, btn.dataset.vote));
  });

  const copyVoteBtn = container.querySelector('[data-act="copy-vote-receipt"]');
  if (copyVoteBtn && voteShare) {
    copyVoteBtn.addEventListener('click', () => copyVoteReceiptText(voteShare));
  }

  const pngVoteBtn = container.querySelector('[data-act="png-vote-receipt"]');
  if (pngVoteBtn && userVote) {
    pngVoteBtn.addEventListener('click', () => {
      downloadVoteReceiptPng(dossier, userVote, voteMetaEntry?.votedAt || null, comm);
    });
  }

  // Personal Forecast ("Tu apuesta") + Blind Mode + Verdict Day PNG handlers
  const betSlider = container.querySelector('[data-slot="bet-slider"]');
  const betReadout = container.querySelector('[data-slot="bet-readout"]');
  if (betSlider && betReadout) {
    const syncBetVal = (val) => {
      const clamped = Math.max(0, Math.min(100, Math.round(Number(val) || 0)));
      betSlider.value = String(clamped);
      betReadout.textContent = `${clamped}%`;
      container.querySelectorAll('[data-bet-preset]').forEach((b) => {
        b.classList.toggle('is-active', Number(b.dataset.betPreset) === clamped);
      });
    };
    betSlider.addEventListener('input', () => syncBetVal(betSlider.value));
    container.querySelectorAll('[data-bet-preset]').forEach((b) => {
      b.addEventListener('click', () => syncBetVal(b.dataset.betPreset));
    });
    container.querySelector('[data-act="lock-bet"]')?.addEventListener('click', () => {
      const prob = Math.max(0, Math.min(100, Math.round(Number(betSlider.value) || 0)));
      state.forecasts = saveForecast(dossier.id, prob, isBlindActive);
      state.revealedDossiers.add(dossier.id);
      syncEyeBadge();
      const autoStance = prob >= 50 ? 'yes' : 'no';
      if (!state.votes[dossier.id]) {
        castVote(dossier.id, autoStance);
      } else {
        rerenderVoteDependentViews(dossier.id);
        showToast(t('betLockedToast', { prob, id: dossier.id }));
      }
    });
  }

  container.querySelectorAll('[data-act="reveal-blind"]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.revealedDossiers.add(dossier.id);
      renderDossierDetailInto(container, dossier, { isInline });
    });
  });

  container.querySelector('[data-act="open-eye-modal"]')?.addEventListener('click', openEyeModal);

  container.querySelector('[data-act="png-verdict-day"]')?.addEventListener('click', () => {
    const offscreen = document.createElement('canvas');
    drawVerdictDayCard(offscreen, dossier, comm, userForecast);
    downloadShareCard(offscreen, `${dossier.id.toLowerCase()}-veredicto-tinfoilradar`);
    showToast(t('verdictCardSavedToast', { id: dossier.id }));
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
      submitBtn.textContent = t('noteValidating');

      const apiRes = await submitNoteToBackend(payload);

      submitBtn.disabled = false;
      submitBtn.textContent = t('noteSubmit');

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
        showToast(t('noteSaved'));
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
   Propose New Dossier & Shortcuts Modals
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
    if (prefill.sourceUrl) f.querySelector('[name="sourceUrl"]').value = prefill.sourceUrl;
    if (prefill.detectedDeadline) {
      const deadlineInput = f.querySelector('[name="deadline"]');
      if (deadlineInput) deadlineInput.value = prefill.detectedDeadline;
    }
    if (prefill.evaluation?.criteria) state.pendingPrefillCriteria = prefill.evaluation.criteria;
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

function openShortcutsModal() {
  if (!els.shortcutsBackdrop) return;
  els.shortcutsBackdrop.classList.add('is-open');
  els.shortcutsBackdrop.setAttribute('aria-hidden', 'false');
}

function closeShortcutsModal() {
  if (!els.shortcutsBackdrop) return;
  els.shortcutsBackdrop.classList.remove('is-open');
  els.shortcutsBackdrop.setAttribute('aria-hidden', 'true');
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
  submitBtn.textContent = '...';

  const res = await submitNewDossier(payload);

  submitBtn.disabled = false;
  submitBtn.textContent = t('proposeSubmit');

  if (!res.unavailable && !res.ok) {
    showToast(res.data?.error || 'Propuesta rechazada por política editorial');
    return;
  }

  if (res.ok && res.data?.persisted) {
    els.proposeForm.reset();
    state.pendingPrefillCriteria = null;
    closeProposeModal();
    showToast(res.data.message || 'Propuesta recibida para revisión editorial');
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
   Navigation, Newsletter, Keyboard Power-User Engine & Init
   -------------------------------------------------------------------------- */

function renderGuideView() {
  if (!els.guideContainer) return;
  renderHowItWorksView(els.guideContainer, {
    onSwitchView: (v) => switchView(v),
    onOpenDossier: (id) => {
      switchView('directorio');
      openDossier(id);
    }
  });
}

function applyQuizSubmode(mode) {
  state.quizMode = mode === 'hol' ? 'hol' : 'daily';
  document.querySelectorAll('[data-quiz-mode]').forEach((btn) => {
    btn.setAttribute('aria-selected', String(btn.dataset.quizMode === state.quizMode));
  });
  if (els.quizContainer) els.quizContainer.hidden = state.quizMode !== 'daily';
  if (els.holContainer) els.holContainer.hidden = state.quizMode !== 'hol';
  if (state.quizMode === 'daily' && quizController) quizController.render();
  if (state.quizMode === 'hol' && holController) holController.render();
}

function applyMatrixSubmode(mode) {
  state.matrixMode = mode === 'compare' ? 'compare' : 'matrix';
  document.querySelectorAll('[data-matrix-mode]').forEach((btn) => {
    btn.setAttribute('aria-selected', String(btn.dataset.matrixMode === state.matrixMode));
  });
  if (els.matrixModePanel) els.matrixModePanel.hidden = state.matrixMode !== 'matrix';
  if (els.compareContainer) els.compareContainer.hidden = state.matrixMode !== 'compare';
  if (state.matrixMode === 'matrix') renderMatrixView();
  if (state.matrixMode === 'compare' && compareController) compareController.render();
}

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
    if (sel) renderTerminalInspector(sel, { skipScrollTop: true });
  }
  if (viewName === 'matriz') applyMatrixSubmode(state.matrixMode);
  if (viewName === 'fuentes') renderSourcesView();
  if (viewName === 'guia') renderGuideView();
  if (viewName === 'reto') applyQuizSubmode(state.quizMode);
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
  syncNewsletterCtaState();
  if (existing && els.newsletterFeedback) {
    els.newsletterFeedback.textContent = `Suscripción activa registrada para ${existing}.`;
  }

  if (els.newsletterModalForm) {
    els.newsletterModalForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const email = String(els.newsletterModalEmail?.value || '').trim();
      if (!email || !email.includes('@')) return;
      if (els.newsletterModalSubmit) {
        els.newsletterModalSubmit.disabled = true;
        els.newsletterModalSubmit.textContent = '...';
      }
      const res = await subscribeNewsletter(email, 'web_modal', { lang: getLang() });
      if (els.newsletterModalSubmit) {
        els.newsletterModalSubmit.disabled = false;
        els.newsletterModalSubmit.textContent = t('newsModalSubmit');
      }
      if (!res.unavailable && !res.ok) {
        if (els.newsletterModalFeedback) {
          els.newsletterModalFeedback.textContent = res.data?.error || 'Error al suscribirse.';
        }
        return;
      }
      saveSubscribedEmail(email);
      syncNewsletterCtaState();
      renderEntryGaps();
      if (els.newsletterModalEmail) els.newsletterModalEmail.value = '';
      if (els.newsletterModalFeedback) {
        els.newsletterModalFeedback.textContent = res.data?.message || `✓ ${email}`;
      }
      showToast(`${t('newsTitle')}: OK`);
      setTimeout(() => closeNewsletterModal(), 900);
      if (isTerminalSplitDesktop() && state.selectedDossierId) {
        const sel = getDossierById(state.selectedDossierId);
        if (sel) renderTerminalInspector(sel, { skipScrollTop: true });
      }
    });
  }

  els.newsletterForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const email = els.newsletterEmail.value.trim();
    if (!email || !email.includes('@')) return;

    const btn = els.newsletterForm.querySelector('button[type="submit"]');
    btn.disabled = true;
    btn.textContent = 'Guardando...';

    const res = await subscribeNewsletter(email, 'web_footer', { lang: getLang() });

    btn.disabled = false;
    btn.textContent = t('newsSubmit');

    if (!res.unavailable && !res.ok) {
      els.newsletterFeedback.textContent = res.data?.error || 'No se pudo completar la suscripción.';
      showToast(res.data?.error || 'Error al suscribirse');
      return;
    }

    saveSubscribedEmail(email);
    syncNewsletterCtaState();
    renderEntryGaps();
    els.newsletterEmail.value = '';
    if (res.ok && res.data?.persisted) {
      els.newsletterFeedback.textContent =
        res.data.message || `${t('newsTitle')}: ${email}`;
      showToast(`${t('newsTitle')}: OK`);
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

function isTypingTarget(el) {
  if (!el) return false;
  const tag = el.tagName;
  return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || el.isContentEditable;
}

function bindEvents() {
  els.navTabs.forEach((tab) => {
    tab.addEventListener('click', () => switchView(tab.dataset.view));
  });

  document.querySelectorAll('[data-quiz-mode]').forEach((btn) => {
    btn.addEventListener('click', () => applyQuizSubmode(btn.dataset.quizMode));
  });

  document.querySelectorAll('[data-matrix-mode]').forEach((btn) => {
    btn.addEventListener('click', () => applyMatrixSubmode(btn.dataset.matrixMode));
  });

  if (els.heroQuizBtn) {
    els.heroQuizBtn.addEventListener('click', () => {
      switchView('reto');
      document.getElementById('view-reto').scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  }

  if (els.heroRandomBtn) els.heroRandomBtn.addEventListener('click', openRandomDossier);
  if (els.termRandomBtn) els.termRandomBtn.addEventListener('click', openRandomDossier);

  if (els.filtersToggleBtn) {
    els.filtersToggleBtn.addEventListener('click', () => {
      state.filtersOpen = !state.filtersOpen;
      syncAdvancedFiltersUI();
    });
  }

  if (els.entryReopenBtn) {
    els.entryReopenBtn.addEventListener('click', () => {
      state.hideEntryGaps = false;
      saveTerminalPrefs({ hideEntryGaps: false });
      renderEntryGaps();
    });
  }

  els.searchInput.addEventListener('input', (e) => {
    state.search = e.target.value;
    renderDirectory();
    syncFilterParamsToUrl();
  });

  els.categorySelect.addEventListener('change', (e) => {
    state.category = e.target.value;
    renderDirectory();
    syncFilterParamsToUrl();
  });

  els.sortSelect.addEventListener('change', (e) => {
    state.sort = VALID_SORTS.has(e.target.value) ? e.target.value : 'featured';
    renderDirectory();
    syncFilterParamsToUrl();
  });

  if (els.hypeOnlyToggle) {
    els.hypeOnlyToggle.addEventListener('change', (e) => {
      state.highHypeOnly = e.target.checked;
      saveTerminalPrefs({ highHypeOnly: state.highHypeOnly });
      renderDirectory();
      syncFilterParamsToUrl();
    });
  }

  if (els.watchlistOnlyBtn) {
    els.watchlistOnlyBtn.addEventListener('click', () => {
      state.watchlistOnly = !state.watchlistOnly;
      saveTerminalPrefs({ watchlistOnly: state.watchlistOnly });
      syncToolbarControls();
      renderDirectory();
    });
  }

  if (els.densityToggleBtn) {
    els.densityToggleBtn.addEventListener('click', () => {
      state.compactFeed = !state.compactFeed;
      saveTerminalPrefs({ compact: state.compactFeed });
      applyDensityState();
    });
  }

  if (els.crtToggleBtn) {
    els.crtToggleBtn.addEventListener('click', () => {
      state.crtEnabled = !state.crtEnabled;
      saveTerminalPrefs({ crt: state.crtEnabled });
      applyCrtState();
      showToast(state.crtEnabled ? 'Efecto CRT activado' : 'Efecto CRT desactivado');
    });
  }

  if (els.shortcutsBtn) els.shortcutsBtn.addEventListener('click', openShortcutsModal);
  if (els.closeShortcutsBtn) els.closeShortcutsBtn.addEventListener('click', closeShortcutsModal);
  if (els.shortcutsBackdrop) {
    els.shortcutsBackdrop.addEventListener('click', (e) => {
      if (e.target === els.shortcutsBackdrop) closeShortcutsModal();
    });
  }

  if (els.eyeOpenBtn) els.eyeOpenBtn.addEventListener('click', openEyeModal);
  if (els.closeEyeBtn) els.closeEyeBtn.addEventListener('click', closeEyeModal);
  if (els.eyeBackdrop) {
    els.eyeBackdrop.addEventListener('click', (e) => {
      if (e.target === els.eyeBackdrop) closeEyeModal();
    });
  }

  if (els.installAppBtn) {
    els.installAppBtn.addEventListener('click', () => {
      if (deferredInstallPrompt) triggerNativeInstallPrompt();
      else openInstallModal();
    });
  }
  if (els.closeInstallBtn) els.closeInstallBtn.addEventListener('click', closeInstallModal);
  if (els.installBackdrop) {
    els.installBackdrop.addEventListener('click', (e) => {
      if (e.target === els.installBackdrop) closeInstallModal();
    });
  }

  if (els.openNewsletterBtn) els.openNewsletterBtn.addEventListener('click', openNewsletterModal);
  if (els.closeNewsletterModalBtn) els.closeNewsletterModalBtn.addEventListener('click', closeNewsletterModal);
  if (els.newsletterModalBackdrop) {
    els.newsletterModalBackdrop.addEventListener('click', (e) => {
      if (e.target === els.newsletterModalBackdrop) closeNewsletterModal();
    });
  }

  els.resetFiltersBtn.addEventListener('click', resetFilters);

  if (els.langSelect) {
    els.langSelect.addEventListener('change', async (e) => {
      await handleLanguageChange(e.target.value, true, { manual: true });
    });
  }

  els.themeToggle.addEventListener('click', () => {
    const idx = THEME_CYCLE.indexOf(state.theme);
    const next = THEME_CYCLE[(idx + 1) % THEME_CYCLE.length];
    saveTheme(next);
    applyTheme(next);
  });

  els.openProposeBtn.addEventListener('click', () => openProposeModal());
  document.addEventListener('click', (e) => {
    const reportLink = e.target?.closest?.('#footer-report-link');
    if (reportLink) {
      e.preventDefault();
      openProposeModal();
    }
  });
  els.closeProposeBtn.addEventListener('click', closeProposeModal);
  els.proposeForm.addEventListener('submit', handleProposeSubmit);

  els.drawerBackdrop.addEventListener('click', (e) => {
    if (e.target === els.drawerBackdrop) closeDossierDrawer();
  });

  els.proposeBackdrop.addEventListener('click', (e) => {
    if (e.target === els.proposeBackdrop) closeProposeModal();
  });

  // Navegación Atrás / Adelante del navegador entre expedientes
  window.addEventListener('popstate', () => {
    const id = detectInitialDossierId();
    if (id && getDossierById(id)) {
      openDossier(id, { pushHistory: false });
    } else if (state.activeDossierId) {
      closeDossierDrawer();
    }
  });

  // Motor completo de atajos de teclado del terminal
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (els.eyeBackdrop?.classList.contains('is-open')) closeEyeModal();
      if (els.installBackdrop?.classList.contains('is-open')) closeInstallModal();
      if (els.newsletterModalBackdrop?.classList.contains('is-open')) closeNewsletterModal();
      if (els.shortcutsBackdrop?.classList.contains('is-open')) closeShortcutsModal();
      if (state.activeDossierId) closeDossierDrawer();
      if (els.proposeBackdrop.classList.contains('is-open')) closeProposeModal();
      return;
    }

    if (isTypingTarget(e.target) || e.ctrlKey || e.metaKey || e.altKey) return;

    if (e.key === '/') {
      e.preventDefault();
      if (state.view !== 'directorio') switchView('directorio');
      els.searchInput?.focus();
      els.searchInput?.select();
      return;
    }

    if (e.key === '?') {
      e.preventDefault();
      if (els.shortcutsBackdrop?.classList.contains('is-open')) closeShortcutsModal();
      else openShortcutsModal();
      return;
    }

    if ((e.key === 'ArrowDown' || e.key === 'j' || e.key === 'J') && state.view === 'directorio') {
      e.preventDefault();
      stepRelativeDossier(1);
      return;
    }

    if ((e.key === 'ArrowUp' || e.key === 'k' || e.key === 'K') && state.view === 'directorio') {
      e.preventDefault();
      stepRelativeDossier(-1);
      return;
    }

    if (e.key === 'r' || e.key === 'R') {
      e.preventDefault();
      openRandomDossier();
      return;
    }

    if (e.key === 's' || e.key === 'S') {
      e.preventDefault();
      const id = state.activeDossierId || state.selectedDossierId;
      if (id) handleToggleWatchlist(id);
      return;
    }

    if (e.key === 'c' || e.key === 'C') {
      const id = state.activeDossierId || state.selectedDossierId;
      const d = getDossierById(id);
      if (d) copyActiveAscii(d);
      return;
    }

    if (e.key === 't' || e.key === 'T') {
      e.preventDefault();
      const idx = THEME_CYCLE.indexOf(state.theme);
      const next = THEME_CYCLE[(idx + 1) % THEME_CYCLE.length];
      saveTheme(next);
      applyTheme(next);
      return;
    }

    const num = Number(e.key);
    if (num >= 1 && num <= VIEW_ORDER.length) {
      e.preventDefault();
      switchView(VIEW_ORDER[num - 1]);
    }
  });
}

function syncMatrixLegendLabels() {
  document.querySelectorAll('[data-status-legend]').forEach((el) => {
    const key = el.getAttribute('data-status-legend');
    el.textContent = getStatusText(key, true);
  });
}

async function handleLanguageChange(nextLang, announce = false, { manual = true } = {}) {
  const activeCode = await setLang(nextLang, { manual });
  if (els.langSelect) els.langSelect.value = activeCode;
  applyStaticTranslations();
  syncMatrixLegendLabels();

  // Actualizar etiqueta del botón de tema
  if (els.themeToggle) {
    const nextLabel =
      state.theme === 'terminal'
        ? t('btnThemePaper')
        : state.theme === 'light'
        ? t('btnThemeMicrofilm')
        : t('btnThemeTerminal');
    els.themeToggle.textContent = nextLabel;
  }

  populateCategoryFilter();
  renderWireTicker();
  renderSpotlight();
  renderEntryGaps();
  renderTypeTabs();
  renderStatusPills();
  renderDirectory();
  renderTermRadar();
  renderSourcesView();
  renderGuideView();
  renderVisitorCounters();
  initMethodologyCalculator();
  if (state.backendHealth) renderEngineBadges(els.engineStatusStrip, state.backendHealth);
  if (state.view === 'matriz') applyMatrixSubmode(state.matrixMode);
  if (quizController && state.quizMode === 'daily') quizController.render();
  if (holController && state.quizMode === 'hol') holController.render();
  renderCollectionBanner();

  if (isTerminalSplitDesktop()) {
    const sel = getDossierById(state.selectedDossierId) || getAllDossiers()[0];
    if (sel) renderTerminalInspector(sel, { skipScrollTop: true });
  }
  if (state.activeDossierId) {
    const active = getDossierById(state.activeDossierId);
    if (active) renderDossierDetailInto(els.drawerContent, active, { isInline: false });
  }

  if (announce) {
    const langObj = SUPPORTED_LANGS.find((l) => l.code === activeCode);
    showToast(t('toastLangChanged', { name: langObj ? langObj.name : activeCode.toUpperCase() }));
  }
}

async function init() {
  const initialLang = getLang();
  await loadLocaleData(initialLang);
  if (els.langSelect) els.langSelect.value = initialLang;
  applyStaticTranslations();
  syncMatrixLegendLabels();

  populateCategoryFilter();
  hydrateFiltersFromUrl();
  initTheme();
  renderLedger();
  renderWireTicker();
  renderSpotlight();
  renderEntryGaps();
  renderTypeTabs();
  renderStatusPills();
  renderDirectory();
  renderTermRadar();
  renderSourcesView();
  renderGuideView();
  initMethodologyCalculator();
  initNewsletter();
  initPwaInstall();
  startTelemetryClock();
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
  holController = createHigherLowerController(els.holContainer, {
    getDossiers: () => getAllDossiers(),
    onOpenDossier: (id) => openDossier(id, { forceModal: true }),
    onToast: showToast
  });
  compareController = createCompareController(els.compareContainer, {
    getDossiers: () => getAllDossiers(),
    onOpenDossier: (id) => openDossier(id, { forceModal: true }),
    onToast: showToast
  });
  bindEvents();
  hydrateBackend();

  const pathLower = window.location.pathname.toLowerCase();
  const viewParam = new URLSearchParams(window.location.search).get('view');

  const pathLangMatch = pathLower.match(/^\/(en|pt|fr|de)\/?$/);
  const initialForcedLang = window.__INITIAL_LANG__ || (pathLangMatch ? pathLangMatch[1] : null);
  if (initialForcedLang && initialForcedLang !== getLang()) {
    await handleLanguageChange(initialForcedLang, false, { manual: false });
  }

  if (window.__INITIAL_COLLECTION__) {
    const col = window.__INITIAL_COLLECTION__;
    state.activeCollection = col;
    if (col.filter?.status) state.status = col.filter.status;
    if (col.filter?.category) {
      state.category = col.filter.category;
      if (els.categorySelect) els.categorySelect.value = state.category;
    }
    if (col.filter?.sort) {
      state.sort = col.filter.sort;
      if (els.sortSelect) els.sortSelect.value = state.sort;
    }
    renderCollectionBanner();
    renderEntryGaps();
    renderTypeTabs();
    renderStatusPills();
    renderDirectory();
    const firstCol = getFilteredDossiers()[0];
    if (firstCol) state.selectedDossierId = firstCol.id;
  }

  if (
    window.__INITIAL_VIEW__ === 'guia' ||
    pathLower === '/como-funciona' ||
    pathLower === '/how-it-works' ||
    viewParam === 'guia'
  ) {
    if (window.__INITIAL_LANG__ && window.__INITIAL_LANG__ !== getLang()) {
      await handleLanguageChange(window.__INITIAL_LANG__, false);
    }
    switchView('guia');
    return;
  }

  const initialId = detectInitialDossierId();
  document.getElementById('ssr-dossier-content')?.remove();
  if (initialId && getDossierById(initialId)) {
    openDossier(initialId, { pushHistory: false });
  } else if (isTerminalSplitDesktop()) {
    const first = getDossierById(state.selectedDossierId) || getAllDossiers()[0];
    if (first) {
      state.visited = markDossierVisited(first.id);
      renderDirectory();
      renderTerminalInspector(first);
      fetchRemoteNotes(first.id).then((notesRes) => {
        if (notesRes?.ok && notesRes.data?.persisted && state.selectedDossierId === first.id) {
          state.remoteNotesByDossier[first.id] = notesRes.data.notes || [];
          const fresh = getDossierById(first.id);
          if (fresh) renderTerminalInspector(fresh, { skipScrollTop: true });
        }
      });
    }
  }
}

init();
