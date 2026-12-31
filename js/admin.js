/**
 * Archivo Veredicto — Lógica del Panel Editorial (/admin)
 */

import { DOSSIERS } from '../data/dossiers.js?v=3.1';

const TOKEN_KEY = 'av_admin_token_session';

const els = {
  loginBox: document.getElementById('admin-login-box'),
  loginForm: document.getElementById('admin-login-form'),
  tokenInput: document.getElementById('admin-token-input'),
  loginError: document.getElementById('admin-login-error'),
  dashboard: document.getElementById('admin-dashboard'),
  logoutBtn: document.getElementById('admin-logout-btn'),
  refreshBtn: document.getElementById('admin-refresh-btn'),
  runCronBtn: document.getElementById('admin-run-cron-btn'),
  kpis: document.getElementById('admin-kpis'),
  submissions: document.getElementById('admin-submissions'),
  alerts: document.getElementById('admin-alerts'),
  notes: document.getElementById('admin-notes'),
  overrideForm: document.getElementById('admin-override-form'),
  overrideSelect: document.getElementById('admin-override-select'),
  overridesList: document.getElementById('admin-overrides-list'),
  logs: document.getElementById('admin-logs'),
  toast: document.getElementById('toast')
};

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
  els.overrideSelect.innerHTML = DOSSIERS.map(
    (d) => `<option value="${escapeHtml(d.id)}">${escapeHtml(d.id)} — ${escapeHtml(d.title.slice(0, 48))}</option>`
  ).join('');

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

  const { submissions = [], notes = [], logs = [], overrides = [], alerts = [], subscriberCount = 0 } = res.data;
  const pendingSubs = submissions.filter((s) => s.moderation_status === 'pending').length;
  const openAlerts = alerts.filter((a) => a.status === 'open').length;

  els.kpis.innerHTML = `
    <div class="verify-kpi"><span class="verify-kpi__label">Propuestas pendientes</span><strong class="verify-kpi__val">${pendingSubs}</strong></div>
    <div class="verify-kpi"><span class="verify-kpi__label">Notas comunitarias</span><strong class="verify-kpi__val">${notes.length}</strong></div>
    <div class="verify-kpi"><span class="verify-kpi__label">Alertas caducidad</span><strong class="verify-kpi__val">${openAlerts}</strong></div>
    <div class="verify-kpi"><span class="verify-kpi__label">Suscriptores boletín</span><strong class="verify-kpi__val">${subscriberCount}</strong></div>
  `;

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

  els.logs.innerHTML =
    logs.length === 0
      ? '<p class="verify-muted">Sin auditorías registradas todavía.</p>'
      : logs
          .map(
            (l) => `
        <div class="admin-item">
          <div class="admin-item__top">
            <strong>${escapeHtml(l.claim)}</strong>
            <span class="dossier-code">${escapeHtml(l.engine)} · EV ${l.evidence_score}% · ${escapeHtml(l.suggested_status)} ${l.needs_human_review ? '· ⚠ REVISIÓN' : ''}</span>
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

els.runCronBtn.addEventListener('click', async () => {
  els.runCronBtn.disabled = true;
  const r = await adminFetch('/api/cron', { method: 'POST' });
  els.runCronBtn.disabled = false;
  if (r.ok) {
    showToast(`Cron ejecutado: ${r.data.expiredCount || 0} vencidas, ${r.data.upcoming7dCount || 0} próximas`);
    loadDashboard();
  } else {
    showToast(r.data?.error || 'Error al ejecutar cron');
  }
});

els.overrideForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  const fd = new FormData(els.overrideForm);
  const r = await adminFetch('/api/admin', {
    method: 'POST',
    body: JSON.stringify({
      action: 'upsert_override',
      dossierId: fd.get('dossierId'),
      status: fd.get('status'),
      editorialNote: fd.get('editorialNote'),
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
    showToast('Veredicto guardado en Supabase');
    loadDashboard();
  } else {
    showToast(r.data?.error || 'Error al guardar override');
  }
});

populateDossierSelect();
if (getToken()) {
  loadDashboard();
}
