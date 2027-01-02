/**
 * TinfoilRadar | Lógica del Panel Editorial (/admin)
 */

import { DOSSIERS } from '../data/dossiers.js?v=7.4';
import { computeEvidenceScore } from './scoring.js?v=7.4';
import enLocale from '../data/locales/en.js?v=7.4';

const TOKEN_KEY = 'av_admin_token_session';

const els = {
  loginBox: document.getElementById('admin-login-box'),
  loginForm: document.getElementById('admin-login-form'),
  tokenInput: document.getElementById('admin-token-input'),
  loginError: document.getElementById('admin-login-error'),
  dashboard: document.getElementById('admin-dashboard'),
  logoutBtn: document.getElementById('admin-logout-btn'),
  refreshBtn: document.getElementById('admin-refresh-btn'),
  runWatchdogBtn: document.getElementById('admin-run-watchdog-btn'),
  runCronBtn: document.getElementById('admin-run-cron-btn'),
  kpis: document.getElementById('admin-kpis'),
  analyticsBox: document.getElementById('admin-analytics'),
  watchdogMeta: document.getElementById('admin-watchdog-meta'),
  watchdogList: document.getElementById('admin-watchdog'),
  submissions: document.getElementById('admin-submissions'),
  alerts: document.getElementById('admin-alerts'),
  notes: document.getElementById('admin-notes'),
  overrideForm: document.getElementById('admin-override-form'),
  overrideSelect: document.getElementById('admin-override-select'),
  overrideNotifyCheck: document.getElementById('admin-override-notify'),
  verdictConfirmBtn: document.getElementById('admin-verdict-confirm-btn'),
  verdictDebunkBtn: document.getElementById('admin-verdict-debunk-btn'),
  overridesList: document.getElementById('admin-overrides-list'),
  mailerStatus: document.getElementById('admin-mailer-status'),
  testEmailInput: document.getElementById('admin-test-email'),
  testLangSelect: document.getElementById('admin-test-lang'),
  sendTestBtn: document.getElementById('admin-send-test-digest'),
  sendAllBtn: document.getElementById('admin-send-all-digest'),
  exportCsvBtn: document.getElementById('admin-export-csv'),
  notifyWatchersForm: document.getElementById('admin-notify-watchers-form'),
  watcherDossierSelect: document.getElementById('admin-watcher-dossier'),
  watcherNoteInput: document.getElementById('admin-watcher-note'),
  watcherAllCheck: document.getElementById('admin-watcher-all'),
  watcherSubmitBtn: document.getElementById('admin-watcher-submit'),
  subscribersList: document.getElementById('admin-subscribers'),
  socialDossier: document.getElementById('admin-social-dossier'),
  socialLang: document.getElementById('admin-social-lang'),
  socialMode: document.getElementById('admin-social-mode'),
  socialImg: document.getElementById('admin-social-img'),
  socialOpenImg: document.getElementById('admin-social-open-img'),
  socialDownloadPng: document.getElementById('admin-social-download-png'),
  socialText: document.getElementById('admin-social-text'),
  socialCounter: document.getElementById('admin-social-counter'),
  socialRegen: document.getElementById('admin-social-regen'),
  socialCopy: document.getElementById('admin-social-copy'),
  logs: document.getElementById('admin-logs'),
  toast: document.getElementById('toast')
};

let lastSubscribers = [];
let lastWatchdog = null;

function escapeHtml(str) {
  return String(str ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function getToken() {
  return sessionStorage.getItem(TOKEN_KEY) || '';
}

let toastTimer = null;
function showToast(msg) {
  els.toast.textContent = msg;
  els.toast.classList.add('is-visible');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => els.toast.classList.remove('is-visible'), 3000);
}

async function adminFetch(path, options = {}) {
  const res = await fetch(path, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${getToken()}`,
      ...(options.headers || {})
    }
  });
  const data = await res.json().catch(() => ({}));
  return { ok: res.ok, status: res.status, data };
}

function populateDossierSelect() {
  const optsHtml = DOSSIERS.map(
    (d) => `<option value="${escapeHtml(d.id)}">${escapeHtml(d.id)} | ${escapeHtml(d.title.slice(0, 48))}</option>`
  ).join('');
  els.overrideSelect.innerHTML = optsHtml;
  if (els.watcherDossierSelect) {
    els.watcherDossierSelect.innerHTML = optsHtml;
  }
  if (els.socialDossier) {
    els.socialDossier.innerHTML = [...DOSSIERS]
      .reverse()
      .map((d) => `<option value="${escapeHtml(d.id)}">${escapeHtml(d.id)} | ${escapeHtml(d.title.slice(0, 48))}</option>`)
      .join('');
  }

  els.overrideSelect.addEventListener('change', () => {
    const found = DOSSIERS.find((d) => d.id === els.overrideSelect.value);
    if (!found) return;
    els.overrideForm.querySelector('[name="status"]').value = found.status;
    for (const [k, v] of Object.entries(found.criteria || {})) {
      const inp = els.overrideForm.querySelector(`[name="${k}"]`);
      if (inp) inp.value = String(v);
    }
  });
  els.overrideSelect.dispatchEvent(new Event('change'));
}

async function loadDashboard() {
  const res = await adminFetch('/api/admin', { method: 'GET' });
  if (!res.ok) {
    if (res.status === 401) {
      sessionStorage.removeItem(TOKEN_KEY);
      els.loginBox.hidden = false;
      els.dashboard.hidden = true;
      els.logoutBtn.hidden = true;
    }
    els.loginError.textContent = res.data?.error || `Error HTTP ${res.status}`;
    return false;
  }

  els.loginBox.hidden = true;
  els.dashboard.hidden = false;
  els.logoutBtn.hidden = false;

  const {
    submissions = [],
    notes = [],
    logs = [],
    overrides = [],
    alerts = [],
    watchdog = null,
    analytics = null,
    subscribers = [],
    subscriberCount = 0,
    emailDelivery = false,
    emailProvider = null,
    emailFrom = null
  } = res.data;
  lastSubscribers = subscribers;
  lastWatchdog = watchdog;
  const pendingSubs = submissions.filter((s) => s.moderation_status === 'pending').length;
  const openAlerts = alerts.filter((a) => a.status === 'open').length;
  const watchdogSuggestions = watchdog?.suggestionCount ?? (watchdog?.suggestions?.length || 0);

  els.kpis.innerHTML = `
    <div class="verify-kpi"><span class="verify-kpi__label">Visitantes (24h / Total)</span><strong class="verify-kpi__val">${analytics ? `${analytics.visitors24h} / ${analytics.visitorsTotal}` : '--'}</strong></div>
    <div class="verify-kpi"><span class="verify-kpi__label">Votos / Reto diario</span><strong class="verify-kpi__val">${analytics ? `${analytics.votesTotal} / ${analytics.quizTotal}` : '--'}</strong></div>
    <div class="verify-kpi"><span class="verify-kpi__label">Suscriptores boletín</span><strong class="verify-kpi__val">${subscriberCount}</strong></div>
    <div class="verify-kpi"><span class="verify-kpi__label">Sugerencias / Alertas</span><strong class="verify-kpi__val">${watchdogSuggestions} / ${openAlerts}</strong></div>
  `;

  if (els.analyticsBox && analytics) {
    const langsHtml = Object.entries(analytics.langBreakdown || {})
      .sort((a, b) => b[1] - a[1])
      .map(([lg, count]) => `<span class="dossier-code" style="padding:2px 7px; border:1px solid var(--rule-default); border-radius:3px;">${escapeHtml(lg.toUpperCase())}: <strong>${count}</strong></span>`)
      .join(' ');
    const topVotedHtml =
      (analytics.topVoted || []).length === 0
        ? '<span class="verify-muted">Sin votos registrados aún.</span>'
        : analytics.topVoted
            .map((v) => {
              const d = DOSSIERS.find((x) => x.id === v.id);
              const pctYes = v.total > 0 ? Math.round((v.yes / v.total) * 100) : 0;
              return `<div style="display:flex; justify-content:space-between; align-items:center; gap:8px; padding:5px 8px; border:1px solid var(--rule-subtle); border-radius:3px; font-size:0.8rem;">
                <span><strong>${escapeHtml(v.id)}</strong> · ${escapeHtml((d?.title || '').slice(0, 44))}</span>
                <span class="dossier-code">${v.total} votos (▲${pctYes}%)</span>
              </div>`;
            })
            .join('');

    els.analyticsBox.innerHTML = `
      <div style="display:flex; flex-wrap:wrap; gap:10px 18px; font-size:0.82rem; margin-bottom:10px;">
        <span>● Online (5m): <strong>${analytics.onlineNow}</strong></span>
        <span>Últimas 24h: <strong>${analytics.visitors24h}</strong></span>
        <span>Únicos totales: <strong>${analytics.visitorsTotal}</strong></span>
        <span>Votos 7d: <strong>${analytics.votes7d}</strong></span>
        <span>Reto hoy: <strong>${analytics.quizToday}</strong> (media ${analytics.quizAvgScore}/6)</span>
        <span>Conv. boletín: <strong>${analytics.newsletterConversionPct}%</strong></span>
        <span>Propuestas pendientes: <strong>${pendingSubs}</strong> · Notas: <strong>${notes.length}</strong></span>
      </div>
      <div style="display:flex; flex-wrap:wrap; align-items:center; gap:6px; margin-bottom:10px; font-size:0.78rem;">
        <span class="verify-muted">Idiomas (visitantes):</span>
        ${langsHtml || '<span class="verify-muted">Sin datos</span>'}
      </div>
      <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(260px, 1fr)); gap:6px;">
        ${topVotedHtml}
      </div>
      <p class="verify-muted" style="margin:10px 0 0; font-size:0.76rem;">
        Vercel Web Analytics (sin cookies ni banner RGPD) ya está activo en <code>/_vercel/insights/script.js</code> para ver orígenes (X, 5chan, Google, blogs), países, dispositivos y expedientes más visitados.
      </p>
    `;
  }

  renderWatchdog(watchdog);

  els.submissions.innerHTML =
    submissions.length === 0
      ? '<p class="verify-muted">Sin propuestas registradas todavía.</p>'
      : submissions
          .map(
            (s) => `
        <div class="admin-item">
          <div class="admin-item__top">
            <strong>${escapeHtml(s.code)} · ${escapeHtml(s.title)}</strong>
            <span class="dossier-code">${escapeHtml(s.moderation_status.toUpperCase())}</span>
          </div>
          <p class="verify-muted" style="margin:4px 0 8px;">${escapeHtml(s.summary)} · <a href="${escapeHtml(s.source_url)}" target="_blank" rel="noopener noreferrer">Fuente ↗</a></p>
          <div style="display:flex; gap:8px; flex-wrap:wrap; align-items:center;">
            <span class="dossier-code">Difamación: ${Math.round((s.jev_defamation_risk || 0) * 100)}% · Spam: ${Math.round((s.jev_spam_risk || 0) * 100)}%</span>
            <button type="button" class="btn btn--sm" data-sub-id="${escapeHtml(s.id)}" data-sub-status="approved">Aprobar ✓</button>
            <button type="button" class="btn btn--subtle btn--sm" data-sub-id="${escapeHtml(s.id)}" data-sub-status="rejected">Rechazar ✕</button>
          </div>
        </div>
      `
          )
          .join('');

  els.alerts.innerHTML =
    alerts.length === 0
      ? '<p class="verify-muted">No hay alertas de caducidad abiertas.</p>'
      : alerts
          .map(
            (a) => `
        <div class="admin-item">
          <div class="admin-item__top">
            <strong>${escapeHtml(a.dossier_id)} · ${escapeHtml(a.deadline)}</strong>
            <span class="dossier-code">${escapeHtml(a.alert_type.toUpperCase())} · ${escapeHtml(a.status.toUpperCase())}</span>
          </div>
          <p class="verify-muted" style="margin:4px 0 8px;">${escapeHtml(a.summary)}</p>
          ${
            a.status === 'open'
              ? `<button type="button" class="btn btn--subtle btn--sm" data-alert-resolve="${escapeHtml(a.id)}">Marcar resuelta ✓</button>`
              : ''
          }
        </div>
      `
          )
          .join('');

  els.notes.innerHTML =
    notes.length === 0
      ? '<p class="verify-muted">Sin notas comunitarias todavía.</p>'
      : notes
          .map(
            (n) => `
        <div class="admin-item">
          <div class="admin-item__top">
            <strong>${escapeHtml(n.dossier_id)} · ${escapeHtml(n.author)}</strong>
            <span class="dossier-code">${escapeHtml(n.status.toUpperCase())} · 👍${n.helpful_yes || 0} / 👎${n.helpful_no || 0}</span>
          </div>
          <p style="margin:4px 0 6px; font-size:0.84rem;">${escapeHtml(n.text)}</p>
          <div style="display:flex; gap:8px; flex-wrap:wrap; align-items:center;">
            <a href="${escapeHtml(n.source_url)}" target="_blank" rel="noopener noreferrer" style="font-size:0.78rem;">Fuente ↗</a>
            <button type="button" class="btn btn--sm" data-note-id="${escapeHtml(n.id)}" data-note-status="approved">Aprobar</button>
            <button type="button" class="btn btn--subtle btn--sm" data-note-id="${escapeHtml(n.id)}" data-note-status="rejected">Ocultar</button>
            <button type="button" class="btn btn--subtle btn--sm" data-note-delete="${escapeHtml(n.id)}">Eliminar</button>
          </div>
        </div>
      `
          )
          .join('');

  els.overridesList.innerHTML =
    overrides.length === 0
      ? '<p class="verify-muted">Sin sobrescrituras editoriales activas.</p>'
      : overrides
          .map(
            (o) => `<div class="admin-item"><strong>${escapeHtml(o.dossier_id)}</strong> → <code>${escapeHtml(o.status)}</code> ${o.editorial_note ? `· ${escapeHtml(o.editorial_note)}` : ''}</div>`
          )
          .join('');

  if (els.mailerStatus) {
    els.mailerStatus.innerHTML = emailDelivery
      ? `<span style="color:var(--status-confirmada); font-weight:700;">● Motor de correo activo:</span> <code>${escapeHtml(emailProvider)}</code> (${escapeHtml(emailFrom || 'default')}) · Cron automático cada domingo 09:00 UTC.`
      : `<span style="color:var(--status-en-curso); font-weight:700;">○ Envío de correos sin activar todavía.</span> Añade <code>BREVO_API_KEY</code> + <code>EMAIL_FROM</code> (o <code>RESEND_API_KEY</code>) en Vercel para activar confirmaciones y el Parte Semanal automático.`;
  }

  if (els.subscribersList) {
    els.subscribersList.innerHTML =
      subscribers.length === 0
        ? '<p class="verify-muted">Sin suscriptores todavía.</p>'
        : subscribers
            .map(
              (s) => `
          <div class="admin-item">
            <div class="admin-item__top">
              <strong>${escapeHtml(s.email)}</strong>
              <span class="dossier-code">${escapeHtml((s.status || 'active').toUpperCase())} · ${escapeHtml((s.lang || 'es').toUpperCase())} ${s.watched_dossier_id ? `· ${escapeHtml(s.watched_dossier_id)}` : ''}</span>
            </div>
            <span class="verify-muted">Origen: ${escapeHtml(s.source || 'web')} · Alta: ${escapeHtml(String(s.created_at || '').slice(0, 10))}${s.last_digest_sent_at ? ` · Último envío: ${escapeHtml(String(s.last_digest_sent_at).slice(0, 10))}` : ''}</span>
          </div>
        `
            )
            .join('');
  }

  els.logs.innerHTML =
    logs.length === 0
      ? '<p class="verify-muted">Sin auditorías registradas todavía.</p>'
      : logs
          .map(
            (l) => `
        <div class="admin-item">
          <div class="admin-item__top">
            <strong>${escapeHtml(l.claim)}</strong>
            <span class="dossier-code">${escapeHtml(l.engine)} · EV ${l.evidence_score}/100 · ${escapeHtml(l.suggested_status)} ${l.needs_human_review ? '· ⚠ REVISIÓN' : ''}</span>
          </div>
          <span class="verify-muted">${escapeHtml(String(l.created_at || '').slice(0, 19).replace('T', ' '))} · Difamación: ${Math.round((l.defamation_risk || 0) * 100)}%</span>
        </div>
      `
          )
          .join('');

  els.submissions.querySelectorAll('[data-sub-id]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const r = await adminFetch('/api/admin', {
        method: 'POST',
        body: JSON.stringify({
          action: 'moderate_submission',
          id: btn.dataset.subId,
          moderationStatus: btn.dataset.subStatus
        })
      });
      if (r.ok) {
        showToast('Propuesta actualizada');
        loadDashboard();
      }
    });
  });

  els.alerts.querySelectorAll('[data-alert-resolve]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const r = await adminFetch('/api/admin', {
        method: 'POST',
        body: JSON.stringify({ action: 'resolve_alert', id: btn.dataset.alertResolve })
      });
      if (r.ok) {
        showToast('Alerta marcada como resuelta');
        loadDashboard();
      }
    });
  });

  els.notes.querySelectorAll('[data-note-id]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const r = await adminFetch('/api/admin', {
        method: 'POST',
        body: JSON.stringify({
          action: 'moderate_note',
          id: btn.dataset.noteId,
          status: btn.dataset.noteStatus
        })
      });
      if (r.ok) {
        showToast('Estado de la nota actualizado');
        loadDashboard();
      }
    });
  });

  els.notes.querySelectorAll('[data-note-delete]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const r = await adminFetch('/api/admin', {
        method: 'POST',
        body: JSON.stringify({ action: 'delete_note', id: btn.dataset.noteDelete })
      });
      if (r.ok) {
        showToast('Nota eliminada');
        loadDashboard();
      }
    });
  });

  return true;
}

els.loginForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  els.loginError.textContent = '';
  sessionStorage.setItem(TOKEN_KEY, els.tokenInput.value.trim());
  await loadDashboard();
});

els.logoutBtn.addEventListener('click', () => {
  sessionStorage.removeItem(TOKEN_KEY);
  els.tokenInput.value = '';
  els.loginBox.hidden = false;
  els.dashboard.hidden = true;
  els.logoutBtn.hidden = true;
});

els.refreshBtn.addEventListener('click', () => loadDashboard());

function loadSignalIntoVerdictForm(sig) {
  if (!sig || !els.overrideForm) return;
  els.overrideSelect.value = sig.dossierId;
  els.overrideSelect.dispatchEvent(new Event('change'));
  const sug = sig.suggestion || null;
  if (sug?.status) {
    els.overrideForm.querySelector('[name="status"]').value = sug.status;
  }
  if (sug?.criteria && typeof sug.criteria === 'object') {
    for (const [k, v] of Object.entries(sug.criteria)) {
      const inp = els.overrideForm.querySelector(`[name="${k}"]`);
      if (inp) inp.value = String(v);
    }
  }
  const noteInp = els.overrideForm.querySelector('[name="editorialNote"]');
  if (noteInp) {
    noteInp.value = sug?.editorialNote || `${sig.sensor}: ${sig.badgeEs}`;
  }
  els.overrideForm.scrollIntoView({ behavior: 'smooth', block: 'center' });
  showToast(`Cargado ${sig.dossierId} en el formulario de veredicto`);
}

function renderWatchdog(watchdog) {
  if (!els.watchdogList || !els.watchdogMeta) return;
  const sigMap = watchdog?.signals && typeof watchdog.signals === 'object' ? watchdog.signals : null;
  const list = sigMap ? Object.values(sigMap) : [];

  if (list.length === 0) {
    els.watchdogMeta.innerHTML =
      'Sin escaneo reciente guardado todavía. Pulsa <strong>Escanear fuentes en vivo (NOAA/Mercados) ↻</strong> arriba para consultar las 8 fuentes en tiempo real.';
    els.watchdogList.innerHTML =
      '<p class="verify-muted">Sensores preparados: NOAA SWPC (EXP-071, EXP-044), Launch Library 2 (EXP-072, EXP-066), Polymarket (EXP-015, EXP-073), Manifold Markets (EXP-027, EXP-045, EXP-065) y prensa AARO.</p>';
    return;
  }

  const ts = String(watchdog.updatedAt || '').slice(0, 19).replace('T', ' ');
  const sugCount = watchdog.suggestionCount ?? list.filter((s) => s.suggestion && !s.suggestion.informationalOnly).length;
  els.watchdogMeta.innerHTML = `Último escaneo: <code>${escapeHtml(ts || 'ahora')} UTC</code> · <strong>${list.length}</strong> sensores activos · <strong>${sugCount}</strong> sugerencia(s) editoriales · Las lecturas se muestran automáticamente en la ficha pública de cada expediente sin alterar tu nota X/100 hasta que apruebes un cambio.`;

  // Sort actionable alerts first
  const order = { verdict_suggested: 0, attention: 1, ok: 2 };
  list.sort((a, b) => (order[a.level] ?? 9) - (order[b.level] ?? 9) || a.dossierId.localeCompare(b.dossierId));

  els.watchdogList.innerHTML = `
    <div style="display:grid; grid-template-columns: repeat(auto-fill, minmax(300px, 1fr)); gap:10px;">
      ${list
        .map((sig) => {
          const dossier = DOSSIERS.find((d) => d.id === sig.dossierId);
          const hasSug = Boolean(sig.suggestion && !sig.suggestion.informationalOnly);
          const levelLabel =
            sig.level === 'verdict_suggested'
              ? '⚡ VEREDICTO SUGERIDO'
              : sig.level === 'attention'
              ? '⚠ ATENCIÓN'
              : '● OK';
          const borderCol =
            sig.level === 'verdict_suggested'
              ? 'var(--status-confirmada)'
              : sig.level === 'attention'
              ? 'var(--status-en-curso)'
              : 'var(--rule-default)';
          return `
            <div class="admin-item" style="border-left: 3px solid ${borderCol}; padding-left:10px; margin:0;">
              <div class="admin-item__top">
                <strong>${escapeHtml(sig.dossierId)} · ${escapeHtml(sig.sensor)}</strong>
                <span class="dossier-code">${escapeHtml(levelLabel)}</span>
              </div>
              ${dossier ? `<div class="verify-muted" style="font-size:0.76rem; margin-top:2px;">${escapeHtml(dossier.title.slice(0, 62))}</div>` : ''}
              <p style="margin:6px 0 6px; font-size:0.82rem; font-weight:600;">${escapeHtml(sig.badgeEs)}</p>
              ${
                sig.suggestion?.reason
                  ? `<p class="verify-muted" style="margin:0 0 8px; font-size:0.76rem;">Sugerencia: ${escapeHtml(sig.suggestion.reason)}</p>`
                  : ''
              }
              <div style="display:flex; gap:6px; flex-wrap:wrap; align-items:center;">
                <a href="${escapeHtml(sig.sourceUrl || '#')}" target="_blank" rel="noopener noreferrer" style="font-size:0.75rem;">Fuente ↗</a>
                <button type="button" class="btn btn--subtle btn--sm" data-wd-load="${escapeHtml(sig.dossierId)}">Cargar en Veredicto ↓</button>
                ${
                  hasSug && sig.suggestion?.status && sig.suggestion?.editorialNote
                    ? `<button type="button" class="btn btn--sm" data-wd-apply="${escapeHtml(sig.dossierId)}">Aplicar nota ✓</button>`
                    : ''
                }
              </div>
            </div>
          `;
        })
        .join('')}
    </div>
  `;

  els.watchdogList.querySelectorAll('[data-wd-load]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const sig = sigMap[btn.dataset.wdLoad];
      loadSignalIntoVerdictForm(sig);
    });
  });

  els.watchdogList.querySelectorAll('[data-wd-apply]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const sig = sigMap[btn.dataset.wdApply];
      if (!sig?.suggestion) return;
      const base = DOSSIERS.find((d) => d.id === sig.dossierId);
      const nextCriteria = sig.suggestion.criteria || base?.criteria || null;
      if (
        !confirm(
          `¿Publicar actualización en Supabase para ${sig.dossierId}?\n\nEstado: ${sig.suggestion.status}\nNota: ${sig.suggestion.editorialNote}`
        )
      ) {
        return;
      }
      btn.disabled = true;
      const r = await adminFetch('/api/admin', {
        method: 'POST',
        body: JSON.stringify({
          action: 'upsert_override',
          dossierId: sig.dossierId,
          status: sig.suggestion.status,
          editorialNote: sig.suggestion.editorialNote,
          criteria: nextCriteria
        })
      });
      btn.disabled = false;
      if (r.ok) {
        showToast(`Actualización publicada en ${sig.dossierId}`);
        loadDashboard();
      } else {
        showToast(r.data?.error || 'Error al aplicar sugerencia');
      }
    });
  });
}

if (els.runWatchdogBtn) {
  els.runWatchdogBtn.addEventListener('click', async () => {
    els.runWatchdogBtn.disabled = true;
    const orig = els.runWatchdogBtn.textContent;
    els.runWatchdogBtn.textContent = 'Escaneando NOAA / Mercados...';
    const r = await adminFetch('/api/admin', {
      method: 'POST',
      body: JSON.stringify({ action: 'run_watchdog' })
    });
    els.runWatchdogBtn.disabled = false;
    els.runWatchdogBtn.textContent = orig;
    if (r.ok && r.data?.watchdog) {
      lastWatchdog = r.data.watchdog;
      renderWatchdog(lastWatchdog);
      showToast(
        `Escaneo listo: ${lastWatchdog.count || 0} sensores · ${lastWatchdog.suggestionCount || 0} sugerencia(s)`
      );
      loadDashboard();
    } else {
      showToast(r.data?.error || 'Error al escanear fuentes en vivo');
    }
  });
}

els.runCronBtn.addEventListener('click', async () => {
  els.runCronBtn.disabled = true;
  const r = await adminFetch('/api/cron', { method: 'POST' });
  els.runCronBtn.disabled = false;
  if (r.ok) {
    const wdPart = r.data.watchdog ? ` · ${r.data.watchdog.count || 0} sensores` : '';
    showToast(`Cron ejecutado: ${r.data.expiredCount || 0} vencidas, ${r.data.upcoming7dCount || 0} próximas${wdPart}`);
    loadDashboard();
  } else {
    showToast(r.data?.error || 'Error al ejecutar cron');
  }
});

function applyVerdictPreset(outcome) {
  const isConfirm = outcome === 'confirmada';
  const f = els.overrideForm;
  if (!f) return;
  f.querySelector('[name="status"]').value = outcome;
  const preset = isConfirm
    ? { primaryDocs: 18, independentCorroboration: 18, falsifiability: 18, empiricalConsistency: 18, sourceTrackRecord: 18 }
    : { primaryDocs: 0, independentCorroboration: 0, falsifiability: 1, empiricalConsistency: 0, sourceTrackRecord: 1 };
  for (const [k, v] of Object.entries(preset)) {
    const inp = f.querySelector(`[name="${k}"]`);
    if (inp) inp.value = String(v);
  }
  const noteInp = f.querySelector('[name="editorialNote"]');
  if (noteInp && !noteInp.value.trim()) {
    const today = new Date().toISOString().slice(0, 10);
    noteInp.value = isConfirm
      ? `Día del Veredicto (${today}): cumplido dentro del plazo con respaldo oficial verificable.`
      : `Día del Veredicto (${today}): plazo cerrado sin evidencia oficial que confirme la predicción.`;
  }
}

if (els.verdictConfirmBtn) {
  els.verdictConfirmBtn.addEventListener('click', () => applyVerdictPreset('confirmada'));
}
if (els.verdictDebunkBtn) {
  els.verdictDebunkBtn.addEventListener('click', () => applyVerdictPreset('desmentida'));
}

els.overrideForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  const fd = new FormData(els.overrideForm);
  const dossierId = fd.get('dossierId');
  const editorialNote = String(fd.get('editorialNote') || '').trim();
  const notifyWatchers = Boolean(els.overrideNotifyCheck?.checked);
  const r = await adminFetch('/api/admin', {
    method: 'POST',
    body: JSON.stringify({
      action: 'upsert_override',
      dossierId,
      status: fd.get('status'),
      editorialNote,
      criteria: {
        primaryDocs: Number(fd.get('primaryDocs')),
        independentCorroboration: Number(fd.get('independentCorroboration')),
        falsifiability: Number(fd.get('falsifiability')),
        empiricalConsistency: Number(fd.get('empiricalConsistency')),
        sourceTrackRecord: Number(fd.get('sourceTrackRecord'))
      }
    })
  });
  if (r.ok) {
    if (notifyWatchers) {
      const nRes = await adminFetch('/api/admin', {
        method: 'POST',
        body: JSON.stringify({ action: 'notify_watchers', dossierId, customNote: editorialNote, includeAll: false })
      });
      if (nRes.ok) {
        showToast(`Veredicto guardado · Avisos enviados: ${nRes.data.sent}/${nRes.data.attempted}`);
      } else {
        showToast('Veredicto guardado (no se pudo enviar aviso por correo)');
      }
    } else {
      showToast('Veredicto publicado en Supabase');
    }
    loadDashboard();
  } else {
    showToast(r.data?.error || 'Error al guardar override');
  }
});

if (els.sendTestBtn) {
  els.sendTestBtn.addEventListener('click', async () => {
    const email = String(els.testEmailInput?.value || '').trim();
    const lang = els.testLangSelect?.value || 'es';
    if (!email || !email.includes('@')) {
      showToast('Introduce un correo para la prueba');
      return;
    }
    els.sendTestBtn.disabled = true;
    const r = await adminFetch('/api/cron', {
      method: 'POST',
      body: JSON.stringify({ action: 'test_digest', testEmail: email, lang })
    });
    els.sendTestBtn.disabled = false;
    showToast(r.ok ? `Correo de prueba enviado a ${email} (${r.data.provider})` : r.data?.error || 'Error enviando prueba');
  });
}

if (els.sendAllBtn) {
  els.sendAllBtn.addEventListener('click', async () => {
    if (!confirm('¿Enviar ahora el Parte Semanal a todos los suscriptores activos?')) return;
    els.sendAllBtn.disabled = true;
    const r = await adminFetch('/api/cron?sendDigest=1', {
      method: 'POST',
      body: JSON.stringify({ sendDigest: true })
    });
    els.sendAllBtn.disabled = false;
    if (r.ok && r.data?.weeklyDigest) {
      const d = r.data.weeklyDigest;
      showToast(`Parte enviado: ${d.sent}/${d.attempted} entregados (${d.failed} fallos)`);
      loadDashboard();
    } else {
      showToast(r.data?.error || 'Error al enviar boletín');
    }
  });
}

if (els.exportCsvBtn) {
  els.exportCsvBtn.addEventListener('click', () => {
    const header = 'email,status,lang,watched_dossier_id,source,created_at,last_digest_sent_at';
    const rows = lastSubscribers.map((s) =>
      [s.email, s.status, s.lang || 'es', s.watched_dossier_id || '', s.source || '', s.created_at || '', s.last_digest_sent_at || '']
        .map((v) => `"${String(v).replaceAll('"', '""')}"`)
        .join(',')
    );
    const blob = new Blob([[header, ...rows].join('\n')], { type: 'text/csv;charset=utf-8;' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `tinfoilradar-subscribers-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    showToast(`CSV exportado (${lastSubscribers.length} filas)`);
  });
}

if (els.notifyWatchersForm) {
  els.notifyWatchersForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const dossierId = els.watcherDossierSelect?.value || '';
    const customNote = String(els.watcherNoteInput?.value || '').trim();
    const includeAll = Boolean(els.watcherAllCheck?.checked);
    if (!dossierId) return;
    const scopeLabel = includeAll ? 'TODOS los suscriptores activos' : `los seguidores de ${dossierId}`;
    if (!confirm(`¿Enviar alerta por correo sobre ${dossierId} a ${scopeLabel}?`)) return;
    if (els.watcherSubmitBtn) els.watcherSubmitBtn.disabled = true;
    const r = await adminFetch('/api/admin', {
      method: 'POST',
      body: JSON.stringify({ action: 'notify_watchers', dossierId, customNote, includeAll })
    });
    if (els.watcherSubmitBtn) els.watcherSubmitBtn.disabled = false;
    if (r.ok) {
      if (r.data.attempted === 0) {
        showToast(`No hay suscriptores siguiendo ${dossierId} todavía`);
      } else {
        showToast(`Alerta ${dossierId}: ${r.data.sent}/${r.data.attempted} entregados (${r.data.failed} fallos)`);
      }
      if (els.watcherNoteInput) els.watcherNoteInput.value = '';
    } else {
      showToast(r.data?.error || 'Error enviando alerta');
    }
  });
}

function countXChars(text) {
  return String(text || '').replace(/https?:\/\/\S+/g, 'x'.repeat(23)).length;
}

function truncateClean(str, max) {
  const s = String(str || '').replace(/\s+/g, ' ').trim();
  if (s.length <= max) return s;
  return `${s.slice(0, max - 1).trim()}…`;
}

function updateSocialCounter() {
  if (!els.socialText || !els.socialCounter) return;
  const n = countXChars(els.socialText.value);
  els.socialCounter.textContent = `${n} / 280 chars (X t.co=23)`;
  els.socialCounter.style.color = n > 280 ? 'var(--status-desmentida)' : 'var(--status-confirmada)';
}

function buildSocialDraft(dossierId, lang = 'en', mode = 'reply') {
  const d = DOSSIERS.find((x) => x.id === dossierId) || DOSSIERS[0];
  if (!d) return '';
  const isEn = lang === 'en';
  const tr = isEn ? enLocale?.dossiers?.[d.id] : null;
  const title = tr?.title || d.title;
  const trueTxt = (tr?.whatWasTrue || d.whatWasTrue || [])[0] || '';
  const falseTxt = (tr?.whatWasFalse || d.whatWasFalse || [])[0] || '';
  const ev = computeEvidenceScore(d.criteria);
  const statusMapEn = { confirmada: 'Confirmed', parcial: 'Partial', abierto: 'Open', en_curso: 'Tracking', desmentida: 'Debunked' };
  const statusMapEs = { confirmada: 'Confirmada', parcial: 'Parcial', abierto: 'Abierto', en_curso: 'En curso', desmentida: 'Desmentida' };
  const st = isEn ? statusMapEn[d.status] || 'Audited' : statusMapEs[d.status] || 'Auditado';
  const url = `https://tinfoilradar.vercel.app/expediente/${encodeURIComponent(d.id)}${isEn ? '?lang=en' : ''}`;

  if (mode === 'milestone') {
    return isEn
      ? `We just hit 100 audited dossiers on TinfoilRadar (0 frameworks, 0 display ads, live NOAA/Polymarket/Manifold sensors).\n\nFrom MKUltra (96/100) & PRISM (98/100) to the 1947 Twining Memo (72/100) & 2027 countdowns.\n\nhttps://tinfoilradar.vercel.app/?lang=en`
      : `Acabamos de llegar a 100 expedientes auditados en TinfoilRadar (fuentes primarias, cuentas atrás 2027 y sensores en vivo de NOAA, Polymarket y Manifold).\n\nDe MKUltra (96/100) y PRISM (98/100) a Negreira (58/100) y el Archivo Vaticano (64/100).\n\nhttps://tinfoilradar.vercel.app/`;
  }

  if (mode === 'post') {
    const head = isEn
      ? `${d.id}: ${truncateClean(title, 66)} (${ev}/100 ${st})`
      : `${d.id}: ${truncateClean(title, 66)} (${ev}/100 ${st})`;
    const b1 = truncateClean(trueTxt, 68);
    const b2 = truncateClean(falseTxt, 68);
    return isEn
      ? `${head}\n\n• Proven: ${b1}\n• Unproven: ${b2}\n\n${url}`
      : `${head}\n\n• Probado: ${b1}\n• Sin prueba: ${b2}\n\n${url}`;
  }

  const head = isEn
    ? `${truncateClean(title, 54)} (${ev}/100 ${st}):`
    : `${truncateClean(title, 54)} (${ev}/100 ${st}):`;
  const b1 = truncateClean(trueTxt, 72);
  const b2 = truncateClean(falseTxt, 72);
  return isEn
    ? `${head}\n\n• Proven: ${b1}\n• Unproven: ${b2}\n\n${url}`
    : `${head}\n\n• Probado: ${b1}\n• Sin prueba: ${b2}\n\n${url}`;
}

function refreshSocialGenerator() {
  if (!els.socialDossier || !els.socialText) return;
  const id = els.socialDossier.value || 'EXP-100';
  const lang = els.socialLang?.value || 'en';
  const mode = els.socialMode?.value || 'reply';
  const ogUrl = `/api/og?id=${encodeURIComponent(id)}${lang !== 'es' ? `&lang=${encodeURIComponent(lang)}` : ''}`;
  if (els.socialImg) els.socialImg.src = ogUrl;
  if (els.socialOpenImg) els.socialOpenImg.href = ogUrl;
  els.socialText.value = buildSocialDraft(id, lang, mode);
  updateSocialCounter();
}

if (els.socialDossier) els.socialDossier.addEventListener('change', refreshSocialGenerator);
if (els.socialLang) els.socialLang.addEventListener('change', refreshSocialGenerator);
if (els.socialMode) els.socialMode.addEventListener('change', refreshSocialGenerator);
if (els.socialRegen) els.socialRegen.addEventListener('click', refreshSocialGenerator);
if (els.socialText) els.socialText.addEventListener('input', updateSocialCounter);

if (els.socialCopy) {
  els.socialCopy.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(els.socialText?.value || '');
      showToast('Texto social copiado al portapapeles');
    } catch {
      showToast('No se pudo copiar automáticamente');
    }
  });
}

if (els.socialDownloadPng) {
  els.socialDownloadPng.addEventListener('click', async () => {
    const id = els.socialDossier?.value || 'EXP-100';
    const lang = els.socialLang?.value || 'en';
    const ogUrl = `/api/og?id=${encodeURIComponent(id)}${lang !== 'es' ? `&lang=${encodeURIComponent(lang)}` : ''}`;
    els.socialDownloadPng.disabled = true;
    try {
      const r = await fetch(ogUrl);
      const blob = await r.blob();
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = `tinfoilradar-${id.toLowerCase()}-${lang}-1200x630.png`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 1500);
      showToast(`Tarjeta PNG de ${id} (${lang.toUpperCase()}) descargada`);
    } catch {
      showToast('Error al descargar la tarjeta PNG');
    } finally {
      els.socialDownloadPng.disabled = false;
    }
  });
}

populateDossierSelect();
refreshSocialGenerator();
if (getToken()) {
  loadDashboard();
}
